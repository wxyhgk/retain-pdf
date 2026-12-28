//! 语法树 → 指令。顺带算出查找时能跳过哪些起点。

use crate::parse::{width, At, Fold, Kind, Node, Parsed, INF};
use crate::set::Set;
use crate::Error;

pub(crate) enum Inst {
    /// 一串字节（`Program::text` 里的一段）。
    Text(u32, u32),
    One(u32),
    At(At),
    /// 记下组的边界。
    Save(u32),
    /// 先走下一条，不成再去那里。
    Alt(u32),
    Jump(u32),
    /// 单个字符的重复。
    Repeat {
        set: u32,
        min: u32,
        max: u32,
        lazy: bool,
    },
    /// 进入循环（清零），接着到它的 `Next`。
    Loop(u32),
    Next(u32),
    Back(u32, Fold),
    /// 组没配上就跳。
    Cond(u32, u32),
    /// 断言、原子组：里面自成一次匹配，成了就不再回头。
    Enter {
        mode: Mode,
        back: u32,
        end: u32,
    },
    Leave,
    Done,
}

#[derive(Clone, Copy, PartialEq)]
pub(crate) enum Mode {
    Look,
    NotLook,
    Atomic,
}

pub(crate) struct Loop {
    pub(crate) min: u32,
    pub(crate) max: u32,
    pub(crate) lazy: bool,
    pub(crate) body: u32,
    /// 它的 `Next` 在哪。
    pub(crate) next: u32,
    /// 外面一层循环。
    pub(crate) outer: Option<u32>,
}

/// 查找时怎么找下一个可能的起点。
pub(crate) enum Scan {
    Every,
    /// 只能从文字开头。
    Start,
    /// 只能从行首。
    Line,
    /// 开头是这串字；先找其中第 `rare` 个字节，它在正文里最少见。
    Prefix {
        text: Vec<u8>,
        rare: usize,
    },
    /// 第一个字在集合里；表是它们的首字节，先用来粗筛。
    First(Box<[bool; 256]>, Set),
}

pub(crate) struct Program {
    pub(crate) insts: Vec<Inst>,
    /// 每条指令在哪个循环里。
    pub(crate) owner: Vec<Option<u32>>,
    pub(crate) text: Vec<u8>,
    pub(crate) sets: Vec<Set>,
    pub(crate) loops: Vec<Loop>,
    pub(crate) scan: Scan,
    /// 开头就是这条没有上限的贪婪重复：从一处起点失败后，这一段里别的起点也不会成。
    pub(crate) head: Option<u32>,
    /// 后面会用到内容的组（反向引用、条件）。
    pub(crate) used_groups: Vec<u32>,
}

struct Compiler<'a> {
    program: Program,
    parsed: &'a Parsed,
    current: Option<u32>,
    /// 文字指令能不能接着往后加：中间没有跳转目标。
    open_text: bool,
}

pub(crate) fn compile(parsed: &Parsed) -> Result<Program, Error> {
    let program = Program {
        insts: Vec::new(),
        owner: Vec::new(),
        text: Vec::new(),
        sets: Vec::new(),
        loops: Vec::new(),
        scan: Scan::Every,
        head: None,
        used_groups: Vec::new(),
    };
    let mut compiler = Compiler { program, parsed, current: None, open_text: false };
    compiler.sequence(&parsed.seq)?;
    compiler.push(Inst::Done);
    let mut program = compiler.program;
    let start = program.insts.iter().position(|inst| !matches!(inst, Inst::Save(_))).unwrap_or(0);
    program.scan = match &program.insts[start] {
        Inst::At(At::Start) => Scan::Start,
        Inst::At(At::LineStart) => Scan::Line,
        Inst::Text(from, to) => {
            let text = program.text[*from as usize..*to as usize].to_vec();
            let rare = (0..text.len()).min_by_key(|at| commonness(text[*at])).unwrap_or(0);
            Scan::Prefix { text, rare }
        }
        _ => {
            let mut set = Set::empty();
            if first(&parsed.seq, &mut set) || set.is_full() {
                Scan::Every
            } else {
                Scan::First(set.first_bytes(), set)
            }
        }
    };
    if program.used_groups.is_empty() && matches!(program.insts[start], Inst::Repeat { max: INF, lazy: false, .. }) {
        program.head = Some(start as u32);
    }
    Ok(program)
}

