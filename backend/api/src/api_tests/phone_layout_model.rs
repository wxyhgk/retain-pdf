//! 手机版接口测试用的假模型服务：OpenAI Chat 流式接口，只在本机，不花钱。
//!
//! 试看图的请求真的去看那张图；带工具的第一次请求写一份排版源码并编译，再问就说做完了。
//! 排版源码照选的几页（`page-NNN`）读 `pages/page-NNN.json`。
use axum::{routing::post, Json, Router};
use base64::{engine::general_purpose::STANDARD, Engine};
use retainpdf_image::{png, Image};
use retainpdf_pdf::Document;
use serde_json::{json, Value};

/// 返回接口地址；跟着测试的运行时一起停。
pub(super) async fn start(pages: &[u32]) -> String {
    let names: String = pages.iter().map(|page| format!("\"page-{page:03}\", ")).collect();
    let source = format!(
        r#"#set page(width: 300pt, height: 500pt, margin: 16pt)
#set text(size: 14pt)
#for name in ({names}) {{
  for b in json("pages/" + name + ".json").blocks {{ par(b.at("translation", default: b.source)) }}
}}
"#
    );
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}/v1", listener.local_addr().unwrap());
    let app = Router::new().route("/v1/chat/completions", post(move |Json(body)| async move { stream(answer(&body, &source)) }));
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    url
}

fn answer(body: &Value, source: &str) -> Value {
    let messages = body["messages"].as_array().unwrap();
    let say = |text: &str| json!({"delta": {"content": text}, "finish_reason": "stop"});
    if body["tools"].as_array().is_some_and(|tools| !tools.is_empty()) {
        if messages.iter().any(|message| message["role"] == "tool") {
            return say("排好了。");
        }
        let call = |index: usize, name: &str, arguments: Value| {
            json!({"index": index, "id": format!("call-{index}"), "function": {"name": name, "arguments": arguments.to_string()}})
        };
        let calls = [
            call(0, "write_file", json!({"path": "main.typ", "content": source})),
            call(1, "render", json!({"path": "main.typ"})),
        ];
        return json!({"finish_reason": "tool_calls", "delta": {"tool_calls": calls}});
    }
    match messages.last().unwrap()["content"][1]["image_url"]["url"].as_str() {
        Some(url) => say(&read_number(&STANDARD.decode(url.split_once(',').unwrap().1).unwrap())),
        None => say("好"),
    }
}

fn stream(choice: Value) -> ([(&'static str, &'static str); 1], String) {
    let usage = json!({"choices": [], "usage": {"prompt_tokens": 1000, "completion_tokens": 50}});
    let body = format!("data: {}\n\ndata: {usage}\n\ndata: [DONE]\n\n", json!({"choices": [choice]}));
    ([("content-type", "text/event-stream")], body)
}

/// 每一格和「同一个数字写四遍」的图比，像素最接近的就是它。
fn read_number(picture: &[u8]) -> String {
    let picture = png::decode(picture).unwrap();
    let samples: Vec<_> = ('2'..='9').map(|digit| (digit, draw(digit))).collect();
    let apart = |index: usize, sample: &Image| -> u64 {
        let (a, b) = (cell(&picture, index), cell(sample, index));
        a.iter().zip(b).map(|(a, b)| u64::from(a.abs_diff(b))).sum()
    };
    (0..4).map(|index| samples.iter().min_by_key(|(_, sample)| apart(index, sample)).unwrap().0).collect()
}

/// 第几个数字那一格，每个像素取一个通道。
fn cell(image: &Image, index: usize) -> Vec<u8> {
    let left = (40.0 + 96.0 * 0.556 * index as f64).round() as usize + 4;
    let at = |y: usize, x: usize| image.data[(y * image.width + x) * image.channels];
    (0..image.height).flat_map(|y| (left..left + 44).map(move |x| (y, x))).map(|(y, x)| at(y, x)).collect()
}

fn draw(digit: char) -> Image {
    let content = format!("BT /F 96 Tf 40 50 Td ({}) Tj ET", digit.to_string().repeat(4));
    let text = format!(
        "%PDF-1.5\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 320 160]/Contents 4 0 R\
         /Resources<</Font<</F<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>>>>>>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF",
        content.len()
    );
    let document = Document::parse(text.into_bytes()).unwrap();
    document.picture(document.page_ids().unwrap()[0], &retainpdf_render::picturing()).unwrap()
}
