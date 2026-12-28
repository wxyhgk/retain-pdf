//! 翻一张表：一个有上限的循环，每轮模型回一个 JSON 动作——`lookup_terms` 查这本书里已有的译法，`submit` 交格子译文。
//! 长表按行分段，每段带表头，一段一个循环。
use crate::cells::{number, plain, plan_chunks, table_cells, Cell, Chunk};
use crate::check::{check_cell, inconsistent, is_keep};
use crate::memory::{key, Origin, TermMemory};
use crate::{blocking, Chat, Talk};
use retainpdf_json::{array, object, Object, Style, Value};
use retainpdf_py as py;
use retainpdf_py::Py;
use std::collections::{BTreeMap, BTreeSet, HashMap};

pub const PROMPT_VERSION: &str = "table_translate.v1";
const MAX_ROUNDS: usize = 6;
const MAX_LOOKUP_TERMS: usize = 20;

#[derive(Clone, Debug, Default)]
pub struct TableContext {
    pub caption: String,
    pub footnotes: String,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Status {
    Translated,
    /// 保留原文：没翻成，或者模型说都不用翻。
    Kept,
    /// 没问模型：结构不可信，或者没有要翻的格子。
    Skipped,
}

impl Status {
    pub fn name(self) -> &'static str {
        match self {
            Self::Translated => "translated",
            Self::Kept => "kept",
            Self::Skipped => "skipped",
        }
    }
}

#[derive(Clone, Debug)]
pub struct TableResult {
    pub block_id: String,
    pub status: Status,
    pub reason: String,
    /// 格子号 → `{"source", "translation", "decided_by"}`，`translation` 是 null 就是照原文。
    pub cells: Object,
    pub rounds: usize,
    pub chunks: usize,
    pub feedback_rounds: usize,
    pub cache_key: String,
    /// 定结构的记录；没走定结构的表没有这一项。
    pub structure: Option<Object>,
}

impl TableResult {
    pub fn new(block_id: impl Into<String>, status: Status, reason: impl Into<String>) -> Self {
        Self {
            block_id: block_id.into(), status, reason: reason.into(), cells: Object::new(), rounds: 0, chunks: 0, feedback_rounds: 0,
            cache_key: String::new(), structure: None,
        }
    }

    /// 翻了的格子：（格子号，原文，译文）。
    pub fn translations(&self) -> impl Iterator<Item = (&str, &str, &str)> {
        self.cells.iter().filter_map(|(id, cell)| {
            let text = cell["translation"].as_str().filter(|text| !text.is_empty())?;
            Some((id, cell["source"].as_str().unwrap_or_default(), text))
        })
    }

    pub fn to_json(&self) -> Object {
        let mut out = Object::new();
        out.insert("block_id", &*self.block_id);
        out.insert("status", self.status.name());
        out.insert("reason", &*self.reason);
        out.insert("rounds", self.rounds);
        out.insert("chunks", self.chunks);
        out.insert("feedback_rounds", self.feedback_rounds);
        out.insert("cache_key", &*self.cache_key);
        out.insert("cells", self.cells.clone());
        if let Some(structure) = &self.structure {
            out.insert("structure", structure.clone());
        }
        out
    }

    /// 从上次的结果文件里读回来。
    pub fn from_json(value: &Value) -> py::Result<Self> {
        let count = |key: &str| Ok::<_, py::Error>(usize::try_from(number(value.field(key)?, 0)?).unwrap_or(0));
        let status = value.text("status")?;
        Ok(Self {
            block_id: value.text("block_id")?.into_owned(),
            status: match &*status {
                "translated" => Status::Translated,
                "skipped" => Status::Skipped,
                "kept" | "" => Status::Kept,
                _ => return Err(py::Error::value(format!("unknown status: {status}"))),
            },
            reason: value.text("reason")?.into_owned(),
            cells: py::dict(value.child("cells")?)?,
            rounds: count("rounds")?,
            chunks: count("chunks")?,
            feedback_rounds: count("feedback_rounds")?,
            cache_key: value.text("cache_key")?.into_owned(),
            structure: value["structure"].as_object().cloned(),
        })
    }
}

/// 同一张表（引擎、提示词版本、格子、表题表注一样）上次的结果可以直接用。
/// 要先定结构的表再给 [`structure_fingerprint`](crate::structure_fingerprint)。
pub fn cache_key(model: &Value, context: &TableContext, engine: &str, structure: Option<&str>) -> py::Result<String> {
    let cells: Value = table_cells(model)?.iter().map(|cell| array![&*cell.id, &*cell.text, &*cell.role, cell.flag()]).collect();
    // 最后一项空列表是「正文里提到这张表的句子」，一直没有人给；留着是为了键不变
    let mut payload = vec![PROMPT_VERSION.into(), engine.into(), cells, (&*context.caption).into(), (&*context.footnotes).into(), array![]];
    payload.extend(structure.map(Value::from));
    Ok(py::hash::sha256_hex(retainpdf_json::to_string(&payload.into(), &Style::utf8(None)).as_bytes()))
}

