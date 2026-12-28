//! 自己写的正则引擎，语义和 Python 3.11 的 `re`（str 模式）一致，零第三方依赖。
//!
//! 和 Python 不一样的地方只有：位置是字节下标；`\N{…}` 不支持；括号最多套 100 层；
//! 一次匹配走的步数有上限（默认见 [`DEFAULT_LIMIT`]），到了返回错误而不是一直转。
#![forbid(unsafe_code)]

mod compile;
mod exec;
mod lenient;
mod parse;
mod set;
mod tables;
mod unicode;

pub use lenient::Lenient;

use compile::Program;
use exec::{Matcher, NONE};
use parse::Piece;
use std::collections::HashMap;
use std::fmt;
use std::ops::{BitOr, Range};

/// 一次匹配默认最多走这么多步，约几秒。
pub const DEFAULT_LIMIT: u64 = 1 << 29;

/// 标志，数值和 Python 的一样，用 `|` 合起来。
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Flags(pub u32);

impl Flags {
    pub const NONE: Self = Self(0);
    pub const IGNORECASE: Self = Self(2);
    pub const MULTILINE: Self = Self(8);
    pub const DOTALL: Self = Self(16);
    pub const VERBOSE: Self = Self(64);
    pub const ASCII: Self = Self(256);
    pub const UNICODE: Self = Self(32);
    const TEMPLATE: Self = Self(1);
    const LOCALE: Self = Self(4);

    fn has(self, other: Self) -> bool {
        self.0 & other.0 != 0
    }

    fn without(self, other: Self) -> Self {
        Self(self.0 & !other.0)
    }

    fn from_char(char: char) -> Option<Self> {
        Some(match char {
            'i' => Self::IGNORECASE,
            'm' => Self::MULTILINE,
            's' => Self::DOTALL,
            'x' => Self::VERBOSE,
            'a' => Self::ASCII,
            'u' => Self::UNICODE,
            't' => Self::TEMPLATE,
            'L' => Self::LOCALE,
            _ => return None,
        })
    }
}

impl BitOr for Flags {
    type Output = Self;

    fn bitor(self, other: Self) -> Self {
        Self(self.0 | other.0)
    }
}

/// 模式或替换模板写错了，或者匹配超过了上限。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Error {
    /// 和 Python 的 `re.error.msg` 一样。
    pub message: String,
    /// 错在模式串（或模板）的第几个字节。
    pub position: Option<usize>,
}

impl Error {
    fn new(message: impl Into<String>) -> Self {
        Self { message: message.into(), position: None }
    }
}

impl fmt::Display for Error {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.write_str(&self.message)?;
        self.position.map_or(Ok(()), |at| write!(out, " at position {at}"))
    }
}

impl std::error::Error for Error {}

/// 编译好的模式，可以跨线程共用。
pub struct Regex {
    pattern: String,
    flags: Flags,
    program: Program,
    /// 组数，不算第 0 组。
    groups: usize,
    names: HashMap<String, u32>,
    limit: u64,
}

impl fmt::Debug for Regex {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(out, "Regex({:?}, {:?})", self.pattern, self.flags)
    }
}

impl Regex {
    /// `re.compile(pattern, flags)`。
    pub fn new(pattern: &str, flags: Flags) -> Result<Self, Error> {
        let parsed = parse::parse(pattern, flags)?;
        let program = compile::compile(&parsed)?;
        let groups = parsed.widths.len() - 1;
        let pattern = pattern.to_owned();
        Ok(Self { pattern, flags: parsed.flags, program, groups, names: parsed.names, limit: DEFAULT_LIMIT })
    }

    /// 改一次匹配的步数上限。
    pub fn with_limit(mut self, steps: u64) -> Self {
        self.limit = steps;
        self
    }

    pub fn pattern(&self) -> &str {
        &self.pattern
    }

    /// 传进来的标志加上模式开头 `(?i)` 写的。
    pub fn flags(&self) -> Flags {
        self.flags
    }

    /// 有几个组，不算第 0 组。
    pub fn groups(&self) -> usize {
        self.groups
    }

    /// 名字对应的组号。
    pub fn group_index(&self, name: &str) -> Option<usize> {
        self.names.get(name).map(|group| *group as usize)
    }

