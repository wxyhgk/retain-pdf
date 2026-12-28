//! 认上下文：给模型看目录页的截图和规则草稿，模型用工具改片段的角色和条目的归属，改完就检查，最多三轮。
//! 没改成照规则草稿走，规则草稿也不过就整页保留原文。
mod checks;
mod draft;
mod signals;
#[cfg(test)]
mod tests;
mod tools;

pub use draft::{DraftEntry, Fragment, PageDraft, TEXT_LAYER_INVISIBLE, TEXT_LAYER_VISIBLE};
pub use signals::{heading_keys, page_signals, TRANSLATION_REJECT_REASONS};

use crate::{describe, dumps, list_in, with_image, Chat, Talk, MAX_ROUNDS};
use retainpdf_json::{object, Object, Value};
use retainpdf_py as py;
use retainpdf_py::Py;
use std::collections::BTreeMap;

pub const PROMPT_VERSION: &str = "toc_context.v3";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Status {
    /// 没有信号，也没开模型这一步。
    Rules,
    /// 有信号，但模型这一步没开。
    NotAsked,
    /// 模型改完过了检查。
    Model,
    /// 模型说这一页不是目录。
    NotToc,
    /// 模型没改成（三轮没过、放弃），照规则草稿。
    RulesFallback,
    /// 模型没改成，规则草稿也不过：整页保留原文。
    KeepOriginal,
    /// 模型没改成，规则本来就不认这一块：不动。
    Unchanged,
    /// 请求失败：不动，不缓存，下次再试。
    RequestFailed,
}

impl Status {
    const ALL: [Self; 8] = [
        Self::Rules, Self::NotAsked, Self::Model, Self::NotToc, Self::RulesFallback, Self::KeepOriginal, Self::Unchanged,
        Self::RequestFailed,
    ];

    pub fn name(self) -> &'static str {
        match self {
            Self::Rules => "rules",
            Self::NotAsked => "not_asked",
            Self::Model => "model",
            Self::NotToc => "not_toc",
            Self::RulesFallback => "rules_fallback",
            Self::KeepOriginal => "keep_original",
            Self::Unchanged => "unchanged",
            Self::RequestFailed => "request_failed",
        }
    }
}

/// 要对文档做什么。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Effect {
    None,
    /// 按草稿重建这一页的条目。
    Rebuild,
    /// 整页保留原文。
    KeepPage,
}

impl Effect {
    const ALL: [Self; 3] = [Self::None, Self::Rebuild, Self::KeepPage];

    pub fn name(self) -> &'static str {
        match self {
            Self::None => "none",
            Self::Rebuild => "rebuild",
            Self::KeepPage => "keep_page",
        }
    }
}

#[derive(Clone, Debug)]
pub struct PageOutcome {
    pub page_index: i64,
    pub status: Status,
    pub signals: Vec<String>,
    /// 最后用的草稿：模型改过的，或者规则草稿。
    pub draft: PageDraft,
    pub effect: Effect,
    pub rounds: usize,
    pub requests: usize,
    pub usage: Object,
    /// 最后一轮没过的检查。
    pub problems: Vec<Value>,
    pub action_errors: Vec<String>,
    pub give_up: String,
    pub error: String,
}

impl PageOutcome {
    pub fn to_json(&self) -> Object {
        let mut out = Object::new();
        out.insert("page_index", self.page_index);
        out.insert("status", self.status.name());
        out.insert("effect", self.effect.name());
        out.insert("signals", strings(&self.signals));
        out.insert("rounds", self.rounds);
        out.insert("requests", self.requests);
        out.insert("usage", self.usage.clone());
        if !self.problems.is_empty() {
            out.insert("problems", self.problems.clone());
        }
        if !self.action_errors.is_empty() {
            out.insert("action_errors", strings(&self.action_errors[..self.action_errors.len().min(20)]));
        }
        if !self.give_up.is_empty() {
            out.insert("give_up", &*self.give_up);
        }
        if !self.error.is_empty() {
            out.insert("error", &*self.error);
        }
        out.insert("draft", self.draft.to_json());
        out
    }

