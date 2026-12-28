//! AI 控制树：读书、记忆的工具都转给后端的 `/ai/control/*`，书由控制会话的令牌定。接口见 `docs/api/16-AI/03-AI控制树.md`。
//! 「材料先给」还是 [`BookTools`] 做；`overview` 换成控制树的 `/book/overview`，它知道原文共几页、识别过哪几页。
use crate::backend::{self, data, Call};
use crate::http::Http;
use crate::py::{self, strip, Py};
use crate::text::base64;
use crate::tools::{image_mime, not_ready, BookTools, Prefetch, ToolResult, Tools, MAX_IMAGE_BYTES};
use crate::Result;
use retainpdf_json::{object, Value};
use std::sync::{Arc, OnceLock};

const CONTROL_TOOLS: [&str; 4] = ["control_list", "control_read", "control_invoke", "control_write"];
const TIMEOUT: u64 = 60;
/// 改译文要等用户点，后端最多等 10 分钟。
const INVOKE_TIMEOUT: u64 = 11 * 60;
const IMAGE_TIMEOUT: u64 = 90;

/// 一条控制会话。
pub struct ControlClient {
    http: Call,
    /// 后端报的工具定义。
    tools: Vec<Value>,
}

impl ControlClient {
    /// 取不到工具定义（后端太旧、没开）是 `None`。
    pub(crate) fn new(http: Call) -> Option<Self> {
        let (status, _, raw) = http("GET", "/api/v1/ai/control/tools", None, TIMEOUT).ok()?;
        let data = data(status, &raw).ok()?.ok()?;
        let tools: Vec<Value> = data["tools"].as_array()?.iter().filter(|tool| py::truthy(&tool["name"])).cloned().collect();
        (!tools.is_empty()).then_some(Self { http, tools })
    }

    /// 没有令牌、后端地址是 `None`。
    pub(crate) fn connect(http: Arc<dyn Http>, base_url: &str, api_key: &str, token: &str) -> Option<Self> {
        if token.is_empty() || base_url.is_empty() {
            return None;
        }
        let headers = vec![("X-RetainPDF-Control-Session", token.to_owned()), ("Accept", "*/*".into())];
        Self::new(backend::call(http, base_url, api_key, headers))
    }

    fn tool(&self, name: &str) -> Option<&Value> {
        self.tools.iter().find(|tool| tool["name"].as_str() == Some(name))
    }

    pub(crate) fn specs(&self, names: &[&str]) -> Result<Vec<Value>> {
        let wanted = self.tools.iter().filter(|tool| tool["name"].as_str().is_some_and(|name| names.contains(&name)));
        let spec = |tool: &Value| {
            let schema = if py::truthy(&tool["input_schema"]) { tool["input_schema"].clone() } else { object! { "type" => "object" } };
            let description = if py::truthy(&tool["description"]) { tool["description"].clone() } else { "".into() };
            Ok(object! { "name" => tool["name"].clone(), "description" => description, "parameters" => schema })
        };
        wanted.map(spec).collect()
    }

    /// `page` 是这一问的页码，记进出处。
    pub(crate) fn call(&self, name: &str, arguments: &Value, page: Option<&Value>) -> Result<ToolResult> {
        let Some(tool) = self.tool(name) else { return Ok(ToolResult::error(format!("没有工具 {name}"))) };
        let argument = |key: &str| arguments.field(key).cloned();
        let (action, mut body) = if py::truthy(&tool["invokes"]) {
            ("invoke", object! { "id" => tool["invokes"].clone(), "args" => arguments.clone() })
        } else {
            match name {
                "control_invoke" => ("invoke", object! { "id" => argument("id")?, "args" => arguments.child("args")?.clone() }),
                "control_write" => ("write", object! { "path" => argument("path")?, "value" => argument("value")? }),
                _ => (name.strip_prefix("control_").unwrap_or(name), object! { "path" => argument("path")? }),
            }
        };
        let invoke = action.ends_with("invoke");
        if let Some(page) = page.filter(|page| invoke && py::truthy(page)) {
            body.set("turn", object! { "page" => page.clone() })?;
        }
        let timeout = if invoke { INVOKE_TIMEOUT } else { TIMEOUT };
        let (status, _, raw) = match (self.http)("POST", &format!("/api/v1/ai/control/{action}"), Some(&body), timeout) {
            Ok(reply) => reply,
            Err(error) if error.is_os() => return Ok(ToolResult::error(format!("连不上 RetainPDF 后端：{error}"))),
            Err(error) => return Err(error),
        };
        let data = match reply(status, &raw)? {
            Ok(data) if data.as_object().is_some() => data,
            Ok(_) => return Ok(ToolResult::error("控制树没有回结果：后端回的不对")),
            Err(problem) => return Ok(ToolResult::error(format!("控制树没有回结果：{problem}"))),
        };
        let result = ToolResult {
            text: data.text("text")?.into_owned(),
            is_error: py::truthy(&data["is_error"]),
            summary: data.text("summary")?.into_owned(),
            title: data.text("title")?.into_owned(),
            meta: data["meta"].as_object().cloned().unwrap_or_default(),
            images: Vec::new(),
        };
        let image = &data["image"];
        if !py::truthy(&image["path"]) {
            return Ok(result);
        }
        let mime = image.text("mime")?;
        self.with_image(result, &image.text("path")?, if mime.is_empty() { "image/jpeg" } else { &mime })
    }

