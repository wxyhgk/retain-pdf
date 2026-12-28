//! 词库：英文词有哪些中文义项、属于哪一档，以及中文词的边界。
use std::collections::{HashMap, HashSet};
use std::sync::LazyLock;

static DATA: &[u8] = include_bytes!("../lexicon/words.tsv.xz");
/// 词库的许可（MIT）要求跟着一起发，留在程序里。
#[used]
static LICENSE: &[u8] = include_bytes!("../lexicon/LICENSE-ECDICT");

/// 难度，从低到高。选了某一档，就用这一档和更难的词。
pub const LEVELS: [&str; 3] = ["cet4", "cet6", "ielts"];

const BASIC: [&str; 2] = ["zk", "gk"];
const ABOVE_CET4: [&str; 5] = ["cet6", "ky", "ielts", "toefl", "gre"];
const ABOVE_CET6: [&str; 3] = ["ielts", "toefl", "gre"];
const MAX_LEXICON_CHARS: usize = 8;

/// 由这些词组成的词组不算专业词（large scale、high performance、well known……），换了学不到东西。
const PLAIN_WORDS: &str = "a all an and any as at bad be best better big by can common data different easy even every few \
    final first for free full general good great hard high important in is it key large last less little long low main many \
    more most much new next no not of old on one or other our own same second short similar simple single small some such \
    that the their these this three to two very was well were which with wide work your";

struct Entry {
    tags: &'static str,
    lemma: &'static str,
    senses: &'static str,
    technical: bool,
}

impl Entry {
    fn has(&self, tags: &[&str]) -> bool {
        self.tags.split(' ').any(|tag| tags.contains(&tag))
    }
}

pub struct Dictionary {
    entries: HashMap<&'static str, Entry>,
    lexicon: HashSet<&'static str>,
    plain: HashSet<&'static str>,
}

/// 第一次用时解开，约 0.2 秒。
pub fn dictionary() -> &'static Dictionary {
    static LOADED: LazyLock<Dictionary> = LazyLock::new(|| {
        let text = String::from_utf8(retainpdf_xz::decode(DATA).expect("词库是编译进来的")).expect("词库是 UTF-8");
        Dictionary::parse(text.leak())
    });
    &LOADED
}

impl Dictionary {
    fn parse(text: &'static str) -> Self {
        let mut entries = HashMap::new();
        let mut lexicon = HashSet::new();
        for line in text.lines() {
            let mut fields = line.split('\t');
            let mut field = || fields.next().expect("词库每行五列");
            let (kind, word, tags, lemma, senses) = (field(), field(), field(), field(), field());
            lexicon.extend(senses.split(','));
            if kind != "z" {
                entries.insert(word, Entry { tags, lemma, senses, technical: kind == "t" });
            }
        }
        Self { entries, lexicon, plain: PLAIN_WORDS.split_whitespace().collect() }
    }

    /// 原形。词库没标原形的复数（`eigenvalues`）按去掉 s 找。
    pub fn lemma<'a>(&self, word: &'a str) -> &'a str {
        match (self.entries.get(word), word.strip_suffix('s')) {
            (Some(entry), _) if entry.lemma.is_empty() => word,
            (Some(entry), _) => entry.lemma,
            (None, Some(single)) if self.entries.contains_key(single) => self.lemma(single),
            _ => word,
        }
    }

    /// 这个写法和它原形的词条。
    fn forms<'a>(&'a self, word: &'a str) -> impl Iterator<Item = &'a Entry> {
        [word, self.lemma(word)].into_iter().filter_map(|form| self.entries.get(form))
    }

    /// 这个写法和它原形的中文义项。
    pub fn senses(&self, word: &str) -> Vec<&'static str> {
        let mut found = Vec::new();
        for sense in self.forms(word).flat_map(|entry| entry.senses.split(',')) {
            if !found.contains(&sense) {
                found.push(sense);
            }
        }
        found
    }

    /// 是不是这一档要学的通用词。中考、高考就有的词不算。
    pub fn is_general(&self, word: &str, level: &str) -> bool {
        let has = |tags: &[&str]| self.forms(word).any(|entry| entry.has(tags));
        if self.forms(word).all(|entry| entry.tags.is_empty()) || has(&BASIC) {
            return false;
        }
        match level {
            "cet4" => true,
            _ if has(&["cet4"]) => false,
            "cet6" => has(&ABOVE_CET4),
            _ => has(&ABOVE_CET6) && !has(&["cet6"]),
        }
    }

    /// 专业词的词典写法（单数）；不是专业词是 `None`。`text` 是小写的单词或词组。
    pub fn term<'a>(&self, text: &'a str) -> Option<&'a str> {
        if text.split(' ').any(|word| self.plain.contains(word)) {
            return None;
        }
        [Some(text), text.strip_suffix('s')].into_iter().flatten().find(|form| self.entries.get(form).is_some_and(|entry| entry.technical))
    }

    pub fn is_word(&self, text: &str) -> bool {
        self.lexicon.contains(text)
    }

    /// 中文按词典切词：从左往右和从右往左各切一遍，两遍都切出来的词才算数。`cuts` 是每个字开头的位置，最后加上全长。
    pub(crate) fn boundaries(&self, text: &str, cuts: &[usize]) -> HashSet<(usize, usize)> {
        let is_word = |from: usize, to: usize| to - from == 1 || self.is_word(&text[cuts[from]..cuts[to]]);
        let end = cuts.len() - 1;
        let mut forward = HashSet::new();
        let mut at = 0;
        while at < end {
            let next = (at + 1..=end.min(at + MAX_LEXICON_CHARS)).rev().find(|next| is_word(at, *next)).unwrap_or(at + 1);
            forward.insert((cuts[at], cuts[next]));
            at = next;
        }
        let mut both = HashSet::new();
        at = end;
        while at > 0 {
            let before = (at.saturating_sub(MAX_LEXICON_CHARS)..at).find(|before| is_word(*before, at)).unwrap_or(at - 1);
            let span = (cuts[before], cuts[at]);
            if forward.contains(&span) {
                both.insert(span);
            }
            at = before;
        }
        both
    }
}