    /// 从缓存里读回来。
    pub fn from_json(record: &Value) -> py::Result<Self> {
        let named = |key: &str| py::Error::value(format!("unknown {key}: {}", py::repr(&record[key])));
        let count = |key: &str| Ok::<_, py::Error>(py::int_or(record.field(key)?, 0)?.as_i64().and_then(|n| n.try_into().ok()).unwrap_or(0));
        let texts = |key: &str| Ok::<_, py::Error>(record.children(key)?.iter().map(|text| py::str(text).into_owned()).collect());
        let (status, effect) = (record.text("status")?, record.text("effect")?);
        Ok(Self {
            page_index: py::int_or(&record["page_index"], 0)?.as_i64().unwrap_or(0),
            status: Status::ALL.into_iter().find(|one| one.name() == status).ok_or_else(|| named("status"))?,
            signals: texts("signals")?,
            draft: PageDraft::from_json(record.child("draft")?)?,
            effect: Effect::ALL.into_iter().find(|one| one.name() == effect).ok_or_else(|| named("effect"))?,
            rounds: count("rounds")?,
            requests: count("requests")?,
            usage: py::dict(record.child("usage")?)?,
            problems: record.children("problems")?.into_owned(),
            action_errors: texts("action_errors")?,
            give_up: record.text("give_up")?.into_owned(),
            error: record.text("error")?.into_owned(),
        })
    }

    /// 模型没改成。
    fn fall_back(mut self, base: PageDraft) -> Self {
        (self.status, self.effect) = if !base.accepted {
            (Status::Unchanged, Effect::None)
        } else if checks::check_draft(&base, &base).is_empty() {
            (Status::RulesFallback, Effect::None)
        } else {
            (Status::KeepOriginal, Effect::KeepPage)
        };
        self.draft = base;
        self
    }
}

fn strings(texts: &[String]) -> Value {
    texts.iter().map(|text| &**text).collect()
}

/// 给模型看的草稿：每个视觉行的片段（字、x、字号、粗斜体、角色、归哪条）和条目。
fn page_view(draft: &PageDraft, signals: &[String]) -> Value {
    let mut lines: BTreeMap<i64, Vec<Value>> = BTreeMap::new();
    for part in &draft.fragments {
        let mut row = Object::new();
        row.insert("id", &*part.id);
        row.insert("t", &*part.text);
        row.insert("x", py::round(part.bbox[0], 1));
        row.insert("s", py::round(part.size, 1));
        row.insert("role", &*part.role);
        if part.bold {
            row.insert("b", 1);
        }
        if part.italic {
            row.insert("i", 1);
        }
        if let Some(entry) = draft.entries.iter().find(|entry| entry.fragments.contains(&part.id)) {
            row.insert("e", &*entry.id);
        }
        lines.entry(part.line).or_default().push(row.into());
    }
    let entry = |entry: &DraftEntry| {
        let mut row = Object::new();
        row.insert("id", &*entry.id);
        row.insert("level", entry.level);
        row.insert("title", draft.role_text(entry, "title"));
        let page = draft.role_text(entry, "page");
        if !page.is_empty() {
            row.insert("page", page);
        }
        if !entry.keep.is_empty() {
            row.insert("keep", &*entry.keep);
        }
        if entry.continues_prev_page {
            row.insert("continues_prev_page", true);
        }
        row
    };
    let reason = if draft.reason.is_empty() { "unknown" } else { &draft.reason };
    let hint = |signal: &String| signals::HINTS.iter().find(|(code, _)| code == signal).map(|(_, hint)| *hint);
    object! {
        "page" => draft.page_index + 1,
        "rules" => if draft.accepted { "accepted".to_owned() } else { format!("rejected: {reason}") },
        "text_layer" => &*draft.text_layer,
        "boxes" => &*draft.box_source,
        "signals" => strings(signals),
        "hints" => signals.iter().filter_map(hint).collect::<Value>(),
        "lines" => lines.into_iter().map(|(line, parts)| object! { "line" => line, "frags" => parts }).collect::<Value>(),
        "entries" => draft.entries.iter().map(entry).collect::<Value>(),
    }
}

