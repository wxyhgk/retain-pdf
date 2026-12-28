//! 术语记忆：术语表（带版本和作用域）、保留原文的专名、缩写。
//!
//! - 每条术语有状态：候选（译者报上来的）→ 审定（同一译法报了两次、没有别的译法和它争）→ 锁定（用户给的）。
//!   锁定的全书必须照用；译者报上来升成审定的，只在报过它的章里必须照用，在两章里都用过才全书必须照用。
//! - 作用域是章：空表示全书。同一个词在某一章意思不同，译者交卷时声明例外；同一章里同一个例外译法报了两次，
//!   就加一条只管这一章的审定术语。两种译法打架记一张歧义单，不自动统一。
//! - 用户术语表最优先：别人对同一个词给的别的译法一律不收，只记歧义单。其次是带连字符的人名：必须保留英文，
//!   含着它、却把它译成中文的术语也不收。
//! - 表的每次变动都升版本、记原因（`changes`）；每块译文记下用到的术语和版本，术语改了能反查回去。
use crate::text::{cell, filled, is_upper, last, length};
use crate::Result;
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{self as py, Py};
use retainpdf_regex::{escape, regex, Flags, Lenient, Regex};
use std::collections::HashSet;

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Category {
    /// 专业术语：有译法。
    #[default]
    Term,
    /// 保留原文：人名、机构、期刊、软件，译文里原样出现。
    Keep,
    /// 缩写：译文里保留缩写本身，全称见 `note`。
    Abbr,
    /// 人名等专名的中文译名：全书第一次写「中文译名（原文）」，之后只写中文译名。
    Name,
}

impl Category {
    pub fn name(self) -> &'static str {
        match self {
            Self::Term => "term",
            Self::Keep => "keep",
            Self::Abbr => "abbr",
            Self::Name => "name",
        }
    }

    pub fn of(name: &str) -> Self {
        match name {
            "keep" => Self::Keep,
            "abbr" => Self::Abbr,
            "name" => Self::Name,
            _ => Self::Term,
        }
    }
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum TermStatus {
    #[default]
    Candidate,
    Approved,
    Locked,
}

impl TermStatus {
    pub fn name(self) -> &'static str {
        match self {
            Self::Candidate => "candidate",
            Self::Approved => "approved",
            Self::Locked => "locked",
        }
    }

    pub fn of(name: &str) -> Self {
        match name {
            "approved" => Self::Approved,
            "locked" => Self::Locked,
            _ => Self::Candidate,
        }
    }

    pub fn is_binding(self) -> bool {
        self != Self::Candidate
    }
}

/// 谁定的。
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Origin {
    /// 通读员、译者、程序抓的缩写。
    #[default]
    Agent,
    /// 用户术语表里的：谁给的译法都不能盖过它。
    User,
    /// 程序认出的带连字符的人名：必须保留英文，只让用户术语表改。
    HyphenatedName,
}

impl Origin {
    fn name(self) -> &'static str {
        match self {
            Self::Agent => "",
            Self::User => "user",
            Self::HyphenatedName => "name",
        }
    }

    fn of(name: &str) -> Self {
        match name {
            "user" => Self::User,
            "name" => Self::HyphenatedName,
            _ => Self::Agent,
        }
    }
}

/// 同一译法报了这么多次（不同的块）才升成审定。
const PROMOTE_AFTER: i64 = 2;
const QUOTE_CHARS: usize = 200;

/// 连字符的几种写法和 en dash 统一成 `-`：「Hartree–Fock」和「Hartree-Fock」是一个词。
pub fn fold_dashes(text: &str) -> String {
    text.replace(['\u{2010}', '\u{2011}', '\u{2012}', '\u{2013}'], "-")
}

fn key(source: &str) -> String {
    fold_dashes(&py::squeeze(source).to_lowercase())
}

