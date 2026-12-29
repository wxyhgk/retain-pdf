//! 按名字调这个包的函数，`tests/python_cases.rs` 用它的分发。直接运行时标准输入每行 `[函数组, 参数…]`，每行回结果；报错回 `{"error": [类型, 文字]}`。
//! 第一个命令行参数是放临时文件的目录。
use retainpdf_blocks::items::extract_text_items;
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_py::{path_text, Error, Py, Result};
use retainpdf_translation_core::artifacts::{self, DispatchGate, Outcome, RequestJournal, RequestResult, RunDiagnostics, RunSettings};
use retainpdf_translation_core::context::{build_item_context, sanitize_prompt_context_text};
use retainpdf_translation_core::orchestration::{
    annotate_abstract_translation_groups, annotate_payload_layout_zones, finalize_orchestration_metadata,
    refresh_pages_and_collect_changed,
};
use retainpdf_translation_core::payload::{self, Pending};
use retainpdf_translation_core::terms::{build_terms_guidance, glossary_from_values, matched_glossary_entries, parse_glossary_json, Level};
use retainpdf_translation_core::{engine, item, ocr, placeholders, provider, text_rules, user_instructions, Pages};
use std::io::{self, BufRead, Write};
use std::path::Path;
use std::sync::Arc;

fn result<T: Into<Value>>(value: Result<T>) -> Value {
    value.map_or_else(|Error { kind, message }| object! { "error" => array![kind, message] }, Into::into)
}

fn list(value: &Value) -> Vec<Value> {
    value.as_array().unwrap_or_default().to_vec()
}

fn pages(value: &Value) -> Pages {
    list(value).iter().map(|page| (page[0].as_i64().unwrap_or(0), list(&page[1]))).collect()
}

fn text(value: &Value) -> &str {
    value.as_str().unwrap_or_default()
}

fn on_item(it: &Value) -> Value {
    let diagnostics = &it["translation_diagnostics"];
    let mut kept = it.clone();
    let mut skipped = it.clone();
    let mut detached = it.clone();
    let mut diagnosed = it.clone();
    let updates: Object = [("final_status", Value::from("failed")), ("retry", 2.into())].into_iter().collect();
    array![
        result(item::source_text(it)), result(item::is_isolated_single_unit(it)), result(item::fixed_translation(it)),
        result(item::is_standalone_number(it)), result(item::is_aggregate_geometry_member(it)),
        result(payload::translation_item_fingerprint(it)), result(payload::effective_translation_unit_id(it)),
        result(payload::existing_group_unit_id(it)), result(payload::translation_unit_member_ids(it)),
        result(payload::is_aggregate_geometry_group_unit(it)), result(text_rules::looks_like_hard_nontranslatable_metadata(it)),
        result(text_rules::structure_style_hint(it)), result(artifacts::translation_artifact_text(it)),
        result(artifacts::has_repaired_translation_artifact(it, diagnostics)), result(artifacts::is_allowed_untranslated(it, diagnostics)),
        result(artifacts::item_final_status(it, diagnostics)), result(artifacts::is_blocking_untranslated(it, diagnostics)),
        result(payload::preserve_source_as_translation(&mut kept).map(|()| kept)),
        result(payload::mark_policy_skip(&mut skipped, " skip_x ", "why").map(|()| skipped)),
        result(payload::apply_detached_member_text(&mut detached).map(|()| detached)),
        result(payload::record_translation_diagnostics(&mut diagnosed, "retry", &updates)
            .and_then(|()| payload::set_final_status(&mut diagnosed, "failed"))
            .and_then(|()| payload::set_final_status(&mut diagnosed, "odd"))
            .map(|()| diagnosed)),
        result(context(it)),
    ]
}

fn context(it: &Value) -> Result<Value> {
    let context = build_item_context(it, 3, None)?;
    Ok(array![
        result(context.as_batch_payload()), context.as_classification_record(), context.scoped_terms_guidance.as_str(), context.is_reference,
        context.is_title, context.page_idx, context.math_mode.as_str(), context.protected_source_text.as_str(),
    ])
}

