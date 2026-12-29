//! 译者：一次送一整页，模型用纯文本逐块交回译文；不合格的重翻一次，还不行退回原文。
//!
//! 每个请求连同回答存在 `cache_dir`，同样的输入再跑不重复花钱。
use crate::answer::Answer;
use crate::checks::{check_block, check_terms, restore_formulas, style_signals};
use crate::context::context_terms;
use crate::contract::{used_term, BlockInput, BlockResult, Draft, Issue, PageInput, Results, Severity, Status, CONTRACT_VERSION};
use crate::memory::{find_terms, Category};
use crate::runner::Journal;
use crate::text::{cell, listed, lstrip};
use crate::Result;
use retainpdf_json::{array, object, parse, to_string, Object, Style, Value};
use retainpdf_language::{judge, kept_reason, Need};
use retainpdf_py::hash::sha256_hex;
use retainpdf_py::{self as py, Py};
use retainpdf_regex::{escape, regex, Flags, Lenient, Regex};
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::path::PathBuf;
use std::time::Instant;

pub const DEFAULT_MODEL: &str = "claude-haiku-5-5";
/// 每一版改了什么见 Python 那边的 `agent.py`。
pub const PROMPT_VERSION: &str = "translation-agent-25";

const SYSTEM_PROMPT: &str = include_str!("../assets/translate_system.txt");
/// 人文社科、通俗读物接上一段译法。
const NARRATIVE_SYSTEM_PROMPT: &str = concat!(include_str!("../assets/translate_system.txt"), include_str!("../assets/narrative.txt"));
const INSTRUCTIONS_PROMPT: &str = include_str!("../assets/instructions.txt");

/// 谁在干活；请求里的模型、台账里的角色都看它。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Role {
    Translator,
    /// 翻译前通读。
    Reader,
    Reviewer,
}

impl Role {
    pub fn name(self) -> &'static str {
        match self {
            Self::Translator => "translator",
            Self::Reader => "reader",
            Self::Reviewer => "reviewer",
        }
    }
}

/// 发一次请求：收 Anthropic Messages 的请求体，交回回答。
pub type Send<'a> = Box<dyn Fn(&Value) -> Result<Value> + std::marker::Send + Sync + 'a>;

pub struct Options<'a> {
    /// 空的用 [`DEFAULT_MODEL`]。
    pub model: String,
    /// 审校、编辑另用的模型；`None` 都用 `model`。
    pub reviewer_model: Option<String>,
    pub send: Send<'a>,
    /// 请求缓存放哪；`None` 不缓存。
    pub cache_dir: Option<PathBuf>,
    /// 初译、重翻的思考档位，如 `low`；`None` 不发这个字段。
    pub effort: Option<String>,
    /// 用户对译文的要求，接在每个角色的系统提示后面。
    pub instructions: String,
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Usage {
    pub requests: u64,
    pub cached: u64,
    pub input_tokens: i64,
    pub output_tokens: i64,
    pub latency_ms: u64,
}

/// 发过的一次请求。
#[derive(Clone, Debug)]
pub struct Call {
    pub label: String,
    /// 请求缓存的文件名。
    pub key: String,
    pub role: &'static str,
    pub model: String,
    pub is_cached: bool,
    pub latency_ms: i64,
    /// 服务商回的用量，没有是 null。
    pub usage: Value,
}

pub struct Agent<'a> {
    pub(crate) options: Options<'a>,
    pub usage: Usage,
    /// 按发出的顺序；接线记用量台账时从上次记到的地方往后读。
    pub calls: Vec<Call>,
    /// 初译、重翻接上人文社科的译法；调度按通读判的体裁设。
    pub(crate) is_narrative: bool,
    pub(crate) journal: Journal,
    /// 这一页合成的接续组（组号 → 原来的各块 id）：编辑部事件里照旧报各块的 id。
    pub(crate) members: HashMap<String, Vec<String>>,
}

/// 一次请求在编辑部事件里的样子：第几次、处理哪些块。
pub(crate) struct Attempt<'a> {
    pub number: usize,
    pub blocks: Vec<&'a str>,
}