/// 一个字节在中英文正文里大概有多常见。
fn commonness(byte: u8) -> u8 {
    match byte {
        b'A'..=b'Z' | b'0'..=b'9' => 1,
        0x80..=0xBF => 2,
        b' ' | b'a'..=b'z' => 3,
        0xE2..=0xE9 => 4,
        _ => 0,
    }
}

/// 收集可能的第一个字；返回 true 表示这一段可能不吃字符，后面的也要算。
fn first(seq: &[Node], out: &mut Set) -> bool {
    seq.iter().all(|node| match node {
        Node::At(_) | Node::Look { .. } => true,
        // 组的内容事先不知道
        Node::Back { .. } => {
            out.add(Set::any(true));
            true
        }
        Node::Branch(items) => items.iter().fold(false, |empty, item| first(item, out) | empty),
        Node::Repeat { min, body, max, .. } => *max == 0 || first(body, out) || *min == 0,
        Node::Group { body, .. } | Node::Atomic(body) => first(body, out),
        Node::Cond { yes, no, .. } => first(yes, out) | no.as_ref().is_none_or(|no| first(no, out)),
        single => {
            if let Some(set) = single_set(single) {
                out.add(set);
            }
            false
        }
    })
}

/// 正好配一个字符的节点。
fn single_set(node: &Node) -> Option<Set> {
    match node {
        Node::Char { code, not, fold } => Some(Set::char(*code, *fold, *not)),
        Node::Any { all } => Some(Set::any(*all)),
        Node::Set { not, items, fold } => Some(Set::new(items, *fold, *not)),
        Node::Group { index: None, body, .. } if body.len() == 1 => single_set(&body[0]),
        _ => None,
    }
}