    fn matcher<'t>(&self, text: &'t str) -> Result<Matcher<'_, 't>, Error> {
        Matcher::new(&self.program, text, self.groups + 1, self.limit)
    }

    fn single<'t>(
        &self, text: &'t str, run: impl FnOnce(&mut Matcher<'_, 't>) -> Result<bool, Error>,
    ) -> Result<Option<Match<'_, 't>>, Error> {
        let mut matcher = self.matcher(text)?;
        let found = run(&mut matcher)?;
        Ok(found.then_some(Match { regex: self, text, slots: matcher.slots }))
    }

    /// 从开头匹配。
    pub fn match_<'t>(&self, text: &'t str) -> Result<Option<Match<'_, 't>>, Error> {
        self.match_at(text, 0)
    }

    /// 从 `start` 处匹配；`^`、`\b`、后顾断言照样看得到前面的文字。
    pub fn match_at<'t>(&self, text: &'t str, start: usize) -> Result<Option<Match<'_, 't>>, Error> {
        let start = boundary(text, start);
        self.single(text, |matcher| matcher.match_at(start))
    }

    /// 整段都要配上。
    pub fn fullmatch<'t>(&self, text: &'t str) -> Result<Option<Match<'_, 't>>, Error> {
        self.single(text, |matcher| {
            matcher.full = true;
            matcher.match_at(0)
        })
    }

    /// 找第一处。
    pub fn search<'t>(&self, text: &'t str) -> Result<Option<Match<'_, 't>>, Error> {
        self.search_at(text, 0)
    }

    /// 从 `start` 往后找第一处。
    pub fn search_at<'t>(&self, text: &'t str, start: usize) -> Result<Option<Match<'_, 't>>, Error> {
        let start = boundary(text, start);
        self.single(text, |matcher| matcher.search(start, false))
    }

    /// 逐个给出不重叠的匹配。
    pub fn finditer<'t>(&self, text: &'t str) -> Matches<'_, 't> {
        self.finditer_at(text, 0)
    }

    /// 从 `start` 开始的 `finditer`。
    pub fn finditer_at<'t>(&self, text: &'t str, start: usize) -> Matches<'_, 't> {
        let (matcher, error) = match self.matcher(text) {
            Ok(matcher) => (Some(matcher), None),
            Err(error) => (None, Some(error)),
        };
        Matches { regex: self, text, matcher, error, start: boundary(text, start), advance: false }
    }

    /// 每处匹配一项：没有组时是整个匹配，有组时是各组的文字（没配上的是空串）。
    pub fn findall<'t>(&self, text: &'t str) -> Result<Vec<Vec<&'t str>>, Error> {
        let first = usize::from(self.groups > 0);
        self.finditer(text)
            .map(|found| found.map(|m| (first..=self.groups).map(|group| m.group(group).unwrap_or("")).collect()))
            .collect()
    }

    /// 按匹配切开，组的文字夹在中间（没配上的是 None）。`max` 为 0 不限次数。
    pub fn split<'t>(&self, text: &'t str, max: usize) -> Result<Vec<Option<&'t str>>, Error> {
        let (mut out, mut last) = (Vec::new(), 0);
        for found in self.finditer(text).take(at_most(max)) {
            let found = found?;
            out.push(Some(&text[last..found.start()]));
            out.extend((1..=self.groups).map(|group| found.group(group)));
            last = found.end();
        }
        out.push(Some(&text[last..]));
        Ok(out)
    }

    /// 全部替换，`template` 里可以写 `\1`、`\g<名字>`。
    pub fn sub(&self, template: &str, text: &str) -> Result<String, Error> {
        self.subn(template, text, 0).map(|(out, _)| out)
    }

    /// 最多替换 `count` 处（0 不限），返回结果和替换了几处。
    pub fn subn(&self, template: &str, text: &str, count: usize) -> Result<(String, usize), Error> {
        let pieces = self.template(template)?;
        self.replace(text, count, |found, out| found.fill(&pieces, out))
    }

    /// 用函数算替换成什么；`count` 为 0 不限次数。
    pub fn sub_with(
        &self, text: &str, count: usize, mut replace: impl FnMut(&Match<'_, '_>) -> String,
    ) -> Result<String, Error> {
        self.replace(text, count, |found, out| out.push_str(&replace(found))).map(|(out, _)| out)
    }

    fn template(&self, template: &str) -> Result<Vec<Piece>, Error> {
        parse::template(template, self.groups as u32, &self.names)
    }

    fn replace(
        &self, text: &str, count: usize, mut write: impl FnMut(&Match<'_, '_>, &mut String),
    ) -> Result<(String, usize), Error> {
        let (mut out, mut last, mut total) = (String::with_capacity(text.len()), 0, 0);
        for found in self.finditer(text).take(at_most(count)) {
            let found = found?;
            out.push_str(&text[last..found.start()]);
            write(&found, &mut out);
            last = found.end();
            total += 1;
        }
        out.push_str(&text[last..]);
        Ok((out, total))
    }
}

