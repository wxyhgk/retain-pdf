//! 规则拿不准的信号。每页都问模型（2026-11-29 用户定），信号作为提示放进给模型的材料，结果文件里也按页记下来。
//! 阈值按回归集调过（docs/ops/planning/toc-agent/20261128-R2：认上下文的agent.md）。
use super::draft::{DraftEntry, Fragment, PageDraft, TEXT_LAYER_VISIBLE};
use crate::headings::{title_key, title_variants};
use retainpdf_py as py;
use retainpdf_regex::{regex, Lenient};
use std::collections::{BTreeMap, BTreeSet, HashMap};

/// 短码和给模型的提示，按写进结果的顺序。
pub(super) const HINTS: [(&str, &str); 12] = [
    ("rules_rejected", "规则不认这一块（条目太少、页码倒退或大半没页码），下面只是候选，可能整块不是目录"),
    ("few_entries", "条目少于 3 条"),
    ("few_page_labels", "带页码的条目不到一半：可能是标题折行被拆成了几条，或作者行、栏目名被当成了条目"),
    ("pages_not_monotonic", "页码往回走：可能条目拆错、双栏混在一起，或整页不是目录"),
    ("two_columns", "像是双栏：左栏的页码夹在一行中间，被当成了标题的字"),
    ("page_left", "页码可能在左边，被当成了章号"),
    ("many_fonts", "标题的字用了 3 种以上字体：标签列、作者行、栏目名可能混在标题里"),
    ("author_line_unrecognized", "有整行斜体或小一号的行，可能是作者行被当成了标题"),
    ("multiline_without_page", "有多行、没页码的条目：可能是两条并在了一起，或标题和下一条粘在一起"),
    ("invisible_text_layer", "扫描件：框是在图上检测出来的，字是 OCR 认的，可能有错字和不准的框"),
    ("headings_unmatched", "条目和正文的标题大多对不上：条目可能拆错了"),
    ("translation_rejected", "上次翻译这几条时数字对不上：章号、页码可能混进了标题"),
];
/// 目录翻译检查退回的原因里，和认条目有关的：数字对不上，多半是章号、页码混进了标题。
pub const TRANSLATION_REJECT_REASONS: [&str; 2] = ["number_changed", "number_missing"];

/// 正文标题不到这么多个就比不出什么。
const HEADINGS_MIN: usize = 10;

/// 片段按视觉行分，行里从左到右。
fn rows(draft: &PageDraft) -> Vec<Vec<&Fragment>> {
    let mut rows: BTreeMap<i64, Vec<&Fragment>> = BTreeMap::new();
    draft.fragments.iter().for_each(|part| rows.entry(part.line).or_default().push(part));
    let mut rows: Vec<_> = rows.into_values().collect();
    rows.iter_mut().for_each(|row| row.sort_by(|a, b| a.bbox[0].total_cmp(&b.bbox[0])));
    rows
}

/// 一条的标题按行分。
fn title_lines<'a>(draft: &'a PageDraft, entry: &'a DraftEntry) -> Vec<Vec<&'a Fragment>> {
    let mut lines: BTreeMap<i64, Vec<&Fragment>> = BTreeMap::new();
    draft.parts(entry).filter(|part| part.role == "title").for_each(|part| lines.entry(part.line).or_default().push(part));
    lines.into_values().collect()
}

/// 带页码的条目不到一半。
fn is_mostly_unnumbered(draft: &PageDraft) -> bool {
    let numbered = draft.entries.iter().filter(|entry| !draft.role_text(entry, "page").is_empty()).count();
    numbered * 2 < draft.entries.len()
}

/// 至少三行里，页码样的字落在左边，右边还有标题的字。
fn has_two_columns(draft: &PageDraft) -> bool {
    let [x0, _, x1, _] = draft.region;
    let width = x1 - x0;
    let is_right = |part: &&Fragment| {
        part.bbox[0] >= x0 + width * 0.45 && !part.is_page_like() && matches!(&*part.role, "title" | "number" | "label" | "other")
    };
    let is_hit = |row: &Vec<&Fragment>| {
        (0..row.len()).any(|at| row[at].bbox[2] <= x0 + width * 0.55 && row[at].is_page_like() && row[at + 1..].iter().any(is_right))
    };
    width > 0.0 && rows(draft).iter().filter(|row| is_hit(row)).count() >= 3
}

/// 至少三行的第一段是纯数字、这一行又没有页码。
fn has_pages_on_the_left(draft: &PageDraft) -> bool {
    let is_hit = |row: &Vec<&Fragment>| {
        row.len() >= 2 && regex!(r"^\d{1,4}$").lead(py::strip(&row[0].text)).is_some() && row.iter().all(|part| part.role != "page")
    };
    let is_unnumbered = if draft.entries.is_empty() { true } else { is_mostly_unnumbered(draft) };
    is_unnumbered && rows(draft).iter().filter(|row| is_hit(row)).count() >= 3
}

