//! 开翻前和停下时。和 Python 版的对照在 `tools/compare_workflow.py`。
use retainpdf_json::{array, object, Object, Value};
use retainpdf_translation_core::artifacts::{DispatchGate, Outcome, RequestJournal};
use retainpdf_translation_core::terms::{GlossaryEntry, Level, MatchMode};
use retainpdf_translation_workflow::concurrency::{allocate_workers, initial_limit, Queues};
use retainpdf_translation_workflow::{fixed_translations, pages, shutdown};
use std::sync::Arc;
use std::time::Duration;

#[test]
fn slow_batches_never_starve_the_fast_ones() {
    let queues = |batched_fast, single_fast, single_slow| Queues { batched_fast, single_fast, single_slow };
    assert_eq!(allocate_workers(32, queues(30, 10, 100)), queues(17, 7, 8));
    assert_eq!(allocate_workers(2, queues(5, 5, 100)), queues(1, 1, 0));
    assert_eq!(allocate_workers(1, queues(0, 5, 5)), queues(0, 1, 0));
    assert_eq!(initial_limit(200, "other"), 32);
    assert_eq!(initial_limit(200, "deepseek_official"), 200);
}

#[test]
fn pages_are_clamped_to_the_book() {
    assert_eq!(pages::resolve_page_range(5, -3, -1).unwrap(), 0..=4);
    assert_eq!(pages::resolve_page_range(5, 2, 99).unwrap(), 2..=4);
    assert!(pages::resolve_page_range(5, 5, 9).is_err() && pages::resolve_page_range(0, 0, -1).is_err());
}

#[test]
fn a_page_keeps_the_file_name_it_started_with() {
    let dir = std::env::temp_dir().join(format!("retainpdf-page-names-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    std::fs::write(dir.join("page-002-deepseek.json"), "[]").unwrap();
    assert_eq!(pages::page_path(&dir, 0), dir.join("page-001.json"));
    assert_eq!(pages::page_path(&dir, 1), dir.join("page-002-deepseek.json"));
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn a_symbol_table_names_the_terms_of_the_book() {
    let symbol = |id: &str, source: &str| object! {"block_id" => id, "metadata" => object! {"fixed_translation_term_source" => source}};
    let blocks = array![symbol("a", "radius of  the shell."), symbol("b", "Radius of the shell"), symbol("c", "ab"), object! {"block_id" => "d"}];
    let mut document = object! {"pages" => array![object! {"blocks" => blocks}]};
    let fixed: Object = [("a", "壳层半径。"), ("b", "半径"), ("c", "甲乙"), ("d", "正文"), ("e", " ")].map(|(id, text)| (id, Value::from(text))).into_iter().collect();
    let fixed = fixed_translations::or_none(Ok(fixed));
    assert_eq!(fixed.len(), 4);
    assert_eq!(fixed_translations::apply(&mut document, &fixed).unwrap(), 4);
    let terms = fixed_translations::book_terms(&document, &[]).unwrap();
    let terms: Vec<_> = terms.iter().map(|term| (term.source.as_str(), term.target.as_str())).collect();
    assert_eq!(terms, [("radius of the shell", "壳层半径")]);
    // 用户术语表里有的，听用户的
    let user = GlossaryEntry::new("Radius of the Shell", "球壳半径", Level::Preferred, MatchMode::Exact).unwrap();
    assert!(fixed_translations::book_terms(&document, &[user]).unwrap().is_empty());
}

/// 在途的回来了就走，没回来的等到时限；闸门关上以后新的发不出去。
#[test]
fn stopping_waits_for_requests_in_flight() {
    let dir = std::env::temp_dir().join(format!("retainpdf-drain-{}", std::process::id()));
    let gate = Arc::new(DispatchGate::default());
    let journal = RequestJournal::open(&dir.join("journal.jsonl"), "attempt", gate.clone()).unwrap();
    let token = journal.record_dispatch("key", "translation", "book: p1", 1).unwrap();
    assert!(!shutdown::drain(&gate, Duration::from_millis(20)));
    std::thread::scope(|scope| {
        scope.spawn(|| {
            std::thread::sleep(Duration::from_millis(30));
            journal.record_terminal(&token, "key", Outcome::Succeeded, Some(200), "").unwrap();
        });
        assert!(shutdown::drain(&gate, Duration::from_secs(10)));
    });
    std::fs::remove_dir_all(dir).unwrap();
}
