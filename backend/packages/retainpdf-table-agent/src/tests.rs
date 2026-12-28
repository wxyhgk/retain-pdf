//! 从以前 Python 的 `backend/table-agent/tests` 搬来的断言。表全是合成的，模型照脚本回答。
use super::*;
use crate::cells::{plan_chunks, table_cells};
use retainpdf_json::{array, parse, to_string, Style};
use std::cell::RefCell;

/// 照脚本回答的假模型，记下每次收到的消息。
struct Script {
    replies: Vec<String>,
    calls: RefCell<Vec<(String, Value)>>,
}

impl Script {
    fn new(replies: &[&str]) -> Self {
        Self { replies: replies.iter().map(|reply| reply.to_string()).collect(), calls: RefCell::default() }
    }

    fn answer(&self, messages: &Value, purpose: &str) -> py::Result<String> {
        let mut calls = self.calls.borrow_mut();
        calls.push((purpose.to_owned(), messages.clone()));
        self.replies.get(calls.len() - 1).cloned().ok_or_else(|| py::Error::runtime("没有回答了"))
    }

    /// 第几次请求的最后一条消息。
    fn last(&self, call: usize) -> String {
        let calls = self.calls.borrow();
        let content = &calls[call].1.as_array().unwrap().last().unwrap()["content"];
        content.as_str().or(content[1]["text"].as_str()).unwrap().to_owned()
    }

    fn count(&self) -> usize {
        self.calls.borrow().len()
    }

    fn translate(&self, model: &Value, memory: &mut TermMemory) -> TableResult {
        translate_table(model, &TableContext::default(), memory, &|messages: &Value, purpose: &str| self.answer(messages, purpose)).unwrap()
    }

    fn fix(&self, model: &Value, source: &StructureSource) -> StructureResult {
        fix_structure(model, source, "Table 9", "", &|messages: &Value, purpose: &str| self.answer(messages, purpose)).unwrap()
    }
}

#[test]
fn prompts_are_the_ones_python_sends() {
    let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR"));
    let python = dir.join("../../table-agent/retainpdf_table_agent/prompts");
    for name in ["table_translate_system.txt", "table_structure_system.txt"] {
        assert_eq!(std::fs::read(dir.join("assets").join(name)).unwrap(), std::fs::read(python.join(name)).unwrap(), "{name}");
    }
}

#[test]
fn json_is_found_in_loose_replies() {
    let read = |reply: &str| object_in(reply).map(|value| to_string(&value, &Style::utf8(None)));
    assert_eq!(read("```json\n{\"a\": 1}\n```").unwrap(), "{\"a\": 1}");
    assert_eq!(read("好的：{\"a\": \"温度\"} 以上。").unwrap(), "{\"a\": \"温度\"}");
    assert_eq!(read("{“a”： “b”}").unwrap(), "{\"a\": \"b\"}");
    assert_eq!(read("{\"a\": \"Vue’s 组件「注：」\"}").unwrap(), "{\"a\": \"Vue’s 组件「注：」\"}", "合法的不改");
    for bad in ["", "没有 JSON", "[1]", "}{", "{\"a\": \"$\\alpha$\"}", "```", &"{".repeat(100_000)] {
        assert_eq!(read(bad), None);
    }
}

// ── 翻格子 ──

fn cell(row: i64, col: i64, text: &str, role: &str, kind: &str) -> Value {
    let action = if kind == "text" { "translate" } else { "keep" };
    object! {
        "id" => format!("r{row}c{col}"), "row" => row, "col" => col, "rowspan" => 1, "colspan" => 1,
        "text" => text, "role" => role, "suggested_action" => action,
    }
}

fn table(cells: Vec<Value>, n_rows: i64, n_cols: i64) -> Value {
    object! { "block_id" => "p003-b007", "n_rows" => n_rows, "n_cols" => n_cols, "cells" => Value::Array(cells), "issues" => array![] }
}

fn reaction_table() -> Value {
    let cells = vec![
        cell(0, 0, "Entry", "header", "text"),
        cell(0, 1, "Solvent", "header", "text"),
        cell(0, 2, "Yield<sup>a</sup> (%)", "header", "text"),
        cell(1, 0, "1", "stub", "numeric"),
        cell(1, 1, "toluene", "data", "text"),
        cell(1, 2, "<5", "data", "numeric"),
        cell(2, 1, "THF", "data", "code"),
    ];
    table(cells, 3, 3)
}

