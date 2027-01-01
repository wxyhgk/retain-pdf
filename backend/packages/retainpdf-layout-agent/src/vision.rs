//! 这个模型看不看得了图：发一张写着四位数字的小图，让它念。
//!
//! 没有「哪个模型能看图」的名单可查；有的服务商不报错、悄悄把图丢掉，只有让它念图里的东西才试得出来。
//! 小模型偶尔会念错，所以念错一次再换一张图试一次，两次都不对才算看不了。
use std::time::Duration;

use retainpdf_model_stream::stream::Event;
use retainpdf_json::{array, object, Value};
use retainpdf_model_wire::{base64, random_hex};
use retainpdf_net::Cancel;
use retainpdf_pdf::Document;

use crate::agent::RETRY_SECONDS;
use crate::model::{Ask, ModelError};
use crate::viewer::picture;

const QUESTION: &str = "图里写着一个四位数字。只回答这四个数字，不要写别的。";
const CONTROL_QUESTION: &str = "只回答一个字：好。";
const ATTEMPTS: usize = 2;

/// 四位数字，和写着它的 PNG。不用 0 和 1，免得和字母混。
fn number_picture() -> retainpdf_py::Result<(String, Vec<u8>)> {
    let mut left: Vec<char> = ('2'..='9').collect();
    let random = random_hex();
    let number: String = (0..4).map(|at| left.remove(random.as_bytes()[at] as usize % left.len())).collect();
    let content = format!("BT /F 96 Tf 40 50 Td ({number}) Tj ET");
    let text = format!(
        "%PDF-1.5\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 320 160]/Contents 4 0 R\
         /Resources<</Font<</F<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>>>>>>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF",
        content.len()
    );
    let draw = || {
        let document = Document::parse(text.into_bytes()).map_err(crate::viewer::broken)?;
        let page = document.page_ids().map_err(crate::viewer::broken)?[0];
        picture(&document, page, None, f64::INFINITY, 1.0)
    };
    Ok((number, draw()?.0.data))
}

/// 看得了图返回真；和图没关系的错误（密钥、额度、断网、模型名不对）照原样报出来。
pub fn can_see(model: &dyn Ask, cancel: &Cancel) -> Result<bool, ModelError> {
    let mut is_rejected = false;
    for _ in 0..ATTEMPTS {
        let (number, png) = number_picture().map_err(|error| ModelError { kind: error.kind, message: error.message, ..ModelError::default() })?;
        let url = format!("data:image/png;base64,{}", base64(&png));
        let content = array![
            object! { "type" => "text", "text" => QUESTION },
            object! { "type" => "image_url", "image_url" => object! { "url" => url } },
        ];
        match ask(model, cancel, content) {
            Ok(answer) if answer.chars().filter(|char| retainpdf_py::digit(*char).is_some()).collect::<String>().contains(&number) => {
                return Ok(true);
            }
            Ok(_) => {}
            // 有的服务商对「这个模型不收图」回 404，和模型名不对一样
            Err(error)
                if error.kind == "RuntimeError"
                    && !matches!(error.status(), Some(401 | 402 | 403 | 429))
                    && matches!(error.failure_code, "" | "upstream_model_unavailable") =>
            {
                is_rejected = true;
            }
            Err(error) => return Err(error),
        }
    }
    if is_rejected {
        // 不带图也不行：报出来的才是真原因
        ask(model, cancel, CONTROL_QUESTION.into())?;
    }
    Ok(false)
}

fn ask(model: &dyn Ask, cancel: &Cancel, content: Value) -> Result<String, ModelError> {
    let messages = [object! { "role" => "user", "content" => content }];
    let mut waits = RETRY_SECONDS.into_iter();
    loop {
        let mut text = String::new();
        let mut collect = |event| {
            if let Event::Text(more) = event {
                text.push_str(&more);
            }
        };
        match model.ask(&messages, cancel, &[], &mut collect) {
            Ok(()) if cancel.is_set() => return Err(ModelError::retryable("试看图的请求超时（timed out）")),
            Ok(()) => return Ok(text),
            Err(error) => match waits.next().filter(|_| error.is_retryable && !cancel.is_set()) {
                Some(seconds) => std::thread::sleep(Duration::from_secs(seconds)),
                None => return Err(error),
            },
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;

    /// 照着回答，记下每次问的有没有图。
    struct Fake(RefCell<Vec<Result<&'static str, (u16, &'static str)>>>, RefCell<Vec<bool>>);

    impl Ask for Fake {
        fn ask(&self, messages: &[Value], _: &Cancel, tools: &[Value], emit: &mut dyn FnMut(Event)) -> Result<(), ModelError> {
            assert!(tools.is_empty());
            self.1.borrow_mut().push(messages[0]["content"].as_array().is_some());
            match self.0.borrow_mut().remove(0) {
                Ok(text) => emit(Event::Text(text.into())),
                Err((status, body)) => {
                    let rejected = retainpdf_model_stream::Rejected { status, url: String::new(), headers: Vec::new(), body: body.into() };
                    let mut error = retainpdf_model_stream::Error::runtime(format!("HTTP {status}"));
                    error.response = Some(Box::new(rejected));
                    return Err(error.into());
                }
            }
            Ok(())
        }
    }

    fn check(answers: &[Result<&'static str, (u16, &'static str)>]) -> (Result<bool, String>, Vec<bool>) {
        let fake = Fake(RefCell::new(answers.to_vec()), RefCell::default());
        let seen = can_see(&fake, &Cancel::new()).map_err(|error| error.message);
        assert!(fake.0.borrow().is_empty());
        (seen, fake.1.into_inner())
    }

    #[test]
    fn a_model_that_cannot_read_the_number_cannot_see() {
        // 一位不差地猜中的机会没有：0、1 不会出现
        assert_eq!(check(&[Ok("1010"), Ok("我看不到图")]), (Ok(false), vec![true, true]));
        // 拒收图片的，再问一句不带图的，才知道是不是请求本身就不行
        assert_eq!(check(&[Err((400, "")), Err((404, "")), Ok("好")]), (Ok(false), vec![true, true, false]));
        assert_eq!(check(&[Err((404, "")), Err((404, "")), Err((404, ""))]).0, Err("HTTP 404".into()));
        assert_eq!(check(&[Err((401, ""))]).0, Err("HTTP 401".into()));
        assert_eq!(check(&[Err((400, r#"{"error":{"code":"insufficient_quota"}}"#))]).0, Err("HTTP 400".into()));
    }

    #[test]
    fn the_picture_shows_four_digits() {
        let (number, png) = number_picture().unwrap();
        assert!(number.len() == 4 && number.chars().all(|char| ('2'..='9').contains(&char)));
        let image = retainpdf_image::png::decode(&png).unwrap();
        assert_eq!((image.width, image.height), (320, 160));
        // 四个字的位置上都有墨
        for at in 0..4 {
            let left = 40 + at * 53;
            let dark = (40..115).flat_map(|y| (left..left + 50).map(move |x| (y * 320 + x) * image.channels)).filter(|at| image.data[*at] < 128);
            assert!(dark.count() > 200, "{number} {at}");
        }
    }
}