/// 同一个词：不分大小写、空白，单复数（box / boxes）算一个。
fn same_key(a: &str, b: &str) -> bool {
    let (short, long) = if length(b) < length(a) { (b, a) } else { (a, b) };
    matches!(long.strip_prefix(short), Some("" | "s" | "es"))
}

#[derive(Clone, Debug, Default)]
pub struct Term {
    pub id: String,
    pub source: String,
    pub target: String,
    pub category: Category,
    /// 只管哪几章；空的是全书。
    pub scope: Vec<String>,
    pub status: TermStatus,
    /// 第一次见到是在哪一页、哪一句。
    pub page: String,
    pub quote: String,
    /// 候选：每种译法被报了几次。
    pub votes: Vec<(String, i64)>,
    /// 报过的块，同一块重复报只算一次。
    pub voters: Vec<String>,
    /// 这一条最后一次变动时表的版本。
    pub version: i64,
    pub note: String,
    /// 报过、用过它的章；空的是不按章限。
    pub chapters: Vec<String>,
    pub origin: Origin,
    /// 缩写的中文全称，译者报上来的第一个。
    pub zh_full: String,
    /// `key(&source)`，找同一个词用。
    key: String,
}

impl Term {
    fn new(id: String, source: &str, target: &str, category: Category, page: &str, quote: &str) -> Self {
        Self {
            id,
            source: source.into(),
            target: target.into(),
            category,
            page: page.into(),
            quote: quote.into(),
            key: key(source),
            ..Self::default()
        }
    }

    /// 在这一章必须照用吗：锁定的、不按章限的审定条目全书都要；译者报出来的只管报过它的章，两章以上就全书。
    pub fn binds(&self, chapter: &str) -> bool {
        match self.status {
            TermStatus::Locked => true,
            TermStatus::Candidate => false,
            TermStatus::Approved => self.chapters.len() != 1 || self.chapters[0] == chapter,
        }
    }

    fn applies_to(&self, chapter: &str) -> bool {
        self.scope.is_empty() || self.scope.iter().any(|own| own == chapter)
    }

    fn to_json(&self) -> Value {
        object! {
            "id" => &*self.id,
            "source" => &*self.source,
            "target" => &*self.target,
            "category" => self.category.name(),
            "scope" => strings(&self.scope),
            "status" => self.status.name(),
            "first_seen" => object! { "page" => &*self.page, "quote" => &*self.quote },
            "votes" => self.votes.iter().map(|(target, count)| (&**target, *count)).collect::<Object>(),
            "voters" => strings(&self.voters),
            "version" => self.version,
            "note" => &*self.note,
            "chapters" => strings(&self.chapters),
            "origin" => self.origin.name(),
            "zh_full" => &*self.zh_full,
        }
    }

    fn from_json(value: &Value) -> Result<Self> {
        let strings = |key| Ok::<_, py::Error>(value.children(key)?.iter().map(|item| py::str(item).into_owned()).collect::<Vec<_>>());
        let seen = &value["first_seen"];
        Ok(Self {
            status: TermStatus::of(&value.text("status")?),
            scope: strings("scope")?,
            votes: py::dict(value.field("votes")?)?.iter().map(|(target, count)| (target.into(), count.as_i64().unwrap_or(0))).collect(),
            voters: strings("voters")?,
            version: value["version"].as_i64().unwrap_or(0),
            note: value.text("note")?.into_owned(),
            chapters: strings("chapters")?,
            origin: Origin::of(&value.text("origin")?),
            zh_full: value.text("zh_full")?.into_owned(),
            ..Self::new(
                value.text("id")?.into_owned(),
                &value.text("source")?,
                &value.text("target")?,
                Category::of(&value.text("category")?),
                &filled(seen, "page"),
                &filled(seen, "quote"),
            )
        })
    }