fn translation<'a>(result: &'a TableResult, wanted: &str) -> &'a str {
    result.translations().find(|(id, ..)| *id == wanted).unwrap().2
}

const GOOD: &str = r#"{"action": "submit", "cells": {"r0c0": "序号", "r0c1": "溶剂", "r0c2": "产率<sup>a</sup> (%)", "r1c1": "甲苯"}, "terms": {"toluene": "甲苯"}}"#;

fn translated(result: &TableResult) -> Vec<String> {
    result.translations().map(|(id, _, text)| format!("{id} {text}")).collect()
}

#[test]
fn cells_go_out_with_roles_and_come_back_translated() {
    let (chat, mut memory) = (Script::new(&[GOOD]), TermMemory::default());
    memory.add("toluene", "甲苯", Origin::Body);
    memory.add("ethanol", "乙醇", Origin::Body);
    let result = chat.translate(&reaction_table(), &mut memory);
    assert_eq!((result.status, result.rounds), (Status::Translated, 1));
    assert_eq!(translated(&result), ["r0c0 序号", "r0c1 溶剂", "r0c2 产率<sup>a</sup> (%)", "r1c1 甲苯"]);
    assert_eq!(result.cells.get("r1c2").unwrap(), &object! { "source" => "<5", "translation" => Value::Null, "decided_by" => "rule" });
    let prompt = chat.last(0);
    assert!(prompt.contains("r0c2 H ? Yield<sup>a</sup> (%)") && prompt.contains("r2c1 D = THF"));
    assert!(prompt.ends_with("已知译法：\ntoluene → 甲苯"));
    assert_eq!(memory.lookup("solvent"), Some("溶剂"));
    let again = TableResult::from_json(&result.to_json().into()).unwrap();
    assert_eq!(again.to_json(), result.to_json());
    assert_eq!(
        translated_table_html(&reaction_table(), &result).unwrap(),
        "<table><tr><th>序号</th><th>溶剂</th><th>产率<sup>a</sup> (%)</th></tr><tr><td>1</td><td>甲苯</td><td>&lt;5</td></tr><tr><td>THF</td></tr></table>"
    );
}

#[test]
fn only_the_cells_that_fail_are_asked_again() {
    let chat = Script::new(&[
        r#"{"action": "submit", "cells": {"r0c0": "序号", "r0c1": "the solvent", "r0c2": "产率 (%)", "r1c1": "甲苯 2", "r9c9": "大"}}"#,
        r#"{"action": "submit", "cells": {"r0c1": "溶剂", "r0c2": "产率<sup>a</sup> (%)", "r1c1": "甲苯"}}"#,
    ]);
    let result = chat.translate(&reaction_table(), &mut TermMemory::default());
    assert_eq!((result.status, result.feedback_rounds), (Status::Translated, 1));
    let feedback = chat.last(1);
    for part in ["r0c1：译文里没有中文", "r0c2：上下标", "r1c1：数字和原文不一致（原文 []，译文 ['2']）", "r9c9：没有这个格子"] {
        assert!(feedback.contains(part), "{part}");
    }
    assert!(!feedback.contains("r0c0"));
}

#[test]
fn the_same_source_must_get_the_same_translation() {
    let model = table(vec![cell(0, 0, "Mass", "data", "text"), cell(1, 0, "mass ", "data", "text")], 2, 1);
    let chat = Script::new(&[
        r#"{"action": "submit", "cells": {"r0c0": "质量", "r1c0": "重量"}}"#,
        r#"{"action": "submit", "cells": {"r0c0": "质量", "r1c0": "质量"}}"#,
    ]);
    assert_eq!(chat.translate(&model, &mut TermMemory::default()).status, Status::Translated);
    assert!(chat.last(1).contains("r1c0：原文相同的格子译法不一致（质量 / 重量），统一成一种"));
}

