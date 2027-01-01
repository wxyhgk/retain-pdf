//! 问模型没问成：哪种错，该不该重试，要不要整份停下，怎么跟用户说。
//!
//! Python 靠异常类分，这里靠 [`ErrorInfo::kind`] 里的类名分：请求日志、任务失败的归类都认这些名字。
use retainpdf_model_wire::rejection::{classify_rejection, Incomplete, Rejection, RejectionKind};
use retainpdf_py::{is_digits, str as py_str};
use retainpdf_stage_base::error::{ErrorInfo, Response};
use retainpdf_translation_core::artifacts::RunDiagnostics;
use std::fmt;

pub type Result<T> = std::result::Result<T, Error>;

#[derive(Clone, Debug)]
pub struct Error {
    /// 任务失败时原样交给失败归类。
    pub info: Box<ErrorInfo>,
    rejection: Option<Box<Rejection>>,
    incomplete: Option<Box<Incomplete>>,
}

/// 块没译成的原因：内容审核没过。
pub const CONTENT_REJECTED_REASON: &str = "upstream_content_rejected";
/// 审校、续段判断的请求最多重试几次。
pub const REVIEW_MAX_RETRIES: u32 = 2;
pub const REGION_FAILURE_SUMMARY: &str = "所在地区不支持这个翻译服务商";
pub const REGION_FAILURE_SUGGESTION: &str =
    "服务商不向当前网络出口所在的国家或地区提供服务，换 API Key 没用：请换网络（出口地区）或换一个翻译服务商后，从翻译阶段续跑。";

/// 连不上、断了、读超时常见的说法。
pub(crate) const TRANSPORT_PHRASES: [&str; 16] = [
    "temporary failure in name resolution", "name resolution", "failed to resolve", "max retries exceeded", "connection aborted",
    "connection reset", "connection refused", "connect timeout", "read timeout", "timed out", "server disconnected",
    "remote end closed connection", "service unavailable", "bad gateway", "gateway timeout", "too many requests",
];

impl fmt::Display for Error {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.write_str(&self.info.message)
    }
}

impl std::error::Error for Error {}

impl From<retainpdf_py::Error> for Error {
    fn from(error: retainpdf_py::Error) -> Self {
        Self::new(error.kind, error.message)
    }
}

/// 诊断里记着的那次被拒，拿出来接着分类。
impl From<ErrorInfo> for Error {
    fn from(info: ErrorInfo) -> Self {
        let rejection = info.response.as_ref().and_then(reject).map(Box::new);
        Self { info: Box::new(info), rejection, incomplete: None }
    }
}

impl From<Box<ErrorInfo>> for Error {
    fn from(info: Box<ErrorInfo>) -> Self {
        (*info).into()
    }
}

impl From<Error> for Box<ErrorInfo> {
    fn from(error: Error) -> Self {
        error.info
    }
}

fn reject(response: &Response) -> Option<Rejection> {
    classify_rejection(response.status?, &response.body, &response.url, |name| response.header(name).to_owned())
}

/// 是哪几类异常；`requests` 里网址、请求头写坏了的既是请求错误也是 `ValueError`。
fn is_url_error(kind: &str) -> bool {
    matches!(kind, "InvalidURL" | "MissingSchema" | "InvalidSchema" | "InvalidHeader")
}

fn is_http_error(kind: &str) -> bool {
    matches!(kind, "HTTPError" | "UpstreamRequestTooLong") || is_rejected(kind)
}

fn is_rejected(kind: &str) -> bool {
    matches!(
        kind,
        "UpstreamQuotaExhausted" | "UpstreamAccessDenied" | "UpstreamModelUnavailable" | "UpstreamRegionUnsupported"
            | "UpstreamContentRejected"
    )
}

impl Error {
    pub fn new(kind: &str, message: impl Into<String>) -> Self {
        Self { info: Box::new(ErrorInfo::new(kind, message)), rejection: None, incomplete: None }
    }

    pub fn value(message: impl Into<String>) -> Self {
        Self::new("ValueError", message)
    }

    /// 服务商回了错误状态码；响应体里认得出业务码的，种类更细。
    pub(crate) fn http(message: impl Into<String>, response: Option<Response>) -> Self {
        let rejection = response.as_ref().and_then(reject);
        let mut error = match rejection {
            Some(rejection) => Self::rejected(message, rejection),
            None => Self::new("HTTPError", message),
        };
        error.info.response = response;
        error
    }