    /// 放进上下文包里的样子：只给模型用得上的。在这一章不必照用的审定条目显示成候选。
    pub fn for_context(&self, chapter: &str) -> Object {
        let status = if self.binds(chapter) { self.status } else { TermStatus::Candidate };
        let mut out = Object::new();
        out.insert("id", &*self.id);
        out.insert("source", &*self.source);
        out.insert("target", &*self.target);
        out.insert("category", self.category.name());
        out.insert("status", status.name());
        if !self.scope.is_empty() {
            out.insert("scope", strings(&self.scope));
        }
        if !self.note.is_empty() {
            out.insert("note", &*self.note);
        }
        out
    }
}

fn strings(items: &[String]) -> Value {
    items.iter().map(|item| &**item).collect()
}

/// 按词边界找；术语不分大小写、允许复数，专名和缩写区分大小写。连字符和 en dash 算一样。
pub fn term_pattern(source: &str, category: Category) -> Option<Regex> {
    let flags = if category == Category::Term { Flags::IGNORECASE } else { Flags::NONE };
    word_pattern(source, category == Category::Term, flags)
}

fn word_pattern(source: &str, allow_plural: bool, flags: Flags) -> Option<Regex> {
    let words: Vec<String> =
        py::words(source).map(|word| escape(&fold_dashes(word)).replace("\\-", "[-\u{2010}-\u{2013}]")).collect();
    let plural = if allow_plural { "(?:s|es)?" } else { "" };
    Regex::new(&format!(r"(?<![\w-]){}{plural}(?![\w-])", words.join(r"\s+")), flags).ok()
}

/// 找术语时要看的三样；术语表里的条目和上下文包里的条目都行。
pub trait Named {
    fn id(&self) -> &str;
    fn source(&self) -> &str;
    fn category(&self) -> Category;
}

impl Named for Term {
    fn id(&self) -> &str {
        &self.id
    }

    fn source(&self) -> &str {
        &self.source
    }

    fn category(&self) -> Category {
        self.category
    }
}

impl<T: Named> Named for &T {
    fn id(&self) -> &str {
        (*self).id()
    }

    fn source(&self) -> &str {
        (*self).source()
    }

    fn category(&self) -> Category {
        (*self).category()
    }
}

/// `text` 里出现了哪些术语，按第一次出现的顺序。长的优先，被长术语盖住的短术语不算。
pub fn find_terms<'a, T: Named>(text: &str, terms: &'a [T]) -> Vec<&'a T> {
    let mut longest_first: Vec<&T> = terms.iter().collect();
    longest_first.sort_by_key(|term| std::cmp::Reverse(length(term.source())));
    let mut hits: Vec<(std::ops::Range<usize>, &T)> = Vec::new();
    for term in longest_first {
        let Some(pattern) = term_pattern(term.source(), term.category()) else { continue };
        for found in pattern.each(text) {
            let span = found.span();
            if !hits.iter().any(|(other, _)| other.start < span.end && span.start < other.end) {
                hits.push((span, term));
            }
        }
    }
    hits.sort_by_key(|(span, _)| span.start);
    let mut seen = HashSet::new();
    hits.into_iter().map(|(_, term)| term).filter(|&term: &&'a T| seen.insert(term.id())).collect()
}

/// 原文里包含 `phrase` 的那句；找不到返回 `None`，调用方据此丢弃没有出处的条目。
pub fn quote_around(text: &str, phrase: &str) -> Option<String> {
    quote_of(text, &term_pattern(phrase, Category::Term)?)
}

pub fn quote_of(text: &str, pattern: &Regex) -> Option<String> {
    let found = pattern.find(text)?;
    let start = text[..found.start()].rfind(". ").map_or(0, |at| at + 2);
    let end = text[found.end()..].find(". ").map_or(text.len(), |at| found.end() + at + 1);
    let sentence = py::strip(&text[start..end]);
    if length(sentence) <= QUOTE_CHARS {
        return Some(sentence.to_owned()).filter(|sentence| !sentence.is_empty());
    }
    let (before, after) = (last(&text[..found.start()], 80), py::prefix(&text[found.end()..], 80));
    Some(py::strip(&format!("{before}{}{after}", found.as_str())).to_owned())
}