/// 翻完一页附带的东西。
#[derive(Default)]
pub(crate) struct PageNotes {
    pub notes: String,
    pub extra_ids: Vec<String>,
    pub duplicates: Vec<String>,
    pub terms: Vec<Value>,
    pub exceptions: Vec<Value>,
}

impl PageNotes {
    pub fn to_json(&self) -> Object {
        let mut out = Object::new();
        out.insert("notes", &*self.notes);
        out.insert("extra_ids", self.extra_ids.clone());
        out.insert("duplicates", self.duplicates.clone());
        out.insert("terms", self.terms.clone());
        out.insert("term_exceptions", self.exceptions.clone());
        out
    }
}

/// 模型的回答里全部的文字。
pub(crate) fn answer_text(response: &Value) -> Result<String> {
    let mut text = String::new();
    for part in response.children("content")?.iter() {
        if part.field("type")?.as_str() == Some("text") {
            text += &part.text("text")?;
        }
    }
    Ok(text)
}

/// 回答写到上限被截断。经 OpenAI 协议时，被截断、被内容过滤也换成 `max_tokens`。
pub(crate) fn is_cut(response: &Value) -> bool {
    matches!(response["stop_reason"].as_str(), Some("max_tokens" | "model_context_window_exceeded"))
}

impl<'a> Agent<'a> {
    pub fn new(mut options: Options<'a>) -> Self {
        options.instructions = py::strip(&options.instructions).to_owned();
        if options.model.is_empty() {
            options.model = DEFAULT_MODEL.into();
        }
        options.reviewer_model = options.reviewer_model.filter(|model| !model.is_empty());
        options.effort = options.effort.filter(|effort| !effort.is_empty());
        Self {
            options,
            usage: Usage::default(),
            calls: Vec::new(),
            is_narrative: false,
            journal: Journal::default(),
            members: HashMap::new(),
        }
    }

    pub fn model(&self) -> &str {
        &self.options.model
    }

    fn model_for(&self, role: Role) -> &str {
        match (role, &self.options.reviewer_model) {
            (Role::Reviewer, Some(model)) => model,
            _ => &self.options.model,
        }
    }

    // ── 编辑部事件 ──

    fn emit(&self, kind: &str, fields: Value) -> Result<()> {
        self.journal.page_event(kind, fields)
    }

    /// 合成的接续组换回原来的各块。
    fn unmerged<'b>(&'b self, id: &'b str) -> Vec<&'b str> {
        self.members.get(id).map_or_else(|| vec![id], |members| members.iter().map(|id| &**id).collect())
    }

    fn blocks_json(&self, blocks: &[&str]) -> Value {
        blocks.iter().flat_map(|id| self.unmerged(id)).collect()
    }