fn on_text(it: &str) -> Value {
    let metadata = object! { "translation_diagnostics" => object! { "a" => 1 } };
    array![
        result(text_rules::natural_word_count(it).map(|count| count as i64)), result(text_rules::looks_like_url_fragment(it)),
        result(text_rules::looks_like_pure_email_fragment(it)), result(text_rules::looks_like_short_copyright_tail(it)),
        result(text_rules::looks_like_hard_nontranslatable_text(it)), result(text_rules::looks_like_code_literal(it)),
        result(text_rules::looks_like_reference_entry_text(it)), result(placeholders::strip_placeholders(it)),
        result(placeholders::placeholder_sequence(it).map(Value::from_iter)), result(sanitize_prompt_context_text(it)),
        result(payload::salvage_reasoning_leak(it)),
        result(payload::normalize_result_entry(&it.into()).map(|(decision, text)| array![decision, text])),
        result(payload::with_sanitized_translation(it.into(), metadata).map(|(text, metadata)| array![text, metadata])),
        user_instructions::user_instructions_text(it), user_instructions::user_instructions_reminder(it, "日本語"),
        artifacts::infer_stage_from_request_label(it), artifacts::classify_provider_family(it, it),
        provider::is_deepseek_official_endpoint(it), provider::is_deepseek_family_provider(it, it),
        result(parse_glossary_json(it).map(|entries| entries.len() as i64)),
    ]
}

fn terms(entries: &Value, it: &str, existing: &Value) -> Result<Value> {
    let entries = glossary_from_values(&list(entries));
    let matched = matched_glossary_entries(&entries, it, &[Level::Preserve, Level::Canonical, Level::Preferred])?;
    let sources: Value = matched.iter().map(|entry| entry.source.as_str()).collect();
    let (protected, map) = payload::protect_glossary_terms(it, &entries, &list(existing))?;
    let restored = payload::restore_protected_tokens(&protected, &map.clone().into())?;
    Ok(array![sources, build_terms_guidance(matched)?, protected, map, restored])
}

fn pending(payload: &mut [Value], deferred: &Value) -> Result<Value> {
    let deferred = list(deferred).iter().map(|id| text(id).to_owned()).collect();
    Ok(payload::pending_translation_items(payload, &deferred)?
        .into_iter()
        .map(|unit| match unit {
            Pending::Block(index) => index.into(),
            Pending::Group(unit) => unit,
        })
        .collect())
}

fn revise(payload: &mut [Value], it: &str) -> Result<Value> {
    let mut texts = Vec::new();
    for item in payload.iter_mut() {
        payload::apply_revised_member_text(item, it, false)?;
        texts.push(item.text("translated_text")?.into_owned());
        payload::apply_revised_member_text(item, it, true)?;
    }
    let joined = payload::join_unit_text(&texts);
    for item in payload.iter_mut() {
        payload::apply_revised_unit_text(item, &joined)?;
    }
    Ok(payload.to_vec().into())
}

/// 建模板、再读一遍；`existing` 是文件原来的内容。
fn template(dir: &Path, data: &Value, math_mode: &str, existing: &Value) -> Result<Value> {
    let path = dir.join("page-001.json");
    _ = std::fs::remove_file(&path);
    if let Some(existing) = existing.as_str() {
        std::fs::write(&path, existing)?;
    }
    let done = payload::ensure_translation_template(&extract_text_items(data, 0)?, &path, math_mode);
    let loaded = payload::load_translations(&path, true).map(|items| items.len() as i64);
    Ok(array![result(done.map(|()| true)), std::fs::read_to_string(&path).unwrap_or_default(), result(loaded)])
}

fn manifest(dir: &Path, text: &str) -> Result<Value> {
    let path = payload::translation_manifest_path(dir);
    std::fs::write(&path, text)?;
    let paths = payload::load_translation_manifest(dir)?;
    let glossary = [("a", 1)].into_iter().collect();
    payload::write_translation_manifest(dir, &paths, &glossary, &[("status", "partial")].into_iter().collect())?;
    Ok(array![std::fs::read_to_string(&path)?, paths.iter().map(|(page, path)| array![*page, path_text(path)]).collect::<Value>()])
}

fn debug_index(dir: &Path, it: &Pages) -> Result<Value> {
    let path = dir.join("debug.json");
    artifacts::write_translation_debug_index(&path, it)?;
    Ok(std::fs::read_to_string(&path)?.into())
}