/// 直接加进术语表的一条。
#[derive(Default)]
pub struct NewTerm<'a> {
    pub source: &'a str,
    pub target: &'a str,
    pub category: Category,
    pub status: TermStatus,
    pub scope: Vec<String>,
    pub reason: &'a str,
    pub page: &'a str,
    pub quote: &'a str,
    pub note: &'a str,
    pub origin: Origin,
}

/// 译者在哪一块报上来的。
#[derive(Clone, Copy)]
pub struct Place<'a> {
    pub block: &'a str,
    pub page: &'a str,
    pub chapter: &'a str,
    pub quote: &'a str,
}

/// 术语表。
#[derive(Clone, Debug, Default)]
pub struct Glossary {
    pub version: i64,
    pub terms: Vec<Term>,
    /// 每次变动：版本、术语、动作、原因。
    pub changes: Vec<Value>,
    /// 歧义单：同一个词报上来不同的译法。
    pub tickets: Vec<Value>,
    counter: i64,
}

impl Glossary {
    // ── 查 ──

    /// 适用于这一章的那一条：只管这一章的优先于全书的，必须照用的优先于候选。
    pub fn find(&self, source: &str, chapter: &str, category: Category) -> Option<&Term> {
        self.find_at(&key(source), chapter, category).map(|at| &self.terms[at])
    }

    fn find_at(&self, key: &str, chapter: &str, category: Category) -> Option<usize> {
        let mut best = None;
        for (at, term) in self.terms.iter().enumerate() {
            if term.category != category || !same_key(&term.key, key) || !term.applies_to(chapter) {
                continue;
            }
            let rank = (!term.scope.is_empty(), term.binds(chapter));
            if best.is_none_or(|(_, highest)| rank > highest) {
                best = Some((at, rank));
            }
        }
        best.map(|(at, _)| at)
    }

    /// 谁给的译法都不能盖过的：用户术语表的、带连字符的人名。
    pub fn pinned(&self) -> impl Iterator<Item = &Term> {
        self.terms.iter().filter(|term| term.origin != Origin::Agent && term.status.is_binding())
    }

    /// `source → target` 这个译法该让着哪一条：用户术语表里有同一个词；或者 source 里含着必须保留英文的词、译法里却没有它。
    fn overruled_by(&self, source: &str, target: &str) -> Option<&Term> {
        let (key, target) = (key(source), fold_dashes(target));
        self.terms.iter().filter(|term| term.origin != Origin::Agent).find(|term| {
            if term.origin == Origin::User && same_key(&term.key, &key) {
                return true;
            }
            if term.category != Category::Keep || target.contains(&fold_dashes(&term.source)) {
                return false;
            }
            // 候选词组是小写的（"hartree-fock operator"），人名不分大小写找；用户的保留条目可能是小写的单位，照原样找
            let flags = if term.origin == Origin::HyphenatedName { Flags::IGNORECASE } else { Flags::NONE };
            word_pattern(&term.source, false, flags).is_some_and(|pattern| pattern.hits(source))
        })
    }

    /// `text` 里出现、适用于这一章的术语，同一个词只取最该用的那条。
    pub fn lookup(&self, text: &str, chapter: &str) -> Vec<&Term> {
        let mut chosen: Vec<usize> = Vec::new();
        let mut seen = HashSet::new();
        for term in self.terms.iter().filter(|term| term.applies_to(chapter)) {
            chosen.extend(self.find_at(&term.key, chapter, term.category).filter(|at| seen.insert(*at)));
        }
        let terms: Vec<&Term> = chosen.into_iter().map(|at| &self.terms[at]).collect();
        find_terms(text, &terms).into_iter().copied().collect()
    }

    // ── 改 ──

    fn next_id(&mut self, category: Category) -> String {
        self.counter += 1;
        format!("{}{:04}", &category.name()[..1], self.counter)
    }

