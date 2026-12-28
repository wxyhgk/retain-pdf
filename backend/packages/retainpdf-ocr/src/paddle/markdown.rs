//! Paddle 逐页给的 Markdown 合成 `md/full.md`，图片放到 `md/images/page-<页>/` 下。
use crate::encode::from_base64;
use super::api;
use crate::http::{Broken, Reach, Request};
use crate::retry::{loggable_url, send, Retry};
use crate::{runtime, Error, Job, Result};
use retainpdf_json::Value;
use retainpdf_py::{str_or_empty, strip, truthy};
use retainpdf_regex::{regex, Match, Regex};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_stage_base::events::Event;
use std::path::{Component, Path, PathBuf};
use std::time::Duration;

fn img_src() -> &'static Regex {
    regex!(r#"(?i)(<img\b[^>]*\bsrc=["'])([^"']+)(["'])"#)
}

fn markdown_src() -> &'static Regex {
    regex!(r#"(!\[[^\]\n]*\]\(\s*<?)([^\s)>]+)(>?\s*(?:["'][^"']*["']\s*)?\))"#)
}

fn sub(regex: &Regex, text: &str, replace: impl FnMut(&Match) -> String) -> Result<String> {
    regex.sub_with(text, 0, replace).map_err(|error| runtime(error.to_string()))
}

fn has_page_prefix(path: &str) -> bool {
    let number = path.strip_prefix("page-").map(|rest| rest.split('/').next().unwrap_or_default());
    number.is_some_and(|number| !number.is_empty() && number.bytes().all(|byte| byte.is_ascii_digit()))
}

/// 去掉多余的 `/` 和 `.`。
fn tidy(path: &str) -> String {
    let parts: Vec<_> = path.split('/').filter(|part| !matches!(*part, "" | ".")).collect();
    parts.join("/")
}

fn relative(path: &str) -> String {
    strip(path).trim_start_matches('/').replace('\\', "/")
}

fn with_page(path: &str, page: usize) -> String {
    if has_page_prefix(path) { tidy(path) } else { tidy(&format!("page-{page}/{path}")) }
}

/// 正文里的图片地址换成相对 `md/` 的。
fn local_src(src: &str, page: usize) -> String {
    let src = strip(src).replace('\\', "/");
    if src.is_empty() || ["http://", "https://", "data:"].iter().any(|scheme| src.starts_with(scheme)) {
        return src;
    }
    let src = src.trim_start_matches('/');
    if src.starts_with("images/") { src.into() } else { format!("images/{}", with_page(src, page)) }
}

