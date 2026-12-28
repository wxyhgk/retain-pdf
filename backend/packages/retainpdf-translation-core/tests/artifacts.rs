//! 限流、请求日志、没译出来的块、上下文。
use retainpdf_json::{array, object, Value};
use retainpdf_translation_core::artifacts::*;
use retainpdf_translation_core::context::build_item_context;
use retainpdf_translation_core::{hash, prompts, Pages};
use std::sync::Arc;
use std::time::{Duration, Instant};

fn limiter() -> Limiter {
    let limiter = Limiter::new(50, false);
    limiter.configure(32, Some(8), false, None);
    limiter
}

fn slots(limiter: &Limiter, count: usize) -> Vec<Slot> {
    (0..count).map(|_| limiter.acquire()).collect()
}

fn failed(status: u16) -> RequestResult<'static> {
    RequestResult { elapsed_ms: 2300, status_code: Some(status), error_class: "HTTPError", ..Default::default() }
}

const OK: RequestResult = RequestResult { is_success: true, elapsed_ms: 3000, status_code: Some(200), error_class: "" };

/// 现在能同时拿几个空位（都没还的时候）。
fn state(run: &RunDiagnostics) -> [i64; 3] {
    let summary = run.build_summary();
    ["current_limit", "cut_count", "ceiling_limit"].map(|key| summary.get("adaptive_concurrency").unwrap()[key].as_i64().unwrap())
}

fn run() -> RunDiagnostics {
    let mut run = RunDiagnostics::new(RunSettings { workers: 50, ..Default::default() }, None);
    run.limiter = limiter();
    run
}

#[test]
fn a_burst_of_429s_cuts_once_and_climbs_back_quickly() {
    let run = run();
    let mut held = slots(&run.limiter, 32);
    held.drain(..4).for_each(|slot| run.limiter.release(slot, failed(429)));
    assert_eq!(state(&run), [24, 1, 30]);
    held.drain(..12).for_each(|slot| run.limiter.release(slot, OK));
    assert_eq!(state(&run)[0], 30, "到上次撞限之前，每成功两次加一路");
    held.drain(..12).for_each(|slot| run.limiter.release(slot, OK));
    assert_eq!(state(&run)[0], 31, "再往上慢慢试");
}

#[test]
fn server_errors_halve_once_per_collision() {
    let run = run();
    slots(&run.limiter, 32).into_iter().take(3).for_each(|slot| run.limiter.release(slot, failed(503)));
    assert_eq!(state(&run)[..2], [16, 1]);
}

#[test]
fn warmup_lets_everyone_go_after_a_short_wait() {
    let limiter = Limiter::new(50, false);
    limiter.configure(32, Some(8), true, Some(Duration::from_millis(100)));
    let started = Instant::now();
    slots(&limiter, 10);
    assert!((Duration::from_millis(90)..Duration::from_secs(2)).contains(&started.elapsed()));
}

#[test]
fn a_journal_remembers_requests_without_an_answer() {
    let path = std::env::temp_dir().join(format!("retainpdf-tcore-journal-{}.jsonl", std::process::id()));
    _ = std::fs::remove_file(&path);
    let gate = Arc::new(DispatchGate::default());
    let journal = RequestJournal::open(&path, "a1", gate.clone()).unwrap();
    let token = journal.record_dispatch("key-1", "translation", "secret label", 1).unwrap();
    journal.record_dispatch("key-2", "translation", "", 1).unwrap();
    assert_eq!(gate.inflight(), 2);
    journal.record_terminal(&token, "key-1", Outcome::Succeeded, Some(200), "").unwrap();
    assert_eq!(gate.inflight(), 1);
    drop(journal);

    let written = std::fs::read_to_string(&path).unwrap();
    assert!(!written.contains("secret label"));
    std::fs::write(&path, written + "{\"torn").unwrap();
    let journal = RequestJournal::open(&path, "a2", Arc::default()).unwrap();
    assert_eq!(journal.summary()["inherited_unresolved_dispatches"], 1.into());
    assert!(!std::fs::read_to_string(&path).unwrap().contains("torn"));
    drop(journal);
    std::fs::write(&path, "{}\n").unwrap();
    assert!(RequestJournal::open(&path, "a3", Arc::default()).is_err());
    std::fs::remove_file(path).unwrap();
}

fn block(id: &str, status: &str, translated: &str) -> Value {
    object! {
        "item_id" => id, "block_idx" => 1, "block_type" => "text", "should_translate" => true, "source_text" => "A sentence to translate.",
        "final_status" => status, "translated_text" => translated, "translation_diagnostics" => object! { "final_status" => status },
    }
}

#[test]
fn untranslated_blocks_are_found() {
    let pages: Pages = [(0, vec![block("a", "translated", "译文"), block("b", "failed", ""), block("c", "kept_origin", "")])].into();
    let blocked = blocking_untranslated_items(&pages).unwrap();
    assert!(blocked.iter().any(|item| item["item_id"] == "b".into()));
    assert!(!blocked.iter().any(|item| item["item_id"] == "a".into()));
}

#[test]
fn a_credential_rejected_once_is_remembered_by_model() {
    let run = run();
    run.record_credential_rejection("u", "k", "m1", Default::default());
    assert!(run.credential_rejection("u", "k", "m1").is_some());
    assert!(run.credential_rejection("u", "k", "m2").is_none());
}

#[test]
fn context_follows_the_lines_of_a_table_of_contents() {
    let item = object! {
        "item_id" => "a", "block_type" => "text", "source_text" => "1 Intro 3", "source_line_texts" => array!["1 Intro", "3"],
        "metadata" => object! { "structure_role" => "table_of_contents" }, "continuation_prev_text" => "before <t1-abc/>  text",
    };
    let mut quiet = item.clone();
    quiet.as_object_mut().unwrap().insert("translation_context_mode", "off");
    let context = build_item_context(&item, 1, None).unwrap();
    assert_eq!(context.source_for_prompt().unwrap(), "1 Intro\n3");
    assert_eq!(context.context_before, "before text");
    assert_eq!(build_item_context(&quiet, 1, None).unwrap().context_before, "");
}

#[test]
fn hashes_and_prompts() {
    assert_eq!(hash::sha256("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    assert_eq!(prompts::render("{a}-{{b}}-{b}", &[("a", "{b}"), ("b", "2")]), "{b}-{b}-2");
}
