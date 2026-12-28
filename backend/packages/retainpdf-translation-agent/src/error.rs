//! 出错的几种：继续请求也没用的（停下存进度，修好接着跑）、这一次请求被拒的、别的。
use std::fmt;

pub type Result<T> = std::result::Result<T, Error>;

/// 为什么继续请求也没用。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Stop {
    QuotaExhausted,
    AuthFailed,
    /// 一直被限流、过载或服务端出错，重试用完了还是这样。
    RateLimited,
    /// 连不上、被断开、域名查不到、超时、证书验证不过。
    NetworkFailed,
    /// 模型不存在、没开通，或接口地址写错。
    ModelUnavailable,
    /// 服务商不支持当前所在地区。
    RegionUnsupported,
}

impl Stop {
    /// 写进进度文件和台账的那个词。
    pub fn reason(self) -> &'static str {
        match self {
            Self::QuotaExhausted => "quota_exhausted",
            Self::AuthFailed => "auth_failed",
            Self::RateLimited => "rate_limited",
            Self::NetworkFailed => "network_error",
            Self::ModelUnavailable => "model_unavailable",
            Self::RegionUnsupported => "region_unsupported",
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Error {
    Stop(Stop, String),
    /// 服务商拒了这次请求、重试没用（400、409、413、422……）；`is_content` 是内容审核没过。
    Rejected { message: String, status: u16, is_content: bool },
    Other(retainpdf_py::Error),
}

impl Error {
    /// Python 那边的类名。
    pub fn kind(&self) -> &'static str {
        match self {
            Self::Stop(stop, _) => match stop {
                Stop::QuotaExhausted => "QuotaExhausted",
                Stop::AuthFailed => "AuthFailed",
                Stop::RateLimited => "RateLimited",
                Stop::NetworkFailed => "NetworkFailed",
                Stop::ModelUnavailable => "ModelUnavailable",
                Stop::RegionUnsupported => "RegionUnsupported",
            },
            Self::Rejected { .. } => "RequestRejected",
            Self::Other(error) => error.kind,
        }
    }

    /// 内容审核没过时给人看的（说明，怎么办）。
    pub fn failure_advice(&self) -> Option<(String, &'static str)> {
        match self {
            Self::Rejected { status, is_content: true, .. } => Some((
                format!("翻译服务商的内容审核没通过（HTTP {status}）"),
                "这一页触发了服务商的内容安全拦截，原样重试不会通过：可换一个翻译服务商后从翻译阶段续跑。",
            )),
            _ => None,
        }
    }

    /// `except ValueError` 接得住的：回答不是 JSON、没调要它调的工具。
    pub(crate) fn is_value_error(&self) -> bool {
        matches!(self, Self::Other(error) if matches!(error.kind, "ValueError" | "JSONDecodeError" | "UnicodeDecodeError"))
    }
}

impl fmt::Display for Error {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Stop(_, message) | Self::Rejected { message, .. } => out.write_str(message),
            Self::Other(error) => error.fmt(out),
        }
    }
}

impl std::error::Error for Error {}

impl<T: Into<retainpdf_py::Error>> From<T> for Error {
    fn from(error: T) -> Self {
        Self::Other(error.into())
    }
}
