//! 认出来的编号丢了章号后面的点（`(57)`、`(5 20)`）：按全书的阅读顺序，前后编号正好接得上才补成 `(5.7)`。
use super::super::support::loose_children_mut;
use super::*;

/// 只补「认出来的」编号；文字层是原文的字，照原样。
pub const REPAIRABLE_SOURCES: [&str; 3] = [SOURCE_LAYOUT_BLOCK, SOURCE_LATEX_TAG, SOURCE_OCR_CROP];
/// 一段连着的待补编号最多这么多个，再长就不猜了。
const MAX_REPAIR_RUN: usize = 12;

/// 章、序、字母（没有是空串）。
type Parts = (i64, i64, String);

fn number(digits: &str) -> i64 {
    digits.chars().filter_map(py::digit).fold(0, |sum, digit| sum * 10 + i64::from(digit))
}

/// `5.7` → 章、序、字母和分隔符。
fn chapter_number(label: &str) -> Result<Option<(Parts, String)>> {
    let Some(found) = regex!(r"^(\d{1,3})([.\-])(\d{1,4})([a-z]?)$").match_(label)? else { return Ok(None) };
    let part = |group| found.group(group).unwrap_or("");
    if width(part(3)) > 1 && part(3).starts_with('0') {
        return Ok(None);
    }
    Ok(Some(((number(part(1)), number(part(3)), part(4).to_owned()), part(2).to_owned())))
}

/// 点认成了空格的 `5 20`：章、序、字母。
fn spaced(label: &str) -> Result<Option<[String; 3]>> {
    let found = regex!(r"^(\d{1,3}) (\d{1,4})([a-z]?)$").match_(label)?;
    Ok(found.map(|found| [1, 2, 3].map(|group| found.group(group).unwrap_or("").to_owned())))
}

/// 一串数字 `57`、`510`、`57a`：数字、字母。
fn joined(label: &str) -> Result<Option<[String; 2]>> {
    let found = regex!(r"^(\d{2,5})([a-z]?)$").match_(label)?;
    Ok(found.map(|found| [1, 2].map(|group| found.group(group).unwrap_or("").to_owned())))
}

/// 丢了分隔符的编号能拆成哪几种；不是这种编号是 `None`。
fn splits(label: &str) -> Result<Option<Vec<Parts>>> {
    let (pieces, letter) = if let Some([chapter, sequence, letter]) = spaced(label)? {
        (vec![(chapter, sequence)], letter)
    } else if let Some([digits, letter]) = joined(label)? {
        let cuts = digits.char_indices().skip(1).map(|(at, _)| (digits[..at].to_owned(), digits[at..].to_owned()));
        (cuts.collect(), letter)
    } else {
        return Ok(None);
    };
    let fits = |(chapter, sequence): &(String, String)| {
        !chapter.starts_with('0') && !sequence.starts_with('0') && width(chapter) <= 3
    };
    Ok(Some(pieces.iter().filter(|piece| fits(piece)).map(|(c, s)| (number(c), number(s), letter.clone())).collect()))
}

/// `current` 正好接在 `previous` 后面：同章序号加一（5.6b → 5.7），同号字母往后一个（5.6a → 5.6b），或者下一章从 1 开始。
fn follows(previous: &Parts, current: &Parts) -> bool {
    let ((c0, s0, l0), (c1, s1, l1)) = (previous, current);
    let fresh = matches!(l1.as_str(), "" | "a");
    if c1 == c0 && *s1 == s0 + 1 {
        return fresh;
    }
    if let (true, Some(letter)) = (c1 == c0 && s1 == s0, l0.bytes().next()) {
        return l1.as_bytes() == [letter + 1];
    }
    *c1 == c0 + 1 && *s1 == 1 && fresh
}

/// 能一个接一个走到 `after` 的拆法，找到两种就停。
fn search<'a>(previous: &Parts, options: &'a [Vec<Parts>], after: &Parts, chosen: &mut Vec<&'a Parts>, out: &mut Vec<Vec<Parts>>) {
    if out.len() > 1 {
        return;
    }
    let Some(choices) = options.get(chosen.len()) else {
        if follows(previous, after) {
            out.push(chosen.iter().map(|part| (*part).clone()).collect());
        }
        return;
    };
    for option in choices.iter().filter(|option| follows(previous, option)) {
        chosen.push(option);
        search(option, options, after, chosen, out);
        chosen.pop();
    }
}

fn rebracket(text: &str, label: &str) -> String {
    let raw = py::strip(text);
    match (raw.chars().next(), raw.chars().next_back()) {
        (Some(open), Some(close)) if OPEN.contains(&open) && CLOSE.contains(&close) => format!("{open}{label}{close}"),
        _ => format!("({label})"),
    }
}

/// 一个编号在文档哪里（第几页、第几块），和它写的标签、来源。
struct Entry {
    page: usize,
    block: usize,
    label: String,
    source: String,
    /// 能怎么拆；不用补的是 `None`。
    splits: Option<Vec<Parts>>,
}

impl Entry {
    fn record<'a>(&self, document: &'a mut Value) -> Result<&'a mut Object> {
        let page = &mut support::children_mut(document, "pages")?[self.page];
        child_object(&mut loose_children_mut(page, "blocks")?[self.block], "content")
    }
}

/// `str(x.get(key, ""))`
fn plain(record: &Value, key: &str) -> Result<String> {
    Ok(record.find(key)?.map(|value| py::str(value).into_owned()).unwrap_or_default())
}