    fn bump(&mut self, at: usize, action: &str, reason: &str) {
        self.version += 1;
        let term = &mut self.terms[at];
        term.version = self.version;
        self.changes.push(object! {
            "version" => self.version,
            "term" => &*term.id,
            "action" => action,
            "source" => &*term.source,
            "target" => &*term.target,
            "status" => term.status.name(),
            "reason" => reason,
        });
    }

    fn push(&mut self, term: Term, action: &str, reason: &str) -> usize {
        self.terms.push(term);
        self.bump(self.terms.len() - 1, action, reason);
        self.terms.len() - 1
    }

    /// 直接加一条。同一个词同一作用域已经有了就覆盖译法；和用户术语表、带连字符的人名打架的不加
    /// （缩写不管：它只管首次写全称，和译法不冲突）。
    pub fn add(&mut self, new: NewTerm) {
        if new.origin != Origin::User && new.category != Category::Abbr && self.overruled_by(new.source, new.target).is_some() {
            return;
        }
        let key = key(new.source);
        let is_same = |term: &Term| same_key(&term.key, &key) && term.scope == new.scope && term.category == new.category;
        if let Some(at) = self.terms.iter().position(is_same) {
            let term = &mut self.terms[at];
            if term.status == TermStatus::Locked && new.status != TermStatus::Locked {
                return;
            }
            term.target = new.target.into();
            term.status = new.status;
            if !new.note.is_empty() {
                term.note = new.note.into();
            }
            if new.origin != Origin::Agent {
                term.origin = new.origin;
            }
            self.bump(at, "update", new.reason);
            return;
        }
        let id = self.next_id(new.category);
        let term = Term {
            scope: new.scope,
            status: new.status,
            note: new.note.into(),
            origin: new.origin,
            ..Term::new(id, new.source, new.target, new.category, new.page, new.quote)
        };
        self.push(term, "add", new.reason);
    }

    /// 登记带连字符的人名（保留英文）；用户术语表里有的听用户的。之前收进来、和它打架的译法（不是用户给的）去掉。
    pub fn keep_names(&mut self, names: &[String]) {
        const REASON: &str = "带连字符的人名保留英文";
        for name in names {
            self.add(NewTerm {
                source: name,
                target: name,
                category: Category::Keep,
                status: TermStatus::Approved,
                reason: REASON,
                origin: Origin::HyphenatedName,
                ..NewTerm::default()
            });
        }
        let mut at = 0;
        while let Some(term) = self.terms.get(at) {
            let is_open = term.origin == Origin::Agent && term.category != Category::Abbr;
            if is_open && self.overruled_by(&term.source, &term.target).is_some() {
                self.bump(at, "drop", REASON);
                self.terms.remove(at);
            } else {
                at += 1;
            }
        }
    }

    /// 译者报上的译法：和定好的一致就记下这一章也用了，不一致记歧义单，没有就记成候选、投一票。
    pub fn propose(&mut self, source: &str, target: &str, category: Category, place: Place) {
        let target = if category == Category::Keep { source } else { target };
        let Place { block, page, chapter, quote } = place;
        if let Some(winner) = self.overruled_by(source, target) {
            let is_agreed = same_key(&winner.key, &key(source)) && winner.target == target;
            let why = if winner.origin == Origin::User { "和用户术语表不同" } else { "带连字符的人名要保留英文" };
            let ticket = (!is_agreed).then(|| ticket(Some(winner), target, place, why));
            self.tickets.extend(ticket);
            return;
        }
        let known = self.find_at(&key(source), chapter, category);
        if let Some(at) = known.filter(|at| self.terms[*at].status.is_binding()) {
            let term = &mut self.terms[at];
            if term.target != target {
                self.tickets.push(ticket(Some(term), target, place, "和定好的译法不同"));
            } else if !term.chapters.is_empty() && !chapter.is_empty() && !term.chapters.iter().any(|own| own == chapter) {
                // 另一章也照这个译法用了：记下这一章，够两章就全书必须照用
                term.chapters.push(chapter.into());
                self.bump(at, "widen", &format!("第 {page} 页 {block}（{chapter}）也这样译"));
            }
            return;
        }
        let at = known.unwrap_or_else(|| {
            let id = self.next_id(category);
            self.push(Term::new(id, source, target, category, page, quote), "candidate", &format!("第 {page} 页 {block} 报上"))
        });
        self.vote(at, target, place);
    }