/// 除了条目号，改没改。
fn is_same(a: &PageDraft, b: &PageDraft) -> bool {
    fn shape(entry: &DraftEntry) -> (&[String], i64, &str, bool) {
        (&entry.fragments, entry.level, &entry.keep, entry.continues_prev_page)
    }
    let roles = |draft: &PageDraft| draft.fragments.iter().map(|part| part.role.clone()).collect::<Vec<_>>();
    roles(a) == roles(b) && a.entries.iter().map(shape).eq(b.entries.iter().map(shape))
}

/// 认一页。`chat` 不给就照规则草稿，不发请求。`image` 是截图的消息片段（`{"type": "image_url", …}`），没有就只发文字。
pub fn resolve_page(draft: &PageDraft, signals: Vec<String>, chat: Option<&Chat>, image: Option<Value>) -> PageOutcome {
    let mut out = PageOutcome {
        page_index: draft.page_index,
        status: if signals.is_empty() { Status::Rules } else { Status::NotAsked },
        signals,
        draft: draft.clone(),
        effect: Effect::None,
        rounds: 0,
        requests: 0,
        usage: Object::new(),
        problems: Vec::new(),
        action_errors: Vec::new(),
        give_up: String::new(),
        error: String::new(),
    };
    let Some(chat) = chat else { return out };
    match ask(draft, chat, image, &mut out) {
        Ok(true) => out,
        Ok(false) => out.fall_back(draft.clone()),
        Err(error) => {
            out.status = Status::RequestFailed;
            out.error = describe(&error);
            out
        }
    }
}

/// 问模型，改成了是 `true`。
fn ask(base: &PageDraft, chat: &Chat, image: Option<Value>, out: &mut PageOutcome) -> py::Result<bool> {
    let mut working = base.clone();
    let user = with_image(image, dumps(&page_view(&working, &out.signals)));
    let mut talk = Talk::new(chat, "toc_context", include_str!("../../assets/toc_context_system.txt"), user);
    for round in 1..=MAX_ROUNDS {
        out.rounds += 1;
        out.requests += 1;
        let content = talk.ask(&mut out.usage)?;
        let actions = list_in(&content, "actions");
        let is_last = round == MAX_ROUNDS;
        if let Some(actions) = &actions {
            let applied = tools::apply_actions(&mut working, actions)?;
            if applied.not_toc {
                out.status = Status::NotToc;
                out.effect = if base.accepted { Effect::KeepPage } else { Effect::None };
                out.draft.not_toc = true;
                return Ok(true);
            }
            if !applied.give_up.is_empty() {
                out.give_up = applied.give_up;
                return Ok(false);
            }
            out.action_errors = applied.errors;
            out.problems = checks::check_draft(&working, base);
            if out.problems.is_empty() && (out.action_errors.is_empty() || is_last) {
                out.status = Status::Model;
                // 规则不认的块按模型的拆开；扫描件的页照样重建一遍，条目上记下文字层（原位替换要在图上盖底色）
                let is_rebuilt = !is_same(&working, base) || !base.accepted || base.text_layer != TEXT_LAYER_VISIBLE;
                out.effect = if is_rebuilt { Effect::Rebuild } else { Effect::None };
                out.draft = working;
                return Ok(true);
            }
        } else {
            out.action_errors = vec!["回的不是 {\"actions\": [...]} 这样的 JSON".into()];
            out.problems = Vec::new();
        }
        if !is_last {
            let retry = object! {
                "problems" => out.problems.clone(),
                "action_errors" => strings(&out.action_errors),
                "now" => page_view(&working, &out.signals),
            };
            talk.send_back(content, "没过检查，接着改（在现在的草稿上改，只回 actions）：", &retry);
        }
    }
    Ok(false)
}
