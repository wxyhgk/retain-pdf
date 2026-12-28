//! 模式串 → 语法树。规则、报错文字和位置都照 Python 3.11 的 `re`。

use crate::unicode::{is_identifier, is_word};
use crate::{Error, Flags};
use std::collections::HashMap;

/// 重复次数没有上限。
pub(crate) const INF: u32 = u32::MAX;
/// 括号最多套这么深：解析、编译都是递归的，防止栈溢出，仓库里最深的不到 10 层（Python 自己在 490 层左右报 RecursionError）。
const MAX_DEPTH: u32 = 100;
/// 宽度的上限，和 Python 一样。
const MAX_WIDTH: u128 = 1 << 64;

/// 忽略大小写的方式。
#[derive(Clone, Copy, PartialEq, Debug)]
pub(crate) enum Fold {
    No,
    Ascii,
    Unicode,
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub(crate) enum At {
    Start,
    LineStart,
    End,
    LineEnd,
    TextEnd,
    Boundary { ascii: bool },
    NotBoundary { ascii: bool },
}

/// 字符集里的一项。
#[derive(Clone, Copy, PartialEq, Debug)]
pub(crate) enum Item {
    Char(u32),
    Range(u32, u32),
    /// `d`、`s`、`w`，大写是取反。
    Class(char, bool),
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub(crate) enum Kind {
    Greedy,
    Lazy,
    Possessive,
}

pub(crate) type Seq = Vec<Node>;

#[derive(PartialEq, Debug)]
pub(crate) enum Node {
    Char {
        code: u32,
        not: bool,
        fold: Fold,
    },
    Any {
        all: bool,
    },
    Set {
        not: bool,
        items: Vec<Item>,
        fold: Fold,
    },
    At(At),
    Branch(Vec<Seq>),
    Repeat {
        min: u32,
        max: u32,
        kind: Kind,
        body: Seq,
    },
    /// `flagged`：带自己的标志，不能拆开并进外层。
    Group {
        index: Option<u32>,
        flagged: bool,
        body: Seq,
    },
    Atomic(Seq),
    Look {
        not: bool,
        behind: bool,
        body: Seq,
    },
    Back {
        group: u32,
        fold: Fold,
    },
    Cond {
        group: u32,
        yes: Seq,
        no: Option<Seq>,
    },
}

impl Node {
    /// 选择支公共开头只提这些不带子式的（Python 比的是对象身份，带子式的永远不等）。
    fn is_leaf(&self) -> bool {
        matches!(self, Node::Char { .. } | Node::Any { .. } | Node::Set { .. } | Node::At(_) | Node::Back { .. })
    }
}

/// （最少，最多）几个字符。
type Width = (u128, u128);

pub(crate) fn width(seq: &[Node], groups: &[Option<Width>]) -> Width {
    let (mut low, mut high) = (0u128, 0u128);
    for node in seq {
        let (l, h) = match node {
            Node::Char { .. } | Node::Any { .. } | Node::Set { .. } => (1, 1),
            Node::At(_) | Node::Look { .. } => (0, 0),
            Node::Branch(items) => items
                .iter()
                .map(|item| width(item, groups))
                .fold((MAX_WIDTH, 0), |all, item| (all.0.min(item.0), all.1.max(item.1))),
            Node::Repeat { min, max, body, .. } => {
                let (l, h) = width(body, groups);
                let high = if *max == INF && h > 0 { MAX_WIDTH } else { h * u128::from(*max) };
                (l * u128::from(*min), high)
            }
            Node::Group { body, .. } | Node::Atomic(body) => width(body, groups),
            Node::Back { group, .. } => groups[*group as usize].unwrap_or((0, 0)),
            Node::Cond { yes, no, .. } => {
                let (yes, no) = (width(yes, groups), no.as_ref().map_or((0, 0), |no| width(no, groups)));
                (yes.0.min(no.0), yes.1.max(no.1))
            }
        };
        low += l;
        high += h;
    }
    (low.min(MAX_WIDTH), high.min(MAX_WIDTH))
}

/// 一个字符，或者反斜杠加一个字符。
#[derive(Clone, Copy, PartialEq)]
struct Token {
    escaped: bool,
    char: char,
    /// 第几个字符开始。
    at: usize,
}

impl Token {
    fn is(self, char: char) -> bool {
        !self.escaped && self.char == char
    }

    fn len(self) -> usize {
        1 + usize::from(self.escaped)
    }

