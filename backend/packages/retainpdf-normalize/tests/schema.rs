//! 统一格式本身：分类、语义、默认值、校验、报告、文字流、Markdown 兜底。
mod support;

use retainpdf_json::{to_string, Style, Value};
use retainpdf_normalize::schema::canonical_semantics::{from_flat_item, from_normalized_block};
use retainpdf_normalize::schema::classification::{derive_block_class, resolve_block_class, resolve_content_kind};
use retainpdf_normalize::schema::{
    adapt_path, consumer_reader, defaults, detect_ocr_provider, markdown_fallback, reporting, text_flow, validator, AdaptOptions,
};
use retainpdf_normalize::schema::vocabulary::*;
use std::path::PathBuf;
use support::*;

/// 用完就删的临时目录。
struct TempDir(PathBuf);

impl TempDir {
    fn new(name: &str) -> Self {
        let path = std::env::temp_dir().join(format!("retainpdf-normalize-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&path);
        std::fs::create_dir_all(&path).unwrap();
        Self(path)
    }

    fn write(&self, name: &str, bytes: impl AsRef<[u8]>) -> PathBuf {
        let path = self.0.join(name);
        std::fs::create_dir_all(path.parent().unwrap()).unwrap();
        std::fs::write(&path, bytes).unwrap();
        path
    }
}

impl Drop for TempDir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

fn flat_payload() -> Value {
    json(
        r#"{"provider": "generic_flat_ocr", "pages": [{"width": 400.0, "height": 500.0, "unit": "pt", "blocks": [
            {"type": "text", "sub_type": "title", "bbox": [20, 20, 320, 56], "text": "Document Title", "tags": ["title"]},
            {"type": "text", "sub_type": "abstract", "bbox": [20, 70, 260, 90], "text": "This is the abstract body."},
            {"type": "image", "sub_type": "figure", "bbox": [40, 120, 160, 240], "text": "",
             "metadata": {"asset_key": "img_001", "asset_url": "https://example.test/img_001.png", "asset_kind": "remote_image"}}
        ]}]}"#,
    )
}

fn invalid(document: &Value) -> String {
    let error = validator::validate_document(document).unwrap_err();
    assert_eq!(error.kind, "DocumentSchemaValidationError");
    error.message
}

fn first_block(document: &mut Value) -> &mut Value {
    &mut document.get_mut("pages").unwrap().as_array_mut().unwrap()[0].get_mut("blocks").unwrap().as_array_mut().unwrap()[0]
}

#[test]
fn 块类别只看种类和角色() {
    for (kind, layout, semantic, structure, expected) in [
        ("text", "paragraph", "body", "body", "body"),
        ("text", "paragraph", "abstract", "body", "title"),
        ("text", "heading", "unknown", "heading", "title"),
        ("text", "paragraph", "reference", "reference_entry", "body"),
        ("text", "caption", "unknown", "figure_caption", "caption"),
        ("text", "footnote", "unknown", "table_footnote", "footnote"),
        ("text", "paragraph", "metadata", "formula_number", "metadata"),
        ("formula", "unknown", "unknown", "", "formula"),
        ("image", "unknown", "unknown", "", "image"),
        ("table", "unknown", "unknown", "", "table"),
        ("code", "unknown", "unknown", "", "code"),
    ] {
        assert_eq!(derive_block_class(kind, layout, semantic, structure), expected, "{kind} {semantic}");
    }
}

