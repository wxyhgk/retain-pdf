//! 改一块或一整段的译文：校验 → 改页文件 → 断点前进一代 → 记一条修订。
//!
//! 鉴权、任务在不在跑、重新渲染归后端。校验和翻译时是同一套。落盘的先后和崩溃以后怎么收拾在 `commit.rs`。
mod commit;

use crate::checkpoint::{now, Store};
use retainpdf_blocks::Block;
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{read_json, strip, truthy, Error, Py, Result};
use retainpdf_stage_base::paths::resolve;
use retainpdf_translation_core::item::{is_group_unit_id, should_translate, source_text};
use retainpdf_translation_core::payload::{
    apply_revised_member_text, apply_revised_unit_text, join_unit_text,
    re_protect_restored_formulas, record_translation_diagnostics, split_group_protected_translation,
    translation_unit_member_ids, mark_translation_required,
};
use retainpdf_translation_core::placeholders::placeholder_sequence;
use retainpdf_translation_core::terms::{glossary_from_values, GlossaryEntry};
use retainpdf_translation_core::value::{first, first_text};
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::validation::Reviewer;
use std::collections::{BTreeSet, HashMap};
use std::hash::{BuildHasher, RandomState};
use std::path::Path;

const MAX_TEXT_CHARS: usize = 20000;
const MAX_REASON_CHARS: usize = 2000;

#[derive(Clone, Copy, Debug, Default)]
pub struct Request<'a> {
    pub item_id: &'a str,
    pub translated_text: &'a str,
    /// `user`、`agent`、`refine`。
    pub source: &'a str,
    pub reason: &'a str,
    pub expected_generation: Option<i64>,
    /// 调用方读到的旧译文；给了就先和当前的比，对不上是期间有人改过。
    pub expected_translated_text: Option<&'a str>,
    /// `item` 只改这一块；`unit` 给的是整段（跨栏、跨页的），按各块切开一起写回。
    pub scope: &'a str,
}

/// 没改成。
#[derive(Debug)]
pub enum Failure {
    /// 可以预料的：找不到、有冲突、校验没过。照样是一份给调用方看的结果。
    Refused(Box<Refusal>),
    Failed(Error),
}

#[derive(Debug)]
pub struct Refusal {
    /// `invalid`、`not_found`、`conflict`、`rejected`。
    pub outcome: &'static str,
    pub reason: &'static str,
    pub message: String,
    pub extra: Object,
}

impl Refusal {
    pub fn to_json(&self) -> Object {
        let mut out = Object::new();
        out.insert("outcome", self.outcome);
        out.insert("reason", self.reason);
        out.insert("message", self.message.as_str());
        for (key, value) in self.extra.iter() {
            out.insert(key, value.clone());
        }
        out
    }
}

impl From<Error> for Failure {
    fn from(error: Error) -> Self {
        Self::Failed(error)
    }
}

type Outcome<T> = std::result::Result<T, Failure>;

fn refused(outcome: &'static str, reason: &'static str, message: impl Into<String>) -> Failure {
    refused_with(outcome, reason, message, Object::new())
}

fn refused_with(outcome: &'static str, reason: &'static str, message: impl Into<String>, extra: Object) -> Failure {
    Failure::Refused(Box::new(Refusal { outcome, reason, message: message.into(), extra }))
}

fn conflict(reason: &'static str, message: impl Into<String>) -> Failure {
    refused("conflict", reason, message)
}