fn at_most(count: usize) -> usize {
    if count == 0 {
        usize::MAX
    } else {
        count
    }
}

/// 落在字符中间或超出末尾的位置，挪到后面最近的字符边界。
fn boundary(text: &str, at: usize) -> usize {
    (at..text.len()).find(|at| text.is_char_boundary(*at)).unwrap_or(text.len())
}

/// 一处匹配。
#[derive(Clone)]
pub struct Match<'r, 't> {
    regex: &'r Regex,
    text: &'t str,
    slots: Vec<u32>,
}

impl fmt::Debug for Match<'_, '_> {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(out, "Match({:?}, {:?})", self.span(), self.as_str())
    }
}

impl<'t> Match<'_, 't> {
    pub fn start(&self) -> usize {
        self.slots[0] as usize
    }

    pub fn end(&self) -> usize {
        self.slots[1] as usize
    }

    pub fn span(&self) -> Range<usize> {
        self.start()..self.end()
    }

    /// 整个匹配的文字，即 `group(0)`。
    pub fn as_str(&self) -> &'t str {
        &self.text[self.span()]
    }

    /// 第几组的范围；没配上或没有这一组是 None。
    pub fn group_span(&self, group: usize) -> Option<Range<usize>> {
        match self.slots.get(group.checked_mul(2)?..)? {
            [start, end, ..] if *start != NONE && *end != NONE => Some(*start as usize..*end as usize),
            _ => None,
        }
    }

    /// 第几组的文字；没配上或没有这一组是 None。
    pub fn group(&self, group: usize) -> Option<&'t str> {
        self.group_span(group).map(|span| &self.text[span])
    }

    /// 按名字取组。
    pub fn name(&self, name: &str) -> Option<&'t str> {
        self.group(self.regex.group_index(name)?)
    }

    /// 第 1 组起的所有组。
    pub fn groups(&self) -> Vec<Option<&'t str>> {
        (1..=self.regex.groups).map(|group| self.group(group)).collect()
    }

    /// 按替换模板展开。
    pub fn expand(&self, template: &str) -> Result<String, Error> {
        let mut out = String::new();
        self.fill(&self.regex.template(template)?, &mut out);
        Ok(out)
    }

    fn fill(&self, pieces: &[Piece], out: &mut String) {
        for piece in pieces {
            out.push_str(match piece {
                Piece::Text(text) => text,
                Piece::Group(group) => self.group(*group as usize).unwrap_or(""),
            });
        }
    }
}

/// `finditer` 的结果。出错（超过上限）后给出错误并结束。
pub struct Matches<'r, 't> {
    regex: &'r Regex,
    text: &'t str,
    /// 找完了就是 None。
    matcher: Option<Matcher<'r, 't>>,
    error: Option<Error>,
    start: usize,
    /// 上一处是空匹配：下一处不许还空在原地。
    advance: bool,
}

impl<'r, 't> Iterator for Matches<'r, 't> {
    type Item = Result<Match<'r, 't>, Error>;

    fn next(&mut self) -> Option<Self::Item> {
        let Some(matcher) = &mut self.matcher else { return self.error.take().map(Err) };
        match matcher.search(self.start, self.advance) {
            Ok(true) => {
                let found = Match { regex: self.regex, text: self.text, slots: matcher.slots.clone() };
                self.start = found.end();
                self.advance = found.start() == found.end();
                Some(Ok(found))
            }
            result => {
                self.matcher = None;
                result.err().map(Err)
            }
        }
    }
}

/// `\w` 认不认这个字。
pub fn is_word(char: char) -> bool {
    unicode::is_word(char.into())
}

/// `re.escape`。
pub fn escape(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for char in text.chars() {
        if "()[]{}?*+-|^$\\.&~# \t\n\r\x0b\x0c".contains(char) {
            out.push('\\');
        }
        out.push(char);
    }
    out
}

/// 代码里写死的模式：第一次用到时编译，之后共用。写错了会 panic，所以只给常量用。
///
/// `regex!(r"\d+")`、`regex!(r"abstract", Flags::IGNORECASE)`
#[macro_export]
macro_rules! regex {
    ($pattern:expr) => {
        $crate::regex!($pattern, $crate::Flags::NONE)
    };
    ($pattern:expr, $flags:expr) => {{
        static REGEX: std::sync::LazyLock<$crate::Regex> =
            std::sync::LazyLock::new(|| $crate::Regex::new($pattern, $flags).expect("写死的正则有错"));
        &*REGEX
    }};
}
