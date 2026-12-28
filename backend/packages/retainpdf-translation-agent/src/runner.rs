//! 整篇怎么跑：先通读，再逐页或按节翻，写台账和进度，中断后接着跑。状态目录里：
//!
//! - `progress.json`：做完了哪些页、状态和停下的原因。缓存不算进度，进度只看这个文件。
//! - `pages/NNNN.json`：每页的结果和 agent 交卷时附带的东西。
//! - `reading.json`：通读结果；`glossary.json`：术语表现在的样子；`glossary/vN.json`：每个版本的快照，写了就不改。
//! - `ledger.jsonl`：台账，只追加。
//! - `events.jsonl`：编辑部事件，只追加，给前端画「编辑部」。`page` 是这次跑的第几页（1 起），通读是 0。
use crate::agent::{Agent, Call, PageNotes, Usage, PROMPT_VERSION};
use crate::checks::cjk;
use crate::context::{build_context, dumps, Passage};
use crate::contract::{BlockInput, BlockResult, PageInput, Results, CONTRACT_VERSION};
use crate::memory::{
    extract_abbreviations, quote_around, term_pattern, trimmed, Category, Glossary, NewTerm, Place, TermStatus,
};
use crate::polish::{is_literary, polish_page};
use crate::reader::{apply_reading, read_document, Reading};
use crate::review::{page_flags, review_page, reviewable, Flags, Report};
use crate::section::{plan_sections, translate_section, Brief};
use crate::text::{cell, filled};
use crate::typography::fix_page_typography;
use crate::units::{merge_groups, split_units};
use crate::{Error, Result, Stop};
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_py::{self as py, Py};
use retainpdf_regex::{regex, Lenient};
use std::collections::{HashMap, HashSet};
use std::io::Write;
use std::ops::Range;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

pub const EDITORIAL_EVENT_VERSION: &str = "editorial.v1";
pub const EVENTS_FILE: &str = "events.jsonl";

/// 人文社科、通俗读物怎么翻；别的体裁都是逐页。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Structure {
    Page,
    Section,
}

/// 一次整篇翻译。
pub struct DocumentRun {
    pub state_dir: PathBuf,
    /// 用户给的术语表；接着跑时用状态目录里存的那份。
    pub glossary: Glossary,
    pub structure: Structure,
}

/// 一页做完（接着跑时读回的页也算）。
pub struct PageDone<'a> {
    /// 第几页，从 0 数。
    pub index: usize,
    pub page: &'a PageInput,
    pub results: &'a Results,
    /// 到现在为止发过的全部请求和用量。
    pub calls: &'a [Call],
    pub usage: Usage,
}

#[derive(Debug)]
pub struct RunOutcome {
    /// 停下的原因和原文（前 300 字）；`None` 是全部做完。
    pub stopped: Option<(Stop, String)>,
    pub glossary: Glossary,
    pub pages_done: usize,
    pub pages_total: usize,
}

type OnPage<'a> = dyn FnMut(PageDone) -> Result<()> + 'a;

// ── 状态文件 ────────────────────────────────────────────────────────────────

/// 台账和编辑部事件写到哪；默认不写。
#[derive(Default)]
pub(crate) struct Journal {
    dir: Option<PathBuf>,
    /// 正在做第几页，从 1 数；通读是 0。
    page: usize,
}

impl Journal {
    fn append(&self, name: &str, mut line: Value, fields: Value) -> Result<()> {
        let Some(dir) = &self.dir else { return Ok(()) };
        for (key, value) in fields.as_object().into_iter().flat_map(Object::iter) {
            line.set(key, value.clone())?;
        }
        let path = dir.join(name);
        let write = || {
            std::fs::create_dir_all(dir)?;
            let mut file = std::fs::OpenOptions::new().append(true).create(true).open(&path)?;
            file.write_all((dumps(&line) + "\n").as_bytes())
        };
        Ok(write().map_err(|error| py::Error::os(&error, &path))?)
    }

    fn ledger(&self, event: &str, fields: Value) -> Result<()> {
        self.append("ledger.jsonl", object! { "ts" => now(), "event" => event }, fields)
    }