impl Compiler<'_> {
    fn push(&mut self, inst: Inst) -> usize {
        self.open_text = false;
        self.program.insts.push(inst);
        self.program.owner.push(self.current);
        self.program.insts.len() - 1
    }

    /// 下一条指令的位置，当跳转目标用。
    fn here(&mut self) -> u32 {
        self.open_text = false;
        self.program.insts.len() as u32
    }

    fn set(&mut self, set: Set) -> u32 {
        let sets = &mut self.program.sets;
        let at = sets.iter().position(|old| *old == set).unwrap_or_else(|| {
            sets.push(set);
            sets.len() - 1
        });
        at as u32
    }

    fn use_group(&mut self, group: u32) {
        if !self.program.used_groups.contains(&group) {
            self.program.used_groups.push(group);
        }
    }

    /// 断言或原子组。
    fn enclosed(
        &mut self, mode: Mode, back: u32, body: impl FnOnce(&mut Self) -> Result<(), Error>,
    ) -> Result<(), Error> {
        let enter = self.push(Inst::Enter { mode, back, end: 0 });
        body(self)?;
        self.push(Inst::Leave);
        let end = self.here();
        self.program.insts[enter] = Inst::Enter { mode, back, end };
        Ok(())
    }

    fn sequence(&mut self, seq: &[Node]) -> Result<(), Error> {
        seq.iter().try_for_each(|node| self.node(node))
    }

    fn node(&mut self, node: &Node) -> Result<(), Error> {
        match node {
            Node::Char { code, not: false, fold }
                if char::from_u32(*code).is_some()
                    && (*fold == Fold::No || !Set::char(*code, *fold, false).is_cased()) =>
            {
                let mut bytes = [0; 4];
                let bytes = char::from_u32(*code).unwrap_or(' ').encode_utf8(&mut bytes).as_bytes();
                let from = self.program.text.len() as u32;
                self.program.text.extend_from_slice(bytes);
                let to = self.program.text.len() as u32;
                match self.program.insts.last_mut() {
                    Some(Inst::Text(_, end)) if self.open_text => *end = to,
                    _ => {
                        self.push(Inst::Text(from, to));
                        self.open_text = true;
                    }
                }
            }
            Node::Char { .. } | Node::Any { .. } | Node::Set { .. } => {
                if let Some(set) = single_set(node) {
                    let set = self.set(set);
                    self.push(Inst::One(set));
                }
            }
            Node::At(at) => {
                self.push(Inst::At(*at));
            }
            Node::Branch(items) => {
                let mut ends = Vec::new();
                for (index, item) in items.iter().enumerate() {
                    if index + 1 == items.len() {
                        self.sequence(item)?;
                        break;
                    }
                    let alt = self.push(Inst::Alt(0));
                    self.sequence(item)?;
                    ends.push(self.push(Inst::Jump(0)));
                    self.program.insts[alt] = Inst::Alt(self.here());
                }
                let end = self.here();
                ends.into_iter().for_each(|at| self.program.insts[at] = Inst::Jump(end));
            }
            Node::Repeat { min, max, kind: Kind::Possessive, body } => {
                // X{m,n}+：每一遍各自是原子的，整个也是
                self.enclosed(Mode::Atomic, 0, |this| {
                    this.repeat(*min, *max, false, body, |this| {
                        this.enclosed(Mode::Atomic, 0, |this| this.sequence(body))
                    })
                })?;
            }
            Node::Repeat { min, max, kind, body } => {
                self.repeat(*min, *max, *kind == Kind::Lazy, body, |this| this.sequence(body))?;
            }
            Node::Group { index: Some(index), body, .. } => {
                self.push(Inst::Save(index * 2));
                self.sequence(body)?;
                self.push(Inst::Save(index * 2 + 1));
            }
            Node::Group { body, .. } => self.sequence(body)?,
            Node::Atomic(body) => self.enclosed(Mode::Atomic, 0, |this| this.sequence(body))?,
            Node::Look { not, behind, body } => {
                let mut back = 0;
                if *behind {
                    let (low, high) = width(body, &self.parsed.widths);
                    if low > u128::from(u32::MAX) {
                        return Err(Error::new("looks too much behind"));
                    }
                    if low != high {
                        return Err(Error::new("look-behind requires fixed-width pattern"));
                    }
                    back = low as u32;
                }
                let mode = if *not { Mode::NotLook } else { Mode::Look };
                self.enclosed(mode, back, |this| this.sequence(body))?;
            }
            Node::Back { group, fold } => {
                self.use_group(*group);
                self.push(Inst::Back(*group, *fold));
            }
            Node::Cond { group, yes, no } => {
                self.use_group(*group);
                let cond = self.push(Inst::Cond(*group, 0));
                self.sequence(yes)?;
                let jump = no.is_some().then(|| self.push(Inst::Jump(0)));
                self.program.insts[cond] = Inst::Cond(*group, self.here());
                if let (Some(no), Some(jump)) = (no, jump) {
                    self.sequence(no)?;
                    self.program.insts[jump] = Inst::Jump(self.here());
                }
            }
        }
        Ok(())
    }

    fn repeat(
        &mut self, min: u32, max: u32, lazy: bool, body: &[Node], emit: impl FnOnce(&mut Self) -> Result<(), Error>,
    ) -> Result<(), Error> {
        if let [node] = body {
            if let Some(set) = single_set(node) {
                let set = self.set(set);
                self.push(Inst::Repeat { set, min, max, lazy });
                return Ok(());
            }
        }
        let id = self.program.loops.len() as u32;
        let enter = self.push(Inst::Loop(id));
        self.program.loops.push(Loop { min, max, lazy, body: enter as u32 + 1, next: 0, outer: self.current });
        let outer = self.current.replace(id);
        emit(self)?;
        let next = self.push(Inst::Next(id));
        self.current = outer;
        self.program.loops[id as usize].next = next as u32;
        self.here();
        Ok(())
    }
}
