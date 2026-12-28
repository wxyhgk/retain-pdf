//! 失败的上游信息 `{provider, http_status, code}`：哪家服务商（错误码目录里的编号）、HTTP 状态、服务商自己的错误码。
//! 前端拿它查错误码目录（`GET /api/v1/providers/error-codes`）。
use crate::error::{is_http_status, ErrorInfo};
use crate::url::hostname;
use crate::Result;
use retainpdf_json::{object, Value};
use retainpdf_py::{int, str_or_empty, strip};
use std::collections::VecDeque;

pub const CUSTOM_VENDOR: &str = "custom";

/// 和错误码目录里各服务商的 hosts 一致；子域名也算。
const VENDOR_HOSTS: [(&str, &str); 8] = [
    ("api.openai.com", "openai"),
    ("api.anthropic.com", "anthropic"),
    ("api.deepseek.com", "deepseek"),
    ("open.bigmodel.cn", "zhipu"),
    ("api.z.ai", "zhipu"),
    ("dashscope.aliyuncs.com", "qwen"),
    ("dashscope-intl.aliyuncs.com", "qwen"),
    ("opencode.ai", "opencode"),
];

pub(crate) fn vendor_for_host(host: &str) -> Option<&'static str> {
    let is_under = |known: &str| host.strip_suffix(known).is_some_and(|rest| rest.is_empty() || rest.ends_with('.'));
    VENDOR_HOSTS.iter().find(|(known, _)| is_under(known)).map(|(_, vendor)| *vendor)
}

/// 翻译接口地址 → 服务商编号；认不出是 `custom`，没有主机名是空串。地址写坏了（方括号不配对）报 `ValueError`。
pub fn llm_vendor_for_url(url: &str) -> Result<&'static str> {
    let url = strip(url);
    let host = if url.contains("://") { hostname(url)? } else { hostname(&format!("https://{url}"))? };
    let host = strip(&host);
    Ok(if host.is_empty() { "" } else { vendor_for_host(host).unwrap_or(CUSTOM_VENDOR) })
}

/// 去掉两头空白的错误码。Paddle、MinerU 的 `0` 是成功，不算。
pub(crate) fn plain_code(code: &str) -> &str {
    match strip(code) {
        "0" => "",
        code => code,
    }
}

fn code_text(value: &Value) -> Option<String> {
    let is_code = !value.is_null() && value.as_bool().is_none() && value.as_object().is_none() && value.as_array().is_none();
    let text = is_code.then(|| retainpdf_py::str(value))?;
    Some(plain_code(&text)).filter(|code| !code.is_empty()).map(str::to_owned)
}

/// 响应体里服务商自己的错误码，没有是空串。
///
/// - `error` 是对象：Anthropic 的 `error.details.error_code` → `error.code` → `error.type`；
/// - 再看顶层：`code` → `errorCode`（Paddle 同步接口）→ `error_code`。
pub fn provider_error_code(body: &Value) -> String {
    let error = &body["error"];
    let places = [
        &error["details"]["error_code"],
        &error["code"],
        &error["type"],
        &body["code"],
        &body["errorCode"],
        &body["error_code"],
    ];
    places.into_iter().find_map(code_text).unwrap_or_default()
}

/// 一段文字里 `response_body=` 后面那份 JSON 的错误码（翻译请求层把响应体写进报错文字里）。
pub fn response_body_code(text: &str) -> String {
    let body = text.split_once("response_body=").map(|(_, rest)| rest.trim_start_matches(retainpdf_py::is_space));
    let body = body.filter(|body| body.starts_with('{')).and_then(|body| retainpdf_json::parse_prefix(body).ok());
    body.map(|(body, _)| provider_error_code(&body)).unwrap_or_default()
}

#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct Upstream {
    /// 空的是不知道。
    pub provider: String,
    pub http_status: Option<i64>,
    /// 空的是没有。
    pub code: String,
}

impl Upstream {
    pub fn to_json(&self) -> Value {
        let optional = |text: &str| (!text.is_empty()).then(|| text.to_owned());
        object! {
            "provider" => optional(&self.provider),
            "http_status" => self.http_status,
            "code" => optional(&self.code),
        }
    }

    pub(crate) fn from_json(value: &Value) -> Self {
        let status = Some(&value["http_status"]).filter(|status| status.as_bool().is_none());
        Self {
            provider: strip(&str_or_empty(&value["provider"])).into(),
            http_status: status.and_then(|status| int(status).ok()?.as_i64()).filter(is_http_status),
            code: code_text(&value["code"]).unwrap_or_default(),
        }
    }
}

/// 从错误和明确接上的原因（`cause`、`upstream_error`，最多 8 层，外层先）里读；状态和错误码都读不出是 `None`。
///
/// 服务商依次看：写明的 `upstream_provider` → `context_provider`（当前的 OCR 服务商；GLM-OCR 的地址也是智谱的，
/// 不能按地址认）→ 响应的请求地址。
pub fn upstream_info(error: &ErrorInfo, context_provider: &str) -> Option<Upstream> {
    let mut found = Upstream::default();
    let mut vendor = "";
    let mut pending = VecDeque::from([error]);
    for _ in 0..8 {
        let Some(error) = pending.pop_front() else { break };
        let or = |code: &mut String, other: &str| {
            if code.is_empty() {
                *code = plain_code(other).into();
            }
        };
        if found.provider.is_empty() {
            found.provider = strip(&error.upstream_provider).into();
        }
        let status = |status: Option<i64>| status.filter(is_http_status);
        found.http_status = found.http_status.or(status(error.upstream_http_status)).or(status(error.status_code));
        or(&mut found.code, &error.upstream_code);
        or(&mut found.code, &error.provider_code);
        for response in [&error.response, &error.last_response].into_iter().flatten() {
            found.http_status = found.http_status.or(status(response.status));
            if found.code.is_empty() {
                found.code = retainpdf_json::parse(&response.body).map_or_else(|_| String::new(), |body| provider_error_code(&body));
            }
            if vendor.is_empty() {
                vendor = llm_vendor_for_url(&response.url).unwrap_or_default();
            }
        }
        pending.extend([&error.cause, &error.upstream_error].into_iter().flatten().map(|error| &**error));
    }
    if found.http_status.is_none() && found.code.is_empty() {
        return None;
    }
    if found.provider.is_empty() {
        found.provider = [strip(context_provider), vendor].into_iter().find(|name| !name.is_empty()).unwrap_or("").into();
    }
    Some(found)
}
