//! 发 HTTP 请求的接口，提问 agent 和翻译的模型请求层共用。实现方只管连接、TLS、代理、超时；
//! 状态码、正文怎么读由用它的包定。真的实现在 `retainpdf-http` 的 `ModelHttp`。
//!
//! 失败的说法照 Python：模型请求是 `requests` 的（[`Failure::of_model`]），后端请求是 `urllib` 的（[`Failure::of_backend`]）。
//! 报错文字会给用户看，也有代码按里面的词分类，不能随便改。
#![forbid(unsafe_code)]

pub mod blocking;
mod url;

pub use url::{hostname, Url};

use retainpdf_py::{str_repr, Error};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::Duration;

/// 叫停的标记，克隆出来的是同一个。
#[derive(Clone, Debug, Default)]
pub struct Cancel(Arc<AtomicBool>);

impl Cancel {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn set(&self) {
        self.0.store(true, Ordering::SeqCst);
    }

    pub fn is_set(&self) -> bool {
        self.0.load(Ordering::SeqCst)
    }
}

#[derive(Clone, Debug)]
pub struct Request {
    pub method: &'static str,
    pub url: String,
    /// 值按 Latin-1 发，一个字一个字节，和 `requests` 一样。
    pub headers: Vec<(&'static str, String)>,
    pub body: Option<Vec<u8>>,
    pub connect_timeout: Duration,
    /// 等回应头、等下一段内容各自最多多久；不是整个请求的。
    pub read_timeout: Duration,
    /// 不走代理。
    pub direct: bool,
}

pub struct Response {
    pub status: u16,
    /// 状态行里的说明，如 `Too Many Requests`；没有是空串。
    pub reason: String,
    /// 跳转之后的地址。
    pub url: String,
    pub headers: Vec<(String, String)>,
    pub body: Box<dyn Body>,
}

/// 回应的内容，来一段给一段。丢掉它就断开连接。
pub trait Body: Send {
    /// `None` 是收完了。
    fn next(&mut self) -> Result<Option<Vec<u8>>, Failure>;
}

pub trait Http: Send + Sync {
    /// 等到回应头就返回，4xx、5xx 也是正常返回。`cancel` 立起来以后，等待中的这一步和之后的读都要尽快回 [`Failure::Cancelled`]。
    ///
    /// 重定向只跟同一台主机的，请求头里带着密钥。
    fn send(&self, request: &Request, cancel: &Cancel) -> Result<Response, Failure>;
}

/// 请求没成的原因；文字是系统给的那句，如 `[Errno 61] Connection refused`。
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Failure {
    Cancelled,
    Dns(String),
    Connect(String),
    Tls(String),
    ConnectTimeout,
    ReadTimeout,
    /// 一个字节没回就断了。
    Disconnected,
    /// 回到一半断了。
    Broken(String),
    Other(String),
}

impl Failure {
    /// 模型请求的报错，照 Python `requests` 的说法（去掉了里面的内存地址）。`streaming`：已经在收内容了。
    pub fn of_model(self, request: &Request, streaming: bool) -> Error {
        let url = Url::parse(&request.url).ok();
        let https = url.as_ref().is_some_and(|url| url.scheme == "https");
        let host = url.as_ref().map(Url::host).unwrap_or_default();
        let port = url.as_ref().and_then(|url| url.port().ok()?).unwrap_or(if https { 443 } else { 80 });
        let path = request.url.split_once("://").and_then(|(_, rest)| rest.find('/').map(|at| &rest[at..])).unwrap_or("/");
        let pool = format!("HTTP{}ConnectionPool(host={}, port={port})", if https { "S" } else { "" }, str_repr(&host));
        let retries = |cause: String| format!("{pool}: Max retries exceeded with url: {path} (Caused by {cause})");
        let named = |name: &str, text: String| retries(format!("{name}({})", str_repr(&text)));
        match self {
            Self::Cancelled => Error::new("ConnectionError", "cancelled"),
            Self::Dns(text) => {
                Error::new("ConnectionError", named("NameResolutionError", format!("Failed to resolve '{host}' ({text})")))
            }
            Self::Connect(text) => Error::new(
                "ConnectionError",
                named("NewConnectionError", format!("Failed to establish a new connection: {text}")),
            ),
            Self::Tls(text) => Error::new("SSLError", named("SSLError", text)),
            Self::ConnectTimeout => {
                let seconds = request.connect_timeout.as_secs();
                let text = format!("Connection to {host} timed out. (connect timeout={seconds})");
                Error::new("ConnectTimeout", named("ConnectTimeoutError", text))
            }
            Self::ReadTimeout if streaming => Error::new("ConnectionError", format!("{pool}: Read timed out.")),
            Self::ReadTimeout => {
                let seconds = request.read_timeout.as_secs();
                Error::new("ReadTimeout", format!("{pool}: Read timed out. (read timeout={seconds})"))
            }
            Self::Disconnected => Error::new(
                "ConnectionError",
                "('Connection aborted.', RemoteDisconnected('Remote end closed connection without response'))",
            ),
            Self::Broken(text) => Error::new("ChunkedEncodingError", text),
            Self::Other(text) => Error::new("ConnectionError", text),
        }
    }