#[test]
fn 旧数据按子类型和别名认类别() {
    for (block, expected) in [
        (r#"{"type": "text", "layout_role": "paragraph", "semantic_role": "abstract", "structure_role": "body"}"#, "title"),
        (r#"{"block_kind": "text", "normalized_sub_type": "title"}"#, "title"),
        (r#"{"block_kind": "text", "normalized_sub_type": "display_formula"}"#, "formula"),
        (r#"{"block_kind": "text", "normalized_sub_type": "formula_number"}"#, "metadata"),
        (r#"{"block_kind": "text", "normalized_sub_type": "figure_caption"}"#, "caption"),
        (r#"{"block_type": "formula"}"#, "formula"),
        (r#"{"raw_block_type": "display_formula"}"#, "formula"),
        (r#"{"block_type": "image_body"}"#, "image"),
        (r#"{"block_type": "table_html"}"#, "table"),
        (r#"{"block_type": "code_block"}"#, "code"),
        (r#"{"block_type": "text", "metadata": {"semantic_role": "abstract", "structure_role": "body"}}"#, "title"),
        // 新字段说了算，留下来的旧子类型不管。
        (
            r#"{"block_kind": "text", "layout_role": "paragraph", "semantic_role": "body", "structure_role": "body",
                "normalized_sub_type": "display_formula"}"#,
            "body",
        ),
    ] {
        assert_eq!(resolve_block_class(&json(block)).unwrap(), expected, "{block}");
    }
    let inline = json(r#"{"block_type": "inline_formula"}"#);
    assert_eq!(resolve_content_kind(&inline).unwrap(), "inline_formula");
    assert_ne!(resolve_block_class(&inline).unwrap(), "formula");
}

#[test]
fn 归一化的块类别和角色对不上要报错() {
    let block = json(
        r#"{"content": {"kind": "text"}, "block_class": "caption", "layout_role": "paragraph",
            "semantic_role": "body", "structure_role": "body"}"#,
    );
    let error = from_normalized_block(&block).unwrap_err();
    assert_eq!(error.kind, "ValueError");
    assert!(error.message.contains("block_class conflicts"), "{error}");
}

#[test]
fn 新字段压过旧别名() {
    let block = json(
        r#"{"content": {"kind": "text"}, "block_class": "body", "layout_role": "paragraph", "semantic_role": "body",
            "structure_role": "body", "normalized_sub_type": "display_formula", "tags": ["caption", "footnote"],
            "derived": {"role": "figure_caption"}, "raw_block_type": "table_html"}"#,
    );
    assert_eq!(resolve_content_kind(&block).unwrap(), "text");
    let profile = from_flat_item(&block).unwrap();
    assert_eq!(profile.block_class, "body");
    assert!(!profile.is_caption() && !profile.is_footnote());
}

#[test]
fn 摘要算标题类但按正文排() {
    let profile = from_flat_item(&json(
        r#"{"content": {"kind": "text"}, "block_class": "title", "layout_role": "paragraph",
            "semantic_role": "abstract", "structure_role": "body"}"#,
    ))
    .unwrap();
    assert!(profile.is_title() && profile.is_bodylike() && profile.is_plain_text());
    assert!(!profile.uses_title_style());
    assert!(from_flat_item(&json(r#"{"block_kind": "text", "block_class": "title"}"#)).unwrap().uses_title_style());
}

#[test]
fn 没写角色的只有文字块算正文() {
    for (kind, class, expected) in [("text", "body", true), ("image", "image", false), ("code", "code", false)] {
        let block = json(&format!(
            r#"{{"content": {{"kind": "{kind}"}}, "block_class": "{class}", "layout_role": "unknown",
                "semantic_role": "unknown", "structure_role": ""}}"#
        ));
        assert_eq!(from_normalized_block(&block).unwrap().is_bodylike(), expected, "{kind}");
    }
}

#[test]
fn 嵌套和摊平两种写法读出来一样() {
    let nested = from_normalized_block(&json(
        r#"{"content": {"kind": "text"}, "block_class": "caption", "layout_role": "caption", "semantic_role": "unknown",
            "structure_role": "table_caption", "policy": {"translate": true}}"#,
    ));
    let flat = from_flat_item(&json(
        r#"{"block_kind": "text", "block_class": "caption", "layout_role": "caption", "semantic_role": "unknown",
            "structure_role": "table_caption", "policy_translate": true}"#,
    ));
    let flat = flat.unwrap();
    assert_eq!(nested.unwrap(), flat);
    assert_eq!(flat.policy_translate, Some(true));
}

#[test]
fn 通用扁平格式补齐合同字段() {
    let document = adapt(&flat_payload());
    assert_eq!(document["doc_id"].as_str(), Some("doc"));
    let [title, summary, image] = blocks(&document, 0) else { panic!("应有三块") };
    assert_json(&title["content"], r#"{"kind": "text", "text": "Document Title"}"#);
    assert_json(&title["policy"], r#"{"translate": false, "translate_reason": "provider_non_body:title"}"#);
    assert_eq!(title["geometry"]["bbox"], title["bbox"]);
    assert_eq!(title["block_class"].as_str(), Some("title"));
    assert_json(&summary["policy"], r#"{"translate": true, "translate_reason": "provider_body_whitelist:abstract"}"#);
    assert_eq!(summary["semantic_role"].as_str(), Some("abstract"));
    assert_json(&image["content"], r#"{"kind": "image", "asset_id": "img_001", "asset_ids": ["img_001"], "text": ""}"#);
    assert_json(&image["policy"], r#"{"translate": false, "translate_reason": "provider_non_text:image"}"#);
}

#[test]
fn 校验拦下互相矛盾的字段() {
    let document = adapt(&flat_payload());
    for (key, value, expected) in [
        ("geometry", r#"{"bbox": [1, 2, 3, 4]}"#, "must match block.bbox"),
        ("type", r#""formula""#, "must match content.kind"),
        ("text", r#""别的文字""#, "must match content.text"),
        ("block_class", r#""body""#, "expected 'title'"),
    ] {
        let mut document = document.clone();
        first_block(&mut document).as_object_mut().unwrap().insert(key, json(value));
        let message = invalid(&document);
        assert!(message.contains(expected), "{key}：{message}");
    }
    let mut extended = document;
    first_block(&mut extended).as_object_mut().unwrap().insert("structure_role", "provider_extension");
    validator::validate_document(&extended).unwrap();
}

#[test]
fn 校验的报错文字和以前一样() {
    assert_eq!(invalid(&json("[]")), "$: expected dict, got list");
    assert_eq!(invalid(&json("{}")), "$: missing key 'schema'");
    let mut old = adapt(&flat_payload());
    old.as_object_mut().unwrap().insert("schema_version", "1.0");
    assert_eq!(invalid(&old), "$.schema_version: expected one of ('1.1',), got '1.0'");
}

#[test]
fn 默认值补上并记数() {
    let mut document = json(r#"{"pages": [{"blocks": [{"bbox": [0, 0, 100, 20], "text": "hello", "type": "text"}]}]}"#);
    let report = defaults::apply_document_defaults(&mut document).unwrap();
    let block = first_block(&mut document);
    assert_eq!(block["continuation_hint"], defaults::default_block_continuation_hint());
    assert_json(&block["geometry"], r#"{"bbox": [0, 0, 100, 20]}"#);
    assert_json(&block["content"], r#"{"kind": "text", "text": "hello"}"#);
    assert_eq!(report["block_defaults"]["geometry"].as_i64(), Some(1));
    assert_eq!(report["blocks_seen"].as_i64(), Some(1));
    assert_eq!(document["page_count"].as_i64(), Some(1));
}

#[test]
fn 报告汇总与重算() {
    let (document, report) = try_adapt(&flat_payload()).unwrap();
    let summary = reporting::build_normalization_summary(&report).unwrap();
    assert_eq!(summary["provider"].as_str(), Some("generic_flat_ocr"));
    assert_eq!(summary["block_count"].as_i64(), Some(3));
    assert_eq!(summary["valid"].as_bool(), Some(true));
    assert_eq!(summary["detection_matched"].as_bool(), Some(true));

    let mut smaller = document;
    first_block(&mut smaller).as_object_mut().unwrap().insert("order", 0);
    smaller.get_mut("pages").unwrap().as_array_mut().unwrap()[0].get_mut("blocks").unwrap().as_array_mut().unwrap().pop();
    let refreshed = reporting::refresh_report_for_final_document(&report, &smaller).unwrap();
    assert_eq!(refreshed["validation"]["block_count"].as_i64(), Some(2));

    // 什么都没有也给全套零值；字段写坏了按 Python 的 int() 报错。
    assert_eq!(reporting::build_normalization_summary(&Value::Null).unwrap()["block_count"].as_i64(), Some(0));
    let error = reporting::build_normalization_summary(&json(r#"{"validation": {"page_count": "x"}}"#)).unwrap_err();
    assert_eq!((error.kind, &*error.message), ("ValueError", "invalid literal for int() with base 10: 'x'"));
}

#[test]
fn 认不出服务商要报错() {
    let error = detect_ocr_provider(&json(r#"{"what": 1}"#)).unwrap_err();
    assert_eq!((error.kind, &*error.message), ("RuntimeError", "Unable to detect OCR provider for non-normalized payload."));
    let error = retainpdf_normalize::schema::adapt_payload(&flat_payload(), &options("paddle")).unwrap_err();
    assert!(error.message.starts_with("Explicit OCR provider does not match detected provider: provider=paddle"), "{error}");
}

#[test]
fn 从文件读和直接给内容结果一样() {
    let dir = TempDir::new("path");
    let path = dir.write("raw.json", to_string(&flat_payload(), &Style::default()));
    let options = AdaptOptions { source_json_path: &path, ..options("") };
    let (document, _) = adapt_path(&options).unwrap();
    assert_eq!(texts(&document, 0), texts(&adapt(&flat_payload()), 0));

    let error = adapt_path(&AdaptOptions { source_json_path: "/没有/raw.json".as_ref(), ..options }).unwrap_err();
    assert_eq!((error.kind, &*error.message), ("FileNotFoundError", "[Errno 2] No such file or directory: '/没有/raw.json'"));
}

#[test]
fn 一行一条的文字按行保留() {
    let list = "1. University of California\n2. Independent Contributor\n3. Stanford University\n4. Michigan";
    assert_eq!(text_flow::classify_text_flow(list, &Value::Null).unwrap(), "preserve_lines");
    assert_eq!(text_flow::classify_text_flow("One plain sentence.", &Value::Null).unwrap(), "flow");
    let lines = json(r#"[{"spans": [{"content": "a"}, {"content": "b"}]}, {"spans": []}]"#);
    assert_eq!(text_flow::line_texts_from_lines(&lines).unwrap(), ["a b"]);
}

#[test]
fn 读块的小函数() {
    let document = adapt(&flat_payload());
    assert!(consumer_reader::is_normalized_document(&document).unwrap());
    assert!(consumer_reader::ensure_normalized_document(&flat_payload()).is_err());
    let image = &blocks(&document, 0)[2];
    assert_eq!(consumer_reader::block_kind(image).unwrap(), "image");
    assert_eq!(consumer_reader::block_asset_ids(image).unwrap(), ["img_001"]);
    assert_eq!(consumer_reader::block_policy_translate(image).unwrap(), Some(false));
    assert_eq!(consumer_reader::raw_block_type(&json("{}")).unwrap(), "unknown");
}

const MARKDOWN_DOCUMENT: &str = r#"{"schema": "normalized_document_v1", "schema_version": "1.1", "document_id": "md", "page_count": 1,
    "source": {"provider": "local"}, "derived": {}, "markers": {},
    "assets": {"page-1/figure.png": {"kind": "image", "uri": "ocr/provider-assets/figure.png", "source": "local"}},
    "pages": [{"page_index": 0, "page": 1, "blocks": [
        {"reading_order": 4, "content": {"kind": "table", "text": "", "table_html": "<table><tr><td>A</td></tr></table>"}},
        {"reading_order": 1, "content": {"kind": "text", "text": "Body after title."}, "layout_role": "paragraph"},
        {"reading_order": 3, "content": {"kind": "formula", "text": "E = mc^2"}, "sub_type": "display_formula"},
        {"reading_order": 0, "content": {"kind": "text", "text": "Canonical Title"}, "layout_role": "title", "structure_role": "title"},
        {"reading_order": 5, "content": {"kind": "image", "text": "<img src=\"figure.png\" alt=\"Pipeline [figure]\">",
            "asset_id": "page-1/figure.png", "asset_ids": ["page-1/figure.png"]}}
    ]}]}"#;

#[test]
fn 没有原始_markdown_时按阅读顺序拼一份() {
    let dir = TempDir::new("markdown");
    let normalized = dir.write("ocr/normalized/document.v1.json", MARKDOWN_DOCUMENT);
    dir.write("ocr/provider-assets/figure.png", "offline-image");

    let written = markdown_fallback::materialize_document_markdown_fallback(&normalized, &dir.0).unwrap().unwrap();
    let markdown = std::fs::read_to_string(&written).unwrap();
    let places: Vec<usize> = [
        "# Canonical Title",
        "Body after title.",
        "$$\nE = mc^2\n$$",
        "<table><tr><td>A</td></tr></table>",
        "![Pipeline \\[figure\\]](images/page-1/figure.png)",
    ]
    .iter()
    .map(|part| markdown.find(part).unwrap_or_else(|| panic!("缺 {part}：{markdown}")))
    .collect();
    assert!(places.is_sorted() && markdown.ends_with('\n'));
    assert_eq!(std::fs::read(dir.0.join("md/images/page-1/figure.png")).unwrap(), b"offline-image");
}

#[test]
fn 已有的_markdown_不动() {
    let dir = TempDir::new("markdown-kept");
    let normalized = dir.write("ocr/normalized/document.v1.json", MARKDOWN_DOCUMENT);
    let existing = dir.write("md/full.md", "provider-owned markdown\n");
    let found = markdown_fallback::materialize_document_markdown_fallback(&normalized, &dir.0).unwrap();
    assert_eq!(found, Some(existing.clone()));
    assert_eq!(std::fs::read(existing).unwrap(), b"provider-owned markdown\n");
}

#[test]
fn 词表和机器可读的合同一致() {
    let schema = retainpdf_json::parse(include_str!("../document.v1.schema.json")).unwrap();
    let check = |at: &[&str], values: &[&str]| {
        let found = at.iter().fold(&schema["$defs"], |value, key| &value[*key]);
        let found: Vec<_> = found["enum"].as_array().unwrap().iter().map(|value| value.as_str().unwrap()).collect();
        assert_eq!(found, values, "{at:?}");
    };
    check(&["segment", "properties", "type"], &SEGMENT_TYPES);
    check(&["content", "properties", "kind"], &CONTENT_KINDS);
    check(&["block", "properties", "block_class"], &BLOCK_CLASSES);
    check(&["block", "properties", "layout_role"], &LAYOUT_ROLES);
    check(&["block", "properties", "semantic_role"], &SEMANTIC_ROLES);
    // `type` 的先后不一样，取值一样
    let types = schema["$defs"]["block"]["properties"]["type"]["enum"].as_array().unwrap();
    assert!(types.len() == BLOCK_TYPES.len() && types.iter().all(|value| BLOCK_TYPES.contains(&value.as_str().unwrap())));
}
