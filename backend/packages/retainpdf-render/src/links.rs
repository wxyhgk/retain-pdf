//! 原文的链接挪到译文里对应的字上。
//!
//! 译文盖上去以后，链接的热区还停在原文的位置：点「图 3」点不到，点空白反而跳走。按链接下面的字
//! （`Fig. 3`、引用编号、网址……）在同一段译文里找对应的，找到就把热区搬过去；找不到就留在原处。

use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::rc::Rc;

use retainpdf_pdf::{Document, MovedLink, Result};
use retainpdf_regex::{escape, Flags, Regex};

use crate::place::Placement;
use crate::rect::Rect;

/// 一块译文。
#[derive(Debug, Clone)]
pub struct Block {
    pub page: usize,
    pub id: String,
    pub bbox: Rect,
    /// 跨栏、跨页接着的几块是同一组。
    pub group: String,
    /// 有译文盖在上面。
    pub translated: bool,
}

/// 找不到译文里对应的字。
#[derive(Debug, Clone, PartialEq)]
pub struct Unresolved {
    pub page: usize,
    pub id: String,
    pub anchor: String,
    pub destination: String,
}

#[derive(Debug, Default)]
pub struct Relocated {
    pub moved: usize,
    pub unchanged: usize,
    pub unresolved: Vec<Unresolved>,
}

/// 一个字；行尾有一个没有框的换行。
#[derive(Clone, Copy)]
struct Char {
    c: char,
    bbox: Option<Rect>,
}

impl Char {
    fn is_in(&self, area: &Rect) -> bool {
        self.bbox.is_some_and(|b| {
            let (x, y) = ((b.x0 + b.x1) / 2.0, (b.y0 + b.y1) / 2.0);
            area.x0 <= x && x < area.x1 && area.y0 <= y && y < area.y1
        })
    }
}

/// 往前翻过的页不再留着：接续组最多隔着相邻几页。
const KEEP_PAGES: usize = 2;

struct Pages<'a> {
    document: &'a Document,
    ids: Vec<retainpdf_pdf::Ref>,
    chars: BTreeMap<usize, Rc<Vec<Char>>>,
}

impl<'a> Pages<'a> {
    fn new(document: &'a Document) -> Result<Self> {
        Ok(Self { document, ids: document.page_ids()?, chars: BTreeMap::new() })
    }

    fn read(document: &Document, ids: &[retainpdf_pdf::Ref], page: usize) -> Vec<Char> {
        let text = ids.get(page).and_then(|id| document.text_page(*id).ok());
        let (width, height) = ids.get(page).map_or((0.0, 0.0), |id| document.page_size(*id));
        let whole = Rect::new(0.0, 0.0, width, height);
        let mut all = Vec::new();
        for line in text.iter().flat_map(|text| &text.blocks).flat_map(|block| &block.lines) {
            let chars = line.spans.iter().flat_map(|span| &span.chars);
            all.extend(
                chars.map(|ch| Char { c: ch.c, bbox: Some(Rect::new(ch.bbox[0], ch.bbox[1], ch.bbox[2], ch.bbox[3])) }).filter(|ch| ch.is_in(&whole)),
            );
            all.push(Char { c: '\n', bbox: None });
        }
        all
    }

    fn chars(&mut self, page: usize) -> Rc<Vec<Char>> {
        self.chars.entry(page).or_insert_with(|| Rc::new(Self::read(self.document, &self.ids, page))).clone()
    }

    fn forget_before(&mut self, page: usize) {
        self.chars = self.chars.split_off(&page);
    }
}

fn text(chars: &[Char]) -> String {
    chars.iter().map(|ch| ch.c).collect()
}

struct Patterns {
    digits: Regex,
    figure: Regex,
    table: Regex,
    /// 链接只盖住了 `Fig.`，编号在外面。
    bare: Regex,
}

impl Patterns {
    fn new() -> std::result::Result<Self, retainpdf_regex::Error> {
        let compile = |pattern| Regex::new(pattern, Flags::IGNORECASE);
        Ok(Self { digits: compile(r"\d+")?, figure: compile(r"Fig(?:ure)?\.")?, table: compile(r"Tables?")?, bare: compile(r"Fig(?:ure)?\.|Tables?")? })
    }