/// 字体名 → 字族：去掉子集前缀、「-Bold」这类样式后缀和字号数字。
fn font_family(font: &str) -> String {
    let name = regex!(r"^[A-Z]{6}\+").swap("", font);
    let mut name = py::strip(&name).to_lowercase();
    name.truncate(name.find(['-', ',', '+', '_', ' ']).unwrap_or(name.len()));
    let style = regex!(
        r"(bold|italic|oblique|regular|roman|light|medium|semibold|demibold|black|heavy|book|condensed|narrow|mt|ps|psmt|std|pro)$"
    );
    let bare = |text: &str| text.trim_end_matches(|char: char| char.is_ascii_digit()).to_owned();
    loop {
        let shorter = bare(&style.swap("", &bare(&name)));
        if shorter == name {
            return name;
        }
        name = shorter;
    }
}

/// 标题、标签、作者的字用了三族以上字体，每族至少两段。
fn has_many_fonts(draft: &PageDraft) -> bool {
    let mut counts: HashMap<String, usize> = HashMap::new();
    for part in draft.fragments.iter().filter(|part| matches!(&*part.role, "title" | "label" | "author") && !part.font.is_empty()) {
        *counts.entry(font_family(&part.font)).or_default() += 1;
    }
    counts.values().filter(|count| **count >= 2).count() >= 3
}

/// 有整行斜体（这一页的标题大多不是斜体）、或者比同一条别的行小一号的行，又没认出作者行。
fn has_author_line(draft: &PageDraft) -> bool {
    let titles: Vec<&Fragment> = draft.fragments.iter().filter(|part| part.role == "title").collect();
    if titles.is_empty() || draft.fragments.iter().any(|part| part.role == "author") {
        return false;
    }
    let is_upright = titles.iter().filter(|part| part.italic).count() * 2 < titles.len();
    draft.entries.iter().map(|entry| title_lines(draft, entry)).any(|lines| {
        let sizes: Vec<f64> = lines.iter().map(|line| median(line.iter().map(|part| part.size).collect())).collect();
        let largest = sizes.iter().copied().fold(f64::MIN, f64::max);
        let smallest = sizes.iter().copied().fold(f64::MAX, f64::min);
        is_upright && lines.iter().any(|line| line.iter().all(|part| part.italic)) || largest - smallest >= 1.0
    })
}

fn median(mut values: Vec<f64>) -> f64 {
    values.sort_by(f64::total_cmp);
    let middle = values.len() / 2;
    if values.len() % 2 == 1 { values[middle] } else { (values[middle - 1] + values[middle]) / 2.0 }
}

/// 两个词以上的条目至少三条，和正文标题对得上的不到三成。
fn are_headings_unmatched(draft: &PageDraft, headings: &BTreeSet<String>) -> bool {
    let titles = draft.entries.iter().map(|entry| draft.role_text(entry, "title")).filter(|title| py::words(title).count() >= 2);
    let matched: Vec<bool> = titles.map(|title| title_variants(&title).iter().any(|key| headings.contains(key))).collect();
    matched.len() >= 3 && (matched.iter().filter(|matched| **matched).count() as f64) < matched.len() as f64 * 0.3
}

/// 正文标题 → 比较键（整句、去掉章号的都算）。标题太少（论文节选、只有目录几页的小任务）回空，不亮「对不上」的信号。
pub fn heading_keys<T: AsRef<str>>(texts: &[T]) -> BTreeSet<String> {
    let texts: Vec<&str> = texts.iter().map(AsRef::as_ref).filter(|text| !py::strip(text).is_empty()).collect();
    if texts.len() < HEADINGS_MIN {
        return BTreeSet::new();
    }
    texts.into_iter().flat_map(title_variants).collect()
}

/// 这一页的信号。`headings` 来自 [`heading_keys`]；`rejected_titles` 是上一次目录翻译因为数字对不上退回的标题的
/// [`title_key`](crate::title_key)。
pub fn page_signals(draft: &PageDraft, headings: &BTreeSet<String>, rejected_titles: &BTreeSet<String>) -> Vec<String> {
    let entries = &draft.entries;
    let is_on = |signal: &str| match signal {
        "rules_rejected" => !draft.accepted,
        "few_entries" => entries.len() < 3,
        "few_page_labels" => is_mostly_unnumbered(draft),
        "pages_not_monotonic" => draft.page_descents() > 0,
        "two_columns" => draft.column_cut.is_some() || has_two_columns(draft),
        "page_left" => has_pages_on_the_left(draft),
        "many_fonts" => has_many_fonts(draft),
        "author_line_unrecognized" => has_author_line(draft),
        "multiline_without_page" => {
            entries.iter().any(|entry| title_lines(draft, entry).len() >= 2 && draft.role_text(entry, "page").is_empty())
        }
        "invisible_text_layer" => draft.text_layer != TEXT_LAYER_VISIBLE,
        "headings_unmatched" => !headings.is_empty() && are_headings_unmatched(draft, headings),
        _ => !rejected_titles.is_empty() && entries.iter().any(|entry| rejected_titles.contains(&title_key(&draft.role_text(entry, "title")))),
    };
    HINTS.iter().map(|(signal, _)| *signal).filter(|signal| is_on(signal)).map(str::to_owned).collect()
}