    fn event(&self, kind: &str, fields: Value) -> Result<()> {
        self.append(EVENTS_FILE, object! { "v" => EDITORIAL_EVENT_VERSION, "ts" => now(), "type" => kind }, fields)
    }

    /// 带上页号的事件。
    pub(crate) fn page_event(&self, kind: &str, fields: Value) -> Result<()> {
        let head = object! { "v" => EDITORIAL_EVENT_VERSION, "ts" => now(), "type" => kind, "page" => self.page };
        self.append(EVENTS_FILE, head, fields)
    }
}

fn now() -> f64 {
    let since = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default();
    py::round(since.as_secs_f64(), 3)
}

/// 先写到旁边再换过去，中断了也不会留下半个文件。
fn write_json(path: &Path, data: &Value) -> Result<()> {
    let mut partial = path.as_os_str().to_owned();
    partial.push(".tmp");
    let write = || {
        path.parent().map_or(Ok(()), std::fs::create_dir_all)?;
        std::fs::write(&partial, to_string(data, &Style::utf8(Some(1))) + "\n")?;
        std::fs::rename(&partial, path)
    };
    Ok(write().map_err(|error| py::Error::os(&error, path))?)
}

fn page_key(index: usize) -> String {
    format!("{index:04}")
}

// ── 跑 ──────────────────────────────────────────────────────────────────────

impl DocumentRun {
    /// `pages` 按阅读顺序。每页做完调一次 `on_page`，正式流程在这里把译文写回、提交断点。
    ///
    /// 额度用完、密钥不对、一直限流（[`Error::Stop`]）就保存进度停下，不算出错。
    pub fn run(self, agent: &mut Agent, pages: Vec<PageInput>, on_page: &mut OnPage) -> Result<RunOutcome> {
        agent.journal = Journal { dir: Some(self.state_dir.clone()), page: 0 };
        let mut run = Run {
            agent,
            dir: self.state_dir,
            pages_total: pages.len(),
            done: Vec::new(),
            glossary: self.glossary,
            saved_changes: 0,
            saved_tickets: 0,
            reading: None,
            style: String::new(),
        };
        let result = run.translate(pages, self.structure, on_page);
        let Run { agent, done, glossary, pages_total, .. } = run;
        agent.journal = Journal::default();
        agent.is_narrative = false;
        let stopped = match result {
            Ok(()) => None,
            Err(Error::Stop(stop, message)) => Some((stop, py::prefix(&message, 300).to_owned())),
            Err(error) => return Err(error),
        };
        Ok(RunOutcome { stopped, glossary, pages_done: done.len(), pages_total })
    }
}

struct Run<'r, 'a> {
    agent: &'r mut Agent<'a>,
    dir: PathBuf,
    pages_total: usize,
    /// 做完的页（`0000` 这样的编号）。
    done: Vec<String>,
    glossary: Glossary,
    /// 变动、歧义单写进台账、事件到第几条。
    saved_changes: usize,
    saved_tickets: usize,
    reading: Option<Reading>,
    style: String,
}

impl Run<'_, '_> {
    fn page_path(&self, key: &str) -> PathBuf {
        self.dir.join("pages").join(format!("{key}.json"))
    }

    fn load(&self, name: &str) -> Result<Option<Value>> {
        let path = self.dir.join(name);
        Ok(if path.exists() { Some(py::read_json(&path)?) } else { None })
    }

    fn load_page(&self, key: &str) -> Result<(Results, Value)> {
        let mut page = py::read_json(&self.page_path(key))?;
        let results = page.children("results")?.iter().map(BlockResult::from_json).collect::<Result<_>>()?;
        Ok((results, page.get_mut("info").map(Value::take).unwrap_or_default()))
    }

    fn progress(&self, status: &str, reason: &str) -> Result<()> {
        let data = object! {
            "status" => status,
            "stop_reason" => reason,
            "pages_done" => self.done.clone(),
            "pages_total" => self.pages_total,
        };
        write_json(&self.dir.join("progress.json"), &data)
    }