    fn text(self) -> String {
        if self.escaped {
            format!("\\{}", self.char)
        } else {
            self.char.to_string()
        }
    }
}

struct Tokens<'a> {
    source: &'a str,
    list: Vec<Token>,
    next: usize,
    /// 模式串共几个字符。
    len: usize,
    /// 末尾有个落单的反斜杠：读到它前面那个字就报错。
    dangling: bool,
}

impl<'a> Tokens<'a> {
    fn new(source: &'a str) -> Result<Self, Error> {
        let mut out = Self { source, list: Vec::new(), next: 0, len: source.chars().count(), dangling: false };
        let mut chars = source.chars().enumerate();
        while let Some((at, char)) = chars.next() {
            if char != '\\' {
                out.list.push(Token { escaped: false, char, at });
            } else if let Some((_, char)) = chars.next() {
                out.list.push(Token { escaped: true, char, at });
            } else {
                out.dangling = true;
            }
        }
        out.check_end()?;
        Ok(out)
    }

    fn check_end(&self) -> Result<(), Error> {
        if self.dangling && self.next >= self.list.len() {
            return Err(self.error_at("bad escape (end of pattern)", self.len - 1));
        }
        Ok(())
    }

    fn peek(&self) -> Option<Token> {
        self.list.get(self.next).copied()
    }

    fn peek_is(&self, char: char) -> bool {
        self.peek().is_some_and(|token| token.is(char))
    }

    fn get(&mut self) -> Result<Option<Token>, Error> {
        let token = self.peek();
        self.next += 1;
        self.check_end()?;
        Ok(token)
    }

    fn eat(&mut self, char: char) -> Result<bool, Error> {
        let found = self.peek_is(char);
        if found {
            self.get()?;
        }
        Ok(found)
    }

    /// 最多读 `count` 个 `radix` 进制数字，接在 `out` 后面。
    fn digits(&mut self, count: usize, radix: u32, out: &mut String) -> Result<(), Error> {
        for _ in 0..count {
            match self.peek() {
                Some(token) if !token.escaped && token.char.is_digit(radix) => out.push(token.char),
                _ => break,
            }
            self.get()?;
        }
        Ok(())
    }

    fn until(&mut self, end: char, what: &str) -> Result<String, Error> {
        let mut out = String::new();
        loop {
            match self.get()? {
                None if out.is_empty() => return Err(self.error(format!("missing {what}"), 0)),
                None => {
                    let back = out.chars().count();
                    return Err(self.error(format!("missing {end}, unterminated name"), back));
                }
                Some(token) if token.is(end) => {
                    return if out.is_empty() { Err(self.error(format!("missing {what}"), 1)) } else { Ok(out) };
                }
                Some(token) => out.push_str(&token.text()),
            }
        }
    }

    fn tell(&self) -> usize {
        self.peek().map_or(self.len, |token| token.at)
    }

    /// 位置是下一个记号往前 `back` 个字符。
    fn error(&self, message: impl Into<String>, back: usize) -> Error {
        self.error_at(message, self.tell().saturating_sub(back))
    }

    fn error_at(&self, message: impl Into<String>, chars: usize) -> Error {
        let position = self.source.char_indices().nth(chars).map_or(self.source.len(), |(index, _)| index);
        Error { message: message.into(), position: Some(position) }
    }

    fn check_name(&self, name: &str) -> Result<(), Error> {
        if is_identifier(name) {
            return Ok(());
        }
        Err(self.error(format!("bad character in group name {}", repr(name)), name.chars().count() + 1))
    }

