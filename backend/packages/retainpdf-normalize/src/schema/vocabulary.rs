//! 合同里写死的几张词表，和本包根目录的 `document.v1.schema.json` 保持一致（`tests/schema.rs` 比对）。

pub const CONTENT_KINDS: [&str; 6] = ["text", "image", "table", "formula", "code", "unknown"];

/// `type` 就是 `content.kind`，给旧读法留着。
pub const BLOCK_TYPES: [&str; 6] = CONTENT_KINDS;

/// 文字块里的行内公式写 `inline_formula`；`formula` 留给行间公式和旧数据。
pub const SEGMENT_TYPES: [&str; 3] = ["text", "inline_formula", "formula"];

pub const BLOCK_CLASSES: [&str; 10] =
    ["title", "body", "formula", "image", "table", "code", "caption", "footnote", "metadata", "unknown"];

pub const LAYOUT_ROLES: [&str; 11] = [
    "title", "heading", "paragraph", "list_item", "caption", "header", "footer", "footnote", "page_number", "toc",
    "unknown",
];

pub const SEMANTIC_ROLES: [&str; 8] = [
    "body", "abstract", "reference", "metadata", "affiliation", "acknowledgement", "table_of_contents", "unknown",
];

/// `structure_role` 是开放的，校验时不查这张表，只列出现在会写、会认的。
pub const STRUCTURE_ROLES: [&str; 27] = [
    "",
    "body",
    "abstract",
    "document_title",
    "title",
    "heading",
    "section_heading",
    "caption",
    "figure_caption",
    "image_caption",
    "table_caption",
    "code_caption",
    "footnote",
    "image_footnote",
    "table_footnote",
    "header",
    "footer",
    "metadata",
    "formula_number",
    "reference_heading",
    "reference_entry",
    "table_of_contents",
    "example_line",
    "example_intro",
    "option_header",
    "option_description",
    // 符号表按文字层拆出来的一条
    "symbol_entry",
];