    fn with_image(&self, mut result: ToolResult, path: &str, mime: &str) -> Result<ToolResult> {
        let refuse = |text: String| Ok(ToolResult::error(text));
        let (status, content_type, raw) = match (self.http)("GET", path, None, IMAGE_TIMEOUT) {
            Ok(reply) => reply,
            Err(error) if error.is_os() => return refuse(format!("取不到这一页的图：{error}")),
            Err(error) => return Err(error),
        };
        if status != 200 {
            return refuse(format!("取不到这一页的图（HTTP {status}）{}", not_ready(&raw)));
        }
        let mime = image_mime(&content_type, mime);
        if !mime.starts_with("image/") {
            return refuse(format!("取不到这一页的图：后端回的不是图片（{mime}）"));
        }
        if raw.len() > MAX_IMAGE_BYTES {
            return refuse(format!("这一页的图太大（{} KB），没有给你看；用 read_pages 读文字。", raw.len() / 1024));
        }
        result.images = vec![(mime, base64(&raw))];
        Ok(result)
    }
}

/// `{code, message, data}` 里的 data；没成是一句说明，令牌作废的多说一句。
fn reply(status: u16, raw: &[u8]) -> Result<std::result::Result<Value, String>> {
    if (200..300).contains(&status) {
        return data(status, raw);
    }
    let Ok(payload) = backend::json(raw) else { return Ok(Err(format!("HTTP {status}"))) };
    let message = if payload.as_object().is_some() { payload.text("message")? } else { "".into() };
    let hint = if status == 401 { "（这次会话的令牌作废了：连接断过，重开提问窗）" } else { "" };
    Ok(Err(format!("HTTP {status}：{message}{hint}")))
}

/// 四个控制工具，有书时再加读书的三个快捷方式。
pub(crate) struct ControlBook {
    control: Arc<ControlClient>,
    book: Option<BookTools>,
    overview: OnceLock<String>,
}

impl ControlBook {
    pub fn new(control: Arc<ControlClient>, book: Option<BookTools>) -> Self {
        // 控制树读书的原文按句标号，附带的上下文也一样标，出处写法一致
        if let Some(book) = &book {
            book.use_sentences();
        }
        Self { control, book, overview: OnceLock::new() }
    }
}

impl Tools for ControlBook {
    fn specs(&self) -> Vec<Value> {
        let shortcuts: &[&str] = if self.book.is_some() { &["read_pages", "search_book", "view_page"] } else { &[] };
        self.control.specs(&[&CONTROL_TOOLS, shortcuts].concat()).unwrap_or_default()
    }

    fn describe(&self, name: &str, arguments: &Value) -> Result<(String, String)> {
        let kind = self.control.tool(name).map(|tool| tool.text("kind")).transpose()?.unwrap_or_default();
        let kind = if kind.is_empty() { "other".into() } else { kind.into_owned() };
        if let Some(book) = self.book.as_ref().filter(|_| !CONTROL_TOOLS.contains(&name)) {
            return Ok((book.describe(name, arguments)?.0, kind));
        }
        let path = arguments.text("path")?;
        let title = match name {
            "control_list" => format!("看能做什么：{}", if path.is_empty() { "/" } else { &path }),
            "control_read" => format!("读 {path}"),
            "control_invoke" => format!("调 {}", arguments.text("id")?),
            _ => format!("改 {path}"),
        };
        Ok((title, kind))
    }

    fn run(&self, name: &str, arguments: &Value) -> Result<ToolResult> {
        self.control.call(name, arguments, None)
    }

    fn warm(&self) {
        if let Some(book) = &self.book {
            book.warm();
        }
    }

    fn carries_text(&self, texts: &[String], meta: &Value) -> Result<bool> {
        self.book.as_ref().map_or(Ok(false), |book| book.carries_text(texts, meta))
    }

    fn prefetch(&self, texts: &[String], meta: &Value) -> Result<Option<Prefetch>> {
        self.book.as_ref().map_or(Ok(None), |book| book.prefetch(texts, meta))
    }

    fn background(&self, texts: &[String], meta: &Value) -> Result<Option<Prefetch>> {
        self.book.as_ref().map_or(Ok(None), |book| book.background(texts, meta))
    }

    fn overview(&self) -> String {
        let Some(book) = &self.book else { return String::new() };
        if let Some(overview) = self.overview.get() {
            return overview.clone();
        }
        // 取不到用本地拼的，下次再试
        match self.control.call("control_read", &object! { "path" => "/book/overview" }, None) {
            Ok(result) if !result.is_error && !strip(&result.text).is_empty() => self.overview.get_or_init(|| result.text).clone(),
            _ => book.overview(),
        }
    }
}