    /// `\x`、`\u`、`\U`：正好 `count` 位十六进制。
    fn hex(&mut self, token: Token, count: usize) -> Result<u32, Error> {
        let mut digits = String::new();
        self.digits(count, 16, &mut digits)?;
        let size = 2 + digits.len();
        if digits.len() != count {
            return Err(self.error(format!("incomplete escape \\{}{digits}", token.char), size));
        }
        match u32::from_str_radix(&digits, 16) {
            Ok(code) if code <= 0x10FFFF => Ok(code),
            _ => Err(self.error(format!("bad escape \\{}{digits}", token.char), size)),
        }
    }
}

/// Python 的 `repr(str)`，只处理报错里常见的几种字符。
fn repr(text: &str) -> String {
    let quote = if text.contains('\'') && !text.contains('"') { '"' } else { '\'' };
    let mut out = String::from(quote);
    for char in text.chars() {
        match char {
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            '\\' => out.push_str("\\\\"),
            _ if char == quote => out.extend(['\\', char]),
            _ if char.is_ascii_control() => out.push_str(&format!("\\x{:02x}", u32::from(char))),
            _ => out.push(char),
        }
    }
    out.push(quote);
    out
}

/// Python 的 `int(名字)`，负数和不是数的返回 None，太大的按 `u32::MAX`。只认 ASCII 数字。
fn number(text: &str) -> Option<u32> {
    let text = text.trim();
    let (minus, digits) = match text.strip_prefix('-') {
        Some(rest) => (true, rest),
        None => (false, text.strip_prefix('+').unwrap_or(text)),
    };
    let mut value = 0u32;
    for part in digits.split('_') {
        if part.is_empty() || !part.bytes().all(|byte| byte.is_ascii_digit()) {
            return None;
        }
        value =
            part.bytes().fold(value, |value, digit| value.saturating_mul(10).saturating_add(u32::from(digit - b'0')));
    }
    (!minus || value == 0).then_some(value)
}

/// `\n` 这类单字符转义。
fn simple_escape(char: char) -> Option<u32> {
    let at = "abfnrtv\\".find(char)?;
    Some([7, 8, 12, 10, 13, 9, 11, 92][at])
}

fn is_octal(char: char) -> bool {
    char.is_digit(8)
}

pub(crate) struct Parsed {
    pub(crate) seq: Seq,
    pub(crate) flags: Flags,
    /// 每组的宽度，第 0 项空着。
    pub(crate) widths: Vec<Option<Width>>,
    pub(crate) names: HashMap<String, u32>,
}

/// `(` 开头的几种东西。
enum Opener {
    /// 注释、全局标志。
    Nothing,
    /// `(?P=名字)`。
    Back(Node),
    Capture(u32),
    /// 不捕获的，和里面用的标志、它是不是自己写了标志。
    Plain(Flags, bool),
    Atomic,
    Look {
        not: bool,
        behind: bool,
    },
    Cond(u32),
}

struct Parser<'a> {
    tokens: Tokens<'a>,
    flags: Flags,
    widths: Vec<Option<Width>>,
    names: HashMap<String, u32>,
    /// 正在解析后顾断言时，进入它之前有几组。
    behind_groups: Option<u32>,
    /// `(?(3)…)` 提到的组号和位置，最后才查有没有。
    conditions: Vec<(u32, usize)>,
    repeats: bool,
}

pub(crate) fn parse(source: &str, flags: Flags) -> Result<Parsed, Error> {
    if flags.has(Flags::LOCALE) {
        return Err(Error::new("cannot use LOCALE flag with a str pattern"));
    }
    let mut parser = Parser {
        tokens: Tokens::new(source)?,
        flags,
        widths: vec![None],
        names: HashMap::new(),
        behind_groups: None,
        conditions: Vec::new(),
        repeats: false,
    };
    let seq = parser.branches(flags, 0)?;
    if parser.flags.has(Flags::ASCII) && parser.flags.has(Flags::UNICODE) {
        return Err(Error::new("ASCII and UNICODE flags are incompatible"));
    }
    if parser.tokens.peek().is_some() {
        return Err(parser.tokens.error("unbalanced parenthesis", 0));
    }
    for (group, at) in &parser.conditions {
        if *group as usize >= parser.widths.len() {
            return Err(parser.tokens.error_at(format!("invalid group reference {group}"), *at));
        }
    }
    if parser.repeats && parser.flags.has(Flags::TEMPLATE) {
        return Err(Error::new("internal: unsupported template operator"));
    }
    Ok(Parsed { seq, flags: parser.flags, widths: parser.widths, names: parser.names })
}

