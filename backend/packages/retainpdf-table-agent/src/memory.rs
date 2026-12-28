//! 一本书的表格术语：术语表、正文里定下的译法、前面的表定下的译法，后翻的表查得到。
//! 只记短的（不超过 6 个词），整句的格子不当术语。
use retainpdf_py as py;
use retainpdf_py::unicode::casefold;
use retainpdf_regex::{escape, Flags, Lenient, Regex};
use std::collections::HashMap;

const MAX_WORDS: usize = 6;
const MAX_IN_PROMPT: usize = 40;

/// 译法从哪来。低一级的盖不掉高一级的。
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub enum Origin {
    Table,
    Body,
    Glossary,
}

#[derive(Debug)]
pub(crate) struct Term {
    pub source: String,
    pub target: String,
    origin: Origin,
}

#[derive(Debug, Default)]
pub struct TermMemory {
    /// 按第一次记下的先后。
    terms: Vec<Term>,
    /// 比较键 → 在 `terms` 里的位置。
    places: HashMap<String, usize>,
}

/// 原文的比较键：不分大小写、空白。
pub(crate) fn key(text: &str) -> String {
    casefold(&py::squeeze(text))
}

impl TermMemory {
    pub fn add(&mut self, source: &str, target: &str, origin: Origin) {
        let (source, target) = (py::squeeze(source), py::strip(target).to_owned());
        if source.is_empty() || target.is_empty() || py::words(&source).count() > MAX_WORDS || source == target {
            return;
        }
        let key = key(&source);
        let term = Term { source, target, origin };
        match self.places.get(&key) {
            Some(&place) if self.terms[place].origin > origin => {}
            Some(&place) => self.terms[place] = term,
            None => {
                self.places.insert(key, self.terms.len());
                self.terms.push(term);
            }
        }
    }

    pub(crate) fn lookup(&self, text: &str) -> Option<&str> {
        self.places.get(&key(text)).map(|&place| &*self.terms[place].target)
    }

    /// 在这段文字里出现过的译法（整词，不分大小写），长的优先。
    pub(crate) fn matching(&self, text: &str) -> Vec<&Term> {
        let text = key(text);
        let is_used = |term: &&Term| {
            let key = key(&term.source);
            let whole = || Regex::new(&format!(r"(?<!\w){}(?!\w)", escape(&key)), Flags::NONE);
            text.contains(&key) && whole().is_ok_and(|whole| whole.hits(&text))
        };
        let mut terms: Vec<&Term> = self.terms.iter().filter(is_used).collect();
        terms.sort_by_key(|term| std::cmp::Reverse(term.source.chars().count()));
        terms.truncate(MAX_IN_PROMPT);
        terms
    }
}