    /// 一次质检的结果：每块现在的状态各几块、问题代码各出现几次。
    pub(crate) fn emit_check<'r>(&self, attempt: usize, results: impl Iterator<Item = &'r BlockResult>) -> Result<()> {
        let (mut ok, mut warn, mut error) = (0, 0, 0);
        let mut codes = Object::new();
        for result in results {
            let weight = self.unmerged(&result.id).len(); // 合成的接续组按原来几块算
            match result.status {
                Status::Ok => ok += weight,
                Status::Warn => warn += weight,
                Status::Error => error += weight,
                Status::FallbackSource => {}
            }
            for issue in &result.issues {
                let before = codes.get(&issue.code).and_then(Value::as_i64).unwrap_or(0);
                codes.insert(&*issue.code, before + weight as i64);
            }
        }
        let fields = object! { "attempt" => attempt, "ok" => ok, "warn" => warn, "error" => error, "codes" => codes };
        self.emit("check_result", fields)
    }

    // ── 请求 ──

    /// 系统提示打提示词缓存断点：各角色的系统提示（连同前面的工具定义）一本书里逐字不变，缓存读按一折计费。
    pub(crate) fn body(&self, role: Role, max_tokens: i64, system: &str) -> Object {
        let mut body = Object::new();
        body.insert("model", self.model_for(role));
        body.insert("max_tokens", max_tokens);
        body.insert("system", array![object! { "type" => "text", "text" => system, "cache_control" => object! { "type" => "ephemeral" } }]);
        body
    }

    /// 不强制用工具时模型会思考，公式原样保住靠的是思考：没配档位就不发这个字段，不要传 `disabled` 关掉。
    pub(crate) fn add_effort(&self, body: &mut Object) {
        if let Some(effort) = &self.options.effort {
            body.insert("thinking", object! { "type" => "adaptive" });
            body.insert("output_config", object! { "effort" => &**effort });
        }
    }

    /// 发一次请求（有缓存就用缓存）。缓存命中的也发编辑部事件，回放和实跑看到的一样。
    pub(crate) fn call(&mut self, mut body: Object, label: String, role: Role, attempt: Attempt) -> Result<Value> {
        let blocks = self.blocks_json(&attempt.blocks);
        self.emit("translate_call", object! { "role" => role.name(), "attempt" => attempt.number, "blocks" => blocks })?;
        if !self.options.instructions.is_empty() {
            // 在这里加：不管哪个角色、在哪拼的请求都从这儿出去，漏不掉
            let system = body.get_mut("system").and_then(Value::as_array_mut).and_then(|parts| parts.last_mut());
            if let Some(text) = system.and_then(|part| part.get_mut("text")) {
                let wanted = INSTRUCTIONS_PROMPT.replace("{instructions}", &self.options.instructions);
                *text = format!("{}{wanted}", text.as_str().unwrap_or("")).into();
            }
        }
        let body = Value::from(body);
        let sorted = to_string(&body, &Style { sort_keys: true, ..Style::utf8(None) });
        let key = sha256_hex(sorted.as_bytes())[..24].to_owned();
        let path = self.options.cache_dir.as_ref().map(|dir| dir.join(format!("{key}.json")));
        let model = self.model_for(role).to_owned();
        let call = Call { label, key, role: role.name(), model, is_cached: true, latency_ms: 0, usage: Value::Null };
        if let Some(path) = path.as_ref().filter(|path| path.exists()) {
            let mut saved = py::read_json(path)?;
            let response = saved.object_mut()?.remove("response").ok_or_else(|| py::Error::key("'response'"))?;
            self.count_usage(&response, None)?;
            let latency_ms = saved["latency_ms"].as_i64().unwrap_or(0);
            self.calls.push(Call { latency_ms, usage: response["usage"].clone(), ..call });
            return Ok(response);
        }
        let start = Instant::now();
        let response = (self.options.send)(&body)?;
        let latency = start.elapsed().as_millis() as u64;
        self.count_usage(&response, Some(latency))?;
        self.calls.push(Call { is_cached: false, latency_ms: latency as i64, usage: response["usage"].clone(), ..call });
        if let Some(path) = path {
            if let Some(dir) = path.parent() {
                std::fs::create_dir_all(dir)?;
            }
            let saved = object! { "request" => body, "response" => response.clone(), "latency_ms" => latency };
            std::fs::write(&path, to_string(&saved, &Style::utf8(Some(1)))).map_err(|error| py::Error::os(&error, &path))?;
        }
        Ok(response)
    }

    /// `latency` 是 `None`：缓存里的。
    fn count_usage(&mut self, response: &Value, latency: Option<u64>) -> Result<()> {
        let usage = response.child("usage")?;
        let tokens = |key| Ok::<_, py::Error>(py::int_or(usage.field(key)?, 0)?.as_i64().unwrap_or(0));
        self.usage.requests += 1;
        self.usage.cached += u64::from(latency.is_none());
        self.usage.input_tokens += tokens("input_tokens")? + tokens("cache_read_input_tokens")?;
        self.usage.output_tokens += tokens("output_tokens")?;
        self.usage.latency_ms += latency.unwrap_or(0);
        Ok(())
    }

    /// 通读、审校用：强制用 `tool` 交回，返回工具的输入；没交回是 `ValueError`。
    pub(crate) fn call_tool(
        &mut self, payload: Object, system: &str, tool: &'static str, role: Role, label: String, blocks: Vec<&str>,
    ) -> Result<Object> {
        let tool = parse(tool)?;
        let name = tool.text("name")?.into_owned();
        let mut body = self.body(role, 16000, system);
        body.insert("tools", array![tool]);
        body.insert("tool_choice", object! { "type" => "tool", "name" => &*name });
        body.insert("messages", user_message(payload));
        let response = self.call(body, label, role, Attempt { number: 1, blocks })?;
        for part in response.children("content")?.iter() {
            if part.field("type")?.as_str() == Some("tool_use") && part["name"].as_str() == Some(&name) {
                return Ok(tool_input(&part["input"]));
            }
        }
        Err(py::Error::value(format!("model response has no {name} tool call")).into())
    }

    fn ask(&mut self, payload: Object, label: String, attempt: Attempt) -> Result<Answer> {
        let system = if self.is_narrative { NARRATIVE_SYSTEM_PROMPT } else { SYSTEM_PROMPT };
        let mut body = self.body(Role::Translator, 16000, system);
        self.add_effort(&mut body);
        body.insert("messages", user_message(payload));
        let response = self.call(body, label, Role::Translator, attempt)?;
        Ok(Answer::parse(&answer_text(&response)?, is_cut(&response)))
    }

    // ── 一页 ──

    /// 翻一页合好接续组的块（`merge_groups` 的结果）：合成的那块就是普通的一块，按整段校验、重翻、退回原文。
    pub(crate) fn translate_units(&mut self, page: &PageInput) -> Result<(Results, PageNotes)> {
        let merged = page.blocks.iter().filter(|block| !block.members.is_empty());
        self.members = merged.map(|block| (block.id.clone(), block.members.clone())).collect();
        let sheet = Sheet::new(page);
        let wanted: Vec<&BlockInput> = page.to_translate().collect();
        let mut results = Results::default();
        if wanted.is_empty() {
            results.extend(sheet.fixed());
            return Ok((results, PageNotes::default()));
        }
        let ids: Vec<&str> = wanted.iter().map(|block| &*block.id).collect();
        let payload = sheet.payload(&ids, None);
        let mut answer = self.ask(payload, format!("page {}", page.label), Attempt { number: 1, blocks: ids.clone() })?;
        let restored = sheet.restore_formulas(&mut answer.translations);
        let exceptions = answer.exceptions_by_block();
        for block in &wanted {
            let text = answer.translations.get(&block.id);
            let mut issues = sheet.check(block, text.map(|text| &**text), &restored, &exceptions);
            if answer.duplicates.contains(&block.id) {
                issues.push(Issue::warn("duplicate", "同一块交了不止一次，取最后一条"));
            }
            let meta = sheet.meta(block, self.model_for(Role::Translator), Role::Translator, 1);
            results.insert(BlockResult::checked(&block.id, text.cloned(), issues, 1, Vec::new(), meta));
        }
        self.emit_check(1, results.iter())?;
        let mut notes = PageNotes {
            notes: answer.notes,
            extra_ids: answer.translations.into_keys().filter(|id| !ids.contains(&&**id)).collect(),
            duplicates: answer.duplicates,
            terms: answer.terms,
            exceptions: answer.exceptions,
        };
        let is_missing = |result: &&BlockResult| result.issues.iter().any(|issue| issue.code == "missing");
        let missing: HashSet<String> = results.iter().filter(is_missing).map(|result| result.id.clone()).collect();
        self.retry_failed(&sheet, &mut results, &mut notes, 2, |_| true)?;
        // 第一次根本没交的块，那次不算一次尝试：重翻后还不合格的再翻一次
        self.retry_failed(&sheet, &mut results, &mut notes, 3, |id| missing.contains(id))?;
        for result in results.iter_mut().filter(|result| result.status == Status::Error) {
            let source = sheet.page.blocks.iter().find(|block| block.id == result.id).map_or("", |block| &block.text);
            salvage(result, source);
        }
        results.extend(sheet.fixed());
        for result in results.iter_mut().filter(|result| result.status == Status::Error) {
            let reason = result.issues.iter().find(|issue| issue.is_error()).map_or(String::new(), |issue| issue.code.to_string());
            fall_back_to_source(result);
            for block in self.unmerged(&result.id) {
                self.emit("fallback", object! { "block" => block, "reason" => &*reason })?;
            }
        }
        Ok((results, notes))
    }

    /// 不合格的合成一次请求一起重翻：同一页其它块作为上下文，并告诉模型上次哪里不对。
    fn retry_failed(
        &mut self, sheet: &Sheet, results: &mut Results, notes: &mut PageNotes, number: usize, is_candidate: impl Fn(&str) -> bool,
    ) -> Result<()> {
        let failed: Vec<&BlockInput> = sheet
            .page
            .to_translate()
            .filter(|block| is_candidate(&block.id) && results.get(&block.id).is_some_and(|result| result.status == Status::Error))
            .collect();
        if failed.is_empty() {
            return Ok(());
        }
        let ids: Vec<&str> = failed.iter().map(|block| &*block.id).collect();
        self.emit("retry", object! { "blocks" => self.blocks_json(&ids) })?;
        let first: Vec<BlockResult> = ids.iter().filter_map(|id| results.get(id).cloned()).collect();
        let retry = first.iter().map(|first| {
            let problems = first.issues.iter().filter(|issue| issue.severity != Severity::Info).map(|issue| &*issue.message);
            object! {
                "id" => &*first.id,
                "previous_translation" => first.translation.as_deref(),
                "problems" => problems.collect::<BTreeSet<_>>().into_iter().collect::<Value>(),
            }
        });
        let payload = sheet.payload(&ids, Some(retry.collect()));
        let attempts = first.iter().map(|first| first.attempts).max().unwrap_or(0) + 1;
        let mut answer = self.ask(payload, format!("retry {}", ids.join(",")), Attempt { number: attempts, blocks: ids })?;
        let restored = sheet.restore_formulas(&mut answer.translations);
        let exceptions = answer.exceptions_by_block();
        for (block, first) in failed.into_iter().zip(first) {
            let text = answer.translations.remove(&block.id);
            let issues = sheet.check(block, text.as_deref(), &restored, &exceptions);
            let attempts = first.attempts + 1;
            let meta = sheet.meta(block, self.model_for(Role::Translator), Role::Translator, attempts);
            let mut history = first.history;
            history.push(Draft { translation: first.translation, issues: first.issues });
            results.insert(BlockResult::checked(&block.id, text, issues, attempts, history, meta));
        }
        self.emit_check(number, sheet.page.to_translate().filter_map(|block| results.get(&block.id)))?;
        notes.terms.extend(answer.terms);
        notes.exceptions.extend(answer.exceptions);
        Ok(())
    }
}

