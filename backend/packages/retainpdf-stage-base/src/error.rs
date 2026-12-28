//! 一次失败的描述。Rust 里没有异常对象，出错的地方把知道的写进来，上游信息和失败归类都从这里读。
use crate::upstream::plain_code;
use crate::Error;
use retainpdf_py::path_text;
use std::path::Path;

/// 一层错误，除了 `kind`、`message` 都可以不写。
#[derive(Clone, Debug, Default)]
pub struct ErrorInfo {
    /// 类型名。归类时按名字认本机环境类的：`MemoryError`、`ImportError`、`ModuleNotFoundError`、`FileNotFoundError`、`PermissionError`。
    pub kind: String,
    pub message: String,
    /// 错误经过，相当于 traceback；只看最外层的；空着就用 `cause`、`context` 各层的说明拼一份。
    pub trace: String,
    /// 系统错误码；Windows 的写在 `winerror`。
    pub errno: Option<i32>,
    pub winerror: Option<i32>,
    /// 出错的文件。只在 `FileNotFoundError` 时看。
    pub files: Vec<String>,

    /// 抛错的地方写明的归类，只看最外层的；`failure` 认得的才算数。
    pub failure_code: String,
    pub failure_stage: String,
    /// 给用户看的一句话、建议，比按状态码拼的准。
    pub failure_summary: String,
    pub failure_suggestion: String,
    pub failure_retryable: Option<bool>,

    /// 写明的上游信息，用 [`ErrorInfo::tag`] 补；失败归类不看它们。
    pub upstream_provider: String,
    pub upstream_http_status: Option<i64>,
    pub upstream_code: String,
    /// 请求层本来就有的状态码、业务码。
    pub status_code: Option<i64>,
    pub provider_code: String,
    pub response: Option<Response>,
    /// 重试用完时最后一次的响应。只给上游信息用。
    pub last_response: Option<Response>,

    /// 由它引起的（`raise … from`）。
    pub cause: Option<Box<ErrorInfo>>,
    /// 处理它的时候又出的错。可能和这次失败无关，只有归类本机环境类时看，上游信息不看。
    pub context: Option<Box<ErrorInfo>>,
    /// 最常见的那次上游错误，例如「一个块都没译成」时。
    pub upstream_error: Option<Box<ErrorInfo>>,
}

/// HTTP 响应里用得着的几样。
#[derive(Clone, Debug, Default)]
pub struct Response {
    pub status: Option<i64>,
    pub url: String,
    pub headers: Vec<(String, String)>,
    pub body: String,
}

impl Response {
    /// 不分大小写，去掉两头空白；没有是空串。
    pub fn header(&self, name: &str) -> &str {
        self.headers.iter().find(|(key, _)| key.eq_ignore_ascii_case(name)).map_or("", |(_, value)| retainpdf_py::strip(value))
    }
}

impl ErrorInfo {
    /// 系统调用出的错；类型名、说法和 Python 的 `OSError` 一样。
    pub fn os(error: &std::io::Error, path: &Path) -> Self {
        let code = error.raw_os_error();
        Self {
            errno: code.filter(|_| cfg!(not(windows))),
            winerror: code.filter(|_| cfg!(windows)),
            files: vec![path_text(path)],
            ..Error::os(error, path).into()
        }
    }

    pub fn new(kind: impl Into<String>, message: impl Into<String>) -> Self {
        Self { kind: kind.into(), message: message.into(), ..Self::default() }
    }

    /// 没有 `trace` 时拿它顶上：从最里面的原因往外，一行一个 `类型: 说明`。
    pub(crate) fn chain_text(&self) -> String {
        let lines: Vec<_> = self.chain().iter().rev().map(|error| format!("{}: {}", error.kind, error.message)).collect();
        lines.join("\n")
    }

    /// 它和引起它的错误，最多 16 层。
    pub(crate) fn chain(&self) -> Vec<&Self> {
        std::iter::successors(Some(self), |error| error.cause.as_deref().or(error.context.as_deref())).take(16).collect()
    }

    /// 写明上游信息，只补没写过的。状态码不在 100–599、错误码是空或 0 的不写。
    pub fn tag(&mut self, provider: &str, http_status: Option<i64>, code: &str) {
        if self.upstream_provider.is_empty() {
            self.upstream_provider = retainpdf_py::strip(provider).into();
        }
        self.upstream_http_status = self.upstream_http_status.or(http_status.filter(is_http_status));
        if self.upstream_code.is_empty() {
            self.upstream_code = plain_code(code).into();
        }
    }
}

pub(crate) fn is_http_status(status: &i64) -> bool {
    (100..=599).contains(status)
}

impl From<Error> for ErrorInfo {
    fn from(error: Error) -> Self {
        Self::new(error.kind, error.message)
    }
}

/// 当返回值里的错误用时装箱，不然每个 `Result` 都有几百字节。
impl From<Error> for Box<ErrorInfo> {
    fn from(error: Error) -> Self {
        Box::new(error.into())
    }
}
