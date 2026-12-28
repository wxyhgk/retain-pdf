//! 模型给出各种坏回答时怎么走：`flows.jsonl` 一行一本小书，照 Python 版录的（`tools/record_flows.py`），
//! 比问了什么（一字不差）、问了几次、最后每块什么样。
//!
//! 有意改了行为就 `UPDATE_FLOWS=1 cargo test -p retainpdf-translation-classic --test flows` 重写答案，看 diff 只该有预期的。
//! 重写时多问出来的问题答「好的译文」，要换别的回答就改那一行的 `tape` 再写一次。
use retainpdf_json::{array, object, parse, to_string, Object, Style, Value};
use retainpdf_model_client::{Client, Clock, Settings};
use retainpdf_net::{Body, Cancel, Failure, Http, Request as HttpRequest, Response};
use retainpdf_stage_base::events::Events;
use retainpdf_translation_classic::Classic;
use retainpdf_translation_core::terms::glossary_from_values;
use retainpdf_translation_workflow::engine::{Endpoint, Glossary, Request, Shared};
use retainpdf_translation_workflow::execute::execute;
use std::sync::{Arc, Mutex};
use std::time::Duration;

const WORDS: [&str; 4] = ["apple", "pear", "plum", "olive"];
const KEYS: [&str; 5] = ["item_id", "final_status", "translated_text", "protected_translated_text", "translation_diagnostics"];

/// 照 `tape` 回答：看原文里有哪几种树，那几种的第几次。
struct Model {
    tape: Value,
    asked: Mutex<Vec<(String, Vec<String>)>>,
}

struct Whole(Option<Vec<u8>>);

impl Body for Whole {
    fn next(&mut self) -> Result<Option<Vec<u8>>, Failure> {
        Ok(self.0.take())
    }
}

impl Http for Model {
    fn send(&self, request: &HttpRequest, _: &Cancel) -> Result<Response, Failure> {
        let sent = parse(std::str::from_utf8(request.body.as_ref().unwrap()).unwrap()).unwrap();
        let question = sent["messages"].as_array().unwrap().last().unwrap()["content"].as_str().unwrap().to_owned();
        // 系统消息、任务说明里不会有这几个词
        let key = WORDS.into_iter().filter(|word| question.contains(word)).collect::<Vec<_>>().join("+");
        let nth = {
            let mut asked = self.asked.lock().unwrap();
            let at = asked.iter().position(|(other, _)| *other == key).unwrap_or_else(|| {
                asked.push((key.clone(), Vec::new()));
                asked.len() - 1
            });
            asked[at].1.push(question);
            asked[at].1.len() - 1
        };
        let answer = self.tape[&*key].as_array().and_then(|answers| answers.get(nth).or(answers.last())).cloned();
        let answer = answer.unwrap_or_else(|| object! { "text" => "这是译好的一段文字，说的是同一件事。" });
        let status = answer["status"].as_i64().unwrap_or(200) as u16;
        let reply = match &answer["error"] {
            Value::Null => object! {"choices" => array![object! {
                "message" => object! {"role" => "assistant", "content" => answer["text"].clone()},
                "finish_reason" => answer["stop"].as_str().unwrap_or("stop"),
            }]},
            error => object! {"error" => error.clone()},
        };
        let mut response = Response::new(status, "application/json", Box::new(Whole(Some(show(&reply).into_bytes()))));
        response.url = request.url.clone();
        response.reason = match status { 400 => "Bad Request", 502 => "Bad Gateway", _ => "OK" }.into();
        Ok(response)
    }
}

struct NoWait;

impl Clock for NoWait {
    fn now(&self) -> Duration {
        Duration::ZERO
    }

    fn sleep(&self, _: Duration, _: &Cancel) {}

    fn random(&self) -> f64 {
        0.0
    }
}

fn show(value: &Value) -> String {
    to_string(value, &Style::utf8(None))
}

/// 一段一块，都在一页里，`is_paged` 是一段一页；`$` 之间的是行内公式。
fn document(paragraphs: &[Value], is_paged: bool) -> Value {
    let block = |page: usize, at: usize, text: &Value| {
        let text = text.as_str().unwrap();
        let bbox = array![50, 100 * at as i64, 500, 100 * at as i64 + 60];
        let spans = text.split('$').enumerate().filter(|(_, part)| !part.is_empty()).map(|(nth, part)| {
            object! {"type" => if nth % 2 == 1 { "inline_formula" } else { "text" }, "text" => part, "bbox" => bbox.clone()}
        });
        let line = object! {"bbox" => bbox.clone(), "spans" => spans.collect::<Value>()};
        object! {
            "block_id" => format!("p{page}b{at}"), "page_index" => page as i64, "order" => at as i64, "type" => "text", "sub_type" => "body",
            "layout_role" => "paragraph", "semantic_role" => "body", "bbox" => bbox.clone(),
            "content" => object! {"kind" => "text", "text" => text}, "text" => text, "lines" => array![line],
            "policy" => object! {"translate" => true, "translate_reason" => "body"},
        }
    };
    let page = |(index, paragraphs): (usize, &[Value])| {
        let blocks: Value = paragraphs.iter().enumerate().map(|(at, text)| block(index, at, text)).collect();
        object! {"page_index" => index as i64, "width" => 600, "height" => 800, "unit" => "pt", "blocks" => blocks}
    };
    let pages: Vec<Value> = paragraphs.chunks(if is_paged { 1 } else { paragraphs.len() }).enumerate().map(page).collect();
    object! {"schema" => "normalized_document_v1", "schema_version" => "1.1", "page_count" => pages.len() as i64, "pages" => pages}
}

