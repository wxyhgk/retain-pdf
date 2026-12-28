//! 模型的工具：只改片段的角色和条目的归属，不能改字、不能改位置。
//!
//! 模型一轮回 `{"actions": [{"tool": …}, …]}`，按顺序改草稿；认不出的、参数不对的那一步不做，原因退回给模型。
//! 每个工具的参数写在提示词 `assets/toc_context_system.txt` 里。
use super::draft::{is_free, small, DraftEntry, PageDraft, ROLES};
use retainpdf_json::Value;
use retainpdf_py as py;
use retainpdf_py::Result;

const TOOLS: [&str; 11] =
    ["set_role", "merge", "split", "attach", "keep", "set_level", "continue_from_prev_page", "move", "not_toc", "done", "give_up"];
pub(super) const MAX_LEVEL: i64 = 6;
const MAX_ACTIONS: usize = 200;

#[derive(Default)]
pub(super) struct Applied {
    /// 没做的那几步：「第 n 步 tool：原因」。
    pub errors: Vec<String>,
    pub give_up: String,
    pub not_toc: bool,
}

/// 做成了是 `None`，做不了是原因。
type Step = Result<Option<String>>;

fn refuse(reason: impl Into<String>) -> Step {
    Ok(Some(reason.into()))
}

fn ids(value: &Value) -> Vec<String> {
    match value {
        Value::String(id) => vec![id.to_string()],
        Value::Array(items) => items.iter().filter(|item| item.as_str().is_some() || py::is_int(item)).map(|id| py::str(id).into()).collect(),
        _ => Vec::new(),
    }
}

/// `int(x)`；不是数是 `None`。无穷大照 Python 报错，这一页就当请求失败。
fn integer(value: &Value) -> Result<Option<i64>> {
    match py::int(value) {
        Ok(number) => Ok(Some(small(&number))),
        Err(error) if error.is_type_or_value() => Ok(None),
        Err(error) => Err(error),
    }
}

fn unique(ids: impl IntoIterator<Item = String>) -> Vec<String> {
    let mut out = Vec::new();
    ids.into_iter().for_each(|id| if !out.contains(&id) { out.push(id) });
    out
}

/// 这一步说的是哪几个片段；有不存在的就是 `Err(原因)`。
fn fragments_of(draft: &PageDraft, action: &Value) -> Result<std::result::Result<Vec<String>, String>> {
    let mut found = [ids(&action["fragments"]), ids(&action["fragment"])].concat();
    if let Some(line) = action.get("line") {
        let line = integer(line)?.unwrap_or(-1);
        found.extend(draft.fragments.iter().filter(|part| part.line == line).map(|part| part.id.clone()));
    }
    let found = unique(found);
    let missing: Vec<&str> = found.iter().map(|id| &**id).filter(|id| draft.fragment(id).is_none()).collect();
    if found.is_empty() || !missing.is_empty() {
        let missing = missing.join(", ");
        return Ok(Err(format!("片段不存在：{}", if missing.is_empty() { "（没给）" } else { &missing })));
    }
    Ok(Ok(found))
}

fn detach(draft: &mut PageDraft, ids: &[String]) {
    draft.entries.iter_mut().for_each(|entry| entry.fragments.retain(|id| !ids.contains(id)));
}

fn set_role(draft: &mut PageDraft, action: &Value) -> Step {
    let role = py::str_or_empty(&action["role"]);
    let ids = fragments_of(draft, action)?;
    if !ROLES.contains(&&*role) {
        return refuse(format!("没有 {} 这个角色（只有 {}）", py::str_repr(&role), ROLES.join(", ")));
    }
    let ids = match ids {
        Ok(ids) => ids,
        Err(reason) => return refuse(reason),
    };
    for id in &ids {
        if let Some(part) = draft.fragment_mut(id) {
            part.role = role.to_string();
        }
    }
    if is_free(&role) {
        detach(draft, &ids);
    }
    Ok(None)
}

fn merge(draft: &mut PageDraft, action: &Value) -> Step {
    let ids = unique(ids(&action["entries"]));
    let places: Vec<usize> = ids.iter().filter_map(|id| draft.entry_at(id)).collect();
    if ids.len() < 2 || places.len() < ids.len() {
        return refuse(format!("要两条以上存在的条目：{}", py::repr(&ids.into_iter().collect())));
    }
    for &other in &places[1..] {
        let moved = std::mem::take(&mut draft.entries[other].fragments);
        draft.entries[places[0]].fragments.extend(moved);
    }
    draft.tidy();
    Ok(None)
}