/// 翻一张表。模型请求失败的错误照样往外抛，由调用方决定停不停整个任务。
pub fn translate_table(model: &Value, context: &TableContext, memory: &mut TermMemory, chat: &Chat) -> py::Result<TableResult> {
    let mut result = TableResult::new(model.text("block_id")?, Status::Skipped, "");
    let issues = blocking(model);
    if !issues.is_empty() {
        let is_scan = issues.contains(&"no_text_layer");
        result.reason = if is_scan { "no_text_layer".into() } else { format!("structure_unreliable:{}", issues.join(",")) };
        return Ok(result);
    }
    let cells = table_cells(model)?;
    for cell in cells.iter().filter(|cell| !cell.text.is_empty()) {
        result.cells.insert(&*cell.id, object! { "source" => &*cell.text, "translation" => Value::Null, "decided_by" => "rule" });
    }
    if !cells.iter().any(|cell| cell.is_candidate) {
        result.reason = "no_cells_to_translate".into();
        return Ok(result);
    }
    let chunks = plan_chunks(&cells);
    result.chunks = chunks.len();
    let by_id = cells.iter().map(|cell| (&*cell.id, cell)).collect();
    let mut table = Table { model, context, by_id, memory, chat, decided: Object::new() };
    for chunk in &chunks {
        if !table.translate(chunk, &mut result)? {
            result.status = Status::Kept;
            result.reason = "rounds_exhausted".into();
            return Ok(result);
        }
    }
    let Table { decided, .. } = table;
    result.status = if decided.iter().any(|(_, text)| py::truthy(text)) { Status::Translated } else { Status::Kept };
    if result.status == Status::Kept {
        result.reason = "model_kept_all".into();
    }
    for (id, text) in decided.iter() {
        // 模型给空格子交了译文，在 Python 里是没接住的 KeyError，整张表算失败
        let cell = result.cells.get_mut(id).ok_or_else(|| py::Error::key(py::str_repr(id)))?;
        if let (Some(source), Some(text)) = (cell["source"].as_str(), text.as_str()) {
            memory.add(source, text, Origin::Table);
        }
        cell.set("translation", text.clone())?;
        cell.set("decided_by", "model")?;
    }
    Ok(result)
}

struct Table<'a> {
    model: &'a Value,
    context: &'a TableContext,
    by_id: HashMap<&'a str, &'a Cell>,
    memory: &'a mut TermMemory,
    chat: &'a Chat<'a>,
    /// 定了的格子 → 译文，null 是不翻。
    decided: Object,
}

impl<'a> Table<'a> {
    /// 翻一段，到上限还没定完是 `false`。
    fn translate(&mut self, chunk: &Chunk<'a>, result: &mut TableResult) -> py::Result<bool> {
        // 前面分段已经定过同一原文的，直接沿用
        let known: HashMap<String, Value> = self.decided.iter().map(|(id, text)| (key(&self.by_id[id].text), text.clone())).collect();
        let mut pending: BTreeSet<&'a str> = BTreeSet::new();
        for &cell in &chunk.candidates {
            match known.get(&key(&cell.text)) {
                Some(text) => drop(self.decided.insert(&*cell.id, text.clone())),
                None => drop(pending.insert(&cell.id)),
            }
        }
        if pending.is_empty() {
            return Ok(true);
        }
        let user = self.introduce(chunk)?;
        let mut talk = Talk::new(self.chat, "table_translate", include_str!("../assets/table_translate_system.txt"), user.into());
        let mut accepted = Object::new();
        for _ in 0..MAX_ROUNDS {
            result.rounds += 1;
            let answer = talk.ask()?;
            match &*answer.text("action")? {
                "lookup_terms" => talk.say(self.look_up(&answer)?),
                "submit" => {
                    let errors = self.submit(&answer, &mut pending, &mut accepted);
                    if pending.is_empty() {
                        accepted.iter().for_each(|(id, text)| drop(self.decided.insert(id, text.clone())));
                        return Ok(true);
                    }
                    result.feedback_rounds += 1;
                    let missing: Vec<&str> = pending.iter().copied().filter(|id| !errors.contains_key(*id)).collect();
                    let mut lines: Vec<String> = errors.iter().map(|(id, error)| format!("{id}：{error}")).collect();
                    if !missing.is_empty() {
                        lines.push(format!("还没给的格子：{}", missing.join("、")));
                    }
                    talk.say(format!("这些格子要重交（其余已收下）：\n{}", lines.join("\n")));
                }
                _ => talk.say("只回一个 JSON 对象，action 是 lookup_terms 或 submit。".into()),
            }
        }
        Ok(false)
    }

