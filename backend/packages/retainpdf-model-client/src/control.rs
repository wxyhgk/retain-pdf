//! 翻一块时带着的说明、术语和各种上限。
use crate::error::Result;
use retainpdf_json::{object, Value};
use retainpdf_py::{str_or_empty, strip, truthy, Py};
use retainpdf_translation_core::provider::is_deepseek_official_endpoint;
use retainpdf_translation_core::terms::{build_terms_guidance, matched_glossary_entries, GlossaryEntry, Level};
use std::borrow::Cow;

/// 术语表怎么给模型看。
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum GlossaryMode {
    /// 只给这一块里出现的。
    #[default]
    Matched,
    All,
    Off,
}

impl GlossaryMode {
    /// 认不出的按 `matched`。
    pub fn parse(text: &str) -> Self {
        match &*strip(text).to_lowercase() {
            "all" => Self::All,
            "off" => Self::Off,
            _ => Self::Matched,
        }
    }
}

/// 译前准备（全书术语、风格指南）做到哪一步；认不出的是 `off`。
pub fn normalize_preparation_mode(text: &str) -> &'static str {
    let text = strip(text).to_lowercase();
    ["artifacts_only", "terms", "terms+style", "editorial"].into_iter().find(|mode| *mode == text).unwrap_or("off")
}

/// 切块的上限。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Limits {
    /// 公式之间的文字最多切几段，和一次送几段、几个字、前后带几段。
    pub formula_segments: usize,
    pub formula_window_segments: usize,
    pub formula_window_chars: usize,
    pub formula_window_neighbors: usize,
    /// 几块并成一次请求。并得越多，模型写坏格式、整批作废的可能越大，所以默认不并。
    pub batch_size: usize,
    /// 能并的块：字数在这个范围，占位符不超过几个。
    pub batch_min_chars: usize,
    pub batch_max_chars: usize,
    pub batch_max_placeholders: usize,
}

impl Default for Limits {
    fn default() -> Self {
        Self {
            formula_segments: 16,
            formula_window_segments: 8,
            formula_window_chars: 1200,
            formula_window_neighbors: 2,
            batch_size: 1,
            batch_min_chars: 16,
            batch_max_chars: 1200,
            batch_max_placeholders: 8,
        }
    }
}

/// 没翻好时再试几次。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Retry {
    pub plain_text: u32,
    pub formula_segments: u32,
    /// 占位符对不上时换带标签的写法再试一次。
    pub with_tags: bool,
    /// 怎么都不行时保留原文。
    pub keep_origin: bool,
    /// 因为网络没翻成的，最后再来几遍。
    pub tail_passes: u32,
    /// 一次请求内部试几次：平时、最后重来时。
    pub http_attempts: u32,
    pub tail_http_attempts: u32,
}

impl Default for Retry {
    fn default() -> Self {
        Self {
            plain_text: 2,
            formula_segments: 2,
            with_tags: true,
            keep_origin: true,
            tail_passes: 1,
            http_attempts: 1,
            tail_http_attempts: 2,
        }
    }
}

/// 各种请求等多少秒。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Timeouts {
    pub plain_text: u64,
    pub long_plain_text: u64,
    pub batch: u64,
    pub formula_segments: u64,
    pub tail: u64,
}

impl Timeouts {
    /// DeepSeek 官方回得快，少等一些。
    pub fn for_provider(base_url: &str) -> Self {
        let default = Self { plain_text: 35, long_plain_text: 55, batch: 45, formula_segments: 60, tail: 70 };
        match is_deepseek_official_endpoint(base_url) {
            true => Self { plain_text: 20, long_plain_text: 30, batch: 25, tail: 40, ..default },
            false => default,
        }
    }
}

/// 术语挑过以后，记着是按几段原文挑的、挑之前有几条；没挑过都是 0。
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct TermScope {
    pub source_texts: usize,
    pub glossary_total: usize,
}

#[derive(Clone, Debug)]
pub struct ControlContext {
    pub mode: String,
    pub target_lang: String,
    pub target_language_name: String,
    pub domain_guidance: String,
    /// 按本批原文挑出的任务记忆，不属于全书固定的领域说明。
    pub memory_guidance: String,
    pub rule_guidance: String,
    /// 译前准备写的风格指南。
    pub style_guidance: String,
    pub extra_guidance: String,
    pub request_label: String,
    pub glossary_mode: GlossaryMode,
    pub glossary: Vec<GlossaryEntry>,
    /// 从全书里抽出来的术语，只是建议：命中了告诉模型，不硬替换，审校也不查。
    pub term_base: Vec<GlossaryEntry>,
    pub limits: Limits,
    pub retry: Retry,
    pub timeouts: Timeouts,
    pub term_scope: TermScope,
}

