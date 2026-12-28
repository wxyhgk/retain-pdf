//! 重翻时补拆目录的标记 `ocr/normalized/toc-upgrade.v1.json`：翻译写，渲染读。
//! 渲染拿到的 spec 还指着原来那份文档时，标记的 `from` 对得上就改用本任务补拆后的那份，译文是按它的块号翻的。
use crate::paths::{resolve, JobDir};
use retainpdf_json::Value;
use retainpdf_py::{path_text, read_json, str_or_empty};
use std::path::{Path, PathBuf};

pub const MARKER_SCHEMA: &str = "retainpdf.toc_upgrade.v1";

fn normalized_dir(job_root: &Path) -> PathBuf {
    job_root.join(JobDir::Ocr.name()).join("normalized")
}

/// 任务自己的规范化文档，补拆后的写在这里。
pub fn own_document_path(job_root: &Path) -> PathBuf {
    normalized_dir(job_root).join("document.v1.json")
}

pub fn marker_path(job_root: &Path) -> PathBuf {
    normalized_dir(job_root).join("toc-upgrade.v1.json")
}

/// 没有、读不了、格式不对都是 `None`。
pub fn read_marker(job_root: &Path) -> Option<Value> {
    read_json(&marker_path(job_root)).ok().filter(|marker| marker["schema"].as_str() == Some(MARKER_SCHEMA))
}

/// `original` 在这个任务里补拆过、补拆后的文档还在，就是那份文档。
pub fn upgraded_document_for(job_root: &Path, original: &Path) -> Option<PathBuf> {
    let marker = read_marker(job_root)?;
    let document = own_document_path(job_root);
    (str_or_empty(&marker["from"]) == path_text(&resolve(original)) && document.is_file()).then_some(document)
}
