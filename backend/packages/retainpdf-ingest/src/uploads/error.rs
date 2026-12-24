use thiserror::Error;

#[derive(Debug, Error)]
pub enum UploadError {
    #[error("{0}")]
    BadRequest(String),
    #[error("{0}")]
    PayloadTooLarge(&'static str),
    #[error("PDF processing capacity is busy; please retry")]
    Busy,
    #[error("PDF processing queue wait timed out")]
    QueueTimeout,
    #[error("PDF repair tool unavailable")]
    RepairUnavailable,
    #[error("PDF repair timed out")]
    RepairTimeout,
    /// 数据目录所在磁盘剩余空间不够（见 `retainpdf_api_base::disk_space`）。
    #[error("{0}")]
    InsufficientStorage(String),
    /// 正在恢复备份（`Db::hold_off_restore`），这次上传不落库。
    #[error("a database backup is being restored; try again in a moment")]
    RestoreInProgress,
    /// 上传记录落库失败，留着原因：库忙要回 503，不能当成内部错误。
    #[error("Failed to publish uploaded PDF")]
    Publish(#[source] anyhow::Error),
    #[error("{0}")]
    Internal(&'static str),
    #[error("{0}")]
    Io(#[from] std::io::Error),
}

impl UploadError {
    pub(super) fn bad_request(message: impl Into<String>) -> Self {
        Self::BadRequest(message.into())
    }

    pub(super) fn payload_too_large(message: &'static str) -> Self {
        Self::PayloadTooLarge(message)
    }

    /// 一页都没有（页面树坏了、指向自己，或者打不开的加密文件）。
    pub(super) fn no_usable_pages() -> Self {
        Self::bad_request("invalid PDF: no usable pages (the file is empty, damaged or password-protected)")
    }

    /// 写上传目录时的错误。文件名长到文件系统放不下是请求写错了，不是我们坏了。
    pub(super) fn storing_file(error: std::io::Error) -> Self {
        if error.kind() == std::io::ErrorKind::InvalidFilename {
            Self::bad_request("uploaded filename is too long")
        } else {
            Self::Io(error)
        }
    }

    pub(super) fn internal(message: &'static str) -> Self {
        Self::Internal(message)
    }
}