/// 翻一遍，写上 `asked` 和 `items`（整本没成是 `error`）。
fn translate(case: &Value) -> Value {
    let name = case["name"].as_str().unwrap();
    let dir = std::env::temp_dir().join(format!("retainpdf-flows-{}", std::process::id())).join(name.replace(' ', "-"));
    // 译文缓存放在这底下，各本书分开
    std::env::set_var("OUTPUT_ROOT", &dir);
    std::fs::create_dir_all(dir.join("translated")).unwrap();
    let document = document(case["paragraphs"].as_array().unwrap(), case["is_paged"].as_bool().unwrap());
    std::fs::write(dir.join("document.json"), show(&document)).unwrap();
    let model = Arc::new(Model { tape: case["tape"].clone(), asked: Mutex::default() });
    let client = Arc::new(Client::new(model.clone(), Settings::default()).with_clock(Arc::new(NoWait)));
    let (gate, events) = (Arc::default(), Events::none());
    let request = Request {
        document: dir.join("document.json"),
        ocr_dir: None,
        source_pdf: None,
        output_dir: dir.join("translated"),
        start_page: 0,
        end_page: -1,
        translator: Endpoint { model: "fake".into(), base_url: "http://127.0.0.1:9/v1".into(), api_key: "k".into() },
        reviewer: Endpoint::default(),
        workers: 1,
        batch_size: case["batch_size"].as_i64().unwrap() as usize,
        classify_batch_size: 12,
        mode: case["mode"].as_str().unwrap().into(),
        math_mode: case["math_mode"].as_str().unwrap().into(),
        skips_titles: false,
        rule_profile_name: "general_sci".into(),
        custom_rules_text: String::new(),
        context_mode: "off".into(),
        glossary_mode: "matched".into(),
        memory_mode: "off".into(),
        preparation: case["preparation"].as_str().unwrap().into(),
        glossary: Glossary { entries: glossary_from_values(case["glossary"].as_array().unwrap()), ..Default::default() },
        invocation: Object::new(),
    };
    let env: Vec<(&str, &str)> = case["env"].as_object().unwrap().iter().map(|(name, value)| (name, value.as_str().unwrap())).collect();
    env.iter().for_each(|(name, value)| std::env::set_var(name, value));
    let done = execute(request, &Classic, Shared { client: &client, events: &events, sink: &|_: &Value| Ok(()), gate: &gate }, None);
    env.iter().for_each(|(name, _)| std::env::remove_var(name));
    let mut out = case.as_object().unwrap().clone();
    ["items", "error"].iter().for_each(|key| _ = out.remove(key));
    let asked = model.asked.lock().unwrap();
    out.insert("asked", asked.iter().map(|(key, questions)| (&**key, without_repeats(questions))).collect::<Object>());
    let pick = |item: &Value| KEYS.into_iter().map(|key| (key, item[key].clone())).collect::<Object>().into();
    for name in ["term-base", "style-guide"] {
        if let Ok(text) = std::fs::read_to_string(dir.join(format!("translated/{name}.v1.json"))) {
            let mut artifact = parse(&text).unwrap();
            let fields = artifact.as_object_mut().unwrap();
            // 时间，和随接口地址变的指纹
            ["generated_at", "inputs_fingerprint"].iter().for_each(|key| _ = fields.remove(key));
            out.insert(name, artifact);
        }
    }
    match done {
        Ok(done) => out.insert("items", done.pages.values().flatten().map(pick).collect::<Vec<Value>>()),
        // 请求有多大和提示词一起变，不比
        Err(error) => out.insert("error", format!("{}: {error}", error.kind()).split(" | request_meta").next()),
    };
    let _ = std::fs::remove_dir_all(dir);
    out.into()
}

/// 和上一句一样的记作「同上」。
fn without_repeats(questions: &[String]) -> Value {
    let is_same = |at: usize| at > 0 && questions[at] == questions[at - 1];
    (0..questions.len()).map(|at| if is_same(at) { "同上" } else { &questions[at] }).collect()
}

#[test]
fn bad_answers_end_the_way_they_always_did() {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/flows.jsonl");
    let cases: Vec<Value> = std::fs::read_to_string(path).unwrap().lines().map(|line| parse(line).unwrap()).collect();
    let found: Vec<Value> = cases.iter().map(translate).collect();
    if std::env::var_os("UPDATE_FLOWS").is_some() {
        let lines: String = found.iter().map(|case| show(case) + "\n").collect();
        std::fs::write(path, lines).unwrap();
        return;
    }
    let mut wrong = String::new();
    for (case, found) in cases.iter().zip(&found) {
        for key in ["asked", "items", "error", "term-base", "style-guide"] {
            let (expected, found) = (show(&case[key]), show(&found[key]));
            if expected != found {
                let at = found.chars().zip(expected.chars()).take_while(|(a, b)| a == b).count();
                let near = |text: &str| text.chars().skip(at.saturating_sub(60)).take(260).collect::<String>();
                wrong += &format!("\n{} 的 {key}\n  应是 …{}\n  得到 …{}", case["name"].as_str().unwrap(), near(&expected), near(&found));
            }
        }
    }
    assert!(wrong.is_empty(), "{wrong}");
}
