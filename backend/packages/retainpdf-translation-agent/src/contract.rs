//! 和接线之间的交接格式。格式改了就升 [`CONTRACT_VERSION`]，只加不改。
use crate::{Error, Result};
use retainpdf_json::{array, object, Object, Value};
use retainpdf_py::{self as py, Py};
use std::borrow::Cow;
use std::collections::HashMap;

pub const CONTRACT_VERSION: &str = "translation_agent.v1";

/// 接续组：被分栏、分页拆开的同一段话。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Group {
    pub id: String,
    /// 第几块，从 1 数。
    pub index: i64,
    pub of: i64,
}

/// 一块。
#[derive(Clone, Debug, Default)]
pub struct BlockInput {
    pub id: String,
    /// RetainPDF 自己的块分类，如 `paragraph`。
    pub class: String,
    pub text: String,
    pub translate: bool,
    /// 大概在版面哪里。
    pub place: String,
    pub class_label: String,
    /// 空的就是 `en`。
    pub source_lang: String,
    pub group: Option<Group>,
    pub relations: Object,
    pub attributes: Object,
    /// 已经定好的译文：agent 不再翻，只作上下文，结果里原样交回。
    pub fixed_translation: Option<String>,
    /// 接续组合成的一块原来是哪几块；接线不用填。
    pub members: Vec<String>,
    /// 接续组里这块和上一块之间夹着的独立公式（`$$ … $$`，几个就换行连起来）。
    pub formula_before: String,
}

impl BlockInput {
    pub(crate) fn request_record(&self, wanted: bool) -> Value {
        let mut record = Object::new();
        record.insert("id", &*self.id);
        record.insert("class", &*self.class);
        record.insert("where", &*self.place);
        record.insert("text", &*self.text);
        record.insert("translate", self.translate && self.fixed_translation.is_none() && wanted);
        if let Some(translation) = &self.fixed_translation {
            record.insert("translation", &**translation);
        }
        if !self.class_label.is_empty() {
            record.insert("class_label", &*self.class_label);
        }
        if let Some(Group { id, index, of }) = &self.group {
            record.insert("group", object! { "id" => &**id, "index" => *index, "of" => *of });
        }
        for (name, value) in [("relations", &self.relations), ("attributes", &self.attributes)] {
            if !value.is_empty() {
                record.insert(name, value.clone());
            }
        }
        if !matches!(&*self.source_lang, "" | "en") {
            record.insert("source_lang", &*self.source_lang);
        }
        if !self.members.is_empty() {
            record.insert("members", self.members.iter().map(|id| &**id).collect::<Value>());
        }
        record.into()
    }
}

#[derive(Clone, Debug, Default)]
pub struct PageInput {
    pub label: String,
    pub blocks: Vec<BlockInput>,
    pub section_path: Vec<String>,
    /// `{"title", "source_lang", "target_lang"}`
    pub document: Object,
    /// 属于哪一章，术语的作用域按它算；空的是不分章。
    pub chapter: String,
    /// 上下文包，接线不用填。
    pub context: Object,
}

impl PageInput {
    pub fn to_translate(&self) -> impl Iterator<Item = &BlockInput> {
        self.blocks.iter().filter(|block| block.translate && block.fixed_translation.is_none())
    }