/// 改一次，返回结果；和已有的一样时是 `unchanged`，什么都不写。
///
/// 写盘的每一步都问一下 `is_stopped`（收到了停止信号），是就全部退回、报错。
pub fn revise_translation_item(job_root: &Path, request: &Request, is_stopped: &dyn Fn() -> bool) -> Outcome<Value> {
    let request = checked(request)?;
    let job_root = resolve(job_root);
    let store = Store::acquire(&job_root.join("translated")).map_err(|error| match error.kind {
        "RuntimeError" => conflict("checkpoint_locked", error.message),
        _ => error.into(),
    })?;
    let publication = commit::load_publication(&store, request.expected_generation)?;
    if let Some(expected) = request.expected_translated_text {
        check_expected_text(&publication.book, &request, expected)?;
    }
    let is_unit = request.scope == "unit";
    let glossary = job_glossary(&job_root)?;
    let mut prepared = prepare(&publication.book, &request, &glossary, is_unit)?;
    let edits = &prepared.edits;
    let item = &edits[0];
    let item_view = object! {
        "item_id" => request.item_id,
        "page_idx" => item.page,
        "translation_unit_id" => &*prepared.after(item).text("translation_unit_id")?,
        "unit_source_text" => source_text(item.before)?,
        "translated_text" => &*prepared.after(item).text("translated_text")?,
        "protected_translated_text" => prepared.new_text.as_str(),
        "final_status" => &*prepared.after(item).text("final_status")?,
    };
    let status_changed =
        |edit: &Edit| Ok::<_, Error>(edit.before.text("final_status")? != prepared.after(edit).text("final_status")?);
    // 整段写回时别的块也改了：每块各记一条，各自的修改历史里都看得到。
    let mut revised = Vec::new();
    if member_text(item.before)? != prepared.new_text || status_changed(item)? {
        revised.push(0);
    }
    for (at, edit) in edits.iter().enumerate().skip(1).filter(|_| is_unit) {
        if member_text(edit.before)? != member_text(prepared.after(edit))? || status_changed(edit)? {
            revised.push(at);
        }
    }
    if revised.is_empty() {
        return Ok(object! {
            "outcome" => "unchanged",
            "changed" => false,
            "item" => item_view,
            "generation" => publication.generation,
            "validation" => prepared.validation,
            "revision" => Value::Null,
            "page_hashes" => Object::new(),
        });
    }
    // 指定的那一块自己没变也记，排在最前。
    if revised[0] != 0 {
        revised.insert(0, 0);
    }

    let kinds: BTreeSet<&str> = prepared.validation["issues"].as_array().unwrap_or_default().iter().filter_map(|issue| issue["kind"].as_str()).collect();
    let mut records = Vec::new();
    for at in revised {
        let edit = &prepared.edits[at];
        let id = revision_id();
        let new_text = if at == 0 { prepared.new_text.clone() } else { member_text(prepared.after(edit))? };
        records.push(object! {
            "schema" => "translation_revision_v1",
            "schema_version" => 1,
            "revision_id" => id.as_str(),
            "item_id" => &*edit.before.text("item_id")?,
            "page_idx" => edit.page,
            "translation_unit_id" => item_view["translation_unit_id"].clone(),
            "ts" => now(),
            "source" => request.source,
            "reason" => request.reason,
            "previous_text" => member_text(edit.before)?,
            "new_text" => new_text,
            "previous_final_status" => &*edit.before.text("final_status")?,
            "validation" => object! {
                "passed" => prepared.validation["passed"].clone(),
                "error_count" => prepared.validation["error_count"].clone(),
                "warning_count" => prepared.validation["warning_count"].clone(),
                "issue_kinds" => kinds.iter().copied().collect::<Value>(),
            },
        });
        let updates = [("manual_revision_id", id.as_str()), ("manual_revision_source", request.source)];
        let item = block(&mut prepared.pages, edit.page, edit.at);
        record_translation_diagnostics(item, "manual_revision", &updates.into_iter().collect())?;
    }
    let (validation, pages) = (prepared.validation, prepared.pages);
    let (generation, record) = publication.commit(&store, pages, records, is_stopped)?;
    Ok(object! {
        "outcome" => "committed",
        "changed" => true,
        "item" => item_view,
        "generation" => generation,
        "validation" => validation,
        "revision" => record.clone(),
        "page_hashes" => record["page_hashes"].clone(),
    })
}