/// `<img …>` 里的属性换成 `![alt](src)`；没有地址的不动。
fn image(attributes: &str) -> String {
    let (mut src, mut alt) = (String::new(), "Image".to_owned());
    let attribute = regex!(r#"([A-Za-z_:][-A-Za-z0-9_:.]*)\s*=\s*["']([^"']*)["']"#);
    for found in attribute.finditer(attributes).flatten() {
        let value = strip(found.group(2).unwrap_or_default()).to_owned();
        match &*found.group(1).unwrap_or_default().to_lowercase() {
            "src" => src = value,
            "alt" => alt = value,
            _ => {}
        }
    }
    if src.is_empty() {
        return format!("<img{attributes}>");
    }
    let alt = if alt.is_empty() { "Image".into() } else { alt.replace('[', "\\[").replace(']', "\\]") };
    format!("![{alt}]({src})")
}

fn with_local_images(text: &str, page: usize) -> Result<String> {
    let part = |found: &Match, at: usize| found.group(at).unwrap_or_default().to_owned();
    let local = |found: &Match| format!("{}{}{}", part(found, 1), local_src(&part(found, 2), page), part(found, 3));
    let text = sub(img_src(), text, local)?;
    let text = sub(markdown_src(), &text, local)?;
    let img = regex!(r"(?i)<img\b([^>]*)>");
    let centered = regex!(r#"(?i)<div\s+style=["']text-align:\s*center;?["']\s*>\s*<img\b([^>]*)>\s*</div>"#);
    let text = sub(centered, &text, |found| image(&part(found, 1)))?;
    sub(img, &text, |found| image(&part(found, 1)))
}

/// 图片放在 `md/images/` 下哪里：正文里已经带页号地引用了它，就照那个地址。
fn target(key: &str, text: &str, page: usize) -> String {
    if has_page_prefix(key) {
        return tidy(key);
    }
    let sources = img_src().finditer(text).chain(markdown_src().finditer(text)).flatten();
    let mut sources = sources.map(|found| relative(found.group(2).unwrap_or_default()));
    let used = sources.find(|src| has_page_prefix(src) && src.ends_with(key));
    used.map_or_else(|| with_page(key, page), |src| tidy(&src))
}

/// 每段都是普通的名字，拼起来还在 `md/images/` 里。名字是服务商给的，不能信。
fn stays_inside(target: &str) -> bool {
    !target.is_empty()
        && !target.contains('\0')
        && Path::new(target).components().all(|part| matches!(part, Component::Normal(_)))
}

/// 图片给的是链接、`data:` 地址或者 base64；`None` 是地址不许连。
fn fetch(job: &Job, payload: &Value) -> Result<Option<Vec<u8>>> {
    let payload = str_or_empty(payload);
    let url = strip(&payload);
    if url.is_empty() {
        return Err(runtime("empty markdown image payload"));
    }
    if !url.starts_with("data:") && url.contains("://") {
        let reach = Reach::PublicOr(api::base_url(job));
        let timeout = Duration::from_secs(300);
        let request = Request { method: "GET", url, headers: &[], body: &[], timeout, reach };
        let reply = send(job, &request, &Retry::download("Paddle markdown image"));
        return match reply {
            Err(error) if error.kind == Broken::REFUSED.kind => Ok(None),
            reply => Ok(Some(reply.map_err(|error| failed_download("Paddle markdown image", url, error))?.body)),
        };
    }
    let encoded = Some(url).filter(|url| url.starts_with("data:")).and_then(|url| url.split_once(','));
    Ok(Some(from_base64(encoded.map_or(url, |(_, encoded)| encoded))?))
}

/// 重试用完的换成说清下载什么的；地址多半带签名，不写全。
pub fn failed_download(what: &str, url: &str, error: Error) -> Error {
    if !matches!(&*error.kind, "RetainNetworkError" | "RetainRateLimitError") {
        return error;
    }
    let message = format!("download {what} failed: {}: {}", loggable_url(url), error.message);
    ErrorInfo { cause: Some(error), ..ErrorInfo::new("RuntimeError", message) }.into()
}

/// 什么都没有就不写，返回 `None`。
pub fn materialize(job: &Job, payload: &Value) -> Result<Option<PathBuf>> {
    let mut texts = Vec::new();
    let mut wrote = false;
    let mut refused = 0;
    for (at, result) in payload["layoutParsingResults"].as_array().unwrap_or_default().iter().enumerate() {
        let (page, markdown) = (at + 1, &result["markdown"]);
        let mut text = str_or_empty(&markdown["text"]).into_owned();
        if strip(&text).is_empty() && !truthy(&markdown["images"]) {
            continue;
        }
        for (key, image) in markdown["images"].as_object().into_iter().flat_map(|images| images.iter()) {
            let key = relative(key);
            if key.is_empty() {
                continue;
            }
            let target = target(&key, &text, page);
            if !stays_inside(&target) {
                refused += 1;
                job.log.say(&format!("paddle: page {page} image skipped: its name points outside md/images"));
                continue;
            }
            let Some(bytes) = fetch(job, image)? else {
                refused += 1;
                let host = str_or_empty(image);
                let host = loggable_url(strip(&host));
                job.log.say(&format!("paddle: page {page} image skipped: {host} is not a public http(s) address"));
                continue;
            };
            let path = job.dirs.images().join(&target);
            let os = |path: &std::path::Path, error: std::io::Error| retainpdf_py::Error::os(&error, path);
            if let Some(dir) = path.parent() {
                std::fs::create_dir_all(dir).map_err(|error| os(dir, error))?;
            }
            std::fs::write(&path, bytes).map_err(|error| os(&path, error))?;
            // 正文里已经带着页号引用的，不用再换
            let is_alias = target != key && has_page_prefix(&target) && target.ends_with(&key);
            if !is_alias {
                text = text.replace(&key, &format!("images/{target}"));
            }
            wrote = true;
        }
        let text = strip(&with_local_images(&text, page)?).to_owned();
        if !text.is_empty() {
            texts.push(text);
            wrote = true;
        }
    }
    if refused > 0 {
        let message = &format!("PaddleOCR 有 {refused} 张图没有保存：图片的名字或地址不安全");
        job.events.stage_progress(Event {
            stage: "ocr_processing",
            substage: "paddle",
            message,
            stage_detail: message,
            provider: "paddle",
            ..Event::default()
        })?;
    }
    if !wrote {
        return Ok(None);
    }
    let path = job.dirs.markdown();
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir).map_err(|error| retainpdf_py::Error::os(&error, dir))?;
    }
    let text = format!("{}\n", strip(&texts.join("\n\n")));
    std::fs::write(&path, text).map_err(|error| retainpdf_py::Error::os(&error, &path))?;
    Ok(Some(path))
}