    pub(crate) fn rejected(message: impl Into<String>, rejection: Rejection) -> Self {
        let (kind, code) = match rejection.kind {
            RejectionKind::Quota => ("UpstreamQuotaExhausted", "upstream_quota_exhausted"),
            RejectionKind::Access => ("UpstreamAccessDenied", "auth_failed"),
            RejectionKind::Model => ("UpstreamModelUnavailable", "upstream_model_unavailable"),
            RejectionKind::Region => ("UpstreamRegionUnsupported", "upstream_region_unsupported"),
            RejectionKind::Content => ("UpstreamContentRejected", ""),
        };
        let (summary, suggestion) = match rejection.kind {
            RejectionKind::Region => (REGION_FAILURE_SUMMARY, REGION_FAILURE_SUGGESTION),
            RejectionKind::Content => (
                "翻译服务商的内容审核没通过",
                "这段内容触发了服务商的内容安全拦截，原样重试不会通过：可换一个翻译服务商后从翻译阶段续跑。",
            ),
            _ => ("", ""),
        };
        let mut error = Self::new(kind, message);
        error.info.failure_code = code.into();
        error.info.failure_summary = summary.into();
        error.info.failure_suggestion = suggestion.into();
        error.info.status_code = rejection.http_status;
        error.info.provider_code = rejection.code.clone();
        error.rejection = Some(Box::new(rejection));
        error
    }

    pub(crate) fn incomplete_output(incomplete: Incomplete) -> Self {
        let Incomplete { kind, field, reason, .. } = &incomplete;
        let label = kind.label();
        let mut error = Self::new(
            "ModelOutputIncomplete",
            format!("model output incomplete: {field}={reason}（{label}），半截译文不收，这一块按没翻成处理"),
        );
        error.info.failure_summary = "模型回答不完整（输出到上限被截断或被内容过滤），没有收下半截译文".into();
        error.incomplete = Some(Box::new(incomplete));
        error
    }

    pub fn kind(&self) -> &str {
        &self.info.kind
    }

    /// 认出来的业务码。
    pub fn rejection(&self) -> Option<&Rejection> {
        self.rejection.as_deref()
    }

    /// 回答没写完时，为什么、写出来了什么。
    pub fn incomplete(&self) -> Option<&Incomplete> {
        self.incomplete.as_deref()
    }

    pub fn http_status(&self) -> Option<i64> {
        self.info.response.as_ref()?.status
    }

    fn rejected_as(&self, kind: RejectionKind) -> bool {
        self.rejection().is_some_and(|rejection| rejection.kind == kind)
    }

    pub(crate) fn is_http(&self) -> bool {
        is_http_error(self.kind())
    }

    /// `ValueError` 和 `KeyError`：回答解析不了、参数写错，再发一次多半还是这样。
    pub fn is_value(&self) -> bool {
        is_url_error(self.kind())
            || matches!(
                self.kind(),
                "ValueError" | "KeyError" | "JSONDecodeError" | "ModelOutputIncomplete" | "UnicodeEncodeError" | "UnicodeDecodeError"
            )
    }

    /// 连不上、断了、超时。
    pub fn is_connection(&self) -> bool {
        matches!(self.kind(), "ConnectionError" | "SSLError" | "ProxyError" | "ConnectTimeout" | "ReadTimeout" | "Timeout")
    }

    /// `requests` 自己抛的那些。
    pub(crate) fn is_request(&self) -> bool {
        self.is_http()
            || self.is_connection()
            || is_url_error(self.kind())
            || matches!(self.kind(), "RequestException" | "ChunkedEncodingError" | "ContentDecodingError" | "TooManyRedirects")
    }

    pub fn is_quota(&self) -> bool {
        self.http_status() == Some(402) || self.rejected_as(RejectionKind::Quota)
    }

    /// Key 不对、没权限，或者地区不支持。
    pub fn is_auth(&self) -> bool {
        match self.rejection() {
            Some(rejection) => matches!(rejection.kind, RejectionKind::Access | RejectionKind::Region),
            None => matches!(self.http_status(), Some(401 | 403)),
        }
    }

    pub fn is_model_unavailable(&self) -> bool {
        self.rejected_as(RejectionKind::Model)
    }

    pub fn is_region(&self) -> bool {
        self.rejected_as(RejectionKind::Region)
    }

    /// 内容审核没过：不重试，这一块保留原文，不停整份。
    pub fn is_content_rejected(&self) -> bool {
        self.rejected_as(RejectionKind::Content)
    }

    pub fn is_request_too_long(&self) -> bool {
        self.kind() == "UpstreamRequestTooLong"
    }