#[test]
fn terms_are_looked_up_and_the_glossary_wins() {
    let mut memory = TermMemory::default();
    memory.add("turnover frequency", "转换频率", Origin::Glossary);
    memory.add("turnover frequency", "周转频率", Origin::Table);
    let chat = Script::new(&[
        r#"{"action": "lookup_terms", "terms": ["Turnover frequency", "dr", "dr"]}"#,
        r#"{"action": "submit", "cells": {"r0c0": "keep", "r0c1": "keep", "r0c2": "keep", "r1c1": null}}"#,
    ]);
    let result = chat.translate(&reaction_table(), &mut memory);
    assert_eq!(chat.last(1), "查到的译法：\nTurnover frequency → 转换频率\ndr → （这本书里还没有）");
    assert_eq!((result.status, &*result.reason), (Status::Kept, "model_kept_all"));
}

#[test]
fn an_unfinished_table_is_kept_whole() {
    let mut replies = vec![r#"{"action": "submit", "cells": {"r0c0": "序号"}}"#];
    replies.extend(["not json"; 5]);
    let chat = Script::new(&replies);
    let result = chat.translate(&reaction_table(), &mut TermMemory::default());
    assert_eq!((result.status, &*result.reason, result.rounds), (Status::Kept, "rounds_exhausted", 6));
    assert!(translated(&result).is_empty());
    assert!(chat.last(2).starts_with("只回一个 JSON 对象"));
}

#[test]
fn unreliable_or_untranslatable_tables_are_not_sent() {
    let chat = Script::new(&[]);
    let mut model = reaction_table();
    for (issue, reason) in [("row_swallows_rows", "structure_unreliable:row_swallows_rows"), ("no_text_layer", "no_text_layer")] {
        model.as_object_mut().unwrap().insert("issues", array![issue]);
        let result = chat.translate(&model, &mut TermMemory::default());
        assert_eq!((result.status, &*result.reason), (Status::Skipped, reason));
    }
    let numbers = table(vec![cell(0, 0, "1", "data", "numeric")], 1, 1);
    assert_eq!(chat.translate(&numbers, &mut TermMemory::default()).reason, "no_cells_to_translate");
}

#[test]
fn long_tables_are_split_and_repeated_cells_are_reused() {
    let mut cells = vec![cell(0, 0, "Compound", "header", "text"), cell(0, 1, "Appearance", "header", "text")];
    for row in 1..=120 {
        cells.push(cell(row, 0, &format!("C{row}"), "stub", "code"));
        cells.push(cell(row, 1, if row % 2 == 1 { "white solid" } else { "yellow oil" }, "data", "text"));
    }
    let model = table(cells, 121, 2);
    let cells = table_cells(&model).unwrap();
    let chunks = plan_chunks(&cells);
    assert_eq!(chunks.iter().map(|chunk| chunk.candidates.len()).collect::<Vec<_>>(), [80, 42]);
    assert_eq!((&*chunks[1].context[0].id, &*chunks[1].context[1].id), ("r0c0", "r0c1"));
    let mut answer = Object::new();
    for cell in &chunks[0].candidates {
        let text = match &*cell.text {
            "Compound" => "化合物",
            "Appearance" => "外观",
            "white solid" => "白色固体",
            _ => "黄色油状物",
        };
        answer.insert(&*cell.id, text);
    }
    let reply = to_string(&object! { "action" => "submit", "cells" => answer }, &Style::utf8(None));
    let chat = Script::new(&[&reply]);
    let result = chat.translate(&model, &mut TermMemory::default());
    assert_eq!((result.status, result.chunks, chat.count()), (Status::Translated, 2, 1), "第二段的原文第一段都定过了");
    assert_eq!(translation(&result, "r120c1"), "黄色油状物");
}

#[test]
fn the_cache_key_is_the_one_python_wrote() {
    // 值是 Python 版算的：换了实现，上次的结果还要认得
    let context = TableContext { caption: "Table 1 “x”".into(), footnotes: String::new() };
    let key = |structure| cache_key(&reaction_table(), &context, "haiku@http://x", structure).unwrap();
    assert_eq!(key(None), "41cd29f4d920b636366f5403bf1d87fcb80c6b18eba3d2af09a0e072cad296c9");
    assert_eq!(key(Some("abc")), "b3d55dce110da6ad42aa8e772cd9f3b1c2f2ecbdc409b25cab51589807de1bfc");
}

// ── 定结构 ──

/// 合成的文字层和重建规则：每行是（词，第几列），列数不等于 3 就是 `columns_not_found`；
/// 一行表格里两行以上文字、每行都占了两列以上（没确认折行）就是 `row_swallows_rows`；没有格子的地方，词就丢了。
type Line<'a> = &'a [(&'a str, i64)];

fn rebuild(lines: &[Line], draft: &Value) -> Value {
    let n_cols = draft["n_cols"].as_i64().unwrap();
    let mut cells = Vec::new();
    let mut suspects = Vec::new();
    let rows = draft["row_lines"].as_array().unwrap();
    let words = |row: &Value| list(row).iter().flat_map(|at| lines[at.as_i64().unwrap() as usize]).copied().collect::<Vec<_>>();
    for one in list(&draft["cells"]) {
        let at = |key: &str| one[key].as_i64().unwrap();
        let (row, col) = (at("row"), at("col"));
        let covered = rows[row as usize..(row + at("rowspan")) as usize].iter().flat_map(words);
        let text: Vec<&str> = covered.filter(|(_, x)| (col..col + at("colspan")).contains(x)).map(|(word, _)| word).collect();
        let kind = if text.is_empty() || text[0].starts_with(|c: char| c.is_ascii_digit()) { "numeric" } else { "text" };
        let mut cell = cell(row, col, &text.join(" "), if row == 0 { "header" } else { "data" }, kind);
        cell.as_object_mut().unwrap().insert("colspan", at("colspan"));
        cells.push(cell);
    }
    for (at, row) in rows.iter().enumerate() {
        let full = list(row).iter().filter(|line| lines[line.as_i64().unwrap() as usize].iter().any(|(_, x)| *x == 1)).count();
        if full >= 2 && !list(&draft["wrapped_rows"]).contains(&at.into()) {
            suspects.push(Value::from(at));
        }
    }
    let issues = if n_cols != 3 { array!["columns_not_found"] } else if suspects.is_empty() { array![] } else { array!["row_swallows_rows"] };
    let cells = if n_cols == 3 { cells } else { Vec::new() };
    object! { "n_rows" => rows.len(), "n_cols" => n_cols, "cells" => Value::Array(cells), "issues" => issues, "suspect_rows" => Value::Array(suspects) }
}

/// 表题一行被框进了表格（L0），表头一行（L1），第 1 行吞了两条数据（L2、L3），最后一行正常（L4）。
const SWALLOWED: [Line; 5] = [
    &[("Table", 0), ("9", 0), ("Synthetic", 0), ("data", 1)],
    &[("Sample", 0), ("Phase", 1), ("Mass", 2)],
    &[("alpha", 0), ("solid", 1), ("1.5", 2)],
    &[("beta", 0), ("liquid", 1), ("2.5", 2)],
    &[("gamma", 0), ("gas", 1), ("3.5", 2)],
];

fn draft(rows: &[i64], row_lines: Value) -> Value {
    let cells = (0i64..).zip(rows).flat_map(|(row, count)| (0..*count).map(move |col| object! { "row" => row, "col" => col, "rowspan" => 1, "colspan" => 1 }));
    object! { "n_rows" => rows.len(), "cells" => cells.collect::<Value>(), "row_lines" => row_lines, "header_rows" => Value::Null }
}

/// 拿一张表的材料去做一件事。
fn with_source<T>(lines: &[Line], draft: Value, act: impl FnOnce(&Value, &StructureSource) -> T) -> T {
    let texts = lines.iter().map(|line| line.iter().map(|(word, _)| *word).collect::<Vec<_>>().join(" ")).collect();
    let rebuild = |draft: &Value| Ok(rebuild(lines, draft));
    let source = StructureSource { lines: texts, draft, rebuild: &rebuild, screenshot: &|| Some(object! { "type" => "image_url" }) };
    let n_cols = list(&source.draft["cells"]).iter().map(|cell| cell["col"].as_i64().unwrap() + 1).max().unwrap();
    let mut first = source.draft.clone();
    first.as_object_mut().unwrap().insert("n_cols", n_cols);
    act(&rebuild(&first).unwrap(), &source)
}

fn swallowed<T>(act: impl FnOnce(&Value, &StructureSource) -> T) -> T {
    with_source(&SWALLOWED, draft(&[3, 3, 3], array![array![0, 1], array![2, 3], array![4]]), act)
}

fn texts(result: &StructureResult) -> Vec<&str> {
    list(&result.model.as_ref().unwrap()["cells"]).iter().map(|cell| cell["text"].as_str().unwrap()).collect()
}

const FIX: &str = r#"{"action": "edit", "done": true, "edits": [{"tool": "move_to_caption", "lines": [0]}, {"tool": "split_row", "row": 1, "at_lines": [3]}]}"#;

#[test]
fn a_swallowed_row_is_split_and_the_table_can_be_translated() {
    let chat = Script::new(&[FIX]);
    let result = swallowed(|model, source| {
        assert!(needs_structure_fix(model));
        chat.fix(model, source)
    });
    assert_eq!((result.rounds, result.rejected, result.shape_before, result.shape_after), (1, 0, [3, 3], [4, 3]));
    assert_eq!(texts(&result), ["Sample", "Phase", "Mass", "alpha", "solid", "1.5", "beta", "liquid", "2.5", "gamma", "gas", "3.5"]);
    let view = chat.last(0);
    for part in ["表题：Table 9\n\n现在的结构", "第 1 行 ← L2–L3  （规则：可能吞了好几行）", "L0 Table 9 Synthetic data", "r1c1 solid liquid"] {
        assert!(view.contains(part), "{part}");
    }
    let cells = r#"{"action": "submit", "cells": {"r0c0": "样品", "r0c1": "相态", "r0c2": "质量", "r1c0": "keep", "r1c1": "固体", "r2c0": "keep", "r2c1": "液体", "r3c0": "keep", "r3c1": "气体"}}"#;
    let table = Script::new(&[cells]).translate(result.model.as_ref().unwrap(), &mut TermMemory::default());
    assert_eq!(translation(&table, "r2c1"), "液体");
}

#[test]
fn edits_that_lose_text_or_break_the_rules_are_undone() {
    let bad = r#"{"action": "edit", "done": true, "edits": [
        {"tool": "delete_cell", "cell": "r2c1"}, {"tool": "move_to_caption", "lines": [2]}, {"tool": "split_row", "row": 1, "at_lines": [2]},
        {"tool": "confirm_rows", "rows": [2]}, {"tool": "set_span", "cell": "r9c9", "rowspan": 1}, {"tool": "rewrite_table"},
        {"tool": "set_span", "cell": "r2c2", "colspan": 3}, {"tool": "delete_column", "col": "x"}, "split everything"]}"#;
    let chat = Script::new(&[bad, FIX]);
    let result = swallowed(|model, source| chat.fix(model, source));
    assert_eq!((result.is_fixed(), result.rounds, result.rejected, result.edits.len()), (true, 2, 9, 2));
    let feedback = chat.last(1);
    for part in [
        "收下 0 条改动",
        "改完有字没落进任何格子（3.5）",
        "L2 在表格中间",
        "从这一行的第一行文字 L2 切不出新行",
        "第 2 行规则没标吞行",
        "参数不对（没有格子 r9c9）",
        "没有这个工具",
        "改完列数从 3 变成 5",
        "参数不对（invalid literal for int() with base 10: 'x'）",
        "- {\"edit\": \"split everything\"}：每条改动是一个对象",
        "row_swallows_rows：第 0、1 行",
    ] {
        assert!(feedback.contains(part), "{part}");
    }
}

#[test]
fn edits_use_the_numbers_shown_at_the_start_of_the_round() {
    // 分组标题（L1，横跨三列）和一行数据（L2）被并成了第 1 行；切出来的新行一列一格，不照抄合并出来的跨列
    let lines: [Line; 4] = [
        &[("Head", 0), ("A", 1), ("B", 2)],
        &[("Group", 0), ("one", 1)],
        &[("x", 0), ("y", 1), ("z", 2)],
        &[("u", 0), ("v", 1), ("w", 2)],
    ];
    let chat = Script::new(&[
        r#"{"action": "edit", "done": true, "edits": [{"tool": "merge_cells", "cells": ["r1c0", "r1c1", "r1c2"]},
            {"tool": "split_row", "row": 1, "at_lines": [1, 2]}, {"tool": "set_span", "cell": "r0c0", "rowspan": 0}]}"#,
        r#"{"action": "edit", "edits": [], "done": true}"#,
    ]);
    let result = with_source(&lines, draft(&[3, 3, 3], array![array![0], array![1, 2], array![3]]), |model, source| chat.fix(model, source));
    assert_eq!((result.rounds, result.rejected), (2, 1), "有退回的，说了 done 也要再看一轮");
    assert_eq!(texts(&result)[3..7], ["Group one", "x", "y", "z"]);
    assert!(chat.last(1).contains("规则检查都过了") && chat.last(1).contains("rowspan、colspan 至少是 1"));
}