fn split(draft: &mut PageDraft, action: &Value, place: usize) -> Step {
    let entry = &draft.entries[place];
    let at = py::str_or_empty(&action["at"]);
    let cut = if !at.is_empty() {
        match entry.fragments.iter().position(|id| *id == *at) {
            Some(cut) => cut,
            None => return refuse(format!("{at} 不在 {} 里", entry.id)),
        }
    } else if let Some(line) = integer(&action["line"])? {
        let is_below = |id: &String| draft.fragment(id).is_some_and(|part| part.line >= line);
        entry.fragments.iter().position(is_below).unwrap_or(entry.fragments.len())
    } else {
        return refuse("要给 at（片段）或 line（行号）");
    };
    if cut == 0 || cut >= entry.fragments.len() {
        return refuse("拆开的地方要在这条中间");
    }
    let id = draft.next_entry_id();
    let entry = &mut draft.entries[place];
    let new = DraftEntry { id, fragments: entry.fragments.split_off(cut), level: entry.level, ..DraftEntry::default() };
    draft.entries.insert(place + 1, new);
    draft.tidy();
    Ok(None)
}

fn attach(draft: &mut PageDraft, action: &Value) -> Step {
    let ids = match fragments_of(draft, action)? {
        Ok(ids) => ids,
        Err(reason) => return refuse(reason),
    };
    let target = py::str_or_empty(&action["entry"]);
    detach(draft, &ids);
    if target == "new" {
        draft.tidy();
        let level = small(&py::int_or(&action["level"], 1)?);
        draft.insert_by_position(DraftEntry { id: draft.next_entry_id(), fragments: ids.clone(), level, ..DraftEntry::default() });
    } else if let Some(place) = draft.entry_at(&target) {
        draft.entries[place].fragments.extend(ids.iter().cloned());
    } else {
        return refuse(format!("条目不存在：{}", py::str_repr(&target)));
    }
    // 挂进条目的落单字默认当标题；不对再 set_role
    for id in &ids {
        if let Some(part) = draft.fragment_mut(id).filter(|part| is_free(&part.role)) {
            part.role = "title".into();
        }
    }
    draft.tidy();
    Ok(None)
}

fn move_entry(draft: &mut PageDraft, action: &Value) -> Step {
    let after = py::str_or_empty(&action["after"]);
    let (from, anchor) = (draft.entry_at(&py::str_or_empty(&action["entry"])), draft.entry_at(&after));
    let (Some(from), true) = (from, after == "start" || anchor.is_some() && anchor != from) else {
        return refuse("要存在的条目和 after（另一条，或 \"start\"）");
    };
    let entry = draft.entries.remove(from);
    let to = if after == "start" { 0 } else { draft.entry_at(&after).map_or(0, |at| at + 1) };
    draft.entries.insert(to, entry);
    Ok(None)
}

fn apply_one(draft: &mut PageDraft, action: &Value, out: &mut Applied) -> Step {
    let tool = py::str_or_empty(&action["tool"]);
    let reason = || py::str_or_empty(&action["reason"]);
    let entry = || draft.entry_at(&py::str_or_empty(&action["entry"]));
    match &*tool {
        "set_role" => return set_role(draft, action),
        "merge" => return merge(draft, action),
        "attach" => return attach(draft, action),
        "move" => return move_entry(draft, action),
        "split" | "keep" | "continue_from_prev_page" => {
            let Some(place) = entry() else { return refuse("条目不存在") };
            match &*tool {
                "split" => return split(draft, action, place),
                "keep" => {
                    let reason = reason();
                    draft.entries[place].keep = if reason.is_empty() { "keep" } else { py::prefix(&reason, 40) }.to_owned();
                }
                _ => draft.entries[place].continues_prev_page = true,
            }
        }
        "set_level" => match (entry(), integer(&action["level"])?) {
            (Some(place), Some(level @ 1..=MAX_LEVEL)) => draft.entries[place].level = level,
            _ => return refuse(format!("要存在的条目和 1–{MAX_LEVEL} 的级别")),
        },
        "not_toc" => out.not_toc = true,
        "done" => {}
        "give_up" => {
            let reason = reason();
            out.give_up = if reason.is_empty() { "give_up" } else { py::prefix(&reason, 200) }.to_owned();
        }
        _ => return refuse(format!("没有这个工具（只有 {}）", TOOLS.join(", "))),
    }
    Ok(None)
}

/// 按顺序改 `draft`，返回哪几步没做。
pub(super) fn apply_actions(draft: &mut PageDraft, actions: &[Value]) -> Result<Applied> {
    let mut out = Applied::default();
    for (index, action) in actions.iter().take(MAX_ACTIONS).enumerate() {
        let step = index + 1;
        if action.as_object().is_none() {
            out.errors.push(format!("第 {step} 步：要是对象"));
            continue;
        }
        if let Some(reason) = apply_one(draft, action, &mut out)? {
            out.errors.push(format!("第 {step} 步 {}：{reason}", py::str(&action["tool"])));
        }
        if out.not_toc || !out.give_up.is_empty() {
            break;
        }
    }
    draft.tidy();
    Ok(out)
}
