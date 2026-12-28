//! ACP 的内容块 → 模型消息的片段（OpenAI Chat 的写法）。
use crate::py::{self, strip, Py};
use crate::wire::{is_type, text_part};
use crate::Result;
use retainpdf_json::{object, Value};

const IMAGE_MIME_TYPES: [&str; 4] = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/// 不认识的块跳过。
pub(crate) fn prompt_to_content(prompt: &[Value]) -> Result<Vec<Value>> {
    let mut parts = Vec::new();
    for block in prompt.iter().filter(|block| block.as_object().is_some()) {
        match block["type"].as_str() {
            Some("text") => {
                let text = block.text("text")?;
                if !strip(&text).is_empty() {
                    parts.push(text_part(&*text));
                }
            }
            Some("image") => {
                let mime = block["mimeType"].as_str().filter(|mime| IMAGE_MIME_TYPES.contains(mime));
                if let Some(mime) = mime.filter(|_| py::truthy(&block["data"])) {
                    let url = format!("data:{mime};base64,{}", py::str(&block["data"]));
                    parts.push(object! { "type" => "image_url", "image_url" => object! { "url" => url } });
                }
            }
            Some("resource") if block["resource"].as_object().is_some() => {
                let resource = &block["resource"];
                let text = resource.text("text")?;
                if !strip(&text).is_empty() {
                    let uri = resource.text("uri")?;
                    let uri = if uri.is_empty() { "资料".into() } else { uri };
                    parts.push(text_part(format!("【附：{uri}】\n{text}")));
                }
            }
            Some("resource_link") if py::truthy(&block["uri"]) => {
                let label = if py::truthy(&block["title"]) { block.text("title")? } else { block.text("name")? };
                parts.push(text_part(format!("【引用：{label} {}】", py::str(&block["uri"])).replace("  ", " ")));
            }
            _ => {}
        }
    }
    Ok(parts)
}

pub(crate) fn text_only(parts: &[Value]) -> String {
    let texts: Vec<&str> = parts.iter().filter(|part| is_type(part, "text")).filter_map(|part| part["text"].as_str()).collect();
    texts.join("\n\n")
}