/// `json.dumps(payload, ensure_ascii=False, indent=1)` 当一条用户消息。
fn user_message(payload: Object) -> Value {
    array![object! { "role" => "user", "content" => to_string(&payload.into(), &Style::utf8(Some(1))) }]
}

/// 工具调用的输入。模型偶尔把数组字段写成一段 JSON 字符串：能解析就换回数组，解析不了就当空。
fn tool_input(input: &Value) -> Object {
    let mut input = input.as_object().cloned().unwrap_or_default();
    for (_, value) in input.iter_mut() {
        if let Some(text) = value.as_str().filter(|text| lstrip(text).starts_with('[')) {
            *value = parse(text).ok().filter(|decoded| decoded.as_array().is_some()).unwrap_or(array![]);
        }
    }
    input
}

/// 全书第一次用到的缩写或人名，落在哪一块上。
struct FirstUse {
    block: String,
    /// 译文里要有的写法。
    expected: Regex,
    /// 没有就记这一条。
    issue: Issue,
}

/// 上下文包里标了 `first_use` 的缩写和人名，落在这一页第一个用到它的块上。
fn first_uses(page: &PageInput) -> Vec<FirstUse> {
    // 全称本身就是保留英文的人名："Hartree–Fock（HF）"也算写了全称
    const KEPT_NAME: &str = r"[A-Z][^\W\d_]+(?:[-‐-–][A-Z][^\W\d_]+)+";
    let items = |name| page.context.get(name).and_then(Value::as_array).unwrap_or_default().iter();
    let find = |item: &Value, source: &str, expected: String, issue: Issue| {
        let used = Regex::new(&format!(r"(?<![\w-]){}(?![\w-])", escape(source)), Flags::NONE).ok()?;
        let block = page.to_translate().find(|block| used.hits(&block.text)).filter(|_| py::truthy(&item["first_use"]))?;
        Some(FirstUse { block: block.id.clone(), expected: Regex::new(&expected, Flags::NONE).ok()?, issue })
    };
    let abbreviation = |item: &Value| {
        let source = cell(item, "abbr");
        let expected = format!(r"(?:[\u4e00-\u9fff]|{KEPT_NAME})\s*[（(][^（()）]*{}[^（()）]*[)）]", escape(&source));
        let message = format!("全书第一次用到缩写 {source}，要写成“中文全称（{source}）”");
        find(item, &source, expected, Issue::error("abbr_first_use", message))
    };
    let name = |item: &Value| {
        let (source, target) = (cell(item, "source"), cell(item, "target"));
        let expected = format!(r"{}\s*[（(]\s*{}", escape(&target), escape(&source));
        // 只记警告：译名用对了就行，第一次没括注原文不值得重翻
        let message = format!("全书第一次出现 {source}，最好写成“{target}（{source}）”");
        find(item, &source, expected, Issue::warn("name_first_use", message))
    };
    items("abbreviations").filter_map(abbreviation).chain(items("names").filter_map(name)).collect()
}