impl Parser<'_> {
    fn fold(flags: Flags) -> Fold {
        match (flags.has(Flags::IGNORECASE), flags.has(Flags::ASCII)) {
            (false, _) => Fold::No,
            (_, true) => Fold::Ascii,
            _ => Fold::Unicode,
        }
    }

    /// `a|b|c`。
    fn branches(&mut self, mut flags: Flags, depth: u32) -> Result<Seq, Error> {
        if depth > MAX_DEPTH {
            return Err(self.too_deep());
        }
        let mut items = Vec::new();
        loop {
            items.push(self.sequence(flags, depth, depth == 0 && items.is_empty())?);
            if !self.tokens.eat('|')? {
                break;
            }
            if depth == 0 {
                flags = self.flags;
            }
        }
        if items.len() == 1 {
            return Ok(items.remove(0));
        }
        // 各支开头相同的提出来
        let mut shared = 0;
        while items[0]
            .get(shared)
            .is_some_and(|first| first.is_leaf() && items[1..].iter().all(|item| item.get(shared) == Some(first)))
        {
            shared += 1;
        }
        let mut out: Seq = items[0].drain(..shared).collect();
        items[1..].iter_mut().for_each(|item| drop(item.drain(..shared)));
        // 每支都只是一个字或一个字符集：并成一个字符集
        let mut set = Vec::new();
        let mut set_fold = Fold::No;
        let single = items.iter().all(|item| match item.as_slice() {
            [Node::Char { code, not: false, fold }] => {
                set.push(Item::Char(*code));
                set_fold = *fold;
                true
            }
            [Node::Set { not: false, items, fold }] => {
                set.extend(items);
                set_fold = *fold;
                true
            }
            _ => false,
        });
        out.push(if single { Node::Set { not: false, items: set, fold: set_fold } } else { Node::Branch(items) });
        Ok(out)
    }

    fn sequence(&mut self, mut flags: Flags, depth: u32, first: bool) -> Result<Seq, Error> {
        let mut out: Seq = Vec::new();
        while let Some(token) = self.tokens.peek() {
            if token.is('|') || token.is(')') {
                break;
            }
            self.tokens.get()?;
            if flags.has(Flags::VERBOSE) && !token.escaped {
                if matches!(token.char, ' ' | '\t' | '\n' | '\r' | '\x0b' | '\x0c') {
                    continue;
                }
                if token.char == '#' {
                    while self.tokens.get()?.is_some_and(|token| !token.is('\n')) {}
                    continue;
                }
            }
            if token.escaped {
                out.push(self.escape(token, flags)?);
                continue;
            }
            match token.char {
                '[' => out.push(self.set(flags)?),
                '*' | '+' | '?' | '{' => {
                    if !self.repeat(token, &mut out)? {
                        out.push(Node::Char { code: '{'.into(), not: false, fold: Self::fold(flags) });
                    }
                }
                '.' => out.push(Node::Any { all: flags.has(Flags::DOTALL) }),
                '^' if flags.has(Flags::MULTILINE) => out.push(Node::At(At::LineStart)),
                '^' => out.push(Node::At(At::Start)),
                '$' if flags.has(Flags::MULTILINE) => out.push(Node::At(At::LineEnd)),
                '$' => out.push(Node::At(At::End)),
                '(' => {
                    if let Some(node) = self.group(token.at, flags, depth, first && out.is_empty())? {
                        out.push(node);
                    } else if first {
                        flags = self.flags;
                    }
                }
                char => out.push(Node::Char { code: char.into(), not: false, fold: Self::fold(flags) }),
            }
        }
        // 不带标志的 (?:…) 并进来
        if out.iter().any(|node| matches!(node, Node::Group { index: None, flagged: false, .. })) {
            let mut flat = Vec::new();
            for node in out {
                match node {
                    Node::Group { index: None, flagged: false, body } => flat.extend(body),
                    node => flat.push(node),
                }
            }
            return Ok(flat);
        }
        Ok(out)
    }

    /// 重复符号，作用在 `out` 的最后一项上。不是重复（`{` 当普通字）时返回 false。
    fn repeat(&mut self, token: Token, out: &mut Seq) -> Result<bool, Error> {
        let here = self.tokens.tell();
        let (min, max) = match token.char {
            '?' => (0, 1),
            '*' => (0, INF),
            '+' => (1, INF),
            _ => {
                let start = self.tokens.next;
                if self.tokens.peek_is('}') {
                    return Ok(false);
                }
                let (mut low, mut high) = (String::new(), String::new());
                self.tokens.digits(usize::MAX, 10, &mut low)?;
                if self.tokens.eat(',')? {
                    self.tokens.digits(usize::MAX, 10, &mut high)?;
                } else {
                    high.clone_from(&low);
                }
                if !self.tokens.eat('}')? {
                    self.tokens.next = start;
                    return Ok(false);
                }
                let min = number(&low).unwrap_or(0);
                let max = number(&high).unwrap_or(INF);
                if min == INF || (max == INF && !high.is_empty()) {
                    return Err(Error::new("the repetition number is too large"));
                }
                if max < min {
                    return Err(self.tokens.error("min repeat greater than max repeat", self.tokens.tell() - here));
                }
                (min, max)
            }
        };
        let back = self.tokens.tell() - here + 1;
        let body = match out.pop() {
            None | Some(Node::At(_)) => return Err(self.tokens.error("nothing to repeat", back)),
            Some(Node::Repeat { .. }) => return Err(self.tokens.error("multiple repeat", back)),
            Some(Node::Group { index: None, flagged: false, body }) => body,
            Some(node) => vec![node],
        };
        let kind = if self.tokens.eat('?')? {
            Kind::Lazy
        } else if self.tokens.eat('+')? {
            Kind::Possessive
        } else {
            Kind::Greedy
        };
        self.repeats = true;
        out.push(Node::Repeat { min, max, kind, body });
        Ok(true)
    }

    /// 字符集里和外面都一样的转义；`\N{…}` 不支持（要带整张字符名字表）。
    fn shared_escape(&mut self, token: Token) -> Result<u32, Error> {
        match token.char {
            'x' => self.tokens.hex(token, 2),
            'u' => self.tokens.hex(token, 4),
            'U' => self.tokens.hex(token, 8),
            'N' => {
                if !self.tokens.eat('{')? {
                    return Err(self.tokens.error("missing {", 0));
                }
                let name = self.tokens.until('}', "character name")?;
                Err(self.tokens.error("不支持 \\N{…}，请直接写那个字符", name.chars().count() + 4))
            }
            char if char.is_ascii_alphanumeric() => Err(self.tokens.error(format!("bad escape \\{char}"), 2)),
            char => Ok(char.into()),
        }
    }

    fn octal(&self, digits: &str) -> Result<u32, Error> {
        let code = u32::from_str_radix(digits, 8).unwrap_or(u32::MAX);
        if code > 0o377 {
            let message = format!("octal escape value \\{digits} outside of range 0-0o377");
            return Err(self.tokens.error(message, digits.len() + 1));
        }
        Ok(code)
    }

    fn escape(&mut self, token: Token, flags: Flags) -> Result<Node, Error> {
        let (ascii, fold) = (flags.has(Flags::ASCII), Self::fold(flags));
        let code = match token.char {
            'A' => return Ok(Node::At(At::Start)),
            'Z' => return Ok(Node::At(At::TextEnd)),
            'b' => return Ok(Node::At(At::Boundary { ascii })),
            'B' => return Ok(Node::At(At::NotBoundary { ascii })),
            'd' | 'D' | 's' | 'S' | 'w' | 'W' => {
                return Ok(Node::Set { not: false, items: vec![Item::Class(token.char, ascii)], fold })
            }
            '0' => {
                let mut digits = String::from("0");
                self.tokens.digits(2, 8, &mut digits)?;
                self.octal(&digits)?
            }
            '1'..='9' => {
                let mut digits = String::from(token.char);
                self.tokens.digits(1, 10, &mut digits)?;
                if digits.len() == 2 && digits.chars().all(is_octal) {
                    self.tokens.digits(1, 8, &mut digits)?;
                }
                if digits.len() == 3 {
                    self.octal(&digits)?
                } else {
                    let group = number(&digits).unwrap_or(0);
                    if group as usize >= self.widths.len() {
                        let message = format!("invalid group reference {group}");
                        return Err(self.tokens.error(message, digits.len()));
                    }
                    return self.backref(group, digits.len() + 1, fold);
                }
            }
            char => match simple_escape(char) {
                Some(code) => code,
                None => self.shared_escape(token)?,
            },
        };
        Ok(Node::Char { code, not: false, fold })
    }

    fn backref(&mut self, group: u32, back: usize, fold: Fold) -> Result<Node, Error> {
        if self.widths[group as usize].is_none() {
            return Err(self.tokens.error("cannot refer to an open group", back));
        }
        self.check_behind(group)?;
        Ok(Node::Back { group, fold })
    }

    /// 后顾断言里不能引用还没闭合的组，也不能引用同一个断言里定义的组。
    fn check_behind(&self, group: u32) -> Result<(), Error> {
        let Some(limit) = self.behind_groups else { return Ok(()) };
        if self.widths.get(group as usize).copied().flatten().is_none() {
            return Err(self.tokens.error("cannot refer to an open group", 0));
        }
        if group >= limit {
            return Err(self.tokens.error("cannot refer to group defined in the same lookbehind subpattern", 0));
        }
        Ok(())
    }

    fn set_item(&mut self, token: Token, flags: Flags) -> Result<Item, Error> {
        if !token.escaped {
            return Ok(Item::Char(token.char.into()));
        }
        Ok(match token.char {
            'd' | 'D' | 's' | 'S' | 'w' | 'W' => Item::Class(token.char, flags.has(Flags::ASCII)),
            '0'..='7' => {
                let mut digits = String::from(token.char);
                self.tokens.digits(2, 8, &mut digits)?;
                Item::Char(self.octal(&digits)?)
            }
            char => Item::Char(match simple_escape(char) {
                Some(code) => code,
                None => self.shared_escape(token)?,
            }),
        })
    }

    fn set(&mut self, flags: Flags) -> Result<Node, Error> {
        let here = self.tokens.tell() - 1;
        let unterminated = |tokens: &Tokens<'_>| tokens.error("unterminated character set", tokens.tell() - here);
        let not = self.tokens.eat('^')?;
        let mut items = Vec::new();
        loop {
            let Some(token) = self.tokens.get()? else { return Err(unterminated(&self.tokens)) };
            if token.is(']') && !items.is_empty() {
                break;
            }
            let low = self.set_item(token, flags)?;
            if !self.tokens.eat('-')? {
                items.push(low);
                continue;
            }
            let Some(last) = self.tokens.get()? else { return Err(unterminated(&self.tokens)) };
            if last.is(']') {
                items.extend([low, Item::Char('-'.into())]);
                break;
            }
            match (low, self.set_item(last, flags)?) {
                (Item::Char(low), Item::Char(high)) if low <= high => items.push(Item::Range(low, high)),
                _ => {
                    let message = format!("bad character range {}-{}", token.text(), last.text());
                    return Err(self.tokens.error(message, token.len() + 1 + last.len()));
                }
            }
        }
        let fold = Self::fold(flags);
        Ok(match items[0] {
            Item::Char(code) if items.iter().all(|item| *item == items[0]) => Node::Char { code, not, fold },
            _ => Node::Set { not, items, fold },
        })
    }

    /// `(` 之后的内容。注释和全局标志不产生节点，返回 None。
    fn group(&mut self, start: usize, flags: Flags, depth: u32, first: bool) -> Result<Option<Node>, Error> {
        Ok(Some(match self.opener(start, flags, first)? {
            Opener::Nothing => return Ok(None),
            Opener::Back(node) => node,
            Opener::Plain(inner, flagged) => {
                Node::Group { index: None, flagged, body: self.body(start, inner, depth)? }
            }
            Opener::Atomic => Node::Atomic(self.body(start, flags, depth)?),
            Opener::Capture(index) => {
                let body = self.body(start, flags, depth)?;
                self.widths[index as usize] = Some(width(&body, &self.widths));
                Node::Group { index: Some(index), flagged: false, body }
            }
            Opener::Look { not, behind } => {
                let outer = self.behind_groups;
                if behind {
                    self.behind_groups = outer.or(Some(self.widths.len() as u32));
                }
                let body = self.body(start, flags, depth)?;
                self.behind_groups = outer;
                Node::Look { not, behind, body }
            }
            Opener::Cond(group) => {
                if depth >= MAX_DEPTH {
                    return Err(self.too_deep());
                }
                let yes = self.sequence(flags, depth + 1, false)?;
                let no = if self.tokens.eat('|')? { Some(self.sequence(flags, depth + 1, false)?) } else { None };
                if no.is_some() && self.tokens.peek_is('|') {
                    return Err(self.tokens.error("conditional backref with more than two branches", 0));
                }
                self.close(start)?;
                Node::Cond { group, yes, no }
            }
        }))
    }

    fn too_deep(&self) -> Error {
        self.tokens.error("括号套得太深", 0)
    }

    /// 读到括号里的内容为止，看清是哪一种括号。单独成函数是为了让上面递归的那几个栈帧小一些。
    fn opener(&mut self, start: usize, flags: Flags, first: bool) -> Result<Opener, Error> {
        if !self.tokens.eat('?')? {
            return self.capture(None);
        }
        let token = self.required()?;
        match if token.escaped { '\0' } else { token.char } {
            'P' if self.tokens.eat('<')? => {
                let name = self.tokens.until('>', "group name")?;
                self.tokens.check_name(&name)?;
                self.capture(Some(name))
            }
            'P' if self.tokens.eat('=')? => {
                let name = self.tokens.until(')', "group name")?;
                self.tokens.check_name(&name)?;
                let group = self.named(&name)?;
                self.backref(group, name.chars().count() + 1, Self::fold(flags)).map(Opener::Back)
            }
            'P' => {
                let token = self.required()?;
                Err(self.tokens.error(format!("unknown extension ?P{}", token.text()), token.len() + 2))
            }
            ':' => Ok(Opener::Plain(flags, false)),
            '>' => Ok(Opener::Atomic),
            '#' => loop {
                match self.tokens.get()? {
                    None => {
                        let back = self.tokens.tell() - start;
                        return Err(self.tokens.error("missing ), unterminated comment", back));
                    }
                    Some(token) if token.is(')') => return Ok(Opener::Nothing),
                    Some(_) => {}
                }
            },
            '=' | '!' => Ok(Opener::Look { not: token.char == '!', behind: false }),
            '<' => {
                let token = self.required()?;
                if token.is('=') || token.is('!') {
                    return Ok(Opener::Look { not: token.char == '!', behind: true });
                }
                Err(self.tokens.error(format!("unknown extension ?<{}", token.text()), token.len() + 2))
            }
            '(' => self.condition(),
            char if char == '-' || Flags::from_char(char).is_some() => {
                let Some((add, del)) = self.inline_flags(char)? else {
                    if first {
                        return Ok(Opener::Nothing);
                    }
                    let back = self.tokens.tell() - start;
                    return Err(self.tokens.error("global flags not at the start of the expression", back));
                };
                let types = Flags::ASCII | Flags::UNICODE;
                let outer = if add.has(types) { flags.without(types) } else { flags };
                Ok(Opener::Plain((outer | add).without(del), (add | del) != Flags::NONE))
            }
            _ => Err(self.tokens.error(format!("unknown extension ?{}", token.text()), token.len() + 1)),
        }
    }

    fn required(&mut self) -> Result<Token, Error> {
        self.tokens.get()?.ok_or_else(|| self.tokens.error("unexpected end of pattern", 0))
    }

    /// 开一个新的捕获组。
    fn capture(&mut self, name: Option<String>) -> Result<Opener, Error> {
        let index = self.widths.len() as u32;
        if let Some(name) = name {
            if let Some(old) = self.names.get(&name) {
                let message = format!("redefinition of group name {} as group {index}; was group {old}", repr(&name));
                return Err(self.tokens.error(message, name.chars().count() + 1));
            }
            self.names.insert(name, index);
        }
        self.widths.push(None);
        Ok(Opener::Capture(index))
    }

    /// 括号里的内容，连右括号。
    fn body(&mut self, start: usize, flags: Flags, depth: u32) -> Result<Seq, Error> {
        let body = self.branches(flags, depth + 1)?;
        self.close(start)?;
        Ok(body)
    }

    fn close(&mut self, start: usize) -> Result<(), Error> {
        if self.tokens.eat(')')? {
            return Ok(());
        }
        let back = self.tokens.tell() - start;
        Err(self.tokens.error("missing ), unterminated subpattern", back))
    }

    fn named(&self, name: &str) -> Result<u32, Error> {
        self.names
            .get(name)
            .copied()
            .ok_or_else(|| self.tokens.error(format!("unknown group name {}", repr(name)), name.chars().count() + 1))
    }

    /// `(?(组)有|没有)` 的组。
    fn condition(&mut self) -> Result<Opener, Error> {
        let name = self.tokens.until(')', "group name")?;
        let back = name.chars().count() + 1;
        let group = if is_identifier(&name) {
            self.named(&name)?
        } else {
            let Some(group) = number(&name) else {
                return Err(self.tokens.error(format!("bad character in group name {}", repr(&name)), back));
            };
            if group == 0 {
                return Err(self.tokens.error("bad group number", back));
            }
            if group >= MAX_GROUPS {
                return Err(self.tokens.error(format!("invalid group reference {}", name.trim()), back));
            }
            self.conditions.push((group, self.tokens.tell() - back));
            group
        };
        self.check_behind(group)?;
        Ok(Opener::Cond(group))
    }

    /// `(?i)` 改全局标志、返回 None；`(?i-m:` 返回（加上的，去掉的）。
    fn inline_flags(&mut self, mut char: char) -> Result<Option<(Flags, Flags)>, Error> {
        let types = Flags::ASCII | Flags::UNICODE;
        let (mut add, mut del) = (Flags::NONE, Flags::NONE);
        let mut turning_on = char != '-';
        loop {
            if char != '-' {
                let flag = Flags::from_char(char).unwrap_or(Flags::NONE);
                if turning_on {
                    if flag == Flags::LOCALE {
                        let message = "bad inline flags: cannot use 'L' flag with a str pattern";
                        return Err(self.tokens.error(message, 0));
                    }
                    add = add | flag;
                    if add.has(Flags::ASCII) && add.has(Flags::UNICODE) && types.has(flag) {
                        let message = "bad inline flags: flags 'a', 'u' and 'L' are incompatible";
                        return Err(self.tokens.error(message, 0));
                    }
                } else {
                    if types.has(flag) || flag == Flags::LOCALE {
                        let message = "bad inline flags: cannot turn off flags 'a', 'u' and 'L'";
                        return Err(self.tokens.error(message, 0));
                    }
                    del = del | flag;
                }
            }
            let wanted = match (turning_on, char) {
                (true, _) => "missing -, : or )",
                (false, '-') => "missing flag",
                _ => "missing :",
            };
            let Some(token) = self.tokens.get()? else { return Err(self.tokens.error(wanted, 0)) };
            let flag = if token.escaped { None } else { Flags::from_char(token.char) };
            if flag.is_none() {
                if token.is(')') && turning_on {
                    self.flags = self.flags | add;
                    return Ok(None);
                }
                if turning_on && (token.is('-') || token.is(':')) && add.has(Flags::TEMPLATE) {
                    return Err(self.tokens.error("bad inline flags: cannot turn on global flag", 1));
                }
                if token.is(':') && char != '-' {
                    break;
                }
                if !(token.is('-') && turning_on) {
                    let letter =
                        !token.escaped && is_word(token.char.into()) && !token.char.is_numeric() && token.char != '_';
                    let message = if letter { "unknown flag" } else { wanted };
                    return Err(self.tokens.error(message, token.len()));
                }
                turning_on = false;
            }
            char = token.char;
        }
        if del.has(Flags::TEMPLATE) {
            return Err(self.tokens.error("bad inline flags: cannot turn off global flag", 1));
        }
        if add.0 & del.0 != 0 {
            return Err(self.tokens.error("bad inline flags: flag turned on and off", 1));
        }
        Ok(Some((add, del)))
    }
}