/// 按脚本走一遍运行诊断，请求日志接着已有的写。
fn run(dir: &Path, script: &Value, journal: &str) -> Result<Value> {
    let path = dir.join("journal.jsonl");
    std::fs::write(&path, journal)?;
    let journal = RequestJournal::open(&path, "a1", Arc::new(DispatchGate::default()))?;
    let settings = RunSettings { provider_family: "x".into(), model: "m".into(), base_url: "u".into(), workers: 24, batch_size: 4, classify_batch_size: 9 };
    let run = RunDiagnostics::new(settings, Some(journal));
    run.limiter.configure(12, None, script[0][0].as_str() == Some("warm"), None);
    let mut slots = Vec::new();
    for step in list(script) {
        let number = |at: usize| step[at].as_i64().unwrap_or(0) as u64;
        match text(&step[0]) {
            "start" => {
                let id = run.record_request_start(text(&step[1]), text(&step[2]), 30, number(3) as u32);
                run.record_request_dispatch(id, text(&step[4]))?;
            }
            "end" => {
                let status = step[4].as_i64().map(|status| status as u16);
                let end = RequestResult { is_success: step[2] == true.into(), elapsed_ms: number(3), status_code: status, error_class: text(&step[5]) };
                let outcome = [Outcome::Succeeded, Outcome::Rejected].into_iter().find(|outcome| outcome.as_str() == text(&step[6]));
                run.record_request_end(number(1), end, outcome)?;
            }
            "acquire" => slots.push(run.limiter.acquire()),
            "release" => {
                if let Some(slot) = slots.pop() {
                    let status = step[3].as_i64().map(|status| status as u16);
                    run.limiter.release(slot, RequestResult { is_success: step[1] == true.into(), elapsed_ms: number(2), status_code: status, error_class: text(&step[4]) });
                }
            }
            "usage" => run.record_token_usage(&step[1])?,
            "garbled" => run.set_garbled_reconstruction_stats(&step[1])?,
            _ => {}
        }
    }
    run.set_workload(5, 2);
    run.set_http_pool_settings(0, 7);
    run.set_effective_translation_batch_size(3);
    Ok(run.build_summary().into())
}

pub fn call(dir: &Path, request: &Value) -> Value {
    let (a, b, c, d) = (&request[1], &request[2], &request[3], &request[4]);
    let mut items = list(a);
    let mut changed = |edit: &mut dyn FnMut(&mut [Value]) -> Result<Value>| {
        let answer = result(edit(&mut items));
        array![answer, items.clone()]
    };
    match text(&request[0]) {
        "item" => on_item(a),
        "text" => on_text(text(a)),
        "terms" => result(terms(a, text(b), c)),
        "formulas" => array![
            result(payload::protected_map_from_formula_map(a)), result(payload::re_protect_restored_formulas(text(b), a)),
            result(payload::restore_protected_tokens(text(b), a)),
        ],
        "refresh" => changed(&mut |items| Ok(payload::refresh_translation_units(items, b == &true.into())?.into())),
        "pending" => changed(&mut |items| pending(items, b)),
        "map" => changed(&mut |items| payload::apply_translated_text_map(items, b.as_object().unwrap_or(&Object::new())).map(|()| Value::Null)),
        "finalize" => changed(&mut |items| finalize_orchestration_metadata(items).map(|()| Value::Null)),
        "abstracts" => changed(&mut |items| Ok(annotate_abstract_translation_groups(items)?.into())),
        "zones" => changed(&mut |items| annotate_payload_layout_zones(items).map(|layout| array![if layout.is_double { "double" } else { "single" }, layout.split_x])),
        "revise" => changed(&mut |items| revise(items, text(b))),
        "summary" => result(payload::summarize_payload(&items, "p", 3, 4)),
        "split" => result(payload::split_group_protected_translation(text(b), &items.iter().collect::<Vec<_>>())),
        "between" => result(payload::formulas_between(&items, &list(b).iter().filter_map(Value::as_i64).map(|at| at as usize).collect::<Vec<_>>())),
        "template" => result(template(dir, a, text(b), c)),
        "manifest" => result(manifest(dir, text(a))),
        "document" => {
            let path = dir.join("document.json");
            std::fs::write(&path, text(a)).expect("写临时文件");
            result(ocr::load_ocr_json(&path).and_then(|data| ocr::page_count(&data)).map(|count| count as i64))
        }
        "changed_pages" => {
            let mut book = pages(a);
            let changed = result(refresh_pages_and_collect_changed(&mut book).map(Value::from_iter));
            array![changed, book.into_values().map(Value::Array).collect::<Value>()]
        }
        "artifacts" => {
            let book = pages(a);
            array![
                result(artifacts::aggregate_payload_diagnostics(&book).map(|(items, fields)| array![items, fields])),
                result(artifacts::blocking_untranslated_items(&book)), result(debug_index(dir, &book)),
            ]
        }
        "review" => result(artifacts::enforce_no_blocking_review_errors(a).map(|()| true)),
        "engine" => {
            let var = |name: &str| a.get(name).and_then(Value::as_str).map(str::to_owned);
            result(engine::Executor::from_vars(var).map(|executor| engine::translation_engine_identity(text(b), executor.as_ref())))
        }
        "run" => result(run(dir, a, text(b))),
        name => panic!("没有 {name}：{d:?}"),
    }
}

fn main() -> io::Result<()> {
    let dir = std::env::args().nth(1).expect("要给临时目录");
    let mut out = io::BufWriter::new(io::stdout().lock());
    for line in io::stdin().lock().lines() {
        let request = retainpdf_json::parse(&line?).expect("不是 JSON");
        writeln!(out, "\u{1}{}", to_string(&call(Path::new(&dir), &request), &Style::default()))?;
    }
    out.flush()
}
