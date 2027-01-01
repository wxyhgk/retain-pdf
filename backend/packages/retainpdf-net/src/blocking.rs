//! 一次收完的 HTTP：阻塞地发一次请求，整个响应读进内存，OCR 这些阶段用。真的客户端在 `retainpdf-http`，测试用假的。
//! 边收边读的是上一层的 [`crate::Http`]。
use retainpdf_json::Value;
use retainpdf_py::{Error, Result};
use std::time::Duration;

pub struct Request<'a> {
    /// `GET` 或 `POST`。
    pub method: &'static str,
    pub url: &'a str,
    pub headers: &'a [(&'a str, String)],
    pub body: &'a [u8],
    /// 连接最多等这么久；连上以后，这么久没有收发一个字节算超时。不限总时长，慢网络传大文件不能中途断。
    pub timeout: Duration,
    pub reach: Reach<'a>,
}

/// 许连哪里，每次跳转都看。
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Reach<'a> {
    /// 用户自己给的地址。
    #[default]
    Anywhere,
    /// 别人给的地址：只许 http(s) 的公网地址，和这个地址所在的主机（用户配置的服务商）。
    /// 不许连的报 [`Broken::REFUSED`]。
    PublicOr(&'a str),
}

#[derive(Clone, Debug, Default)]
pub struct Reply {
    pub status: u16,
    /// 跳转之后的地址。
    pub url: String,
    pub headers: Vec<(String, String)>,
    pub body: Vec<u8>,
}

/// 没拿到完整的响应。`kind` 是 `requests` 的异常名：日志里照写，失败归类也认它。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Broken {
    pub kind: &'static str,
}

impl Broken {
    pub const REFUSED: Self = Self { kind: "AddressRefused" };

    /// 连不上、超时可以再试；响应读到一半断了（`ChunkedEncodingError`）不行，服务端可能已经收了钱。
    pub fn is_retryable(self) -> bool {
        matches!(self.kind, "ConnectionError" | "ConnectTimeout" | "ReadTimeout" | "SSLError")
    }
}

/// 不走系统代理，最多跟 30 次跳转。
pub trait Http: Sync {
    fn send(&self, request: &Request) -> std::result::Result<Reply, Broken>;
}

impl Reply {
    pub fn header(&self, name: &str) -> &str {
        self.headers.iter().find(|(key, _)| key.eq_ignore_ascii_case(name)).map_or("", |(_, value)| value)
    }

    /// 按响应写的编码读；`text/*` 没写编码的照 HTTP 老规矩算 Latin-1，别的当 UTF-8。
    pub fn text(&self) -> String {
        let kind = self.header("Content-Type").to_lowercase();
        let charset = kind.split_once("charset=").map(|(_, rest)| rest.split(';').next().unwrap_or_default());
        let charset = charset.map(|name| name.trim().trim_matches(['"', '\'']));
        match charset.or(kind.starts_with("text/").then_some("iso-8859-1")) {
            Some("iso-8859-1" | "latin-1" | "latin1") => self.body.iter().copied().map(char::from).collect(),
            _ => String::from_utf8_lossy(&self.body).into_owned(),
        }
    }

    pub fn json(&self) -> Result<Value> {
        match std::str::from_utf8(&self.body) {
            Ok(text) => Ok(retainpdf_json::parse(text.trim_start_matches('\u{feff}'))?),
            Err(_) => Err(Error::new("JSONDecodeError", "Expecting value: line 1 column 1 (char 0)")),
        }
    }
}
