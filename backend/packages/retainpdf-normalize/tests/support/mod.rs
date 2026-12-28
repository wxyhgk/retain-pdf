//! 各测试共用的小工具。
#![allow(dead_code)]
use retainpdf_json::{parse, Value};
use retainpdf_normalize::py::Result;
use retainpdf_normalize::schema::{adapt_payload, validator, AdaptOptions};
use std::path::Path;

pub fn json(text: &str) -> Value {
    parse(text).unwrap_or_else(|error| panic!("{error}：{text}"))
}

pub fn options(provider: &str) -> AdaptOptions<'_> {
    AdaptOptions {
        document_id: "doc",
        source_json_path: Path::new("/tmp/raw.json"),
        provider,
        provider_version: "",
        allow_provider_mismatch: false,
    }
}

pub fn try_adapt(payload: &Value) -> Result<(Value, Value)> {
    adapt_payload(payload, &options(""))
}

/// 自动认服务商、转换、校验。
pub fn adapt(payload: &Value) -> Value {
    let (document, _) = try_adapt(payload).unwrap();
    validator::validate_document(&document).unwrap();
    document
}

pub fn blocks(document: &Value, page: usize) -> &[Value] {
    document["pages"][page]["blocks"].as_array().unwrap()
}

pub fn texts(document: &Value, page: usize) -> Vec<&str> {
    blocks(document, page).iter().map(|block| block["text"].as_str().unwrap()).collect()
}

#[track_caller]
pub fn assert_json(value: &Value, expected: &str) {
    assert_eq!(value, &json(expected));
}
