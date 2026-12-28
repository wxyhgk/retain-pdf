//! 定结构：表格模型标了结构不可信的表，把原表截图和当前结构给模型，它只能用结构工具改。
//!
//! 一张表最多 3 轮，一轮一次请求。模型给一组改动，代码一条条做；每做一条让调用方按新结构重建表格（格子原文按位置从
//! PDF 文字层取），再用文字层核对——字一个都不能丢。不成立、丢了字的改动撤回，连原因退给模型。规则检查过了、字没丢才算
//! 修好；到了上限还不行就整张保留原表，不留半修的结构。
//!
//! 只修有文字层、OCR 给了网格的表；没有文字层的要看图认字，不修。
mod draft;
mod edits;

use crate::{blocking, has_issue, list, Chat, Talk};
use draft::{Draft, Layout};
use edits::{apply, Refs, Refusal};
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_py as py;
use retainpdf_py::Py;
use std::collections::{BTreeMap, BTreeSet, HashMap};

pub const STRUCTURE_PROMPT_VERSION: &str = "table_structure.v1";
const MAX_ROUNDS: usize = 3;
const MAX_EDITS: usize = 60;
const PREVIEW_CHARS: usize = 60;

/// 定结构要的材料，由流水线给。
pub struct StructureSource<'a> {
    /// 文字层：表格框里从上到下的每一行文字。
    pub lines: Vec<String>,
    /// 结构初稿：`n_rows`、`cells`（行、列、跨度、OCR 的字）、`row_lines`（每行表格是哪几行文字）……
    pub draft: Value,
    /// 按初稿重建 table.v1。
    pub rebuild: &'a dyn Fn(&Value) -> py::Result<Value>,
    /// 原表截图（`image_url` 消息块），用到才截；截不了是 `None`。
    pub screenshot: &'a dyn Fn() -> Option<Value>,
}

#[derive(Clone, Debug, Default)]
pub struct StructureResult {
    /// 修好的 table.v1，不进 [`to_json`](Self::to_json)；没修好是 `None`，原表不动。
    pub model: Option<Value>,
    pub reason: String,
    pub issues_before: Vec<&'static str>,
    pub issues_after: Vec<&'static str>,
    pub rounds: usize,
    /// 收下的改动，照模型交的写法。
    pub edits: Vec<Value>,
    pub rejected: usize,
    /// 行数、列数。
    pub shape_before: [i64; 2],
    pub shape_after: [i64; 2],
}

impl StructureResult {
    pub fn is_fixed(&self) -> bool {
        self.model.is_some()
    }

    pub fn to_json(&self) -> Object {
        let mut out = Object::new();
        out.insert("prompt_version", STRUCTURE_PROMPT_VERSION);
        out.insert("status", if self.is_fixed() { "fixed" } else { "kept" });
        out.insert("reason", &*self.reason);
        out.insert("issues_before", self.issues_before.iter().copied().collect::<Value>());
        out.insert("issues_after", self.issues_after.iter().copied().collect::<Value>());
        out.insert("rounds", self.rounds);
        out.insert("edits", Value::Array(self.edits.clone()));
        out.insert("rejected", self.rejected);
        out.insert("shape_before", self.shape_before.into_iter().collect::<Value>());
        out.insert("shape_after", self.shape_after.into_iter().collect::<Value>());
        out
    }
}

/// 结构不可信，而且是修得了的：只是行、列、跨度不对。
pub fn needs_structure_fix(model: &Value) -> bool {
    let issues = blocking(model);
    !issues.is_empty() && issues.iter().all(|issue| ["row_swallows_rows", "columns_not_found"].contains(issue))
}

/// 缓存键里用：同一份初稿、同一层文字、同一个提示词版本，修出来的结果可以复用。
pub fn structure_fingerprint(source: &StructureSource) -> String {
    let payload = array![STRUCTURE_PROMPT_VERSION, source.lines.iter().map(String::as_str).collect::<Value>(), source.draft.clone()];
    py::hash::sha256_hex(to_string(&payload, &Style { sort_keys: true, ..Style::utf8(None) }).as_bytes())
}

fn shape(model: &Value) -> py::Result<[i64; 2]> {
    Ok([crate::cells::number(&model["n_rows"], 0)?, crate::cells::number(&model["n_cols"], 0)?])
}