    /// 后端执行器那条路的错，会让整份停下。
    pub fn is_executor(&self) -> bool {
        matches!(
            self.kind(),
            "ExecutorError" | "AmbiguousModelRequest" | "ExecutorUnavailable" | "ExecutorQuotaExhausted" | "ExecutorAccessDenied"
                | "ExecutorModelUnavailable" | "ExecutorRegionUnsupported" | "ExecutorOutputIncomplete" | "ExecutorRequestTooLong"
        )
    }

    pub fn is_non_retryable(&self) -> bool {
        matches!(self.http_status(), Some(400..=403)) || self.rejection.is_some()
    }

    /// 这组凭据之后的请求注定同样被拒，整份停下。
    pub fn is_credential_rejection(&self) -> bool {
        match self.rejection() {
            Some(rejection) => rejection.stops_run(),
            None => matches!(self.http_status(), Some(401..=403)),
        }
    }

    /// 证书验证不过，重试多少次都一样。
    fn is_certificate(&self) -> bool {
        let text = self.info.message.to_lowercase();
        // 最后一种是 rustls 的说法
        ["certificate_verify_failed", "certificate verify failed", "invalid peer certificate"].iter().any(|word| text.contains(word))
    }

    /// 值得有限地重试：超时、断线、429、5xx。审校那几处自己重试时用。
    pub fn is_transient(&self) -> bool {
        if self.is_value() || self.rejection.is_some() || self.is_certificate() {
            return false;
        }
        match self.http_status() {
            Some(408 | 429 | 500..=599) => return true,
            Some(400..=499) => return false,
            _ => {}
        }
        let text = self.info.message.to_lowercase();
        self.is_connection() || TRANSPORT_PHRASES.iter().any(|phrase| text.contains(phrase)) || (self.is_request() && !self.is_http())
    }

    /// 网络的错、限流、5xx，值得再发一次。和 [`Error::is_transient`] 不全一样：证书的错这里也重试。
    pub fn is_transport(&self) -> bool {
        if self.is_value() || self.is_non_retryable() {
            return false;
        }
        let text = self.info.message.to_lowercase();
        self.is_connection()
            || text.contains("overloaded")
            || TRANSPORT_PHRASES.iter().any(|phrase| text.contains(phrase))
            || if self.is_http() { matches!(self.http_status(), Some(408 | 429 | 500 | 502..=504 | 529)) } else { self.is_request() }
    }

    /// 服务商要求等几秒；没说、说得不是整数的不算。
    pub fn retry_after(&self) -> Option<f64> {
        let header = self.info.response.as_ref()?.header("Retry-After");
        is_digits(header).then(|| header.parse::<f64>().ok())?.map(|seconds| seconds.max(1.0))
    }

    /// 该怎么办，没有是空串。
    fn hint(&self) -> String {
        let Some(rejection) = self.rejection() else { return status_hint(self.http_status()) };
        let what = rejection.describe();
        match rejection.kind {
            RejectionKind::Model => format!(
                "上游说模型不可用（{what}）：模型名写错、这个 API Key 没开通该模型，或接口地址（base_url）不对；\
                 请改模型名（或去服务商控制台开通）、检查 base_url；本次直接失败，不再重试。"
            ),
            RejectionKind::Region => {
                format!("上游说所在地区不支持（{what}）：换 API Key 没用，请换网络或换翻译服务商；本次直接失败，不再重试。")
            }
            RejectionKind::Content => format!("内容审核未过（{what}）：原样重试不会通过，这一块保留原文，不再重试。"),
            RejectionKind::Access => {
                format!("上游拒绝（{what}）：这个 API Key 的套餐不能用这个模型，请换模型或换 Key；本次直接失败，不再重试。")
            }
            RejectionKind::Quota => format!(
                "上游账户余额或额度不足（{what}）：这不是限流，等待重试没用；请充值、提高消费上限或等额度重置后重试；本次直接失败，不再重试。"
            ),
        }
    }

    /// 后面接上该怎么办。
    pub(crate) fn with_hint(mut self) -> Self {
        let hint = self.hint();
        if !hint.is_empty() {
            self.info.message += &format!(" | {hint}");
        }
        self
    }

    /// `类名: 说明 | 该怎么办`
    pub fn describe(&self) -> String {
        let (base, hint) = (format!("{}: {self}", self.kind()), self.hint());
        if hint.is_empty() || base.contains(&hint) { base } else { format!("{base} | {hint}") }
    }