    /// 第一条用户消息：表题表注、这一段的格子、已知译法。
    fn introduce(&self, chunk: &Chunk) -> py::Result<String> {
        let mut parts = Vec::new();
        let notes = [("表题", &self.context.caption), ("表注", &self.context.footnotes)].into_iter().filter(|(_, text)| !text.is_empty());
        let notes: Vec<String> = notes.map(|(name, text)| format!("{name}：{text}")).collect();
        if !notes.is_empty() {
            parts.push(notes.join("\n"));
        }
        parts.push(chunk.render(self.model, &self.decided)?);
        let texts: Vec<&str> = chunk.candidates.iter().map(|cell| &*cell.text).collect();
        let known: Vec<String> =
            self.memory.matching(&plain(&texts.join(" "))).iter().map(|term| format!("{} → {}", term.source, term.target)).collect();
        if !known.is_empty() {
            parts.push(format!("已知译法：\n{}", known.join("\n")));
        }
        Ok(parts.join("\n\n"))
    }

    fn look_up(&self, answer: &Value) -> py::Result<String> {
        let mut lines: Vec<String> = Vec::new();
        for term in answer.children("terms")?.iter().map(py::str).filter(|term| !py::strip(term).is_empty()).take(MAX_LOOKUP_TERMS) {
            let line = format!("{term} → {}", self.memory.lookup(&term).unwrap_or("（这本书里还没有）"));
            if !lines.contains(&line) {
                lines.push(line);
            }
        }
        Ok(format!("查到的译法：\n{}", if lines.is_empty() { "（没有）".to_owned() } else { lines.join("\n") }))
    }

    /// 逐格检查，过了的进 `accepted`，没过的连原因交回（按格子号排）。
    fn submit(&mut self, answer: &Value, pending: &mut BTreeSet<&'a str>, accepted: &mut Object) -> BTreeMap<String, String> {
        let mut errors = BTreeMap::new();
        for (id, value) in answer["cells"].as_object().into_iter().flat_map(Object::iter) {
            let Some(cell) = self.by_id.get(id) else {
                errors.insert(id.to_owned(), "没有这个格子".to_owned());
                continue;
            };
            let is_settled = if cell.is_candidate { !pending.contains(id) } else { is_keep(value) };
            if is_settled {
                continue;
            }
            match check_cell(cell, value) {
                Ok(text) => {
                    accepted.insert(id, text);
                    pending.remove(id);
                }
                Err(error) => drop(errors.insert(id.to_owned(), error)),
            }
        }
        let mut merged = self.decided.clone();
        accepted.iter().for_each(|(id, text)| drop(merged.insert(id, text.clone())));
        for (cell, error) in inconsistent(&self.by_id, &merged) {
            if accepted.remove(&cell.id).is_some() {
                pending.insert(&cell.id);
                errors.insert(cell.id.clone(), error);
            }
        }
        for (source, target) in answer["terms"].as_object().into_iter().flat_map(Object::iter) {
            self.memory.add(source, &py::str(target), Origin::Table);
        }
        errors
    }
}

/// 翻好的表 → 整表译文（HTML 表格，跨行跨列照原表），给阅读页悬浮框和复制用。
pub fn translated_table_html(model: &Value, result: &TableResult) -> py::Result<String> {
    let translations: HashMap<&str, &str> = result.translations().map(|(id, _, text)| (id, text)).collect();
    let mut rows: BTreeMap<i64, String> = BTreeMap::new();
    for cell in table_cells(model)? {
        let text = translations.get(&*cell.id).copied().unwrap_or(&cell.text);
        let tag = if cell.role == "header" { "th" } else { "td" };
        let span = |name: &str, count: i64| if count > 1 { format!(" {name}=\"{count}\"") } else { String::new() };
        let (rowspan, colspan) = (span("rowspan", cell.rowspan), span("colspan", cell.colspan));
        *rows.entry(cell.row).or_default() += &format!("<{tag}{rowspan}{colspan}>{}</{tag}>", cell_html(text));
    }
    let rows: String = rows.into_values().map(|cells| format!("<tr>{cells}</tr>")).collect();
    Ok(format!("<table>{rows}</table>"))
}

/// 格子文字里只有 `<sup>`、`<sub>` 是标记，其余照字面转义。
fn cell_html(text: &str) -> String {
    let escaped = text.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;");
    ["sup>", "sub>", "/sup>", "/sub>"].iter().fold(escaped, |text, tag| {
        text.replace(&format!("&lt;{}", tag.replace('>', "&gt;")), &format!("<{tag}"))
    })
}