    fn save_glossary(&mut self) -> Result<()> {
        let (journal, glossary) = (&self.agent.journal, &self.glossary);
        for change in &glossary.changes[self.saved_changes.min(glossary.changes.len())..] {
            journal.ledger("glossary", change.clone())?;
            let of = |key: &str| change[key].clone();
            let fields = object! { "version" => of("version"), "action" => of("action"), "source" => of("source"), "target" => of("target") };
            journal.event("glossary_changed", fields)?;
        }
        for ticket in &glossary.tickets[self.saved_tickets.min(glossary.tickets.len())..] {
            let of = |key: &str| ticket[key].clone();
            let fields = object! { "term" => of("source"), "current" => of("current"), "proposed" => of("proposed"), "page" => journal.page };
            journal.event("ticket_opened", fields)?;
        }
        (self.saved_changes, self.saved_tickets) = (glossary.changes.len(), glossary.tickets.len());
        let data = glossary.to_json();
        write_json(&self.dir.join("glossary.json"), &data)?;
        let snapshot = self.dir.join("glossary").join(format!("v{}.json", glossary.version));
        if snapshot.exists() { Ok(()) } else { write_json(&snapshot, &data) }
    }

    /// 记下从第 `since` 次起的请求。
    fn log_calls(&self, label: &str, key: &str, context: &Object, since: usize) -> Result<()> {
        for call in &self.agent.calls[since..] {
            let about = |key| context.get(key).cloned().unwrap_or_default();
            let tokens = |key: &str| call.usage[key].clone();
            let fields = object! {
                "page" => label,
                "page_key" => key,
                "label" => &*call.label,
                "role" => call.role,
                "model" => &*call.model,
                "prompt_version" => PROMPT_VERSION,
                "glossary_version" => about("glossary_version"),
                "context_hash" => about("hash"),
                "context_tokens" => about("estimated_tokens"),
                "cached" => call.is_cached,
                "latency_ms" => call.latency_ms,
                "input_tokens" => tokens("input_tokens"),
                "output_tokens" => tokens("output_tokens"),
                "cache_read_input_tokens" => tokens("cache_read_input_tokens"),
                "cache_creation_input_tokens" => tokens("cache_creation_input_tokens"),
            };
            self.agent.journal.ledger("call", fields)?;
        }
        Ok(())
    }

    /// 继续请求也没用的错：先记下已经发过的请求和进度。错误原样交回。
    fn record_stop(&self, label: &str, key: &str, context: &Object, since: Option<usize>, error: Error) -> Result<Error> {
        let Error::Stop(stop, message) = &error else { return Ok(error) };
        if let Some(since) = since {
            self.log_calls(label, key, context, since)?;
        }
        let message = py::prefix(message, 300);
        let fields = object! { "page" => label, "page_key" => key, "reason" => stop.reason(), "message" => message };
        self.agent.journal.ledger("stop", fields)?;
        self.agent.journal.event("run_stopped", object! { "reason" => stop.reason() })?;
        self.progress("stopped", stop.reason())?;
        Ok(error)
    }

    fn translate(&mut self, mut pages: Vec<PageInput>, structure: Structure, on_page: &mut OnPage) -> Result<()> {
        if let Some(progress) = self.load("progress.json")? {
            self.done = progress.children("pages_done")?.iter().map(|key| py::str(key).into_owned()).collect();
        }
        // 章首小型大写（OCR 成全大写）先还原，通读、初译、编辑看到的都是修过的原文
        fix_page_typography(&mut pages);
        let title = pages.first().and_then(|page| page.document.get("title")).map_or(String::new(), |title| py::str_or_empty(title).into_owned());
        let fields = object! {
            "pages" => pages.len(),
            "model" => self.agent.model(),
            "doc_title" => &*title,
            "resumed" => self.done.len(),
        };
        self.agent.journal.event("run_started", fields)?;
        self.prepare(&mut pages)?;
        let is_section = structure == Structure::Section;
        let fields = object! {
            "pages" => pages.len(),
            "resumed" => self.done.len(),
            "prompt_version" => PROMPT_VERSION,
            "contract_version" => CONTRACT_VERSION,
            "memory" => true,
            "structure" => if is_section { "section" } else { "page" },
        };
        self.agent.journal.ledger("start", fields)?;
        let genre = self.reading.as_ref().map(|reading| reading.genre.clone());
        if is_section && genre.as_deref().is_none_or(is_literary) {
            self.by_section(&pages, &title, on_page)?;
        } else {
            if let Some(genre) = genre.filter(|_| is_section) {
                self.agent.journal.ledger("section_skipped", object! { "genre" => genre })?;
            }
            self.by_page(&pages, on_page)?;
        }
        self.progress("done", "")?;
        let fields = object! {
            "pages" => pages.len(),
            "glossary_version" => self.glossary.version,
            "tickets" => self.glossary.tickets.len(),
        };
        self.agent.journal.ledger("done", fields.clone())?;
        self.agent.journal.event("run_done", fields)?;
        Ok(())
    }

