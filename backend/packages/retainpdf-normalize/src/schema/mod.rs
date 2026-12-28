//! `document.v1` 本身：默认值、词表、分类、校验、报告，以及读它的几个小函数。
mod adapt;
pub mod canonical_semantics;
pub mod classification;
pub mod consumer_reader;
pub(crate) mod contract_v1;
pub mod defaults;
pub mod legacy_compat;
pub mod markdown_fallback;
pub mod reporting;
pub mod text_flow;
pub mod validator;
pub mod version;
pub mod vocabulary;

pub use adapt::{
    adapt_path, adapt_payload, build, detect_ocr_provider, detect_ocr_provider_with_report, AdaptOptions,
};