/// 修一张表的结构。模型请求失败的错误照样往外抛，由调用方决定。
pub fn fix_structure(model: &Value, source: &StructureSource, caption: &str, footnotes: &str, chat: &Chat) -> py::Result<StructureResult> {
    let mut result = StructureResult { issues_before: blocking(model), shape_before: shape(model)?, ..StructureResult::default() };
    if !needs_structure_fix(model) {
        result.reason = format!("not_fixable:{}", result.issues_before.join(","));
        return Ok(result);
    }
    let Some(image) = (source.screenshot)() else {
        result.reason = "no_screenshot".into();
        return Ok(result);
    };
    let mut session = Session::new(source)?;
    let notes = [("表题：", caption), ("表注：", footnotes)].into_iter().filter(|(_, text)| !text.is_empty());
    let mut intro: Vec<String> = notes.map(|(name, text)| format!("{name}{text}")).collect();
    intro.push(session.view());
    let user = array![image, object! { "type" => "text", "text" => intro.join("\n\n") }];
    let mut talk = Talk::new(chat, "table_structure", include_str!("../../assets/table_structure_system.txt"), user);
    let mut gave_up = false;
    for round in 1..=MAX_ROUNDS {
        result.rounds = round;
        let answer = talk.ask()?;
        let action = answer.text("action")?;
        gave_up = action == "give_up";
        if gave_up {
            break;
        }
        let Some(edits) = answer["edits"].as_array().filter(|_| action == "edit") else {
            talk.say("只回一个 JSON 对象：action 是 edit（带 edits 列表）或 give_up。".into());
            continue;
        };
        let Feedback { accepted, rejected } = session.edit(&edits[..edits.len().min(MAX_EDITS)])?;
        let has_passed = session.has_passed();
        // 说了 done、可这一轮有改动被退回：不算完，把原因给它看（它想改的没改成，规则过了也不一定对）
        let is_done = answer["done"].as_bool() == Some(true) && rejected.is_empty();
        let feedback = session.report(accepted.len(), &rejected, has_passed);
        result.edits.extend(accepted);
        result.rejected += rejected.len();
        if has_passed && is_done {
            break;
        }
        talk.say(feedback);
    }
    result.issues_after = blocking(&session.model);
    result.shape_after = shape(&session.model)?;
    if gave_up {
        result.reason = "model_gave_up".into();
    } else if session.has_passed() {
        result.model = Some(session.model);
    } else {
        result.reason = "rounds_exhausted".into();
    }
    Ok(result)
}

/// 字 → 差几个。
type Tokens = BTreeMap<String, i64>;

struct Feedback {
    accepted: Vec<Value>,
    /// （改动，退回的原因）
    rejected: Vec<(Value, String)>,
}

/// 一张表当前的结构，和按它重建出来的表格模型。
struct Session<'a> {
    source: &'a StructureSource<'a>,
    draft: Draft,
    model: Value,
    /// 没落进任何格子的字。列都找不到时没法核对，是 `None`。
    lost: Option<Tokens>,
}

fn total(tokens: Option<&Tokens>) -> i64 {
    tokens.map_or(0, |tokens| tokens.values().sum())
}

/// 举几个字。
fn sample<'t>(tokens: impl Iterator<Item = (&'t str, i64)>) -> String {
    let all = tokens.flat_map(|(token, count)| std::iter::repeat_n(token, usize::try_from(count).unwrap_or(0)));
    all.take(12).collect::<Vec<_>>().join(" ")
}

impl<'a> Session<'a> {
    fn new(source: &'a StructureSource<'a>) -> py::Result<Self> {
        let draft = Draft::load(&source.draft)?;
        let model = (source.rebuild)(&draft.export())?;
        let mut session = Self { source, draft, model: Value::Null, lost: None };
        session.lost = session.lost_in(&model);
        session.model = model;
        Ok(session)
    }

    /// 文字层里算在表格行里的字，和格子里的字差哪些。
    fn lost_in(&self, model: &Value) -> Option<Tokens> {
        let cells = list(&model["cells"]);
        if has_issue(model, "columns_not_found") || cells.is_empty() {
            return None;
        }
        let mut tokens = Tokens::new();
        let mut count = |text: &str, step: i64| py::words(text).for_each(|word| *tokens.entry(word.to_owned()).or_default() += step);
        for line in self.draft.rows.iter().flat_map(|row| &row.lines) {
            count(self.line(*line), 1);
        }
        cells.iter().for_each(|cell| count(&py::str_or_empty(&cell["text"]), -1));
        tokens.values_mut().for_each(|count| *count = count.abs());
        tokens.retain(|_, count| *count > 0);
        Some(tokens)
    }

