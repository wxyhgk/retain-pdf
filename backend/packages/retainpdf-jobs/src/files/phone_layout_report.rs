//! 手机版做成以后的结果摘要（`phone-layout.v1.json`，Python `runtime/pipeline/phone_layout.py` 写的）里，后端要用的几样。

use std::path::Path;

use serde::{Deserialize, Serialize};

use retainpdf_core::models::domain::JobSnapshot;

use crate::{stored_path, StoredFile};

#[derive(Debug, Clone, Default, PartialEq, Eq, Deserialize)]
#[serde(default)]
pub struct PhoneLayoutReport {
    /// 到了上限（请求、token、时间），交的是最后一个能打开的版本。
    pub limit_reached: bool,
    /// 到了上限时给用户看的一句话。
    pub notice: Option<String>,
    /// 模型说做完了，但成品里没找到这几块的文字。
    pub missing: Vec<PhoneLayoutMissingBlock>,
    /// 成品有几页（手机版重新分了页，和选了几页无关）。
    pub page_count: Option<i64>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PhoneLayoutMissingBlock {
    /// 书的第几页，从 1 开始。
    pub page: u32,
    pub block_id: String,
}

/// 不是手机版、还没做成、摘要读不出来：`None`。
pub fn phone_layout_report(job: &JobSnapshot, data_root: &Path) -> Option<PhoneLayoutReport> {
    if !job.is_phone_layout() {
        return None;
    }
    let path = stored_path(job, data_root, StoredFile::PhoneLayoutReport)?;
    let text = std::fs::read_to_string(&path).ok()?;
    serde_json::from_str(&text)
        .map_err(|error| tracing::warn!("job {}: cannot read the phone layout report: {error}", job.job_id))
        .ok()
}
