//! 发 HTTP 请求的接口。实现方只管连接、TLS、代理、超时；状态码、正文怎么读都在这个包里。
use crate::text::Url;
use crate::{py, Error};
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
    pub headers: Vec<(&'static str, String)>,
    pub body: Option<Vec<u8>>,
    pub connect_timeout: Duration,
    /// 等回应头、等下一段内容各自最多多久；不是整个请求的。
    pub read_timeout: Duration,
    /// 后端在本机：不走代理。
    pub direct: bool,
}

pub struct Response {
    pub status: u16,
    /// `Content-Type` 原文，没有是空串。
    pub content_type: String,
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
    pub(crate) fn of_model(self, request: &Request, streaming: bool) -> Error {
        let url = Url::parse(&request.url).ok();
        let https = url.as_ref().is_some_and(|url| url.scheme == "https");
        let host = url.as_ref().map(Url::host).unwrap_or_default();
        let port = url.as_ref().and_then(|url| url.port().ok()?).unwrap_or(if https { 443 } else { 80 });
        let path = request.url.split_once("://").and_then(|(_, rest)| rest.find('/').map(|at| &rest[at..])).unwrap_or("/");
        let pool = format!("HTTP{}ConnectionPool(host={}, port={port})", if https { "S" } else { "" }, py::str_repr(&host));
        let retries = |cause: String| format!("{pool}: Max retries exceeded with url: {path} (Caused by {cause})");
        let named = |name: &str, text: String| retries(format!("{name}({})", py::str_repr(&text)));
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
    pub(crate) fn of_backend(self) -> Error {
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
    pub(crate) fn read_all(&mut self) -> Result<Vec<u8>, Failure> {
        let mut out = Vec::new();
        while let Some(chunk) = self.body.next()? {
            out.extend(chunk);
        }
        Ok(out)
    }
}