    /// 同一个错，说明换成 [`Error::describe`]。
    pub fn described(mut self) -> Self {
        self.info.message = self.describe();
        self
    }

    /// 和第一次被拒同一种错：各处照旧按种类处理，额度用完的 429 不会被当成限流。
    fn same_kind(&self, message: String) -> Self {
        let mut error = match self.rejection() {
            Some(rejection) => Self::rejected(message, rejection.clone()),
            None => Self::new("HTTPError", message),
        };
        error.info.response = self.info.response.clone();
        error.info.upstream_provider = self.info.upstream_provider.clone();
        error
    }

    /// 同一组凭据已经被拒过，这次不发了。
    pub(crate) fn skipped_after_rejection(&self) -> Self {
        let status = status_text(self);
        let reason = match self.rejection().map(|rejection| rejection.kind) {
            Some(RejectionKind::Model) => "以模型不可用拒绝",
            Some(RejectionKind::Region) => "以所在地区不支持拒绝",
            _ if self.http_status() == Some(402) => "账户余额不足",
            Some(RejectionKind::Quota) => "以余额或额度不足拒绝",
            _ => "被拒绝",
        };
        self.same_kind(format!("{self} | 同一组 base_url 和 API Key 已被上游{reason}（{status}），这次没有再发请求"))
    }

    /// 凭据被拒后整份停下时抛的。说明放最前：失败摘录只取前面一段。
    pub fn credential_rejected(&self) -> Self {
        let status = status_text(self);
        let what = self.rejection().map(Rejection::describe).unwrap_or_default();
        let head = match self.rejection().map(|rejection| rejection.kind) {
            Some(RejectionKind::Quota) if self.http_status() != Some(402) => format!(
                "翻译 API 账户余额或额度不足（{what}），已停止翻译，剩下的块没有再发请求。\
                 这不是限流，等待重试没用：请充值、提高消费上限或等额度重置后重试"
            ),
            Some(RejectionKind::Model) => format!(
                "翻译模型不可用（{what}），已停止翻译，剩下的块没有再发请求。\
                 模型名写错、这个 API Key 没开通该模型，或接口地址（base_url）不对：请在设置里改好后从翻译阶段续跑"
            ),
            Some(RejectionKind::Region) => format!(
                "翻译服务商不支持当前所在地区（{what}），已停止翻译，剩下的块没有再发请求。\
                 换 API Key 没用：请换网络或换翻译服务商后重试"
            ),
            Some(RejectionKind::Access) => format!(
                "翻译 API Key 的套餐不能用这个模型（{what}），已停止翻译，剩下的块没有再发请求。请换模型或换 API Key 后重试"
            ),
            _ if self.http_status() == Some(402) => {
                format!("翻译 API 账户余额不足（HTTP {status}），已停止翻译，剩下的块没有再发请求。请充值或检查账户额度后重试")
            }
            _ => format!(
                "翻译 API Key 被上游拒绝（HTTP {status}），已停止翻译，剩下的块没有再发请求。\
                 请检查 API Key、权限和 base_url 配置后重试"
            ),
        };
        self.same_kind(format!("{head} | 第一次被拒：{self}"))
    }
}

fn status_text(error: &Error) -> String {
    py_str(&error.http_status().into()).into_owned()
}

fn status_hint(status: Option<i64>) -> String {
    match status {
        Some(402) => "上游返回 402（余额不足/欠费）：请检查账户余额并充值后重试；本次直接失败，不再重试。".into(),
        Some(status @ (401 | 403)) => {
            format!("上游返回 {status}（鉴权失败）：请检查 API Key/权限与 base_url 配置；本次直接失败，不再重试。")
        }
        Some(400) => "上游返回 400（请求非法）：请检查请求参数/Key 权限；本次直接失败，不再重试。".into(),
        _ => String::new(),
    }
}

/// 这次运行里这组凭据（或它的这个模型）被拒过，就报错停下。
pub fn check_credential(diagnostics: &RunDiagnostics, base_url: &str, api_key: &str, model: &str) -> Result<()> {
    match diagnostics.credential_rejection(base_url, api_key, model) {
        Some(rejected) => Err(Error::from(rejected).credential_rejected()),
        None => Ok(()),
    }
}

/// 审校第几次重试（从 0 数）前等几秒：1、2、4、8 封顶，加一点随机。`random` 在 0 到 1 之间。
pub fn review_retry_delay(retry: u32, random: f64) -> f64 {
    let base = 2f64.powi(retry.min(3) as i32);
    (base + random * (base * 0.25).max(0.25)).min(8.0)
}