    /// 译者报上缩写的中文全称：已有这条缩写、还没有中文全称的记上；没有这条缩写的新加一条候选；已经有了的不改，全书照第一次定下的写。
    pub fn learn_abbreviation(&mut self, abbr: &str, zh_full: &str, page: &str, block: &str) {
        match self.find_at(&key(abbr), "", Category::Abbr) {
            None => {
                let id = self.next_id(Category::Abbr);
                let term = Term { zh_full: zh_full.into(), ..Term::new(id, abbr, abbr, Category::Abbr, page, "") };
                self.push(term, "candidate", &format!("第 {page} 页 {block} 报上缩写，中文全称「{zh_full}」"));
            }
            Some(at) if self.terms[at].zh_full.is_empty() => {
                self.terms[at].zh_full = zh_full.into();
                self.bump(at, "revise", &format!("第 {page} 页 {block} 定了中文全称「{zh_full}」"));
            }
            Some(_) => {}
        }
    }

    /// 译者声明：这一处意思不同，没照用定好的译法。同一章同一个例外译法报够两次，这条只管这一章的术语就升成审定。
    pub fn declare_exception(&mut self, source: &str, used: &str, place: Place, reason: &str) {
        let Place { block, page, chapter, quote } = place;
        let why = format!("声明例外：{reason}");
        if let Some(winner) = self.overruled_by(source, used) {
            let ticket = ticket(Some(winner), used, place, &why);
            self.tickets.push(ticket);
            return;
        }
        let general = self.find_at(&key(source), chapter, Category::Term);
        if let Some(at) = general.filter(|at| !chapter.is_empty() && self.terms[*at].scope == [chapter]) {
            self.vote(at, used, place);
            return;
        }
        self.tickets.push(ticket(general.map(|at| &self.terms[at]), used, place, &why));
        if chapter.is_empty() {
            return;
        }
        let id = self.next_id(Category::Term);
        let scoped = Term {
            scope: vec![chapter.into()],
            note: reason.into(),
            ..Term::new(id, source, used, Category::Term, page, quote)
        };
        let at = self.push(scoped, "candidate", &format!("第 {page} 页 {block} 声明同词异义：{reason}"));
        self.vote(at, used, place);
    }

    fn vote(&mut self, at: usize, target: &str, place: Place) {
        let term = &mut self.terms[at];
        if term.voters.iter().any(|voter| voter == place.block) {
            return;
        }
        term.voters.push(place.block.into());
        if !place.chapter.is_empty() && !term.chapters.iter().any(|own| own == place.chapter) {
            term.chapters.push(place.chapter.into());
        }
        let count = match term.votes.iter_mut().find(|(known, _)| known == target) {
            Some((_, count)) => {
                *count += 1;
                *count
            }
            None => {
                term.votes.push((target.into(), 1));
                1
            }
        };
        if term.votes.len() > 1 {
            if term.votes.len() == 2 && count == 1 {
                self.tickets.push(ticket(Some(term), target, place, "候选里有两种译法"));
            }
        } else if term.status == TermStatus::Candidate && count >= PROMOTE_AFTER {
            term.target = target.into();
            term.status = TermStatus::Approved;
            self.bump(at, "promote", &format!("同一译法报了 {count} 次"));
        }
    }

    // ── 存 ──

    pub fn to_json(&self) -> Value {
        object! {
            "version" => self.version,
            "counter" => self.counter,
            "terms" => self.terms.iter().map(Term::to_json).collect::<Value>(),
            "changes" => self.changes.clone(),
            "tickets" => self.tickets.clone(),
        }
    }