    /// 术语表和通读：上次存过的读回来，没有就扫一遍缩写、通读整篇；再把通读定下的登记进术语表和各页的标题。
    fn prepare(&mut self, pages: &mut [PageInput]) -> Result<()> {
        if let Some(saved) = self.load("glossary.json")? {
            self.glossary = Glossary::from_json(&saved)?;
            (self.saved_changes, self.saved_tickets) = (self.glossary.changes.len(), self.glossary.tickets.len());
            self.reading = self.load("reading.json")?.map(|saved| Reading::from_json(&saved)).transpose()?;
        } else {
            scan_abbreviations(&mut self.glossary, pages);
            self.agent.journal.event("reading_started", object! {})?;
            let since = self.agent.calls.len();
            let reading = match read_document(self.agent, pages, &self.glossary) {
                Err(error) => return Err(self.record_stop("", "read", &Object::new(), None, error)?),
                Ok(reading) => reading,
            };
            self.log_calls("", "read", &Object::new(), since)?;
            write_json(&self.dir.join("reading.json"), &reading.to_json())?;
            let mut fields = object! {
                "genre" => &*reading.genre,
                "name_policy" => reading.name_policy(),
                "terms" => reading.terms.len(),
                "headings" => reading.headings.len(),
            };
            self.agent.journal.event("reading_done", fields.clone())?;
            fields.set("candidates", reading.candidates)?;
            self.agent.journal.ledger("read", fields)?;
            self.reading = Some(reading);
            self.save_glossary()?;
        }
        let Some(reading) = &self.reading else { return Ok(()) };
        self.style = reading.style_text();
        self.agent.is_narrative = is_literary(&reading.genre);
        let registered = self.dir.join("glossary").join("read.done");
        if registered.exists() {
            // 术语已经登记过，只要标题的已定译文
            apply_reading(reading, &mut self.glossary.clone(), pages)?;
        } else {
            apply_reading(reading, &mut self.glossary, pages)?;
            self.save_glossary()?;
            write_json(&registered, &object! { "version" => self.glossary.version })?;
        }
        Ok(())
    }

    /// 一页的结果写进断点，记进度。
    fn finish_page(&mut self, page: &PageInput, key: String, context: &Object, info: Value, results: &Results) -> Result<()> {
        let data = object! {
            "page" => &*page.label,
            "chapter" => &*page.chapter,
            "context" => context.clone(),
            "info" => info,
            "results" => results.to_json(),
        };
        write_json(&self.page_path(&key), &data)?;
        let mut statuses = Object::new();
        for result in results.iter() {
            let before = statuses.get(result.status.name()).and_then(Value::as_i64).unwrap_or(0);
            statuses.insert(result.status.name(), before + 1);
        }
        let count = |name: &str| statuses.get(name).cloned().unwrap_or_else(|| 0.into());
        let all = object! {
            "ok" => count("ok"),
            "warn" => count("warn"),
            "error" => count("error"),
            "fallback_source" => count("fallback_source"),
        };
        let fields = object! {
            "page" => &*page.label,
            "page_key" => &*key,
            "statuses" => statuses,
            "glossary_version" => self.glossary.version,
        };
        self.agent.journal.ledger("page", fields)?;
        self.agent.journal.page_event("page_done", object! { "statuses" => all })?;
        self.done.push(key);
        self.progress("running", "")
    }

    fn start_page(&mut self, index: usize, page: &PageInput) -> Result<()> {
        self.agent.journal.page = index + 1;
        let fields = object! { "label" => &*page.label, "blocks" => page.to_translate().count() };
        self.agent.journal.page_event("page_started", fields)
    }

