//! 写提示词、分类时看的一块：从译文记录里取出要用的，格式定死，只读。
use crate::item::source_text;
use crate::text_rules::structure_style_hint;
use crate::value::get_or;
use retainpdf_blocks::Block;
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{dict, int, items, squeeze, str, strip, truthy, type_name, Error, Py, Result};
use retainpdf_regex::regex;

/// 整本书共用的翻译设定。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct DocumentContext {
    pub mode: String,
    pub target_language: String,
    pub domain_guidance: String,
    pub rule_guidance: String,
    pub glossary_guidance: String,
}

impl Default for DocumentContext {
    fn default() -> Self {
        Self {
            mode: "fast".into(),
            target_language: "zh-CN".into(),
            domain_guidance: String::new(),
            rule_guidance: String::new(),
            glossary_guidance: String::new(),
        }
    }
}

/// 一块的上下文，用 [`build_item_context`] 建。
#[derive(Clone, Debug, Default, PartialEq)]
pub struct ItemContext {
    pub item_id: String,
    pub source_text: String,
    pub protected_source_text: String,
    pub page_idx: i64,
    pub order: usize,
    /// `block_type` 和 `block_kind` 是同一个值。
    pub block_kind: String,
    pub block_class: String,
    pub layout_role: String,
    pub semantic_role: String,
    pub effective_role: String,
    pub bbox: Vec<Value>,
    pub lines: Vec<Value>,
    pub line_texts: Vec<String>,
    pub text_flow: String,
    pub has_inline_formula: bool,
    pub math_mode: String,
    pub style_hint: String,
    pub continuation_group: String,
    /// 前后文只供理解，占位符已经去掉、空白并成一个。
    pub context_before: String,
    pub context_after: String,
    pub metadata: Object,
    pub toc_entries: Vec<Value>,
    /// 只对这一块生效的术语说明。
    pub scoped_terms_guidance: String,
    pub is_reference: bool,
    pub is_title: bool,
}

impl ItemContext {
    /// 要不要按原来的分行翻：目录、代码样的块要，正文不要。
    pub fn is_line_structured(&self) -> Result<bool> {
        let role = self.metadata.get("structure_role").map(retainpdf_py::str_or_empty).unwrap_or_default();
        if strip(&role).to_lowercase() == "table_of_contents" || !self.toc_entries.is_empty() {
            return Ok(true);
        }
        Ok(!matches!(&*self.semantic_role, "body" | "abstract") && self.text_flow == "preserve_lines")
    }

    pub fn source_for_prompt(&self) -> Result<String> {
        if self.is_line_structured()? && !self.line_texts.is_empty() {
            let filled: Vec<&str> = self.line_texts.iter().map(|line| &**line).filter(|line| !strip(line).is_empty()).collect();
            return Ok(filled.join("\n"));
        }
        Ok(self.protected_source_text.clone())
    }

    /// 一次发几块时，每块在请求里的样子。
    pub fn as_batch_payload(&self) -> Result<Value> {
        let mut payload = Object::new();
        payload.insert("item_id", self.item_id.as_str());
        payload.insert("source_text", self.source_for_prompt()?);
        if !self.style_hint.is_empty() {
            payload.insert("style_hint", self.style_hint.as_str());
        }
        if self.is_line_structured()? && !self.line_texts.is_empty() {
            payload.insert("text_flow", "preserve_lines");
            payload.insert("line_count", self.line_texts.len() as i64);
            payload.insert("instruction", "保持原文多行结构，译文尽量使用相同换行数量和行序。");
        }
        if !self.toc_entries.is_empty() {
            payload.insert("structure", "table_of_contents");
            payload.insert(
                "instruction",
                "这是目录页内容。逐行翻译标题，保留章节编号、点线省略号和页码的位置关系，不要合并行。",
            );
        }
        if !self.continuation_group.is_empty() {
            payload.insert("continuation_group", self.continuation_group.as_str());
        }
        for (key, text) in [("context_before", &self.context_before), ("context_after", &self.context_after)] {
            if !text.is_empty() {
                payload.insert(key, format!("仅供理解，禁止翻译进输出：{text}"));
            }
        }
        Ok(payload.into())
    }

    /// 给分类规则、分类模型看的记录。
    pub fn as_classification_record(&self) -> Value {
        let mut record = object! {
            "order" => self.order as i64,
            "item_id" => self.item_id.as_str(),
            "block_type" => self.block_kind.as_str(),
            "block_kind" => self.block_kind.as_str(),
            "block_class" => self.block_class.as_str(),
            "layout_role" => self.layout_role.as_str(),
            "semantic_role" => self.semantic_role.as_str(),
            "effective_role" => self.effective_role.as_str(),
            "bbox" => self.bbox.clone(),
            "source_text" => self.source_text.as_str(),
            "line_count" => self.lines.len() as i64,
            "lines" => self.lines.clone(),
            "line_texts" => self.line_texts.clone(),
            "has_inline_formula" => self.has_inline_formula,
            "metadata" => self.metadata.clone(),
        };
        if let (Some(record), false) = (record.as_object_mut(), self.toc_entries.is_empty()) {
            record.insert("toc_entries", self.toc_entries.clone());
        }
        record
    }
}