    /// 译文已经定好的几块。
    pub(crate) fn fixed(&self) -> impl Iterator<Item = (&BlockInput, &str)> {
        self.blocks.iter().filter(|block| block.translate).filter_map(|block| Some((block, block.fixed_translation.as_deref()?)))
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Severity {
    /// 要重翻。
    Error,
    /// 只记下来给人看。
    Warn,
    /// 只用来算指标。
    Info,
}

impl Severity {
    fn name(self) -> &'static str {
        match self {
            Self::Error => "error",
            Self::Warn => "warn",
            Self::Info => "info",
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Issue {
    pub code: Cow<'static, str>,
    pub severity: Severity,
    pub message: String,
}

impl Issue {
    pub(crate) fn error(code: &'static str, message: impl Into<String>) -> Self {
        Self { code: code.into(), severity: Severity::Error, message: message.into() }
    }

    pub(crate) fn warn(code: &'static str, message: impl Into<String>) -> Self {
        Self { severity: Severity::Warn, ..Self::error(code, message) }
    }

    pub(crate) fn info(code: impl Into<Cow<'static, str>>, message: impl Into<String>) -> Self {
        Self { code: code.into(), severity: Severity::Info, message: message.into() }
    }

    pub(crate) fn is_error(&self) -> bool {
        self.severity == Severity::Error
    }

    fn to_json(&self) -> Value {
        object! { "code" => &*self.code, "severity" => self.severity.name(), "message" => &*self.message }
    }

    fn from_json(value: &Value) -> Result<Self> {
        let severity = match &*value.text("severity")? {
            "error" => Severity::Error,
            "warn" => Severity::Warn,
            _ => Severity::Info,
        };
        Ok(Self { code: value.text("code")?.into_owned().into(), severity, message: value.text("message")?.into_owned() })
    }
}

fn issues_json(issues: &[Issue]) -> Value {
    issues.iter().map(Issue::to_json).collect()
}

fn issues_of(value: &Value) -> Result<Vec<Issue>> {
    py::items_or_empty(value)?.iter().map(Issue::from_json).collect()
}

/// 被换下来的一版译文和它的问题。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Draft {
    pub translation: Option<String>,
    pub issues: Vec<Issue>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Status {
    Ok,
    Warn,
    Error,
    /// 重翻以后还不合格：不交译文，显示原文、待人看；没过校验的那版留在 `history` 里。
    FallbackSource,
}

impl Status {
    pub fn name(self) -> &'static str {
        match self {
            Self::Ok => "ok",
            Self::Warn => "warn",
            Self::Error => "error",
            Self::FallbackSource => "fallback_source",
        }
    }

    /// 错误优先，其次警告；info 只是记一笔。
    pub(crate) fn of(issues: &[Issue]) -> Self {
        if issues.iter().any(Issue::is_error) {
            Self::Error
        } else if issues.iter().any(|issue| issue.severity == Severity::Warn) {
            Self::Warn
        } else {
            Self::Ok
        }
    }
}

#[derive(Clone, Debug)]
pub struct BlockResult {
    pub id: String,
    pub translation: Option<String>,
    pub issues: Vec<Issue>,
    pub attempts: usize,
    pub status: Status,
    pub history: Vec<Draft>,
    /// 谁、用哪个版本翻的，用到了哪些术语。
    pub meta: Object,
}

impl BlockResult {
    pub(crate) fn checked(
        id: &str, translation: Option<String>, issues: Vec<Issue>, attempts: usize, history: Vec<Draft>, meta: Object,
    ) -> Self {
        Self { id: id.into(), translation, status: Status::of(&issues), issues, attempts, history, meta }
    }

    /// 译文早就定好的一块。
    pub(crate) fn fixed(id: &str, translation: &str, meta: Object) -> Self {
        Self::checked(id, Some(translation.into()), Vec::new(), 0, Vec::new(), meta)
    }

    /// 收下的：没有错误，最多有警告。
    pub(crate) fn is_accepted(&self) -> bool {
        matches!(self.status, Status::Ok | Status::Warn)
    }

    /// 非空的译文。
    pub(crate) fn text(&self) -> Option<&str> {
        self.translation.as_deref().filter(|text| !text.is_empty())
    }

    pub fn to_json(&self) -> Value {
        let draft = |draft: &Draft| object! { "translation" => draft.translation.as_deref(), "issues" => issues_json(&draft.issues) };
        let mut out = object! {
            "id" => &*self.id,
            "translation" => self.translation.as_deref(),
            "issues" => issues_json(&self.issues),
            "attempts" => self.attempts,
            "status" => self.status.name(),
            "history" => self.history.iter().map(draft).collect::<Value>(),
        };
        if let (false, Some(out)) = (self.meta.is_empty(), out.as_object_mut()) {
            out.insert("meta", self.meta.clone());
        }
        out
    }

    pub fn from_json(value: &Value) -> Result<Self> {
        let translation = |value: &Value| Ok::<_, Error>(value.field("translation")?.as_str().map(str::to_owned));
        let draft = |value: &Value| {
            Ok(Draft { translation: translation(value)?, issues: issues_of(value.field("issues")?)? })
        };
        Ok(Self {
            id: value.text("id")?.into_owned(),
            translation: translation(value)?,
            issues: issues_of(value.field("issues")?)?,
            attempts: value.field("attempts")?.as_i64().and_then(|count| count.try_into().ok()).unwrap_or(0),
            status: match &*value.text("status")? {
                "ok" => Status::Ok,
                "warn" => Status::Warn,
                "fallback_source" => Status::FallbackSource,
                _ => Status::Error,
            },
            history: value.children("history")?.iter().map(draft).collect::<Result<_>>()?,
            meta: py::dict(value.field("meta")?)?,
        })
    }
}

/// 块 id → 结果，保持放进来的顺序。
#[derive(Clone, Debug, Default)]
pub struct Results {
    list: Vec<BlockResult>,
    places: HashMap<String, usize>,
}

impl Results {
    pub fn get(&self, id: &str) -> Option<&BlockResult> {
        self.places.get(id).map(|at| &self.list[*at])
    }

    pub(crate) fn get_mut(&mut self, id: &str) -> Option<&mut BlockResult> {
        self.places.get(id).map(|at| &mut self.list[*at])
    }

    pub fn iter(&self) -> impl ExactSizeIterator<Item = &BlockResult> {
        self.list.iter()
    }

    pub(crate) fn iter_mut(&mut self) -> impl Iterator<Item = &mut BlockResult> {
        self.list.iter_mut()
    }

    pub fn len(&self) -> usize {
        self.list.len()
    }

    pub fn is_empty(&self) -> bool {
        self.list.is_empty()
    }

    /// 已经有的换掉，位置不变。
    pub fn insert(&mut self, result: BlockResult) {
        match self.places.get(&result.id) {
            Some(at) => self.list[*at] = result,
            None => {
                self.places.insert(result.id.clone(), self.list.len());
                self.list.push(result);
            }
        }
    }

    pub(crate) fn to_json(&self) -> Value {
        self.iter().map(BlockResult::to_json).collect()
    }
}

impl Extend<BlockResult> for Results {
    fn extend<T: IntoIterator<Item = BlockResult>>(&mut self, results: T) {
        results.into_iter().for_each(|result| self.insert(result));
    }
}

impl FromIterator<BlockResult> for Results {
    fn from_iter<T: IntoIterator<Item = BlockResult>>(results: T) -> Self {
        let mut out = Self::default();
        out.extend(results);
        out
    }
}

impl IntoIterator for Results {
    type Item = BlockResult;
    type IntoIter = std::vec::IntoIter<BlockResult>;

    fn into_iter(self) -> Self::IntoIter {
        self.list.into_iter()
    }
}

/// 译文 `used_terms` 里的一条：术语编号和那时表的版本。
pub(crate) fn used_term(id: &str, version: &Value) -> Value {
    array![id, version.clone()]
}
