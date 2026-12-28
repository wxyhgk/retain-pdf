//! 一块是什么：先看合同字段（`content.kind`、`block_class`、三个角色），没有才看旧写法。
use crate::legacy::{self, canonical_kind, normalized};
use retainpdf_json::Value;
use retainpdf_py::{or_empty, Py, Result};
use std::collections::BTreeSet;

pub const BLOCK_CLASSES: &[&str] =
    &["title", "body", "formula", "image", "table", "code", "caption", "footnote", "metadata", "unknown"];

/// 写了具体的值，不是空、也不是 `unknown`。
fn is_known(value: &str) -> bool {
    !matches!(value, "" | "unknown")
}

fn is_title_role(structure: &str) -> bool {
    matches!(structure, "title" | "heading" | "section_heading" | "reference_heading")
}

fn is_caption_role(structure: &str) -> bool {
    matches!(structure, "caption" | "figure_caption" | "image_caption" | "table_caption" | "code_caption")
}

fn is_footnote_role(structure: &str) -> bool {
    matches!(structure, "footnote" | "image_footnote" | "table_footnote")
}

/// 看一块的语义。建的时候就把种类、大类、角色算好（都是小写），后面随便问。
///
/// 名字里带 `own_` 的只看块自己这一层写的，没写是空串；不带的没写时再看 `metadata`，还没有是 `unknown`。
#[derive(Clone, Debug)]
pub struct Block<'a> {
    source: &'a Value,
    kind: String,
    class: &'static str,
    layout_role: String,
    semantic_role: String,
    structure_role: String,
    policy_translate: Option<bool>,
}

impl<'a> Block<'a> {
    /// `item` 是 null 时当成空的块；不是对象就报错。
    pub fn of(item: &'a Value) -> Result<Self> {
        let source = or_empty(item);
        let metadata = source.child("metadata")?;
        let role = |key: &str| normalized(source.get(key).or_else(|| metadata.get(key)).unwrap_or(&Value::Null));
        let or_unknown = |role: String| if role.is_empty() { "unknown".into() } else { role };
        let mut block = Self {
            source,
            kind: resolve_kind(source)?,
            class: "unknown",
            layout_role: or_unknown(role("layout_role")),
            semantic_role: or_unknown(role("semantic_role")),
            structure_role: role("structure_role"),
            policy_translate: match source.field("policy_translate")?.as_bool() {
                Some(translate) => Some(translate),
                None => source.child("policy")?["translate"].as_bool(),
            },
        };
        block.class = block.resolve_class()?;
        Ok(block)
    }

    // ── 合同字段 ────────────────────────────────────────────────────────────

    /// 种类：`text`、`image`、`table`、`formula`、`code`、`unknown`。写了 `content.kind` 就以它为准。
    pub fn kind(&self) -> &str {
        &self.kind
    }