#[test]
fn an_extra_column_is_deleted_and_wrapped_rows_are_confirmed() {
    let lines: [Line; 3] = [&[("Item", 0), ("Note", 1), ("N", 2)], &[("pump", 0), ("runs", 1)], &[("hot", 0), ("slowly", 1)]];
    let chat = Script::new(&[
        r#"{"action": "edit", "done": true, "edits": [{"tool": "delete_column", "col": 3}, {"tool": "set_header_rows", "rows": 1}]}"#,
        r#"{"action": "edit", "done": true, "edits": [{"tool": "confirm_rows", "rows": [1]}]}"#,
    ]);
    let result = with_source(&lines, draft(&[4, 4], array![array![0], array![1, 2]]), |model, source| chat.fix(model, source));
    assert!(chat.last(0).contains("columns_not_found：按 4 列切不开文字层"));
    assert!(chat.last(1).contains("表头 1 行（你定的）"));
    assert_eq!((texts(&result)[4], result.shape_after), ("runs slowly", [2, 3]));
}

#[test]
fn a_structure_that_never_passes_keeps_the_original() {
    let one = r#"{"action": "edit", "done": true, "edits": [{"tool": "move_to_caption", "lines": [0]}]}"#;
    let chat = Script::new(&[one, one, "not json"]);
    let result = swallowed(|model, source| chat.fix(model, source));
    assert_eq!((result.is_fixed(), &*result.reason, result.rounds), (false, "rounds_exhausted", 3));
    assert_eq!(result.issues_after, ["row_swallows_rows"]);
    let result = swallowed(|model, source| Script::new(&[r#"{"action": "give_up"}"#]).fix(model, source));
    assert_eq!((result.is_fixed(), &*result.reason, result.rounds), (false, "model_gave_up", 1));
}

#[test]
fn tables_that_cannot_be_fixed_are_not_sent() {
    let chat = Script::new(&[]);
    for issues in ["[\"no_text_layer\"]", "[\"row_swallows_rows\", \"no_text_layer\"]", "[]"] {
        let model = object! { "issues" => parse(issues).unwrap() };
        let result = swallowed(|_, source| chat.fix(&model, source));
        assert!(!needs_structure_fix(&model) && result.reason.starts_with("not_fixable:"));
    }
    let result = swallowed(|model, source| {
        chat.fix(model, &StructureSource { lines: source.lines.clone(), draft: source.draft.clone(), rebuild: source.rebuild, screenshot: &|| None })
    });
    assert_eq!(result.reason, "no_screenshot");
}

#[test]
fn answers_python_fails_on_fail_here_too() {
    // Python 没接住的错误，调用方记成 `request_failed:<类型>`、整张表保留原文
    let model = table(vec![cell(0, 0, "Mass", "data", "text"), cell(0, 1, "", "empty", "empty")], 1, 2);
    let chat = Script::new(&[r#"{"action": "submit", "cells": {"r0c0": "质量", "r0c1": "大"}}"#]);
    let ask = |messages: &Value, purpose: &str| chat.answer(messages, purpose);
    let error = translate_table(&model, &TableContext::default(), &mut TermMemory::default(), &ask).unwrap_err();
    assert_eq!((error.kind, &*error.message), ("KeyError", "'r0c1'"));

    // 第 0 行的文字都移去当表题了，再切它
    let start = draft(&[3, 3, 3], array![array![0, 1], array![2, 3], array![4]]);
    let split = r#"{"action": "edit", "edits": [{"tool": "move_to_caption", "lines": [0, 1]}, {"tool": "split_row", "row": 0, "at_lines": [1]}]}"#;
    let chat = Script::new(&[split]);
    let ask = |messages: &Value, purpose: &str| chat.answer(messages, purpose);
    let error = with_source(&SWALLOWED, start, |model, source| fix_structure(model, source, "", "", &ask)).unwrap_err();
    assert_eq!(error.kind, "IndexError");
}
