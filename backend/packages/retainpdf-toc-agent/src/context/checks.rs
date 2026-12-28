//! 每次改完都跑的检查：不过就把原因退回给模型。规则草稿也过同一套（模型没改成时拿它兜底，它也不过就整页保留原文）。
use super::draft::{is_free, page_pattern, Fragment, PageDraft, ROLES, TEXT_LAYER_VISIBLE};
use super::tools::MAX_LEVEL;
use retainpdf_json::{object, Value};
use retainpdf_py as py;
use retainpdf_regex::{regex, Lenient};
use std::collections::HashSet;

/// 扫描件上 OCR 认坏的页码、章号（「XVli」「4]」）：这么短、不带空白就算像个数。
fn is_scan_token(draft: &PageDraft, text: &str) -> bool {
    draft.text_layer != TEXT_LAYER_VISIBLE && (1..=6).contains(&text.chars().count()) && !text.chars().any(py::is_space)
}

fn looks_like_page(draft: &PageDraft, part: &Fragment) -> bool {
    let text = py::strip(&part.text);
    if page_pattern().lead(text).is_some() {
        return true;
    }
    if !is_scan_token(draft, text) {
        return false;
    }
    // 在页码列：目录区域（双栏时那一栏）右边这一截，或者和认得出的页码右边对齐
    let (x0, x1) = match draft.column_cut {
        Some(cut) if part.bbox[0] < cut => (draft.region[0], cut),
        Some(cut) => (cut, draft.region[2]),
        None => (draft.region[0], draft.region[2]),
    };
    let is_aligned = |page: &Fragment| page.role == "page" && page.is_page_like() && (page.bbox[2] - part.bbox[2]).abs() <= 6.0;
    part.bbox[0] >= x0 + (x1 - x0) * 0.6 || draft.fragments.iter().any(is_aligned)
}

/// 章号：「1」「1.2」「4-2」「A-3」「IV.」「§3」。
fn looks_like_number(draft: &PageDraft, part: &Fragment) -> bool {
    let text = py::strip(&part.text);
    let number = regex!(r"^§?\s*(?:\d{1,3}(?:[.\-–]\d{1,3})*\.?|[A-Z](?:[.\-–]\d{1,3})*\.?|[IVXLCivxlc]{1,6}\.?)$");
    number.lead(text).is_some() || is_scan_token(draft, text)
}

/// 问题列表 `{"code", "hint", "where"}`，空就是过了。`baseline` 是规则草稿。
pub(super) fn check_draft(draft: &PageDraft, baseline: &PageDraft) -> Vec<Value> {
    let mut problems = Vec::new();
    let mut report = |code: &str, hint: &str, places: Vec<&str>| {
        if !places.is_empty() {
            let places: Value = places.into_iter().take(20).collect();
            problems.push(object! { "code" => code, "hint" => hint, "where" => places });
        }
    };
    let parts = |is_bad: &dyn Fn(&Fragment) -> bool| -> Vec<&str> {
        draft.fragments.iter().filter(|part| is_bad(part)).map(|part| &*part.id).collect()
    };
    report("role_missing", "这些字没有角色或角色不对", parts(&|part| !ROLES.contains(&&*part.role)));
    let mut seen = HashSet::new();
    let twice = draft.entries.iter().flat_map(|entry| &entry.fragments).map(|id| &**id).filter(|id| !seen.insert(*id)).collect();
    report("in_two_entries", "这些字同时在两条里", twice);
    let is_known = |part: &Fragment| ROLES.contains(&&*part.role) && !is_free(&part.role);
    let outside = parts(&|part| is_known(part) && !seen.contains(&*part.id));
    report("outside_entry", "这些字的角色要归到某一条里（不是条目的字请标 header 或 other）", outside);
    report("free_role_in_entry", "header / other 的字不能在条目里", parts(&|part| is_free(&part.role) && seen.contains(&*part.id)));
    let (mut untitled, mut split, mut two_pages) = (Vec::new(), Vec::new(), Vec::new());
    for entry in &draft.entries {
        let roles: Vec<&str> = draft.parts(entry).map(|part| &*part.role).collect();
        if !roles.contains(&"title") {
            untitled.push(&*entry.id);
        }
        let mut runs: Vec<&str> = roles.iter().copied().filter(|role| matches!(*role, "title" | "author")).collect();
        runs.dedup();
        if runs.iter().filter(|role| **role == "title").count() > 1 {
            split.push(&*entry.id);
        }
        if roles.iter().filter(|role| **role == "page").count() > 1 {
            two_pages.push(&*entry.id);
        }
        if !(1..=MAX_LEVEL).contains(&entry.level) {
            report("level_range", "级别要在 1–6", vec![&entry.id]);
        }
    }
    report("no_title", "这条没有标题的字", untitled);
    report("title_split", "这条的标题被别的字（作者行）隔成了两段：拆成两条，或把中间的字改角色", split);
    report("two_pages", "这条有两个以上页码：多半是两条被并成了一条", two_pages);
    report("page_format", "标成页码的字不像页码", parts(&|part| part.role == "page" && !looks_like_page(draft, part)));
    report("number_format", "标成章号的字不像章号", parts(&|part| part.role == "number" && !looks_like_number(draft, part)));
    let pages = |draft: &PageDraft| draft.fragments.iter().filter(|part| part.role == "page").count();
    let (now, before) = (pages(draft), pages(baseline));
    if now < before {
        report("pages_dropped", "页码比规则认出的少了", vec![&format!("{now} < {before}")]);
    }
    // 规则草稿认出两个以上页码才比：页码在左的页规则一个都没认出来，模型认出来的不跟它比
    let (now, base) = (draft.page_descents(), baseline.page_descents());
    if before >= 2 && now > base {
        let hint = "按条目顺序（双栏每栏各自数），页码往回走的次数比规则草稿多；条目顺序不对可以用 move 排";
        report("pages_disordered", hint, vec![&format!("{now} > {base}")]);
    }
    let late = draft.entries.iter().skip(1).filter(|entry| entry.continues_prev_page).map(|entry| &*entry.id).collect();
    report("continue_not_first", "「接上一页」只能用在这一页第一条", late);
    problems
}
