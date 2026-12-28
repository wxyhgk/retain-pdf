//! 一个块的语义：把合同字段收成一个 [`BlockSemanticProfile`]，再问它是不是图注、脚注、正文……
use super::classification::{derive_block_class, resolve_block_class, resolve_content_kind};
use super::vocabulary::{BLOCK_CLASSES, CONTENT_KINDS};
use crate::py::{or_empty, str, str_repr, strip, truthy, Error, Py, Result};
use retainpdf_json::{object, Value};

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct BlockSemanticProfile {
    pub content_kind: String,
    pub block_class: String,
    pub layout_role: String,
    pub semantic_role: String,
    pub structure_role: String,
    pub policy_translate: Option<bool>,
}

fn normalized(value: &Value, default: &str) -> String {
    let text = if truthy(value) { strip(&str(value)).to_lowercase() } else { String::new() };
    if text.is_empty() {
        default.into()
    } else {
        text
    }
}

fn policy_translate(source: &Value) -> Result<Option<bool>> {
    if let Some(translate) = source.field("policy_translate")?.as_bool() {
        return Ok(Some(translate));
    }
    Ok(source.child("policy")?["translate"].as_bool())
}

/// 归一化文档里的块：字段互相对不上就报错。存下来的旧数据用 [`from_flat_item`]。
pub fn from_normalized_block(block: &Value) -> Result<BlockSemanticProfile> {
    let source = or_empty(block);
    let Some(kind) = source.child("content")?.get("kind") else {
        return Err(Error::value("normalized block must declare content.kind"));
    };
    let content_kind = normalized(kind, "unknown");
    if !CONTENT_KINDS.contains(&content_kind.as_str()) {
        return Err(Error::value(format!("unknown canonical content.kind: {}", str_repr(&content_kind))));
    }
    let layout_role = normalized(source.field("layout_role")?, "unknown");
    let semantic_role = normalized(source.field("semantic_role")?, "unknown");
    let structure_role = normalized(source.field("structure_role")?, "");
    let derived = derive_block_class(&content_kind, &layout_role, &semantic_role, &structure_role);
    if let Some(class) = source.find("block_class")? {
        let class = normalized(class, "unknown");
        if !BLOCK_CLASSES.contains(&class.as_str()) {
            return Err(Error::value(format!("unknown canonical block_class: {}", str_repr(&class))));
        }
        if class != derived {
            return Err(Error::value(format!(
                "canonical block_class conflicts with canonical roles: block_class={} derived={}",
                str_repr(&class),
                str_repr(derived)
            )));
        }
    }
    Ok(BlockSemanticProfile {
        content_kind,
        block_class: derived.into(),
        layout_role,
        semantic_role,
        structure_role,
        policy_translate: policy_translate(source)?,
    })
}

/// 拍平了存的块：新字段优先，没有就看旧字段。
pub fn from_flat_item(item: &Value) -> Result<BlockSemanticProfile> {
    let source = or_empty(item);
    let metadata = source.child("metadata")?;
    let role = |key: &str, default: &str| {
        normalized(source.get(key).or_else(|| metadata.get(key)).unwrap_or(&Value::Null), default)
    };
    Ok(BlockSemanticProfile {
        content_kind: resolve_content_kind(source)?,
        block_class: resolve_block_class(source)?,
        layout_role: role("layout_role", "unknown"),
        semantic_role: role("semantic_role", "unknown"),
        structure_role: role("structure_role", ""),
        policy_translate: policy_translate(source)?,
    })
}

impl BlockSemanticProfile {
    pub fn to_value(&self) -> Value {
        object! {
            "content_kind" => self.content_kind.as_str(),
            "block_class" => self.block_class.as_str(),
            "layout_role" => self.layout_role.as_str(),
            "semantic_role" => self.semantic_role.as_str(),
            "structure_role" => self.structure_role.as_str(),
            "policy_translate" => self.policy_translate,
        }
    }

    fn has_fine_role(&self) -> bool {
        [&self.layout_role, &self.semantic_role, &self.structure_role]
            .iter()
            .any(|role| !matches!(role.as_str(), "" | "unknown"))
    }

    fn has_title_role(&self) -> bool {
        matches!(self.layout_role.as_str(), "title" | "heading")
            || matches!(
                self.structure_role.as_str(),
                "document_title" | "title" | "heading" | "section_heading" | "reference_heading"
            )
    }

    pub fn has_meaningful_canonical_semantics(&self) -> bool {
        self.block_class != "unknown" || self.has_fine_role()
    }

    pub fn is_caption(&self) -> bool {
        self.block_class == "caption"
            || self.layout_role == "caption"
            || matches!(
                self.structure_role.as_str(),
                "caption" | "figure_caption" | "image_caption" | "table_caption" | "code_caption"
            )
    }

    pub fn is_footnote(&self) -> bool {
        self.block_class == "footnote"
            || self.layout_role == "footnote"
            || matches!(self.structure_role.as_str(), "footnote" | "image_footnote" | "table_footnote")
    }

    pub fn is_reference_heading(&self) -> bool {
        self.structure_role == "reference_heading"
    }

    pub fn is_reference_entry(&self) -> bool {
        self.semantic_role == "reference" || self.structure_role == "reference_entry"
    }

    pub fn is_metadata(&self) -> bool {
        self.block_class == "metadata" || self.semantic_role == "metadata"
    }

    /// 大类是标题，摘要也算；要按标题排版、翻译的用 [`Self::uses_title_style`]。
    pub fn is_title(&self) -> bool {
        self.block_class == "title" || self.has_title_role()
    }

    /// 细的角色优先于大类：摘要的大类是 `title`，但照正文排。
    pub fn uses_title_style(&self) -> bool {
        if matches!(self.content_kind.as_str(), "formula" | "image" | "table" | "code") {
            return false;
        }
        self.has_title_role() || (!self.has_fine_role() && self.block_class == "title")
    }

    pub fn is_bodylike(&self) -> bool {
        if self.content_kind != "text" {
            return false;
        }
        if self.semantic_role == "abstract" {
            return matches!(self.layout_role.as_str(), "" | "unknown" | "paragraph" | "list_item")
                && matches!(self.structure_role.as_str(), "" | "body" | "abstract");
        }
        self.block_class == "body" && !self.is_reference_entry() && !self.is_reference_heading()
    }

    pub fn is_textual(&self) -> bool {
        self.content_kind == "text"
    }

    pub fn is_plain_text(&self) -> bool {
        self.is_textual()
            && !(self.is_caption() || self.is_footnote() || self.is_reference_entry() || self.uses_title_style())
    }

    pub fn is_plain_bodylike(&self) -> bool {
        self.is_plain_text() && self.is_bodylike()
    }
}
