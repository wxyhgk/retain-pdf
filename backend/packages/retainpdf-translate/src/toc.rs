//! 目录、符号表的定译：开翻时在另一个线程里一次翻完，对到正文里同名的标题上，见了定译的块不再发请求。
//!
//! 条目是归一化时按文字层拆出来的块；带公式的不碰（定译是纯文字，会把公式弄丢），照普通翻译。结果存在译文目录里，
//! 输入一样就直接用上次的，续跑不再花钱。
use crate::chat::Chat;
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_model_client::{Client, Result};
use retainpdf_model_wire::extend;
use retainpdf_py::hash::sha256_hex;
use retainpdf_py::{self as py, prefix, read_json, squeeze, str_or_empty, strip, truthy, Py};
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_stage_base::log;
use retainpdf_toc_agent::{
    translate_symbols, translate_toc, GlossaryTerm, Heading, Outcome, Reply, Status, SymbolEntry, TocEntry, SYMBOL_PROMPT_VERSION,
    TOC_PROMPT_VERSION,
};
use retainpdf_translation_core::terms::GlossaryEntry;
use retainpdf_translation_workflow::engine::Endpoint;
use std::path::Path;

/// 要翻的：条目，和要跟着用同一个译名的正文标题。
pub fn collect(document: &Value, skips_titles: bool) -> py::Result<(Vec<TocEntry>, Vec<Heading>)> {
    let (mut entries, mut headings) = (Vec::new(), Vec::new());
    for_each_block(document, |block, text| {
        let id = block.text("block_id")?.into_owned();
        match &*block.text("structure_role")? {
            "toc_entry" => {
                // 章号单放着，不让模型翻
                let number = strip(&str_or_empty(&block["metadata"]["toc_entry_number"])).to_owned();
                let title = strip(text.strip_prefix(&*number).unwrap_or(text)).to_owned();
                let level = py::int_or(&block["metadata"]["toc_entry_level"], 1)?.as_i64().unwrap_or(1);
                if !title.is_empty() {
                    entries.push(TocEntry { id, title, number, level });
                }
            }
            // 章标题有时被识别成书名；真的书名对不上目录条目，不会误配
            "heading" | "document_title" if !skips_titles => headings.push(Heading { id, text: text.into() }),
            _ => {}
        }
        Ok(())
    })?;
    Ok((entries, headings))
}

/// 组名（Greek、Subscript）也在里面。
pub fn collect_symbols(document: &Value) -> py::Result<Vec<SymbolEntry>> {
    let mut entries = Vec::new();
    for_each_block(document, |block, text| {
        if block.text("structure_role")? != "symbol_entry" {
            return Ok(());
        }
        let field = |key: &str| str_or_empty(&block["metadata"][key]).into_owned();
        let own = squeeze(&field("symbol_entry_description"));
        let description = if own.is_empty() { text.to_owned() } else { own };
        let id = block.text("block_id")?.into_owned();
        entries.push(SymbolEntry { id, description, symbol: field("symbol_entry_symbol"), unit: field("symbol_entry_unit") });
        Ok(())
    })?;
    Ok(entries)
}

/// 每个要翻、不带公式的块和它的字。
fn for_each_block(document: &Value, mut visit: impl FnMut(&Value, &str) -> py::Result<()>) -> py::Result<()> {
    for page in document.children("pages")?.iter() {
        for block in page.children("blocks")?.iter().filter(|block| block.as_object().is_some()) {
            let content = &block["content"]["text"];
            let text = squeeze(&str_or_empty(if truthy(content) { content } else { &block["text"] }));
            let is_kept = block["policy"].get("translate").is_some_and(|translate| !truthy(translate));
            let has_formula = ["$", "\\(", "\\["].iter().any(|marker| text.contains(marker));
            if !is_kept && !text.is_empty() && !has_formula {
                visit(block, &text)?;
            }
        }
    }
    Ok(())
}

pub struct Fixing<'a> {
    pub client: &'a Client,
    pub endpoint: &'a Endpoint,
    pub output_dir: &'a Path,
    pub glossary: &'a [GlossaryEntry],
    pub skips_titles: bool,
}

/// 块号 → 定译。目录、符号表各自出错互不连累，两样都错才报错。
pub fn fix(document: &Value, how: &Fixing) -> Result<Object> {
    let chat = Chat::new(how.client, how.endpoint, "toc", |purpose| match purpose {
        "symbol_translate" => "toc-translate-symbols",
        _ => "toc-translate",
    });
    let glossary: Vec<_> = how
        .glossary
        .iter()
        .map(|entry| GlossaryTerm { source: strip(&entry.source).into(), target: strip(&entry.target).into() })
        .filter(|term| !term.source.is_empty() && !term.target.is_empty())
        .collect();
    let mut fixed = Object::new();
    let mut failures = Vec::new();
    for (name, done) in [("toc", fix_toc(document, how, &glossary, &chat)), ("symbols", fix_symbols(document, how, &glossary, &chat))] {
        match done {
            Ok(done) => extend(&mut fixed, &done),
            Err(error) => {
                log!("{}", prefix(&format!("{name} agent: failed ({}: {error})", error.kind), 500));
                failures.push(error);
            }
        }
    }
    if failures.len() == 2 {
        return Err(failures.swap_remove(0).into());
    }
    Ok(fixed)
}