/// 改了会是什么样，不写盘。
pub struct Preview {
    /// 这一段的各块，自己排在最前。
    pub unit_ids: Vec<String>,
    /// 改过的页。
    pub pages: Pages,
}

/// 先看看改了是什么样，走的是写回时同一段代码、同一套校验。精修用它查改完有没有新的问题。
pub fn preview_revision(job_root: &Path, book: &Pages, item_id: &str, translated_text: &str) -> Outcome<Preview> {
    let request = checked(&Request { item_id, translated_text, source: "refine", scope: "item", ..Default::default() })?;
    let prepared = prepare(book, &request, &job_glossary(job_root)?, false)?;
    let ids = prepared.edits.iter().map(|edit| Ok(edit.before.text("item_id")?.into_owned()));
    let unit_ids = ids.collect::<Result<_>>()?;
    Ok(Preview { unit_ids, pages: prepared.pages })
}

/// 整段译文切成各块的 `(块号, 译文)`，和按 `unit` 写回时一样；单块的就是它自己。
pub fn split_unit_translation(book: &Pages, item_id: &str, unit_text: &str) -> Outcome<Vec<(String, String)>> {
    let members = unit_members(book, find_item(book, item_id)?.2)?;
    if members.is_empty() {
        return Ok(vec![(item_id.into(), unit_text.into())]);
    }
    let members: Vec<_> = members.into_iter().map(|(_, _, item)| item).collect();
    let mut out = Vec::new();
    for (at, text) in split_unit_text(&members, unit_text)? {
        out.push((members[at].text("item_id")?.into_owned(), text));
    }
    Ok(out)
}

fn checked<'a>(request: &Request<'a>) -> Outcome<Request<'a>> {
    let invalid = |reason, message: String| Err(refused("invalid", reason, message));
    if !["user", "agent", "refine"].contains(&request.source) {
        return invalid("invalid_source", "source must be one of user, agent, refine".into());
    }
    if !["item", "unit"].contains(&request.scope) {
        return invalid("invalid_scope", "scope must be one of item, unit".into());
    }
    if request.translated_text.chars().count() > MAX_TEXT_CHARS {
        return invalid("text_too_long", format!("translated_text exceeds {MAX_TEXT_CHARS} characters"));
    }
    let reason = strip(request.reason);
    if reason.chars().count() > MAX_REASON_CHARS {
        return invalid("reason_too_long", format!("reason exceeds {MAX_REASON_CHARS} characters"));
    }
    if request.expected_translated_text.is_some_and(|text| text.chars().count() > MAX_TEXT_CHARS) {
        let message = format!("expected_translated_text exceeds {MAX_TEXT_CHARS} characters");
        return invalid("expected_text_too_long", message);
    }
    Ok(Request { item_id: strip(request.item_id), translated_text: strip(request.translated_text), reason, ..*request })
}

/// 建任务时带的术语表；读不到就当没有。
fn job_glossary(job_root: &Path) -> Result<Vec<GlossaryEntry>> {
    let spec = read_json(&job_root.join("specs/translate.spec.json")).unwrap_or_default();
    Ok(glossary_from_values(spec["params"]["glossary_entries"].as_array().unwrap_or_default()))
}

// ── 找块 ────────────────────────────────────────────────────────────────────

/// 页、第几块、内容。
type Place<'a> = (i64, usize, &'a Value);

fn places(book: &Pages) -> impl Iterator<Item = Place<'_>> {
    book.iter().flat_map(|(page, items)| items.iter().enumerate().map(|(at, item)| (*page, at, item)))
}

fn find_item<'a>(book: &'a Pages, item_id: &str) -> Outcome<Place<'a>> {
    for place in places(book) {
        if place.2.text("item_id")? == item_id {
            return Ok(place);
        }
    }
    Err(refused("not_found", "item_not_found", format!("translation item not found: {item_id}")))
}