    fn numbers<'t>(&self, text: &'t str) -> Vec<&'t str> {
        self.digits.finditer(text).filter_map(|found| Some(&text[found.ok()?.span()])).collect()
    }

    /// 译文里该找什么；`anchor` 组是热区该盖住的部分。
    fn anchor(&self, text: &str, destination: &str) -> String {
        let numbers = self.numbers(text);
        let starts = |regex: &Regex| regex.match_(text).ok().flatten().is_some();
        if let Some(first) = numbers.first() {
            let first = escape(first);
            for (regex, word) in [(&self.figure, '图'), (&self.table, '表')] {
                if starts(regex) {
                    return format!(r"(?P<anchor>{word})\s*{first}(?!\d)");
                }
            }
            for (prefix, word) in [("fig", '图'), ("tab", '表')] {
                if destination.starts_with(prefix) {
                    return format!(r"{word}\s*(?P<anchor>{first})(?!\d)");
                }
            }
        }
        if text.starts_with("Appendix") {
            return "(?P<anchor>附录)".into();
        }
        if matches!(text, "∗" | "*" | "⋆") {
            return "(?P<anchor>[∗*⋆])".into();
        }
        if let (Some(first), Some(last)) = (numbers.first(), numbers.last()) {
            for (prefix, word) in [("section.", "(?:第|节|§|Section)"), ("equation.", r"(?:式|Eq(?:uation)?\.?)")] {
                if destination.starts_with(prefix) {
                    return format!(r"{word}\s*[（(]?\s*(?P<anchor>{})(?!\d)", escape(last));
                }
            }
            if destination.starts_with("cite.") {
                return format!(r"(?<!\d)(?P<anchor>{})(?!\d)", escape(first));
            }
        }
        format!("(?P<anchor>{})", escape(text.trim()))
    }
}

/// 同一行的并成一块：折行的网址每行一块热区。
fn by_line(boxes: impl Iterator<Item = Rect>) -> Vec<Rect> {
    let mut lines: Vec<Rect> = Vec::new();
    for bbox in boxes {
        match lines.last_mut() {
            Some(line) if (bbox.y0 - line.y0).abs() < bbox.height() * 0.5 => *line = line.union(&bbox),
            _ => lines.push(bbox),
        }
    }
    lines
}

/// 链接下面的字；只盖住 `Fig.` 的把后面的编号补上。
fn anchor_text(chars: &[Char], area: &Rect, patterns: &Patterns) -> String {
    let under: Vec<Char> = chars.iter().copied().filter(|ch| ch.is_in(area)).collect();
    let mut anchor = text(&under).trim().to_string();
    if anchor.is_empty() {
        // 热区画得窄，字的中心在外面：碰到的都算
        let touching: Vec<Char> = chars.iter().copied().filter(|ch| ch.bbox.is_some_and(|bbox| !bbox.intersect(area).is_empty())).collect();
        anchor = text(&touching).trim().to_string();
    }
    if !anchor.is_empty() && patterns.bare.fullmatch(&anchor).ok().flatten().is_some() {
        let beside = |ch: &&Char| {
            ch.bbox.is_some_and(|b| {
                let off = (b.y0 + b.y1 - area.y0 - area.y1) / 2.0;
                (area.x1 - 1.0..=area.x1 + 35.0).contains(&b.x0) && off.abs() < area.height()
            })
        };
        let nearby: Vec<Char> = chars.iter().filter(beside).copied().collect();
        // 编号折到了下一行：看紧接着的十来个字
        let following = || {
            let last = chars.iter().rposition(|ch| ch.is_in(area))?;
            let next = text(&chars[last + 1..chars.len().min(last + 14)]);
            next.trim_start().starts_with(|c: char| c.is_ascii_digit()).then_some(next)
        };
        let number = |text: &str| patterns.numbers(text).first().map(|number| (*number).to_string());
        if let Some(number) = number(&text(&nearby)).or_else(|| number(&following()?)) {
            anchor.push(' ');
            anchor.push_str(&number);
        }
    }
    anchor
}

/// 一页上几块译文的字，去掉空白；`offsets` 是每个字在 `text` 里从第几个字节开始。
struct Passage {
    boxes: Vec<Rect>,
    offsets: Vec<usize>,
    text: String,
}

impl Passage {
    fn new(chars: &[Char], areas: &[Rect]) -> Self {
        let mut passage = Self { boxes: Vec::new(), offsets: Vec::new(), text: String::new() };
        for ch in chars {
            if let Some(bbox) = ch.bbox.filter(|_| !ch.c.is_whitespace() && areas.iter().any(|area| ch.is_in(area))) {
                passage.offsets.push(passage.text.len());
                passage.boxes.push(bbox);
                passage.text.push(ch.c);
            }
        }
        passage
    }

    fn find(&self, pattern: &Regex) -> Vec<Vec<Rect>> {
        let at = |offset: usize| self.offsets.partition_point(|start| *start < offset);
        let found = pattern.finditer(&self.text).map_while(|found| found.ok()?.group_span(1));
        found.map(|range| by_line(self.boxes[at(range.start)..at(range.end)].iter().copied())).filter(|lines| !lines.is_empty()).collect()
    }
}