    fn line(&self, at: i64) -> &str {
        usize::try_from(at).ok().and_then(|at| self.source.lines.get(at)).map_or("", String::as_str)
    }

    fn problems(&self) -> Vec<String> {
        let mut problems = Vec::new();
        if has_issue(&self.model, "columns_not_found") {
            let n_cols = self.model["n_cols"].as_i64().unwrap_or(0);
            problems.push(format!(
                "columns_not_found：按 {n_cols} 列切不开文字层（多半是 OCR 多认了列、或者跨度错了让某一行的格子比别的行多）"
            ));
        }
        if has_issue(&self.model, "row_swallows_rows") {
            let rows: Vec<_> = list(&self.model["suspect_rows"]).iter().map(py::str).collect();
            let rows = if rows.is_empty() { "?".to_owned() } else { rows.join("、") };
            problems.push(format!("row_swallows_rows：第 {rows} 行一行里有好几行每列都有字（几行被并成了一行，或者是格子里折行）"));
        }
        if let Some(lost) = self.lost.as_ref().filter(|lost| !lost.is_empty()) {
            let sample = sample(lost.iter().map(|(token, count)| (&**token, *count)));
            problems.push(format!("有 {} 个字没落进任何格子：{sample}", total(Some(lost))));
        }
        problems
    }

    fn has_passed(&self) -> bool {
        !list(&self.model["cells"]).is_empty() && blocking(&self.model).is_empty() && self.lost.as_ref().is_some_and(Tokens::is_empty)
    }

    /// 做一轮改动，做不成的撤回。
    fn edit(&mut self, edits: &[Value]) -> py::Result<Feedback> {
        let refs = Refs::new(&self.draft, list(&self.model["suspect_rows"]));
        let mut feedback = Feedback { accepted: Vec::new(), rejected: Vec::new() };
        for edit in edits {
            if edit.as_object().is_none() {
                feedback.rejected.push((object! { "edit" => edit.clone() }, "每条改动是一个对象：{\"tool\": …}".into()));
                continue;
            }
            let before = self.draft.clone();
            match self.try_edit(edit, &refs) {
                Ok(()) => feedback.accepted.push(edit.clone()),
                Err(Refusal::Fatal(error)) => return Err(error),
                Err(Refusal::Reason(reason)) => {
                    self.draft = before;
                    feedback.rejected.push((edit.clone(), reason));
                }
            }
        }
        Ok(feedback)
    }

    fn try_edit(&mut self, edit: &Value, refs: &Refs) -> Result<(), Refusal> {
        let refuse = |reason: String| Err(Refusal::Reason(reason));
        let before = self.draft.layout().n_cols;
        apply(&mut self.draft, edit, refs)?;
        let after = self.draft.layout().n_cols;
        if after > before {
            // 没有加列的工具：OCR 少认列的表这一版修不了；跨度给大了把列撑多的改动退回
            return refuse(format!("改完列数从 {before} 变成 {after}；列只能删（多认的列），不能加"));
        }
        let model = match (self.source.rebuild)(&self.draft.export()) {
            Ok(model) => model,
            Err(error) => return refuse(format!("改完结构不成立（{}）", error.kind)),
        };
        let lost = self.lost_in(&model);
        if total(lost.as_ref()) > total(self.lost.as_ref()) {
            let known = |token: &str| self.lost.as_ref().and_then(|lost| lost.get(token)).copied().unwrap_or(0);
            let missing = sample(lost.iter().flatten().map(|(token, count)| (&**token, count - known(token))));
            return refuse(format!("改完有字没落进任何格子（{missing}），多半是删错了格子、跨度不对"));
        }
        self.model = model;
        self.lost = lost;
        Ok(())
    }

    /// 一轮改完给模型的话。
    fn report(&self, accepted: usize, rejected: &[(Value, String)], has_passed: bool) -> String {
        let mut lines = vec![format!("收下 {accepted} 条改动。")];
        if !rejected.is_empty() {
            lines.push("退回的改动（已撤回，结构照没做它算）：".into());
            lines.extend(rejected.iter().map(|(edit, reason)| format!("- {}：{reason}", to_string(edit, &Style::utf8(None)))));
        }
        if has_passed {
            let text = "规则检查都过了、字一个没丢。结构对了就回 {\"action\": \"edit\", \"edits\": [], \"done\": true}；还有要改的接着改。";
            lines.push(text.into());
        } else {
            lines.push("还没过的检查：".into());
            lines.extend(self.problems().iter().map(|problem| format!("- {problem}")));
        }
        lines.push(String::new());
        lines.push(self.view());
        lines.join("\n")
    }