/// 和它一段的各块，按段里的先后；单块的是空的。
fn unit_members<'a>(book: &'a Pages, item: &Value) -> Outcome<Vec<Place<'a>>> {
    let unit_id = item.text("translation_unit_id")?;
    let ids = translation_unit_member_ids(item)?;
    if !is_group_unit_id(&unit_id) || ids.len() <= 1 {
        return Ok(Vec::new());
    }
    let mut by_id = HashMap::new();
    for place in places(book) {
        if place.2.text("translation_unit_id")? == unit_id {
            by_id.insert(place.2.text("item_id")?, place);
        }
    }
    let members: Option<Vec<_>> = ids.iter().map(|id| by_id.get(&**id).copied()).collect();
    members.ok_or_else(|| {
        let message = format!("Translation group {unit_id} has members outside the committed pages");
        conflict("group_members_missing", message)
    })
}

// ── 译文 ────────────────────────────────────────────────────────────────────

fn member_text(item: &Value) -> Result<String> {
    first_text(item, &["protected_translated_text", "translated_text"])
}

/// 调用方读到的旧译文和当前的对不对得上。不看空白；展示的写法、带占位符的写法都认。
fn check_expected_text(book: &Pages, request: &Request, expected: &str) -> Outcome<()> {
    let item = find_item(book, request.item_id)?.2;
    let (stored, shown) = if request.scope == "unit" && !unit_members(book, item)?.is_empty() {
        let keys = ["translation_unit_translated_text", "translation_unit_protected_translated_text"];
        (first_text(item, &keys[1..])?, first_text(item, &keys)?)
    } else {
        (member_text(item)?, first_text(item, &["translated_text", "protected_translated_text"])?)
    };
    let squeezed = |text: &str| text.chars().filter(|char| !retainpdf_py::is_space(*char)).collect::<String>();
    let current = [squeezed(&stored), squeezed(&shown)];
    if current.contains(&squeezed(expected)) || current.contains(&squeezed(&protected_form(item, expected)?)) {
        return Ok(());
    }
    let message = "Translation changed since it was read; re-read the current text before revising";
    let extra = [("current_translated_text", shown)].into_iter().collect();
    Err(refused_with("conflict", "text_mismatch", message, extra))
}

/// 改的人拿到的多半是展示用的译文。原文带占位符、给的译文里一个都没有时，按公式表把公式换回占位符。
fn protected_form(item: &Value, text: &str) -> Result<String> {
    if placeholder_sequence(&source_text(item)?)?.is_empty() || !placeholder_sequence(text)?.is_empty() {
        return Ok(text.into());
    }
    let formulas = first(item, &["formula_map", "translation_unit_formula_map"])?;
    if truthy(formulas) { re_protect_restored_formulas(text, formulas) } else { Ok(text.into()) }
}

/// 整段译文按各块切开：（第几块，它那一段）。不翻的块不分。
fn split_unit_text(members: &[&Value], text: &str) -> Result<Vec<(usize, String)>> {
    let mut active = Vec::new();
    for (at, member) in members.iter().enumerate() {
        if should_translate(member)? {
            active.push(at);
        }
    }
    let items: Vec<_> = active.iter().map(|at| members[*at]).collect();
    Ok(active.into_iter().zip(split_group_protected_translation(text, &items)?).collect())
}

fn block(pages: &mut Pages, page: i64, at: usize) -> &mut Value {
    &mut pages.get_mut(&page).expect("改到的页都拷了")[at]
}

struct Edit<'a> {
    page: i64,
    at: usize,
    before: &'a Value,
}

struct Prepared<'a> {
    /// 这一段的各块，要改的那一块排在最前。
    edits: Vec<Edit<'a>>,
    /// 改过的页。
    pages: Pages,
    new_text: String,
    validation: Value,
}