/// `positions`：原文第几页是 `output` 的第几页。
pub fn relocate(output: &mut Document, source: &Document, blocks: &[Block], positions: &BTreeMap<usize, usize>) -> Result<Relocated> {
    let mut result = Relocated::default();
    let mut moves: HashMap<(usize, usize), MovedLink> = HashMap::new();
    let Ok(patterns) = Patterns::new() else { return Ok(result) };
    let mut by_page: BTreeMap<usize, Vec<&Block>> = positions.keys().map(|page| (*page, Vec::new())).collect();
    let mut groups: HashMap<&str, Vec<&Block>> = HashMap::new();
    for block in blocks {
        by_page.entry(block.page).or_default().push(block);
        if !block.group.is_empty() {
            groups.entry(&block.group).or_default().push(block);
        }
    }
    let (mut before, mut after) = (Pages::new(source)?, Pages::new(output)?);
    // 解析文字层最耗时。限制每批页数，提前并行读出有链接的原页和对应译页，
    // 匹配和占位仍然按原来的页序进行。
    let mut pending = by_page.into_iter();
    loop {
        let batch: Vec<_> = pending
            .by_ref()
            .filter_map(|(page, blocks)| {
                let position = positions.get(&page).copied().filter(|p| *p < after.ids.len())?;
                let links = source.links(*before.ids.get(page)?);
                (!links.is_empty()).then_some((page, position, blocks, links))
            })
            .take(6)
            .collect();
        if batch.is_empty() {
            break;
        }
        let mut reads = Vec::new();
        for &(page, position, _, _) in &batch {
            reads.push((true, page));
            if !after.chars.contains_key(&position) {
                reads.push((false, position));
            }
        }
        let (old_ids, new_ids) = (&before.ids, &after.ids);
        let chars =
            crate::parallel::map(&reads, |&(old, index)| if old { Pages::read(source, old_ids, index) } else { Pages::read(output, new_ids, index) });
        for ((old, index), chars) in reads.into_iter().zip(chars) {
            let cache = if old { &mut before.chars } else { &mut after.chars };
            cache.insert(index, Rc::new(chars));
        }
        for (page, position, blocks, links) in batch {
            after.forget_before(positions.range(page.saturating_sub(KEEP_PAGES)..).next().map_or(position, |(_, position)| *position));
            before.forget_before(page);
            let source_chars = before.chars(page);
            let current = output.links(after.ids[position]);
            let mut passages: HashMap<(usize, &str), Passage> = HashMap::new();
            let mut used: HashSet<(usize, Vec<[i64; 4]>)> = HashSet::new();
            for link in links {
                let area = Rect::new(link.bbox[0], link.bbox[1], link.bbox[2], link.bbox[3]);
                let overlap = |block: &Block| block.bbox.intersect(&area).area();
                let owner = blocks.iter().filter(|block| !block.bbox.intersect(&area).is_empty()).copied();
                let owner = owner.reduce(|best, block| if overlap(block) > overlap(best) { block } else { best });
                let Some(owner) = owner.filter(|owner| owner.translated) else {
                    result.unchanged += 1;
                    continue;
                };
                let anchor = anchor_text(&source_chars, &area, &patterns);
                if anchor.is_empty() {
                    // 图标、图片上的链接，下面没有字
                    result.unchanged += 1;
                    continue;
                }
                let alone = [owner];
                let members = groups.get(owner.group.as_str()).map_or(&alone[..], |members| &members[..]);
                let pattern = Regex::new(&patterns.anchor(&anchor, &link.destination), Flags::IGNORECASE);
                let mut best: Option<(bool, f64, usize, Vec<Rect>)> = None;
                for member_page in members.iter().map(|member| member.page).collect::<BTreeSet<_>>() {
                    let (Ok(pattern), Some(place)) = (&pattern, positions.get(&member_page).copied()) else { continue };
                    let key = (member_page, if owner.group.is_empty() { owner.id.as_str() } else { owner.group.as_str() });
                    let passage = passages.entry(key).or_insert_with(|| {
                        let areas: Vec<Rect> =
                            members.iter().filter(|member| member.page == member_page).map(|member| member.bbox.pad(1.0, 1.0)).collect();
                        Passage::new(&after.chars(place), &areas)
                    });
                    for lines in passage.find(pattern) {
                        // 同一段里重复的引用各占各的，挑离原来位置最近的
                        let distance = (lines[0].y0 - area.y0).abs() + (lines[0].x0 - area.x0).abs();
                        let nearer = best.as_ref().is_none_or(|(away, far, _, _)| (member_page != page, distance) < (*away, *far));
                        if nearer && !used.contains(&identity(place, &lines)) {
                            best = Some((member_page != page, distance, place, lines));
                        }
                    }
                }
                let old = current.iter().find(|old| old.bbox.iter().zip(link.bbox).map(|(a, b)| (a - b).abs()).sum::<f64>() < 1.0);
                let (Some((_, _, place, lines)), Some(old)) = (best, old) else {
                    result.unresolved.push(Unresolved { page, id: owner.id.clone(), anchor, destination: link.destination });
                    continue;
                };
                used.insert(identity(place, &lines));
                let placement = Placement::of(output, after.ids[place]);
                let boxes = lines.iter().map(|line| placement.place(line)).map(|line| [line.x0, line.y0, line.x1, line.y1]).collect();
                moves.insert((position, old.index), MovedLink { page: place, boxes });
                result.moved += 1;
            }
        }
    }
    if !moves.is_empty() {
        output.move_links(&moves)?;
    }
    Ok(result)
}

fn identity(page: usize, lines: &[Rect]) -> (usize, Vec<[i64; 4]>) {
    (page, lines.iter().map(|line| [line.x0, line.y0, line.x1, line.y1].map(|value| (value * 100.0).round() as i64)).collect())
}