/// `order` 是页里第几块（从 1 数，不知道给 0）；`page_idx` 不给就用记录里的。
pub fn build_item_context(item: &Value, order: usize, page_idx: Option<i64>) -> Result<ItemContext> {
    let or = |text: String, fallback: &str| if text.is_empty() { fallback.to_owned() } else { text };
    let lines = item.children("lines")?.into_owned();
    let mut line_texts = Vec::new();
    for line in item.find("source_line_texts")?.map(items).transpose()?.unwrap_or_default().iter() {
        line_texts.push(strip(&str(line)).to_owned());
    }
    line_texts.retain(|line| !line.is_empty());
    if line_texts.is_empty() {
        line_texts = lines.iter().map(line_text).collect::<Result<_>>()?;
    }
    let page_idx = match page_idx {
        Some(page_idx) => page_idx,
        None => int(item.field("page_idx")?).ok().and_then(|page_idx| page_idx.as_i64()).unwrap_or(0),
    };
    let kind = get_or(item, "block_type", "")?;
    let roles = object! {
        "block_type" => kind.clone(),
        "block_kind" => get_or(item, "block_kind", kind)?,
        "block_class" => item.field("block_class")?.clone(),
        "layout_role" => item.field("layout_role")?.clone(),
        "semantic_role" => item.field("semantic_role")?.clone(),
        "structure_role" => item.field("structure_role")?.clone(),
        "policy_translate" => item.field("policy_translate")?.clone(),
        "metadata" => get_or(item, "metadata", Object::new())?,
    };
    let roles = Block::of(&roles)?;
    let block = Block::of(item)?;
    let mut has_inline_formula = truthy(item.field("formula_map")?);
    for segment in item.children("segments")?.iter() {
        has_inline_formula |= segment.field("type")?.as_str() == Some("inline_equation");
    }
    let has_continuation = or(item.text("translation_context_mode")?.into_owned(), "needed");
    let has_continuation = strip(&has_continuation).to_lowercase() != "off";
    let continuation = |key: &str| if has_continuation { context_text(item, key) } else { Ok(String::new()) };
    Ok(ItemContext {
        item_id: item.text("item_id")?.into_owned(),
        source_text: item.text("source_text")?.into_owned(),
        protected_source_text: source_text(item)?,
        page_idx,
        order,
        block_kind: roles.own_kind(),
        block_class: roles.class().into(),
        layout_role: roles.own_layout_role(),
        semantic_role: roles.own_semantic_role(),
        effective_role: or(roles.own_role(), "body"),
        bbox: item.children("bbox")?.into_owned(),
        lines,
        line_texts,
        text_flow: or(item.label("text_flow")?, "flow"),
        has_inline_formula,
        math_mode: or(item.trimmed("math_mode")?, "direct_typst"),
        style_hint: structure_style_hint(item)?,
        continuation_group: item.text("continuation_group")?.into_owned(),
        context_before: joined(context_text(item, "translation_context_before")?, continuation("continuation_prev_text")?),
        context_after: joined(continuation("continuation_next_text")?, context_text(item, "translation_context_after")?),
        metadata: dict(retainpdf_py::or_empty(item.field("metadata")?))?,
        toc_entries: item.children("toc_entries")?.into_owned(),
        scoped_terms_guidance: item.trimmed("_scoped_terms_guidance")?,
        is_reference: block.is_reference_entry_or_legacy()?,
        is_title: block.is_title_like(),
    })
}

/// 一页，按顺序从 1 编号。
pub fn build_page_item_contexts(payload: &[Value], page_idx: Option<i64>) -> Result<Vec<ItemContext>> {
    payload.iter().zip(1..).map(|(item, order)| build_item_context(item, order, page_idx)).collect()
}

fn line_text(line: &Value) -> Result<String> {
    let mut parts = Vec::new();
    for (index, span) in line.find("spans")?.map(items).transpose()?.unwrap_or_default().iter().enumerate() {
        parts.push(match span.find("content")? {
            None => String::new(),
            Some(Value::String(text)) => text.to_string(),
            Some(other) => {
                let found = type_name(other);
                return Err(Error::type_error(format!("sequence item {index}: expected str instance, {found} found")));
            }
        });
    }
    Ok(strip(&parts.join(" ")).into())
}

/// 占位符去掉，空白并成一个。
pub fn sanitize_prompt_context_text(text: &str) -> Result<String> {
    Ok(squeeze(&regex!(r"<[a-z]\d+-[0-9a-z]{3}/>|@@P\d+@@|\[\[FORMULA_\d+]]").sub(" ", text)?))
}

fn context_text(item: &Value, key: &str) -> Result<String> {
    sanitize_prompt_context_text(&item.text(key)?)
}

fn joined(before: String, after: String) -> String {
    if before.is_empty() || after.is_empty() { before + &after } else { format!("{before} {after}") }
}
