//! worker 标准输出的标签和文件名，契约见 `backend/contracts/pipeline-stdout.v1.schema.json`。
use std::fmt::Display;

pub const PIPELINE_SUMMARY_FILE_NAME: &str = "pipeline_summary.json";
pub const PIPELINE_EVENTS_FILE_NAME: &str = "pipeline_events.jsonl";

pub const STDOUT_LABEL_JOB_ROOT: &str = "job root";
pub const STDOUT_LABEL_SOURCE_PDF: &str = "source pdf";
pub const STDOUT_LABEL_LAYOUT_JSON: &str = "layout json";
pub const STDOUT_LABEL_NORMALIZED_DOCUMENT_JSON: &str = "normalized document json";
pub const STDOUT_LABEL_NORMALIZATION_REPORT_JSON: &str = "normalization report json";
pub const STDOUT_LABEL_SOURCE_JSON_USED: &str = "source json used";
pub const STDOUT_LABEL_TRANSLATIONS_DIR: &str = "translations dir";
pub const STDOUT_LABEL_OUTPUT_PDF: &str = "output pdf";
pub const STDOUT_LABEL_SUMMARY: &str = "summary";
pub const STDOUT_LABEL_EVENTS_JSONL: &str = "events jsonl";

pub fn format_stdout_kv(label: &str, value: impl Display) -> String {
    format!("{label}: {value}")
}