    /// 大类，[`BLOCK_CLASSES`] 之一。
    pub fn class(&self) -> &'static str {
        self.class
    }

    pub fn layout_role(&self) -> &str {
        &self.layout_role
    }

    pub fn semantic_role(&self) -> &str {
        &self.semantic_role
    }

    /// 没写是空串，不是 `unknown`。
    pub fn structure_role(&self) -> &str {
        &self.structure_role
    }

    pub fn policy_translate(&self) -> Option<bool> {
        self.policy_translate
    }

    /// 自己写的 `key`，掐掉空白、小写。
    fn own(&self, key: &str) -> String {
        self.source.get(key).map(normalized).unwrap_or_default()
    }

    pub fn own_layout_role(&self) -> String {
        self.own("layout_role")
    }

    pub fn own_semantic_role(&self) -> String {
        self.own("semantic_role")
    }

    pub fn own_structure_role(&self) -> String {
        self.own("structure_role")
    }

    /// 自己写的三个角色里第一个不空的。
    pub fn own_role(&self) -> String {
        ["layout_role", "semantic_role", "structure_role"].iter().map(|key| self.own(key)).find(|role| !role.is_empty()).unwrap_or_default()
    }

    /// `block_kind`，没有就 `block_type`，原样（不换旧写法）。
    pub fn own_kind(&self) -> String {
        ["block_kind", "block_type"].iter().map(|key| self.own(key)).find(|kind| !kind.is_empty()).unwrap_or_else(|| "unknown".into())
    }

    /// `raw_block_type`，没有就 `block_type`。
    pub fn own_raw_type(&self) -> String {
        ["raw_block_type", "block_type"].iter().map(|key| self.own(key)).find(|kind| !kind.is_empty()).unwrap_or_default()
    }

    /// `block_class` 写的是什么，不一定是 [`BLOCK_CLASSES`] 里的。
    pub fn own_class(&self) -> String {
        self.own("block_class")
    }

    pub fn has_own_class(&self) -> bool {
        is_known(&self.own_class())
    }

    /// 三个角色里有没有写了具体值的。
    pub fn has_role(&self) -> bool {
        [&self.layout_role, &self.semantic_role, &self.structure_role].iter().any(|role| is_known(role))
    }

    /// 写了合同字段（种类、大类、角色任一样），旧写法就不看了。
    pub fn is_declared(&self) -> bool {
        self.declares_kind() || self.has_own_class() || self.has_role()
    }

    fn declares_kind(&self) -> bool {
        self.source["content"].get("kind").is_some()
    }

    fn resolve_class(&self) -> Result<&'static str> {
        let known = |value: &str| BLOCK_CLASSES.iter().copied().find(|class| *class == value);
        if let Some(class) = known(&self.own_class()) {
            return Ok(class);
        }
        if self.is_visual() {
            return Ok(known(&self.kind).unwrap_or("unknown"));
        }
        if !self.declares_kind() && !self.has_role() {
            if let Some(class) = legacy::aliases(self.source)?.iter().find_map(|alias| legacy::block_class(alias)) {
                return Ok(class);
            }
        }
        let (layout, semantic, structure) =
            (self.layout_role.as_str(), self.semantic_role.as_str(), self.structure_role.as_str());
        Ok(if self.kind != "text" {
            "unknown"
        } else if semantic == "abstract" || matches!(layout, "title" | "heading") || is_title_role(structure) {
            "title"
        } else if layout == "caption" || is_caption_role(structure) {
            "caption"
        } else if layout == "footnote" || is_footnote_role(structure) {
            "footnote"
        } else if matches!(semantic, "metadata" | "affiliation" | "acknowledgement")
            || matches!(layout, "header" | "footer" | "page_number")
            || matches!(structure, "header" | "footer" | "metadata" | "formula_number")
        {
            "metadata"
        } else {
            "body"
        })
    }

    // ── 判断 ────────────────────────────────────────────────────────────────

    /// 公式、图、表、代码。
    fn is_visual(&self) -> bool {
        matches!(self.kind.as_str(), "formula" | "image" | "table" | "code")
    }

    pub fn is_textual(&self) -> bool {
        self.kind == "text"
    }

    /// 照标题翻译、排版。细的角色优先于大类：摘要的大类是 `title`，但照正文。
    pub fn is_title_like(&self) -> bool {
        !self.is_visual()
            && (matches!(self.layout_role.as_str(), "title" | "heading")
                || is_title_role(&self.structure_role)
                || self.structure_role == "document_title"
                || (!self.has_role() && self.class == "title"))
    }

    /// 是文章的题目，不算小节标题。
    pub fn is_document_title(&self) -> Result<bool> {
        if self.is_declared() {
            return Ok(self.layout_role == "title" || matches!(self.structure_role.as_str(), "document_title" | "title"));
        }
        let is_title = |name: String| matches!(name.as_str(), "doc_title" | "title");
        Ok(is_title(legacy::sub_type(self.source)?) || is_title(legacy::raw_type(self.source)?))
    }

    pub fn is_caption_like(&self) -> bool {
        self.class == "caption" || self.layout_role == "caption" || is_caption_role(&self.structure_role)
    }

    pub fn is_footnote_like(&self) -> bool {
        self.class == "footnote" || self.layout_role == "footnote" || is_footnote_role(&self.structure_role)
    }

    pub fn is_metadata_like(&self) -> bool {
        self.class == "metadata" || self.semantic_role == "metadata"
    }

    pub fn is_reference_heading(&self) -> bool {
        self.structure_role == "reference_heading"
    }

    /// 一条参考文献，只看合同字段。
    pub fn is_reference_entry(&self) -> bool {
        self.semantic_role == "reference" || self.structure_role == "reference_entry"
    }

    /// 一条参考文献；大类和角色都没写的旧块再看旧写法。翻译用这个。
    pub fn is_reference_entry_or_legacy(&self) -> Result<bool> {
        const ALIASES: &[&str] = &["reference_entry", "reference_content", "reference_zone", "ref_text"];
        Ok(self.is_reference_entry()
            || (!self.has_own_class() && !self.has_role() && self.has_legacy_alias(ALIASES)?))
    }

    /// 同上，渲染用这个，窄一些：写了 `content.kind` 就不看旧写法，旧写法也只认两种。
    pub fn is_rendered_reference_entry(&self) -> Result<bool> {
        Ok(self.is_reference_entry()
            || (!self.is_declared() && self.has_legacy_alias(&["reference_entry", "reference_zone"])?))
    }

    pub fn is_algorithm_like(&self) -> Result<bool> {
        if self.has_role() {
            return Ok(self.own_semantic_role() == "algorithm"
                || matches!(self.own_structure_role().as_str(), "algorithm" | "code_block"));
        }
        if self.has_own_class() && self.class != "code" {
            return Ok(false);
        }
        self.has_legacy_alias(&["algorithm"])
    }

    /// 正文、摘要。大类是正文的图注块也算，要排除用 [`Self::is_plain_bodylike`]。
    pub fn is_bodylike(&self) -> bool {
        if !self.is_textual() {
            return false;
        }
        if self.semantic_role == "abstract" {
            return matches!(self.layout_role.as_str(), "unknown" | "paragraph" | "list_item")
                && matches!(self.structure_role.as_str(), "" | "body" | "abstract");
        }
        self.class == "body" && !self.is_reference_entry() && !self.is_reference_heading()
    }

    /// 文字，不是图注、脚注、参考文献、标题。
    pub fn is_plain_text(&self) -> bool {
        self.is_textual()
            && !(self.is_caption_like() || self.is_footnote_like() || self.is_reference_entry() || self.is_title_like())
    }

    /// 普通的正文段落。
    pub fn is_plain_bodylike(&self) -> bool {
        self.is_plain_text() && self.is_bodylike()
    }

    /// [`Self::is_plain_text`]，旧写法的参考文献也排除。渲染用。
    pub fn is_rendered_plain_text(&self) -> Result<bool> {
        Ok(self.is_plain_text() && !self.is_rendered_reference_entry()?)
    }

    /// [`Self::is_plain_bodylike`]，旧写法的参考文献也排除。渲染用。
    pub fn is_rendered_plain_bodylike(&self) -> Result<bool> {
        Ok(self.is_bodylike() && self.is_rendered_plain_text()?)
    }

    /// 它是什么，所有说法：写了的角色，没有就用大类；没写合同字段的旧块再加上旧写法。
    pub fn role_values(&self) -> Result<BTreeSet<String>> {
        let roles = [&self.layout_role, &self.semantic_role, &self.structure_role];
        let mut values: BTreeSet<String> = roles.into_iter().filter(|role| is_known(role)).cloned().collect();
        if values.is_empty() && self.class != "unknown" {
            values.insert(self.class.into());
        }
        if !self.is_declared() {
            values.extend(legacy::aliases(self.source)?);
        }
        Ok(values)
    }

    /// 诊断里写的种类：版面角色，没有用大类，再没有用种类。
    pub fn label(&self) -> &str {
        if is_known(&self.layout_role) {
            &self.layout_role
        } else if self.class != "unknown" {
            self.class
        } else {
            &self.kind
        }
    }

    // ── 旧写法 ──────────────────────────────────────────────────────────────

    /// `normalized_sub_type`，没有就 `sub_type`，再没有看 `metadata` 里的。
    pub fn sub_type(&self) -> Result<String> {
        legacy::sub_type(self.source)
    }

    /// 自己的和 `metadata` 里的 `tags`。
    pub fn tags(&self) -> Result<BTreeSet<String>> {
        legacy::tags(self.source)
    }

    /// 旧标签写着不翻、保留原文。
    pub fn has_skip_translation_tag(&self) -> Result<bool> {
        let tags = self.tags()?;
        Ok(["skip_translation", "keep_origin", "preserve_source"].iter().any(|tag| tags.contains(*tag)))
    }

    pub(crate) fn has_legacy_alias(&self, wanted: &[&str]) -> Result<bool> {
        Ok(legacy::aliases(self.source)?.iter().any(|alias| wanted.contains(&alias.as_str())))
    }
}

fn resolve_kind(source: &Value) -> Result<String> {
    if let Some(kind) = source.child("content")?.get("kind") {
        return Ok(canonical_kind(&normalized(kind)).into());
    }
    for key in ["block_kind", "type", "block_type"] {
        let value = source.label(key)?;
        if !value.is_empty() {
            return Ok(canonical_kind(&value).into());
        }
    }
    Ok("unknown".into())
}