    /// 给模型看的结构：没过的检查、文字层、每行的格子。
    fn view(&self) -> String {
        let Layout { placed, n_rows, n_cols } = self.draft.layout();
        let cells = list(&self.model["cells"]);
        let header = match self.draft.header_rows {
            Some(rows) => format!("表头 {rows} 行（你定的）"),
            None => {
                let rows: BTreeSet<_> = cells.iter().filter(|cell| cell["role"].as_str() == Some("header")).map(|cell| cell["row"].as_i64()).collect();
                format!("表头 {} 行（规则猜的）", rows.len())
            }
        };
        let mut out = vec![format!("现在的结构：{n_rows} 行 × {n_cols} 列；{header}。")];
        let problems = self.problems();
        if !problems.is_empty() {
            out.push("规则检查没过：".into());
            out.extend(problems.iter().map(|problem| format!("- {problem}")));
        }
        out.extend([String::new(), "文字层（表格框里从上到下的每一行文字）：".into()]);
        for (at, text) in (0..).zip(&self.source.lines) {
            let mark = if self.draft.caption_lines.contains(&at) {
                " [表外：表题表注]"
            } else if self.draft.skipped_lines.contains(&at) {
                " [表外：没对上任何一行]"
            } else {
                ""
            };
            out.push(format!("L{at}{mark} {text}"));
        }
        out.extend([String::new(), "表格的行和格子（r 行号 c 列号，从 0 数；[2行]、[3列] 是跨度）：".into()]);
        let texts: HashMap<_, _> = cells.iter().map(|cell| ((cell["row"].as_i64(), cell["col"].as_i64()), py::str_or_empty(&cell["text"]))).collect();
        let suspects: Vec<Option<i64>> = list(&self.model["suspect_rows"]).iter().map(Value::as_i64).collect();
        for (at, row) in (0..).zip(&self.draft.rows) {
            let notes = [(suspects.contains(&Some(at)), "规则：可能吞了好几行"), (row.is_wrapped, "已确认是格子里折行")];
            let notes: Vec<&str> = notes.into_iter().filter(|(is_on, _)| *is_on).map(|(_, note)| note).collect();
            let notes = if notes.is_empty() { String::new() } else { format!("  （{}）", notes.join("；")) };
            out.push(format!("第 {at} 行 ← {}{notes}", line_span(&row.lines)));
            let shown = placed.iter().filter(|one| one.row == at).map(|one| {
                let cell = &self.draft.cells[one.cell];
                let rowspan = if cell.rowspan > 1 { format!("[{}行]", cell.rowspan.min(n_rows - at)) } else { String::new() };
                let colspan = if cell.colspan > 1 { format!("[{}列]", cell.colspan) } else { String::new() };
                let text = if cells.is_empty() {
                    preview(&format!("OCR: {}", cell.ocr_text))
                } else {
                    preview(texts.get(&(Some(at), Some(one.col))).map_or("", |text| text))
                };
                format!("r{at}c{}{rowspan}{colspan} {}", one.col, if text.is_empty() { "（空）" } else { &text })
            });
            let shown = shown.collect::<Vec<_>>().join(" | ");
            out.push(if shown.is_empty() { "  （这一行没有自己的格子）".into() } else { format!("  {shown}") });
        }
        out.join("\n")
    }
}

/// `L2–L5`；不连着的写成 `L2、L4`。
fn line_span(lines: &[i64]) -> String {
    let mut lines = lines.to_vec();
    lines.sort_unstable();
    match lines[..] {
        [] => "（没有文字）".into(),
        [line] => format!("L{line}"),
        [first, .., last] if lines.windows(2).all(|pair| pair[1] == pair[0] + 1) => format!("L{first}–L{last}"),
        _ => lines.iter().map(|line| format!("L{line}")).collect::<Vec<_>>().join("、"),
    }
}

fn preview(text: &str) -> String {
    let text = py::squeeze(text);
    if text.chars().count() <= PREVIEW_CHARS { text } else { format!("{}…", py::prefix(&text, PREVIEW_CHARS - 1)) }
}
