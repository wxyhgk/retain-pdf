//! 模型给的译文不能要，为什么。
use retainpdf_json::{Object, Value};
use retainpdf_py::{repr, Error};
use std::fmt;

/// 引擎据此决定怎么重试：退哪一块、拿什么去修。
#[derive(Clone, Debug)]
pub struct Rejection {
    pub item_id: String,
    pub reason: Reason,
    pub source_text: String,
    pub translated_text: String,
}

#[derive(Clone, Debug)]
pub enum Reason {
    /// 一批里有的好有的坏：`result` 是能留的，`retry_items` 要重来。
    PartialBatch { result: Object, retry_items: Vec<Value> },
    /// 长段英文正文却说保留原文；`result` 是模型的整个回答。
    SuspiciousKeepOrigin { result: Object },
    UnexpectedPlaceholder { unexpected: Vec<String> },
    PlaceholderInventory { source: Vec<String>, translated: Vec<String> },
    Empty,
    EnglishResidue,
    /// 还裹着 JSON 之类的外壳。
    Protocol,
    /// 公式坏了；`detail` 说清楚坏在哪，会原样写进修复请求。
    Math { detail: String },
    /// 译文是原文的几分之几，短得不正常。
    Truncated { ratio: f64 },
}

impl Rejection {
    pub fn new(item_id: impl Into<String>, reason: Reason) -> Self {
        Self { item_id: item_id.into(), reason, source_text: String::new(), translated_text: String::new() }
    }

    pub fn with_texts(self, source: impl Into<String>, translated: impl Into<String>) -> Self {
        Self { source_text: source.into(), translated_text: translated.into(), ..self }
    }

    /// 诊断里写的类名。
    pub fn kind(&self) -> &'static str {
        match self.reason {
            Reason::PartialBatch { .. } => "PartialBatchTranslationError",
            Reason::SuspiciousKeepOrigin { .. } => "SuspiciousKeepOriginError",
            Reason::UnexpectedPlaceholder { .. } => "UnexpectedPlaceholderError",
            Reason::PlaceholderInventory { .. } => "PlaceholderInventoryError",
            Reason::Empty => "EmptyTranslationError",
            Reason::EnglishResidue => "EnglishResidueError",
            Reason::Protocol => "TranslationProtocolError",
            Reason::Math { .. } => "MathDelimiterError",
            Reason::Truncated { .. } => "TruncatedTranslationError",
        }
    }
}

impl fmt::Display for Rejection {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        let list = |names: &[String]| repr(&names.iter().map(String::as_str).collect());
        let why = match &self.reason {
            Reason::PartialBatch { .. } => return out.write_str("batch translation contains missing or invalid members"),
            Reason::SuspiciousKeepOrigin { .. } => "suspicious keep_origin for long English body text".into(),
            Reason::UnexpectedPlaceholder { unexpected } => {
                format!("unexpected placeholders in translation: {}", list(unexpected))
            }
            Reason::PlaceholderInventory { source, translated } => {
                format!("placeholder inventory mismatch: source={} translated={}", list(source), list(translated))
            }
            Reason::Empty => "empty translation output".into(),
            Reason::EnglishResidue => "translated output still looks predominantly English".into(),
            Reason::Protocol => "translated output still contains protocol/json shell".into(),
            Reason::Math { detail } if detail.is_empty() => "translated output has unbalanced inline math delimiters".into(),
            Reason::Math { detail } => detail.clone(),
            Reason::Truncated { ratio } => format!("translated output is abnormally short vs source (ratio={ratio:.3})"),
        };
        write!(out, "{}: {why}", self.item_id)
    }
}

impl std::error::Error for Rejection {}

impl From<Rejection> for Error {
    fn from(rejection: Rejection) -> Self {
        Self::new(rejection.kind(), rejection.to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn says_what_is_wrong() {
        let said = |reason| Rejection::new("p001-b002", reason).to_string();
        assert_eq!(
            said(Reason::PlaceholderInventory { source: vec!["<f1-abc/>".into()], translated: vec![] }),
            "p001-b002: placeholder inventory mismatch: source=['<f1-abc/>'] translated=[]"
        );
        assert_eq!(
            said(Reason::Truncated { ratio: 0.0625 }),
            "p001-b002: translated output is abnormally short vs source (ratio=0.062)"
        );
    }
}
