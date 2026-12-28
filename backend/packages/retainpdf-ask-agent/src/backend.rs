//! 调 RetainPDF 后端自己的接口。
use crate::http::{Cancel, Http, Request};
use crate::py::{self, Py};
use crate::text::Url;
use crate::{Error, Result};
use retainpdf_json::{to_string, Style, Value};
use std::sync::Arc;
use std::time::Duration;

/// 状态码、`Content-Type`、内容。
pub type Reply = (u16, String, Vec<u8>);

/// 发一个请求：方法、路径、请求体、超时秒数。换成假的就能测。
pub type Call = Arc<dyn Fn(&'static str, &str, Option<&Value>, u64) -> Result<Reply> + Send + Sync>;

/// `headers` 在 `X-API-Key` 之外另加。
pub(crate) fn call(http: Arc<dyn Http>, base_url: &str, api_key: &str, headers: Vec<(&'static str, String)>) -> Call {
    let base_url = base_url.trim_end_matches('/').to_owned();
    let headers: Vec<_> = [("X-API-Key", api_key.to_owned())].into_iter().chain(headers).collect();
    Arc::new(move |method, path, body, seconds| {
        let mut headers = headers.clone();
        if body.is_some() {
            headers.push(("Content-Type", "application/json".into()));
        }
        let timeout = Duration::from_secs(seconds);
        let request = Request {
            method,
            url: format!("{base_url}{path}"),
            headers,
            body: body.map(|body| to_string(body, &Style::utf8(None)).into_bytes()),
            connect_timeout: timeout,
            read_timeout: timeout,
            direct: true,
        };
        let mut response = http.send(&request, &Cancel::new()).map_err(|failure| failure.of_backend())?;
        let body = response.read_all().map_err(|failure| failure.of_backend())?;
        Ok((response.status, std::mem::take(&mut response.content_type), body))
    })
}

pub(crate) fn is_url(base_url: &str) -> bool {
    Url::parse(base_url).is_ok_and(|url| url.is_http())
}

/// `^[A-Za-z0-9_.:-]{1,200}$`；`$` 允许最后有一个换行。
pub(crate) fn is_id(text: &str) -> bool {
    let text = text.strip_suffix('\n').unwrap_or(text);
    (1..=200).contains(&text.len()) && text.bytes().all(|byte| byte.is_ascii_alphanumeric() || b"_.:-".contains(&byte))
}

/// `json.loads(body.decode("utf-8"))`
pub(crate) fn json(body: &[u8]) -> Result<Value> {
    let text = std::str::from_utf8(body).map_err(|error| Error::new("UnicodeDecodeError", error.to_string()))?;
    Ok(retainpdf_json::parse(text)?)
}

/// `HTTP 404：没有这本书（not_found）`
pub(crate) fn problem(status: u16, body: &[u8]) -> Result<String> {
    let Ok(payload) = json(body) else { return Ok(format!("HTTP {status}")) };
    if !matches!(payload, Value::Object(_)) {
        return Ok(format!("HTTP {status}："));
    }
    let reason = payload.child("error")?.child("details")?.text("reason")?.into_owned();
    let reason = if reason.is_empty() { reason } else { format!("（{reason}）") };
    Ok(format!("HTTP {status}：{}{reason}", payload.text("message")?))
}

/// `{code, message, data}` 里的 data；没成是一句说明。
pub(crate) fn data(status: u16, body: &[u8]) -> Result<std::result::Result<Value, String>> {
    match json(body) {
        Ok(Value::Object(mut payload)) if (200..300).contains(&status) => {
            Ok(Ok(payload.get_mut("data").map(Value::take).unwrap_or(Value::Null)))
        }
        _ => problem(status, body).map(Err),
    }
}

/// `isinstance(value, int)`：布尔也算；超出范围的按最大的算。
pub(crate) fn int(value: &Value) -> Option<i64> {
    match value {
        Value::Bool(value) => Some((*value).into()),
        value if py::is_int(value) => Some(value.as_i64().unwrap_or(i64::MAX)),
        _ => None,
    }
}

/// 不算布尔的整数。
pub(crate) fn strict_int(value: &Value) -> Option<i64> {
    int(value).filter(|_| !matches!(value, Value::Bool(_)))
}