    fn emit_review(&self, report: &Report) -> Result<()> {
        let fields = object! {
            "tickets" => report.tickets,
            "applied" => report.applied.len(),
            "rejected" => report.rejected.len(),
            "withdrawn" => report.withdrawn(),
        };
        self.agent.journal.page_event("review_done", fields)
    }

    fn log_review(&self, page: &PageInput, key: &str, report: &Report) -> Result<()> {
        let fields = object! {
            "page" => &*page.label,
            "page_key" => key,
            "reviewed" => report.reviewed,
            "tickets" => report.tickets,
            "applied" => report.applied.len(),
        };
        self.agent.journal.ledger("review", fields)
    }

    fn page_done(&self, index: usize, page: &PageInput, results: &Results, on_page: &mut OnPage) -> Result<()> {
        on_page(PageDone { index, page, results, calls: &self.agent.calls, usage: self.agent.usage })
    }

    // ── 逐页 ──

    fn by_page(&mut self, pages: &[PageInput], on_page: &mut OnPage) -> Result<()> {
        let mut previous = Vec::new();
        let mut used = HashSet::new();
        // 缩写和人名：全书第一次用到要写全称、“中文译名（原文）”，之后不用
        let is_introduced = |category| matches!(category, Category::Abbr | Category::Name);
        let introduced = self.glossary.terms.iter().filter(|term| is_introduced(term.category));
        let mut unused: Vec<_> =
            introduced.filter_map(|term| Some((term.source.clone(), term_pattern(&term.source, Category::Abbr)?))).collect();
        for (index, page) in pages.iter().enumerate() {
            let key = page_key(index);
            let results = if self.done.contains(&key) {
                self.load_page(&key)?.0
            } else {
                let next = pages.get(index + 1).into_iter().flat_map(PageInput::to_translate);
                let context = build_context(page, &self.glossary, &previous, next, &self.style, &used);
                let since = self.agent.calls.len();
                self.start_page(index, page)?;
                let (results, info) = match self.one_page(page, &key, &context, since) {
                    Err(error) => return Err(self.record_stop(&page.label, &key, &context, Some(since), error)?),
                    Ok(done) => done,
                };
                self.save_glossary()?;
                self.finish_page(page, key, &context, info, &results)?;
                results
            };
            self.page_done(index, page, &results, on_page)?;
            let text = page.to_translate().map(|block| &*block.text).collect::<Vec<_>>().join(" ");
            unused.retain(|(source, pattern)| {
                let is_used = pattern.hits(&text);
                if is_used {
                    used.insert(source.clone());
                }
                !is_used
            });
            previous = passages(page, &results);
        }
        Ok(())
    }

    /// 翻一页、审校、记术语。
    fn one_page(&mut self, page: &PageInput, key: &str, context: &Object, since: usize) -> Result<(Results, Value)> {
        // 接续组合成一块翻、审校，审完才切回各块
        let (units, groups) = merge_groups(PageInput { context: context.clone(), ..page.clone() });
        let (mut results, notes) = self.agent.translate_units(&units)?;
        let blocks: usize = reviewable(&units, &results).iter().map(|block| block.members.len().max(1)).sum();
        self.agent.journal.page_event("review_started", object! { "blocks" => blocks })?;
        let report = if self.reading.as_ref().is_some_and(|reading| is_literary(&reading.genre)) {
            split_review(self.agent, &units, &mut results)?
        } else {
            let flags = page_flags(&units, &results);
            review_page(self.agent, &units, &mut results, false, &flags)?
        };
        self.emit_review(&report)?;
        let results = split_units(results, &groups);
        self.log_calls(&page.label, key, context, since)?;
        self.log_review(page, key, &report)?;
        learn(&mut self.glossary, page, &results, &notes);
        let mut info = notes.to_json();
        info.insert("review", report.to_json());
        Ok((results, info.into()))
    }

    // ── 按节 ──

