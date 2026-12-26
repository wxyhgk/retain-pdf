//! 任务已经落盘的产物在哪：给任务包、书库包内部读产物用的窄出口。
//!
//! 对外下载走 `JobDownloads::open`（会按需生成派生产物、线性化 PDF、带下载文件名），内部读产物
//! 不需要这些，只要知道文件在哪。以前十几处各自调 `storage_paths::resolve_*`，每个读的人都要
//! 知道产物的存放规则；现在产物名 → 存放位置只在这里对一次，别处只说要哪个产物。
//!
//! 只是换了入口，不改语义：返回的就是 `resolve_*` 的结果，文件在不在、是不是文件，照旧由调用方判断。

use std::path::{Path, PathBuf};

use retainpdf_core::models::domain::JobSnapshot;
use retainpdf_core::storage_paths::{
    resolve_agent_editorial_events, resolve_markdown_path, resolve_ocr_markdown_images_dir, resolve_normalization_report,
    resolve_normalized_document, resolve_output_pdf, resolve_phone_layout_report, resolve_source_pdf, resolve_table_translations,
    resolve_translation_debug_index, resolve_translation_manifest,
    resolve_translation_request_journal,
};

/// 版面目录名，和 Python `render/output/rpr_fit/reader_layout.py` 的 `READER_LAYOUT_DIR` 一致。
const READER_LAYOUT_DIR: &str = "reader-layout";

/// 内部要读的产物。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum StoredFile {
    /// 原文 PDF。
    SourcePdf,
    /// 译文 PDF。
    TranslatedPdf,
    /// 原文 Markdown（OCR 结果）。
    OcrMarkdown,
    /// OCR 文档（规范化文档、Markdown）引用的图片所在的目录。复用 OCR 的任务自己的 `md/`
    /// 是空的，图片在产出 OCR 的那个任务下面，见 `resolve_ocr_markdown_images_dir`。
    OcrImagesDir,
    /// 规范化后的文档结构（document.v1.json）。
    NormalizedDocument,
    /// 规范化报告。
    NormalizationReport,
    /// 翻译清单。
    TranslationManifest,
    /// 表格翻译的结果（tables.v1.json）；没开表格翻译的任务没有。
    TableTranslations,
    /// 翻译调试索引。
    TranslationDebugIndex,
    /// 翻译请求日志（jsonl）。
    TranslationRequestJournal,
    /// 翻译 agent 的编辑部事件（editorial.v1，jsonl）；legacy 引擎的任务没有。
    AgentEditorialEvents,
    /// rpr_fit 引擎排的版面（目录 `reader-layout/`：清单 `manifest.json`、按页 `pages/*.json.gz`），在译文 PDF 旁边，
    /// 阅读页的 HTML 页照它画；Typst 排的任务没有（2026-11-28）。
    ReaderLayoutDir,
    /// 手机版的结果摘要（`phone-layout.v1.json`）；内容用 [`crate::phone_layout_report`] 读。
    PhoneLayoutReport,
}

/// 这个任务的这份产物存放的位置；任务里没有登记就是 `None`。
pub fn stored_path(job: &JobSnapshot, data_root: &Path, file: StoredFile) -> Option<PathBuf> {
    match file {
        StoredFile::SourcePdf => resolve_source_pdf(job, data_root),
        StoredFile::TranslatedPdf => resolve_output_pdf(job, data_root),
        StoredFile::OcrMarkdown => resolve_markdown_path(job, data_root),
        StoredFile::OcrImagesDir => resolve_ocr_markdown_images_dir(job, data_root),
        StoredFile::NormalizedDocument => resolve_normalized_document(job, data_root),
        StoredFile::NormalizationReport => resolve_normalization_report(job, data_root),
        StoredFile::TranslationManifest => resolve_translation_manifest(job, data_root),
        StoredFile::TableTranslations => resolve_table_translations(job, data_root),
        StoredFile::TranslationDebugIndex => resolve_translation_debug_index(job, data_root),
        StoredFile::TranslationRequestJournal => resolve_translation_request_journal(job, data_root),
        StoredFile::AgentEditorialEvents => resolve_agent_editorial_events(job, data_root),
        StoredFile::PhoneLayoutReport => resolve_phone_layout_report(job, data_root),
        StoredFile::ReaderLayoutDir => resolve_output_pdf(job, data_root)
            .and_then(|pdf| pdf.parent().map(|dir| dir.join(READER_LAYOUT_DIR))),
    }
}