impl Prepared<'_> {
    fn after(&self, edit: &Edit) -> &Value {
        &self.pages[&edit.page][edit.at]
    }
}

/// 在拷出来的页上改好、校验过；没过就一个字节都不写。
fn prepare<'a>(
    book: &'a Pages, request: &Request, glossary: &[GlossaryEntry], is_unit: bool,
) -> Outcome<Prepared<'a>> {
    let target = find_item(book, request.item_id)?;
    let (page, at, item) = target;
    let is_kept = !should_translate(item)?;
    // 保留原文的文字块（标题、人名……）用户可以自己写译文；公式、图、表、代码谁都不行，精修和 AI 照旧不碰
    if is_kept && !(request.source == "user" && Block::of(item)?.is_textual()) {
        let message = "This block is kept as original by translation policy and cannot be revised";
        let extra = [("validation", summary(Vec::new(), 0))].into_iter().collect();
        return Err(refused_with("rejected", "item_not_translatable", message, extra));
    }
    let members = unit_members(book, item)?;
    let mut new_text = protected_form(item, request.translated_text)?;
    let mut pages = Pages::new();
    for page in members.iter().map(|member| member.0).chain([page]) {
        pages.entry(page).or_insert_with(|| book[&page].clone());
    }
    if is_kept {
        mark_translation_required(block(&mut pages, page, at), "")?;
    }
    let reviewed_text;
    if members.is_empty() {
        apply_revised_member_text(block(&mut pages, page, at), &new_text, true)?;
        reviewed_text = new_text.clone();
    } else {
        if is_unit {
            let items: Vec<_> = members.iter().map(|member| member.2).collect();
            for (member, text) in split_unit_text(&items, &new_text)? {
                let (page, at, _) = members[member];
                apply_revised_member_text(block(&mut pages, page, at), &text, false)?;
            }
            reviewed_text = new_text;
        } else {
            apply_revised_member_text(block(&mut pages, page, at), &new_text, false)?;
            let texts: Result<Vec<_>> =
                members.iter().map(|&(page, at, _)| Ok(pages[&page][at].text("protected_translated_text")?.into_owned())).collect();
            reviewed_text = join_unit_text(&texts?);
        }
        for &(page, at, _) in &members {
            apply_revised_unit_text(block(&mut pages, page, at), &reviewed_text)?;
        }
        new_text = pages[&page][at].text("protected_translated_text")?.into_owned();
    }
    let answer = object! { "decision" => "translate", "translated_text" => reviewed_text };
    let issues = Reviewer::new(glossary).review(&pages[&page][at], &answer)?;
    let errors: Vec<_> = issues.iter().filter(|issue| issue.is_error()).collect();
    let validation = summary(issues.iter().map(|issue| issue.to_json().into()).collect(), errors.len());
    if !errors.is_empty() {
        let kinds: BTreeSet<_> = errors.iter().map(|issue| issue.kind).collect();
        let kinds: Vec<_> = kinds.into_iter().collect();
        let message = format!("Revised translation failed validation: {}", kinds.join(", "));
        let extra = [("validation", validation)].into_iter().collect();
        return Err(refused_with("rejected", "validation_failed", message, extra));
    }
    let others = members.into_iter().filter(|member| (member.0, member.1) != (page, at));
    let edits = std::iter::once(target).chain(others).map(|(page, at, before)| Edit { page, at, before }).collect();
    Ok(Prepared { edits, pages, new_text, validation })
}

fn summary(issues: Vec<Value>, errors: usize) -> Value {
    object! {
        "passed" => errors == 0,
        "error_count" => errors as i64,
        "warning_count" => (issues.len() - errors) as i64,
        "issues" => issues,
    }
}

/// 随机编号。标准库没有随机数；`RandomState` 的种子是系统给的。
fn revision_id() -> String {
    let random = || RandomState::new().hash_one(());
    format!("rev-{:016x}{:016x}", random(), random())
}