    /// 一节翻完才把这几页一起记进断点，中途停下的话这一节从头再翻（请求有缓存，不重复花钱）。
    fn by_section(&mut self, pages: &[PageInput], title: &str, on_page: &mut OnPage) -> Result<()> {
        let mut previous: Vec<Passage> = Vec::new();
        // 前面几节出现过的人名、缩写：后面的节只写中文译名、只写缩写
        let mut seen_names = HashSet::new();
        // 章 → 各节的一句话梗概
        let mut story: HashMap<&str, Vec<String>> = HashMap::new();
        for range in plan_sections(pages) {
            let chapter = &*pages[range.end - 1].chapter;
            let brief = Brief {
                title,
                style: &self.style.clone(),
                previous: &previous,
                seen_names: &seen_names,
                story: story.get(chapter).map_or(&[], |lines| lines),
            };
            let (results, summary) = self.one_section(pages, range.clone(), &brief)?;
            let section = &pages[range.clone()];
            for (index, (page, results)) in range.zip(section.iter().zip(&results)) {
                self.page_done(index, page, results, on_page)?;
            }
            if !summary.is_empty() {
                story.entry(chapter).or_default().push(summary);
            }
            let texts = section.iter().flat_map(PageInput::to_translate).map(|block| &*block.text);
            let text = texts.collect::<Vec<_>>().join(" ");
            // 每节重新取：前面几节学到的人名、缩写也算
            for term in self.glossary.terms.iter().filter(|term| matches!(term.category, Category::Name | Category::Abbr)) {
                if !seen_names.contains(&term.source) && term_pattern(&term.source, term.category).is_some_and(|pattern| pattern.hits(&text)) {
                    seen_names.insert(term.source.clone());
                }
            }
            previous = section.iter().zip(&results).flat_map(|(page, results)| passages(page, results)).collect();
            previous.drain(..previous.len().saturating_sub(2));
        }
        Ok(())
    }

    /// 翻一节里还没做的页；整节都做过的直接读回。返回各页的结果和这一节的梗概。
    fn one_section(&mut self, pages: &[PageInput], range: Range<usize>, brief: &Brief) -> Result<(Vec<Results>, String)> {
        let todo: Vec<usize> = range.clone().filter(|index| !self.done.contains(&page_key(*index))).collect();
        let Some(&first) = todo.first() else {
            let loaded = range.map(|index| self.load_page(&page_key(index))).collect::<Result<Vec<_>>>()?;
            let summary = loaded.first().map_or(String::new(), |(_, info)| filled(info, "summary").into_owned());
            return Ok((loaded.into_iter().map(|(results, _)| results).collect(), summary));
        };
        let since = self.agent.calls.len();
        for index in &todo {
            self.start_page(*index, &pages[*index])?;
        }
        self.agent.journal.page = first + 1;
        let (page, key, none) = (&pages[first], page_key(first), Object::new());
        let chosen: Vec<&PageInput> = todo.iter().map(|index| &pages[*index]).collect();
        let outcome = match translate_section(self.agent, &chosen, &mut self.glossary, brief) {
            Err(error) => return Err(self.record_stop(&page.label, &key, &none, Some(since), error)?),
            Ok(outcome) => outcome,
        };
        self.log_calls(&page.label, &key, &none, since)?;
        self.save_glossary()?;
        let about = |key: &str| outcome.info[key].clone();
        let fields = object! {
            "pages" => chosen.iter().map(|page| &*page.label).collect::<Value>(),
            "paragraphs" => about("paragraphs"),
            "attempts" => about("attempts"),
            "fallback" => about("fallback"),
            "learned" => about("learned"),
        };
        self.agent.journal.ledger("section", fields)?;
        if let Some(report) = &outcome.review {
            // 整节审一次，请求时就审完了；事件补在翻译之后，页号记这一节的第一页
            self.agent.journal.page_event("review_started", object! { "blocks" => report.reviewed })?;
            self.emit_review(report)?;
            self.log_review(page, &key, report)?;
        }
        let mut by_page = Vec::new();
        for index in range {
            let key = page_key(index);
            if self.done.contains(&key) {
                by_page.push(self.load_page(&key)?.0);
                continue;
            }
            let page = &pages[index];
            let results: Results = page.blocks.iter().filter_map(|block| outcome.results.get(&block.id).cloned()).collect();
            self.agent.journal.page = index + 1;
            self.finish_page(page, key, &none, outcome.info.clone(), &results)?;
            by_page.push(results);
        }
        Ok((by_page, outcome.summary))
    }
}