/// 脚注开头的编号还在最前面；「注 3」也算。
fn keeps_number(text: &str, number: &str) -> bool {
    let start = lstrip(text);
    let start = start.strip_prefix('注').map_or(start, lstrip);
    start.strip_prefix(number).is_some_and(|rest| !rest.starts_with(|char| py::digit(char).is_some()))
}

/// 模型说整块不用翻，原因写在这条提示里。
const KEPT: &str = "kept_origin";

/// 重翻后只剩这些错，译文本身没坏：降成警告保留译文（术语交给术语专员或人）。
fn salvage(result: &mut BlockResult, source: &str) {
    // 不成句的（人名、书名、命令）问了两次都原样交回：信它
    if judge(source) != Need::Prose {
        for issue in result.issues.iter_mut().filter(|issue| ["untranslated", "no_chinese"].contains(&&*issue.code)) {
            issue.severity = Severity::Warn;
        }
        result.status = Status::of(&result.issues);
    }
    let is_about_terms = |issue: &Issue| {
        ["term_mismatch", "keep_original_lost", "abbr_first_use", "name_mismatch", "name_first_use"].contains(&&*issue.code)
    };
    if !result.issues.iter().filter(|issue| issue.is_error()).all(is_about_terms) {
        return;
    }
    for issue in result.issues.iter_mut().filter(|issue| is_about_terms(issue)) {
        issue.severity = Severity::Warn;
        issue.message += "（重翻后仍没照用，保留译文，交给术语专员或人看）";
    }
    result.status = Status::of(&result.issues);
}