const MAX_GROUPS: u32 = i32::MAX as u32;

/// 替换模板的一段。
#[derive(Debug, PartialEq)]
pub(crate) enum Piece {
    Text(String),
    Group(u32),
}

/// 解析 `sub` 的替换模板：`\1`、`\g<名字>`、`\n`……
pub(crate) fn template(source: &str, groups: u32, names: &HashMap<String, u32>) -> Result<Vec<Piece>, Error> {
    let mut tokens = Tokens::new(source)?;
    let mut out = vec![Piece::Text(String::new())];
    let push = |out: &mut Vec<Piece>, piece: Piece| match (out.last_mut(), piece) {
        (Some(Piece::Text(last)), Piece::Text(text)) => last.push_str(&text),
        (_, piece) => out.push(piece),
    };
    let text = |out: &mut Vec<Piece>, char: char| push(out, Piece::Text(char.into()));
    while let Some(token) = tokens.get()? {
        let (group, back) = match token.char {
            char if !token.escaped => {
                text(&mut out, char);
                continue;
            }
            'g' => {
                if !tokens.eat('<')? {
                    return Err(tokens.error("missing <", 0));
                }
                let name = tokens.until('>', "group name")?;
                let back = name.chars().count() + 1;
                if is_identifier(&name) {
                    let Some(group) = names.get(&name) else {
                        return Err(Error::new(format!("unknown group name {}", repr(&name))));
                    };
                    (*group, back)
                } else {
                    let Some(group) = number(&name) else {
                        return Err(tokens.error(format!("bad character in group name {}", repr(&name)), back));
                    };
                    (group, back)
                }
            }
            '0' => {
                let mut digits = String::new();
                tokens.digits(2, 8, &mut digits)?;
                text(&mut out, char::from(u8::from_str_radix(&digits, 8).unwrap_or(0)));
                continue;
            }
            '1'..='9' => {
                let mut digits = String::from(token.char);
                tokens.digits(1, 10, &mut digits)?;
                if digits.len() == 2 && digits.chars().all(is_octal) {
                    tokens.digits(1, 8, &mut digits)?;
                }
                if digits.len() == 3 {
                    let Ok(code) = u8::from_str_radix(&digits, 8) else {
                        let message = format!("octal escape value \\{digits} outside of range 0-0o377");
                        return Err(tokens.error(message, 4));
                    };
                    text(&mut out, char::from(code));
                    continue;
                }
                (number(&digits).unwrap_or(0), digits.len())
            }
            char => {
                match simple_escape(char).and_then(char::from_u32) {
                    Some(plain) => text(&mut out, plain),
                    None if char.is_ascii_alphabetic() => return Err(tokens.error(format!("bad escape \\{char}"), 2)),
                    None => {
                        text(&mut out, '\\');
                        text(&mut out, char);
                    }
                }
                continue;
            }
        };
        if group > groups {
            return Err(tokens.error(format!("invalid group reference {group}"), back));
        }
        out.push(Piece::Group(group));
    }
    Ok(out)
}
