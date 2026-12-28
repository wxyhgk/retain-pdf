//! 翻一块没成，按重试的办法分成四类。
use retainpdf_model_client as mc;
use retainpdf_translation_services::validation::{Reason, Rejection};
use std::fmt;

pub type Result<T> = std::result::Result<T, Error>;

#[derive(Debug, Clone)]
pub enum Error {
    /// 译文不合格。
    Rejected(Box<Rejection>),
    /// 按公式切段翻时，模型回的段对不上。
    Segment { kind: &'static str, message: String },
    /// 不在这里重试了，排到最后再来。
    Deferred(Deferred),
    Model(mc::Error),
}

#[derive(Debug, Clone)]
pub struct Deferred {
    pub is_validation: bool,
    pub message: String,
}

impl Error {
    pub fn runtime(message: &str) -> Self {
        Self::Model(mc::Error::new("RuntimeError", message))
    }

    /// Python 那边的类名，写进日志和译文文件。
    pub fn kind(&self) -> &str {
        match self {
            Self::Rejected(rejection) => rejection.kind(),
            Self::Segment { kind, .. } => kind,
            Self::Deferred(Deferred { is_validation: true, .. }) => "DeferredValidationRetry",
            Self::Deferred(_) => "DeferredTransportRetry",
            Self::Model(error) => error.kind(),
        }
    }

    pub fn reason(&self) -> Option<&Reason> {
        match self {
            Self::Rejected(rejection) => Some(&rejection.reason),
            _ => None,
        }
    }

    /// 回答有问题（不是没问成），再问一次可能会好。
    pub fn is_value(&self) -> bool {
        match self {
            Self::Rejected(_) | Self::Segment { .. } => true,
            Self::Deferred(_) => false,
            Self::Model(error) => error.is_value(),
        }
    }

    pub fn is_transport(&self) -> bool {
        match self {
            Self::Rejected(_) | Self::Segment { .. } => false,
            // 是 RuntimeError，话里引着原来的错，照那句话认
            Self::Deferred(deferred) => mc::Error::new("DeferredTransportRetry", deferred.message.as_str()).is_transport(),
            Self::Model(error) => error.is_transport(),
        }
    }

    pub fn is_content_rejected(&self) -> bool {
        matches!(self, Self::Model(error) if error.is_content_rejected())
    }

    pub fn is_request_too_long(&self) -> bool {
        matches!(self, Self::Model(error) if error.is_request_too_long())
    }

    pub fn incomplete(&self) -> Option<&mc::Incomplete> {
        match self {
            Self::Model(error) => error.incomplete(),
            _ => None,
        }
    }

    /// 日志里的「类名: 说明」。
    pub fn described(&self) -> String {
        format!("{}: {self}", self.kind())
    }
}

impl fmt::Display for Error {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Rejected(rejection) => rejection.fmt(out),
            Self::Segment { message, .. } => out.write_str(message),
            Self::Deferred(deferred) => out.write_str(&deferred.message),
            Self::Model(error) => error.fmt(out),
        }
    }
}

impl std::error::Error for Error {}

impl From<Rejection> for Error {
    fn from(rejection: Rejection) -> Self {
        Self::Rejected(Box::new(rejection))
    }
}

impl From<mc::Error> for Error {
    fn from(error: mc::Error) -> Self {
        Self::Model(error)
    }
}

impl From<retainpdf_py::Error> for Error {
    fn from(error: retainpdf_py::Error) -> Self {
        Self::Model(error.into())
    }
}

impl From<retainpdf_regex::Error> for Error {
    fn from(error: retainpdf_regex::Error) -> Self {
        retainpdf_py::Error::from(error).into()
    }
}

/// 出了翻译单元就只剩类名和说明。
impl From<Error> for mc::Error {
    fn from(error: Error) -> Self {
        match error {
            Error::Model(error) => error,
            Error::Rejected(_) | Error::Segment { .. } => Self::value(error.to_string()),
            Error::Deferred(_) => Self::new(error.kind(), error.to_string()),
        }
    }
}