/// 重翻后还不合格：译文置空（显示原文），没过校验的那版进 `history`。
fn fall_back_to_source(result: &mut BlockResult) {
    result.history.push(Draft { translation: result.translation.take(), issues: result.issues.clone() });
    result.issues.push(Issue::error("fallback_source", "重翻后仍不合格，保留原文、待人看"));
    result.status = Status::FallbackSource;
}

/// 正在翻的这一页，连同上下文包里要反复查的东西。
struct Sheet<'a> {
    page: &'a PageInput,
    terms: Vec<crate::checks::Entry>,
    first_uses: Vec<FirstUse>,
}

impl<'a> Sheet<'a> {
    fn new(page: &'a PageInput) -> Self {
        Self { page, terms: context_terms(&page.context), first_uses: first_uses(page) }
    }

    /// `ids` 是要模型交回的块，其余只作上下文。
    fn payload(&self, ids: &[&str], retry: Option<Value>) -> Object {
        let page = self.page;
        let mut payload = Object::new();
        payload.insert("document", page.document.clone());
        payload.insert("page", &*page.label);
        payload.insert("section_path", page.section_path.clone());
        if !page.context.is_empty() {
            let mut context = page.context.clone();
            context.retain(|key, _| !["hash", "estimated_tokens", "truncated", "glossary_version"].contains(&key));
            payload.insert("context", context);
        }
        if let Some(retry) = retry {
            payload.insert("retry", retry);
        }
        payload.insert("required_ids", ids.iter().copied().collect::<Value>());
        let records = page.blocks.iter().map(|block| block.request_record(ids.contains(&&*block.id)));
        payload.insert("blocks", records.collect::<Value>());
        payload
    }