/// 一种定译：结果存哪，日志、文件里叫什么。
struct Kind {
    file: &'static str,
    schema: &'static str,
    label: &'static str,
}

fn fix_toc(document: &Value, how: &Fixing, glossary: &[GlossaryTerm], chat: &Chat) -> py::Result<Object> {
    let (entries, headings) = collect(document, how.skips_titles)?;
    let listed = entries.iter().map(|it| array![&*it.id, &*it.number, it.level, &*it.title]).collect::<Value>();
    let input = object! {
        "prompt_version" => TOC_PROMPT_VERSION,
        "entries" => listed,
        "headings" => headings.iter().map(|it| array![&*it.id, &*it.text]).collect::<Value>(),
    };
    let kind = Kind { file: "toc-agent.v1.json", schema: "toc_agent_result_v1", label: "toc agent" };
    cached(kind, how, entries.len(), input, glossary, || {
        let done = translate_toc(&entries, &headings, glossary, &reply(chat));
        let counts = format!("titles={} rejected={} headings={}", done.titles.len(), done.rejected.len(), done.matched_headings);
        (named(done, chat), counts)
    })
}

fn fix_symbols(document: &Value, how: &Fixing, glossary: &[GlossaryTerm], chat: &Chat) -> py::Result<Object> {
    let entries = collect_symbols(document)?;
    let listed = entries.iter().map(|it| array![&*it.id, &*it.symbol, &*it.description, &*it.unit]).collect::<Value>();
    let input = object! { "prompt_version" => SYMBOL_PROMPT_VERSION, "entries" => listed };
    let kind = Kind { file: "symbol-agent.v1.json", schema: "symbol_agent_result_v1", label: "symbol agent" };
    cached(kind, how, entries.len(), input, glossary, || {
        let done = translate_symbols(&entries, glossary, &reply(chat));
        let counts = format!("descriptions={} rejected={}", done.titles.len(), done.rejected.len());
        (named(done, chat), counts)
    })
}

fn reply<'a>(chat: &'a Chat) -> impl Fn(&Value, &str) -> py::Result<Reply> + 'a {
    |messages, purpose| chat.ask(messages, purpose).map(|(content, usage)| Reply { content, usage })
}

/// 结果里写的失败原因用请求本来的类名。
fn named(mut done: Outcome, chat: &Chat) -> Outcome {
    if let Some(failure) = chat.last_failure().filter(|_| done.status == Status::RequestFailed) {
        done.error = prefix(&failure, 500).into();
    }
    done
}

/// 输入一样就用上次的结果；请求失败的不算，下次再试。没有条目时什么都不做。
fn cached(
    kind: Kind, how: &Fixing, count: usize, mut input: Value, glossary: &[GlossaryTerm], translate: impl FnOnce() -> (Outcome, String),
) -> py::Result<Object> {
    if count == 0 {
        return Ok(Object::new());
    }
    input.set("model", object! { "model" => &*how.endpoint.model, "base_url" => &*how.endpoint.base_url })?;
    input.set("glossary", glossary.iter().map(|it| array![&*it.source, &*it.target]).collect::<Value>())?;
    let digest = sha256_hex(to_string(&input, &Style { sort_keys: true, ..Style::utf8(None) }).as_bytes());
    let path = how.output_dir.join(kind.file);
    let is_same = |saved: &Value| saved["input_sha256"].as_str() == Some(&digest) && saved["status"].as_str() != Some("request_failed");
    if let Some(saved) = read_json(&path).ok().filter(is_same) {
        let fixed = py::dict(saved.child("fixed_translations")?)?;
        log!("{}: reuse {} fixed translations", kind.label, fixed.len());
        return Ok(fixed);
    }
    let (done, counts) = translate();
    let mut record = object! { "schema" => kind.schema, "input_sha256" => digest, "entries" => count };
    for (key, value) in done.to_json().iter() {
        record.set(key, value.clone())?;
    }
    save_json_atomic(&path, &record, Layout::Indent(2), true)?;
    log!("{}: status={} entries={count} {counts} requests={}", kind.label, done.status.name(), done.requests);
    Ok(done.fixed_translations)
}