/// 一页里有译文的各块，给后面接上文用。
fn passages(page: &PageInput, results: &Results) -> Vec<Passage> {
    let passage = |block: &BlockInput| {
        let translation = results.get(&block.id)?.text()?.to_owned();
        Some(Passage { id: block.id.clone(), source: block.text.clone(), translation })
    };
    page.to_translate().filter_map(passage).collect()
}

/// 人文社科、通俗读物审校分两轮：先对照原文只管意思，再由编辑把译文当中文读、只改文笔。单子合在一起，各自的在 `rounds`。
fn split_review(agent: &mut Agent, page: &PageInput, results: &mut Results) -> Result<Report> {
    let accuracy = review_page(agent, page, results, true, &Flags::new())?;
    let polish = polish_page(agent, page, results)?;
    Ok(Report {
        mode: Some("split"),
        reviewed: accuracy.reviewed.max(polish.reviewed),
        tickets: accuracy.tickets + polish.tickets,
        applied: [&accuracy.applied[..], &polish.applied].concat(),
        rejected: [&accuracy.rejected[..], &polish.rejected].concat(),
        rounds: vec![("accuracy", accuracy), ("polish", polish)],
        ..Report::default()
    })
}

/// 全文扫一遍「全称 (缩写)」，第一次出现的那处记成缩写的定义：缩写先用后定义也认得。
fn scan_abbreviations(glossary: &mut Glossary, pages: &[PageInput]) {
    for page in pages {
        for block in page.to_translate() {
            for (abbr, expansion) in extract_abbreviations(&block.text) {
                if glossary.find(abbr, &page.chapter, Category::Abbr).is_some() {
                    continue;
                }
                glossary.add(NewTerm {
                    source: abbr,
                    target: abbr,
                    category: Category::Abbr,
                    status: TermStatus::Approved,
                    reason: "程序抓到“全称 (缩写)”",
                    page: &page.label,
                    quote: &quote_around(&block.text, abbr).unwrap_or_default(),
                    note: &expansion,
                    ..NewTerm::default()
                });
            }
        }
    }
}

/// 把译者报上的术语、例外交给术语表。块要过了校验，原文里要真有这个词。
fn learn(glossary: &mut Glossary, page: &PageInput, results: &Results, notes: &PageNotes) {
    // 报的是块 id，或者接续组的组号
    let evidence = |id: &str, source: &str| {
        let is_member = |block: &&BlockInput| block.group.as_ref().is_some_and(|group| group.id == id);
        let mut members: Vec<&BlockInput> = page.to_translate().filter(is_member).collect();
        if members.is_empty() {
            members.extend(page.to_translate().find(|block| block.id == id));
        }
        members
            .into_iter()
            .filter(|block| results.get(&block.id).is_some_and(BlockResult::is_accepted))
            .find_map(|block| Some((&*block.id, quote_around(&block.text, source)?)))
    };
    fn place<'a>(page: &'a PageInput, block: &'a str, quote: &'a str) -> Place<'a> {
        Place { block, page: &page.label, chapter: &page.chapter, quote }
    }
    for item in &notes.terms {
        // 括号里的缩写不算译法的一部分："光学字符识别（OCR）" → "光学字符识别"
        let plain = |key| py::strip(&regex!(r"\s*[（(][^（）()]*[)）]\s*$").swap("", &cell(item, key))).to_owned();
        let (source, target) = (plain("source"), plain("target"));
        let category = if item["category"].as_str() == Some("keep") || source == target { Category::Keep } else { Category::Term };
        if source.is_empty() || target.is_empty() || category == Category::Term && !cjk().hits(&target) {
            continue;
        }
        // 缩写已经由程序登记
        if glossary.find(&source, &page.chapter, Category::Abbr).is_some() {
            continue;
        }
        if let Some((block, quote)) = evidence(&cell(item, "block_id"), &source) {
            glossary.propose(&source, &target, category, place(page, block, &quote));
        }
    }
    for item in &notes.exceptions {
        let (source, used) = (trimmed(item, "source"), trimmed(item, "used"));
        if source.is_empty() || used.is_empty() {
            continue;
        }
        if let Some((block, quote)) = evidence(&cell(item, "block_id"), &source) {
            glossary.declare_exception(&source, &used, place(page, block, &quote), py::prefix(&cell(item, "reason"), 200));
        }
    }
}