    pub fn from_json(value: &Value) -> Result<Self> {
        Ok(Self {
            version: value.field("version")?.as_i64().unwrap_or(0),
            counter: value["counter"].as_i64().unwrap_or(0),
            terms: value.children("terms")?.iter().map(Term::from_json).collect::<Result<_>>()?,
            changes: value.children("changes")?.into_owned(),
            tickets: value.children("tickets")?.into_owned(),
        })
    }
}

fn ticket(term: Option<&Term>, target: &str, place: Place, why: &str) -> Value {
    object! {
        "term" => term.map(|term| &*term.id),
        "source" => term.map_or("", |term| &term.source),
        "current" => term.map_or("", |term| &term.target),
        "proposed" => target,
        "block" => place.block,
        "page" => place.page,
        "quote" => place.quote,
        "why" => why,
    }
}

const STOP_WORDS: [&str; 10] = ["of", "and", "the", "for", "in", "on", "over", "to", "a", "an"];

/// 找「全称 (缩写)」：括号前最短的一串词，首字母（跳过或不跳过 of、over 这类小词）拼起来等于缩写。返回（缩写，全称）。
pub fn extract_abbreviations(text: &str) -> Vec<(&str, String)> {
    let is_stop = |word: &str| STOP_WORDS.contains(&&*word.to_lowercase());
    let mut found = Vec::new();
    for spot in regex!(r"\(([A-Z][A-Za-z0-9]*[A-Z][A-Za-z0-9]*s?)\)").each(text) {
        let Some(abbr) = spot.group(1) else { continue };
        let letters = abbr.strip_suffix('s').filter(|front| is_upper(front)).unwrap_or(abbr).to_lowercase();
        let words = regex!(r"[A-Za-z][\w-]*").texts(last(&text[..spot.start()], 120));
        let initials = |words: &[&str], skip: bool| -> String {
            words.iter().filter(|word| !(skip && is_stop(word))).filter_map(|word| word.chars().next()).collect::<String>().to_lowercase()
        };
        let full = (1..=words.len().min(8)).map(|size| &words[words.len() - size..]).find(|words| {
            !is_stop(words[0]) && (letters == initials(words, false) || letters == initials(words, true))
        });
        found.extend(full.map(|words| (abbr, words.join(" "))));
    }
    found
}

/// 产品术语表的条目（`{"source", "target", "note", "level"}`）→ 术语表。`level`：`preserve` 保留原文、锁定；`canonical` 必须用；
/// 别的是审定。`book_note`：备注是这句的不是用户给的（符号表 agent 定的译名，底座并在一起交过来），不享有用户术语表的优先级。
pub fn glossary_from_entries(entries: &[Value], book_note: &str) -> Glossary {
    let mut glossary = Glossary::default();
    for entry in entries {
        let get = |key| py::strip(&filled(entry, key)).to_owned();
        let (source, note) = (get("source"), get("note"));
        let (category, status) = match &*get("level").to_lowercase() {
            "preserve" => (Category::Keep, TermStatus::Locked),
            "canonical" => (Category::Term, TermStatus::Locked),
            _ => (Category::Term, TermStatus::Approved),
        };
        let target = if category == Category::Keep { source.clone() } else { get("target") };
        if source.is_empty() || target.is_empty() {
            continue;
        }
        let is_users = book_note.is_empty() || note != book_note;
        glossary.add(NewTerm {
            source: &source,
            target: &target,
            category,
            status,
            reason: if is_users { "用户术语表" } else { &note },
            note: &note,
            origin: if is_users { Origin::User } else { Origin::Agent },
            ..NewTerm::default()
        });
    }
    glossary
}

/// `str(item.get(key, "")).strip()`
pub fn trimmed(item: &Value, key: &str) -> String {
    py::strip(&cell(item, key)).to_owned()
}