impl Default for ControlContext {
    fn default() -> Self {
        Self {
            mode: "fast".into(),
            target_lang: "zh-CN".into(),
            target_language_name: "简体中文".into(),
            domain_guidance: String::new(),
            memory_guidance: String::new(),
            rule_guidance: String::new(),
            style_guidance: String::new(),
            extra_guidance: String::new(),
            request_label: String::new(),
            glossary_mode: GlossaryMode::default(),
            glossary: Vec::new(),
            term_base: Vec::new(),
            limits: Limits::default(),
            retry: Retry::default(),
            timeouts: Timeouts::for_provider(""),
            term_scope: TermScope::default(),
        }
    }
}

const SOURCE_FIELDS: [&str; 4] =
    ["translation_unit_protected_source_text", "group_protected_source_text", "protected_source_text", "source_text"];
/// 数术语用没换成占位符的原文。
const READABLE_FIELDS: [&str; 5] = [
    "source_text", "mixed_original_protected_source_text", "translation_unit_protected_source_text", "group_protected_source_text",
    "protected_source_text",
];

fn first_text(item: &Value, fields: &[&str]) -> Result<String> {
    for field in fields {
        let value = item.field(field)?;
        if truthy(value) {
            return Ok(str_or_empty(value).into_owned());
        }
    }
    Ok(String::new())
}

impl ControlContext {
    pub fn terms_guidance(&self) -> Result<String> {
        Ok(build_terms_guidance(self.glossary.iter().chain(&self.term_base))?)
    }

    /// 全部说明，也用来算缓存的键。
    pub fn merged_guidance(&self) -> Result<String> {
        let terms = self.terms_guidance()?;
        Ok(join([&self.system_guidance(), &terms]))
    }

    /// 直接翻公式的单段请求把匹配术语放到 user，系统说明仍带任务记忆。
    pub fn system_guidance(&self) -> String {
        join([&self.stable_guidance(), &self.memory_guidance])
    }

    /// 全书共用的说明。任务记忆和匹配术语随批次变，放到缓存断点之后。
    pub fn stable_guidance(&self) -> String {
        join([&self.domain_guidance, &self.rule_guidance, &self.style_guidance, &self.extra_guidance])
    }

    /// 术语只留这几段里出现的；不用挑时就是自己。
    pub fn for_texts(&self, texts: &[String]) -> Result<Cow<'_, Self>> {
        let texts: Vec<&str> = texts.iter().map(String::as_str).filter(|text| !text.is_empty()).collect();
        let source = texts.join("\n");
        let pick = |entries: &[GlossaryEntry]| -> Result<Vec<GlossaryEntry>> {
            let levels = [Level::Preserve, Level::Canonical, Level::Preferred];
            Ok(matched_glossary_entries(entries, &source, &levels)?.into_iter().cloned().collect())
        };
        let (glossary, term_base) = match self.glossary_mode {
            GlossaryMode::Off => (Vec::new(), Vec::new()),
            GlossaryMode::Matched if !texts.is_empty() => (pick(&self.glossary)?, pick(&self.term_base)?),
            _ => return Ok(Cow::Borrowed(self)),
        };
        let is_same = glossary.len() == self.glossary.len() && term_base.len() == self.term_base.len();
        if is_same && self.glossary_mode == GlossaryMode::Matched {
            return Ok(Cow::Borrowed(self));
        }
        let term_scope = TermScope { source_texts: texts.len(), glossary_total: self.glossary.len() };
        Ok(Cow::Owned(Self { glossary, term_base, term_scope, ..self.clone() }))
    }

    pub fn for_item(&self, item: &Value) -> Result<Cow<'_, Self>> {
        self.for_texts(&[first_text(item, &SOURCE_FIELDS)?])
    }

    pub fn for_batch(&self, batch: &[Value]) -> Result<Cow<'_, Self>> {
        self.for_texts(&batch.iter().map(|item| first_text(item, &SOURCE_FIELDS)).collect::<Result<Vec<_>>>()?)
    }

    /// 诊断里记的：这一块命中了哪几条术语。缩写表没有地方填，照旧写空的。
    pub fn term_scope_summary(&self, item: &Value) -> Result<Value> {
        let text = first_text(item, &READABLE_FIELDS)?;
        let count = usize::from(!text.is_empty());
        let scoped = self.for_texts(&[text])?;
        let or = |own: usize, other| if own == 0 { other } else { own };
        let sources: Vec<Value> = scoped.glossary.iter().map(|entry| entry.source.as_str().into()).collect();
        Ok(object! {
            "source_text_count" => or(scoped.term_scope.source_texts, count),
            "glossary_total_count" => or(scoped.term_scope.glossary_total, self.glossary.len()),
            "glossary_matched_count" => sources.len(),
            "glossary_sources" => sources,
            "abbreviation_total_count" => 0,
            "abbreviation_matched_count" => 0,
            "abbreviation_sources" => Vec::<Value>::new(),
        })
    }
}

fn join<const N: usize>(parts: [&String; N]) -> String {
    parts.map(|part| strip(part)).into_iter().filter(|part| !part.is_empty()).collect::<Vec<_>>().join("\n\n")
}