    /// 后端请求的报错，照 Python `urllib` 的说法。
    pub fn of_backend(self) -> Error {
        match self {
            Self::Cancelled => Error::new("OSError", "cancelled"),
            Self::Dns(text) | Self::Connect(text) | Self::Tls(text) | Self::Other(text) => {
                Error::new("URLError", format!("<urlopen error {text}>"))
            }
            Self::ConnectTimeout => Error::new("URLError", "<urlopen error timed out>"),
            Self::ReadTimeout => Error::new("TimeoutError", "timed out"),
            Self::Disconnected => Error::new("RemoteDisconnected", "Remote end closed connection without response"),
            Self::Broken(text) => Error::new("IncompleteRead", text),
        }
    }
}

impl Response {
    /// 只有 `Content-Type` 的回应，测试里的假服务用。
    pub fn new(status: u16, content_type: &str, body: Box<dyn Body>) -> Self {
        let headers = vec![("Content-Type".to_owned(), content_type.to_owned())];
        Self { status, reason: String::new(), url: String::new(), headers, body }
    }

    /// 不分大小写；没有是空串。
    pub fn header(&self, name: &str) -> &str {
        self.headers.iter().find(|(key, _)| key.eq_ignore_ascii_case(name)).map_or("", |(_, value)| value)
    }

    pub fn read_all(&mut self) -> Result<Vec<u8>, Failure> {
        let mut out = Vec::new();
        while let Some(chunk) = self.body.next()? {
            out.extend(chunk);
        }
        Ok(out)
    }
}

/// 正文按哪种编码读，和 `requests` 一样：写了字符集的照它；没写的，`text/*` 按 Latin-1，别的按 UTF-8。
/// 只认 UTF-8 和 Latin-1，写了别的也按 UTF-8。
pub fn decode(content_type: &str, body: &[u8]) -> String {
    let content_type = content_type.to_lowercase();
    let charset = content_type.split_once("charset=").map(|(_, rest)| rest.split(';').next().unwrap_or("").trim_matches([' ', '"', '\'']));
    match charset {
        Some("iso-8859-1" | "latin-1" | "latin1") => body.iter().copied().map(char::from).collect(),
        None if content_type.contains("text") => body.iter().copied().map(char::from).collect(),
        _ => String::from_utf8_lossy(body).into_owned(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn text_without_a_charset_is_latin1() {
        let body = "é".as_bytes();
        assert_eq!(decode("text/plain", body), "Ã©");
        assert_eq!(decode("text/event-stream; charset=utf-8", body), "é");
        assert_eq!(decode("application/json", body), "é");
    }
}