    /// 这一块是谁、用哪个版本翻的；`used_terms` 记原文里出现的、上下文包给了的术语（含候选）和表的版本。
    fn meta(&self, block: &BlockInput, model: &str, role: Role, attempt: usize) -> Object {
        let version = self.page.context.get("glossary_version").cloned().unwrap_or_default();
        let used = find_terms(&block.text, &self.terms).into_iter().map(|term| used_term(&term.id, &version));
        let mut meta = Object::new();
        meta.insert("model", model);
        meta.insert("prompt_version", PROMPT_VERSION);
        meta.insert("contract_version", CONTRACT_VERSION);
        meta.insert("role", role.name());
        meta.insert("round", 1);
        meta.insert("attempt", attempt);
        meta.insert("glossary_version", version.clone());
        meta.insert("used_terms", used.collect::<Value>());
        meta.insert("context_hash", self.page.context.get("hash").cloned().unwrap_or_default());
        meta
    }

    /// 已定好的译文（通读定的标题、目录）原样交回。
    fn fixed(&self) -> impl Iterator<Item = BlockResult> + '_ {
        self.page.fixed().map(|(block, translation)| {
            let mut meta = self.meta(block, "", Role::Reader, 0);
            meta.insert("model", Value::Null);
            BlockResult::fixed(&block.id, translation, meta)
        })
    }

    /// 模型顺手改了一点点的公式换回原文写法；返回换过的块 id → 一条 info。
    fn restore_formulas(&self, translations: &mut BTreeMap<String, String>) -> HashMap<String, Issue> {
        let mut notes = HashMap::new();
        for (id, text) in translations {
            let source = self.page.blocks.iter().find(|block| block.id == *id).map_or("", |block| &block.text);
            if let Some(reason) = kept_reason(text) {
                notes.insert(id.clone(), Issue::info(KEPT, if reason.is_empty() { "没说原因" } else { reason }));
                *text = source.to_owned();
                continue;
            }
            let (fixed, restored) = restore_formulas(source, text);
            *text = fixed;
            if !restored.is_empty() {
                let message = format!("模型改动了公式，已换回原文写法：{}", listed(&restored));
                notes.insert(id.clone(), Issue::info("formula_restored", message));
            }
        }
        notes
    }

    fn check(
        &self, block: &BlockInput, text: Option<&str>, restored: &HashMap<String, Issue>,
        exceptions: &HashMap<String, HashSet<String>>,
    ) -> Vec<Issue> {
        // 模型说整块不用翻，原文也没有整句的话：收下，不再查别的
        if let Some(note) = restored.get(&block.id).filter(|note| note.code == KEPT && judge(&block.text) != Need::Prose) {
            return vec![note.clone()];
        }
        let mut issues = check_block(&block.text, text);
        issues.extend(restored.get(&block.id).cloned());
        let is_footnote = block.class == "footnote";
        let filled = text.filter(|text| !text.is_empty());
        let number = regex!(r"\s*(\d+)\b").lead(&block.text).and_then(|found| found.group(1)).filter(|_| is_footnote);
        if let (Some(number), Some(text)) = (number, filled) {
            if !keeps_number(text, number) {
                let message = format!("脚注开头的编号 {number} 要原样保留在最前面");
                issues.push(Issue::error("footnote_number_changed", message));
            }
        }
        // 原文整个就是要保留原文的专名（封面上的产品名）：原样交回是对的
        let is_kept = |term: &crate::checks::Entry| {
            matches!(term.category, Category::Keep | Category::Abbr) && term.source == py::strip(&block.text)
        };
        if self.terms.iter().any(is_kept) {
            issues.retain(|issue| issue.code != "untranslated");
        }
        let none = HashSet::new();
        issues.extend(check_terms(&block.text, text, &self.terms, exceptions.get(&block.id).unwrap_or(&none)));
        if let Some(text) = filled {
            let forgotten = |first: &&FirstUse| first.block == block.id && !first.expected.hits(text);
            issues.extend(self.first_uses.iter().filter(forgotten).map(|first| first.issue.clone()));
        }
        if is_footnote {
            // 书目性质的脚注按惯例保留原文：人名没用中文译名、整条没翻只记警告
            for issue in issues.iter_mut().filter(|issue| ["name_mismatch", "untranslated"].contains(&&*issue.code)) {
                issue.severity = Severity::Warn;
            }
        }
        issues.extend(style_signals(&block.text, text));
        issues
    }
}