/// 全书带编号的公式，按页、页内阅读顺序排好。
fn reading_sequence(document: &Value) -> Result<Vec<Entry>> {
    let mut out = Vec::new();
    for (page_index, page) in document.children("pages")?.iter().enumerate() {
        let blocks = page.children("blocks")?;
        let mut order: Vec<(Value, usize, usize)> = Vec::new();
        for (index, block) in blocks.iter().enumerate().filter(|(_, block)| block.as_object().is_some()) {
            let place = block.field("reading_order")?;
            let place = if py::is_int(place) { place.clone() } else { order.len().into() };
            order.push((place, order.len(), index));
        }
        py::sort(&mut order, |a, b| if py::eq(&a.0, &b.0) { Ok(a.1 < b.1) } else { py::less(&a.0, &b.0) })?;
        for (_, _, index) in order {
            let block = &blocks[index];
            if !is_formula_block(block)? || !has_number(block)? {
                continue;
            }
            let record = block.child("content")?.field("formula_number")?;
            let (label, source) = (plain(record, "label")?, plain(record, "source")?);
            let wanted = REPAIRABLE_SOURCES.contains(&source.as_str()) && !py::truthy(record.field("repaired")?);
            let splits = if wanted { splits(&label)? } else { None };
            out.push(Entry { page: page_index, block: index, label, source, splits });
        }
    }
    Ok(out)
}

/// 返回（补了几个，去掉几个）。
///
/// 连着几个丢了点的一起补（`5.6, (57), (58), 5.9`），前后都得有「章.序」编号、分隔符一样，拆法要唯一。接不上的照原样留着；
/// 只有截图认出来的（`ocr_crop`）去掉两种：中间是空格的，和夹在同一章两个编号中间的一串数字（肯定丢了点、又补不回来）。
pub fn repair_formula_number_separators(document: &mut Value) -> Result<(usize, usize)> {
    let sequence = reading_sequence(document)?;
    let (mut repaired, mut dropped) = (0, 0);
    let mut start = 0;
    while start < sequence.len() {
        let run = sequence[start..].iter().take_while(|entry| entry.splits.is_some()).count();
        if run == 0 {
            start += 1;
            continue;
        }
        let anchor = |at: Option<usize>| match at.and_then(|at| sequence.get(at)) {
            Some(entry) => chapter_number(&entry.label),
            None => Ok(None),
        };
        let (before, after) = (anchor(start.checked_sub(1))?, anchor(Some(start + run))?);
        let entries = &sequence[start..start + run];
        if let Some(labels) = solve(entries, before.as_ref(), after.as_ref()) {
            for (entry, label) in entries.iter().zip(labels) {
                rewrite(entry.record(document)?, &label)?;
            }
            repaired += run;
        } else {
            let same_chapter = matches!((&before, &after), (Some((before, _)), Some((after, _))) if before.0 == after.0);
            for entry in entries.iter().filter(|entry| entry.source == SOURCE_OCR_CROP) {
                if spaced(&entry.label)?.is_some() || same_chapter && joined(&entry.label)?.is_some() {
                    entry.record(document)?.remove("formula_number");
                    dropped += 1;
                    count_dropped(document)?;
                }
            }
        }
        start += run;
    }
    if let Some(summary) = summary_mut(document)? {
        if repaired > 0 || summary.contains_key("repaired") {
            add(summary, "repaired", repaired as i64)?;
        }
    }
    Ok((repaired, dropped))
}

/// 只有一种拆法能把前后接起来时，回补好的标签。
fn solve(run: &[Entry], before: Option<&(Parts, String)>, after: Option<&(Parts, String)>) -> Option<Vec<String>> {
    let ((before, separator), (after, other)) = (before?, after?);
    if separator != other || run.len() > MAX_REPAIR_RUN {
        return None;
    }
    let options: Vec<Vec<Parts>> = run.iter().map(|entry| entry.splits.clone().unwrap_or_default()).collect();
    let mut solutions = Vec::new();
    search(before, &options, after, &mut Vec::new(), &mut solutions);
    let [solution] = &*solutions else { return None };
    Some(solution.iter().map(|(chapter, sequence, letter)| format!("{chapter}{separator}{sequence}{letter}")).collect())
}

fn rewrite(content: &mut Object, label: &str) -> Result<()> {
    let Some(record) = content.get_mut("formula_number") else { return Ok(()) };
    let text = record.find("text")?.cloned().unwrap_or_else(|| "".into());
    let record = record.object_mut()?;
    let fixed = rebracket(&py::str(&text), label);
    record.insert("repaired_from", text);
    record.insert("text", fixed);
    record.insert("label", label);
    record.insert("repaired", true);
    Ok(())
}

fn summary_mut(document: &mut Value) -> Result<Option<&mut Object>> {
    if document.child("derived")?.field("formula_numbers")?.as_object().is_none() {
        return Ok(None);
    }
    Ok(document.get_mut("derived").and_then(|derived| derived.get_mut("formula_numbers")?.as_object_mut()))
}

/// 去掉的从 `numbered` 里减掉，记进 `ocr_crop.rejected.unrepaired`。
fn count_dropped(document: &mut Value) -> Result<()> {
    if summary_mut(document)?.is_none() {
        return Ok(());
    }
    let Some(summary) = document.get_mut("derived").and_then(|derived| derived.get_mut("formula_numbers")) else {
        return Ok(());
    };
    let numbered = child_object(summary, "numbered")?;
    add(numbered, SOURCE_OCR_CROP, -1)?;
    if numbered.get(SOURCE_OCR_CROP).is_some_and(|count| py::less(count, &Value::Int(0)).unwrap_or(false)) {
        numbered.insert(SOURCE_OCR_CROP, 0);
    }
    child_object(summary, SOURCE_OCR_CROP)?;
    let Some(stats) = summary.get_mut(SOURCE_OCR_CROP) else { return Ok(()) };
    add(child_object(stats, "rejected")?, "unrepaired", 1)
}
