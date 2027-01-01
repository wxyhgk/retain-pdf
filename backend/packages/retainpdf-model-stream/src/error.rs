//! 报错：类名和文字跟 Python 版一样，它们会写进回给前端的错误、给模型的话里。
use retainpdf_py as py;
use std::fmt;

pub type Result<T> = std::result::Result<T, Error>;

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Error {
    /// Python 异常的类名。
    pub kind: &'static str,
    pub message: String,
    /// 模型服务回了错误状态码时才有，调用方据此决定要不要重试。
    pub response: Option<Box<Rejected>>,
}

/// 模型服务回的错误。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Rejected {
    pub status: u16,
    pub url: String,
    pub headers: Vec<(String, String)>,
    /// 已经解码的正文。
    pub body: String,
}

impl Rejected {
    /// 不分大小写；没有是空串。
    pub fn header(&self, name: &str) -> &str {
        self.headers.iter().find(|(key, _)| key.eq_ignore_ascii_case(name)).map_or("", |(_, value)| value)
    }
}

impl Error {
    pub fn new(kind: &'static str, message: impl Into<String>) -> Self {
        Self { kind, message: message.into(), response: None }
    }

    pub fn runtime(message: impl Into<String>) -> Self {
        Self::new("RuntimeError", message)
    }

    /// 参数不对、书里没有：这句话直接回给模型。
    pub fn input(message: impl Into<String>) -> Self {
        Self::new("ToolInputError", message)
    }

    /// `OSError` 和它的子类：连不上后端。
    pub fn is_os(&self) -> bool {
        self.kind.ends_with("OSError")
            || matches!(
                self.kind,
                "URLError" | "TimeoutError" | "RemoteDisconnected" | "ConnectionResetError" | "FileNotFoundError"
                    | "PermissionError" | "IsADirectoryError"
            )
    }

    /// `ValueError` 和它的子类。
    pub fn is_value(&self) -> bool {
        matches!(self.kind, "ValueError" | "JSONDecodeError" | "UnicodeDecodeError" | "ToolInputError")
    }

    /// `f"{type(error).__name__}: {error}"`
    pub fn full(&self) -> String {
        format!("{}: {}", self.kind, self.message)
    }
}

impl fmt::Display for Error {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.write_str(&self.message)
    }
}

impl std::error::Error for Error {}

impl From<py::Error> for Error {
    fn from(error: py::Error) -> Self {
        Self::new(error.kind, error.message)
    }
}

impl From<retainpdf_json::Error> for Error {
    fn from(error: retainpdf_json::Error) -> Self {
        py::Error::from(error).into()
    }
}

impl From<retainpdf_regex::Error> for Error {
    fn from(error: retainpdf_regex::Error) -> Self {
        py::Error::from(error).into()
    }
}
