//! 结果写回、攒着落盘、最后补译。和 Python 版的对照在 `tools/compare_services.py`。
use retainpdf_json::{object, Object, Value};
use retainpdf_py::Py;
use retainpdf_translation_core::payload::flat;
use retainpdf_translation_core::{ItemsByPage, Pages};
use retainpdf_translation_services::finalization::{recover_untranslated, FinalRecovery, RecoveryRequest};
use retainpdf_translation_services::results::{Duplicate, Flusher, ResultApplier};
use retainpdf_translation_services::Error;
use std::collections::{BTreeMap, BTreeSet};

fn block(id: &str, page: i64) -> Value {
    object! {
        "item_id" => id, "page_idx" => page, "block_kind" => "text", "structure_role" => "body", "should_translate" => true,
        "source_text" => "Heat flows from hot to cold.", "protected_source_text" => "Heat flows from hot to cold.",
    }
}

fn book() -> Pages {
    Pages::from([(0, vec![block("b1", 0), block("b2", 0)]), (1, vec![block("b3", 1)])])
}

fn results(id: &str, result: Value) -> Object {
    [(id, result)].into_iter().collect()
}

#[test]
fn a_copy_shares_the_fate_of_its_representative() {
    let mut book = book();
    let copies = vec![("b1".into(), vec![Duplicate { item_id: "b3".into(), page_idx: Some(1) }])];
    let mut applier = ResultApplier::new(&book, copies).unwrap();
    let failed = object! { "decision" => "translate", "translated_text" => "", "final_status" => "failed" };
    applier.apply(&mut book, &results("b1", failed)).unwrap();
    assert_eq!((book[&1][0]["final_status"].as_str(), book[&1][0]["should_translate"].as_bool()), (Some("failed"), Some(true)));
    let good = object! { "decision" => "translate", "translated_text" => "热量从高温流向低温。" };
    let (_, changed) = applier.apply(&mut book, &results("b1", good)).unwrap();
    assert_eq!(changed, ItemsByPage::from([(0, BTreeSet::from(["b1".into()])), (1, BTreeSet::from(["b3".into()]))]));
    assert_eq!(book[&1][0]["translated_text"].as_str(), Some("热量从高温流向低温。"));
}

#[test]
fn a_failed_commit_keeps_the_pages_for_the_next_flush() {
    let dir = std::env::temp_dir().join(format!("retainpdf-flush-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    let paths: BTreeMap<_, _> = [0, 1].map(|page| (page, dir.join(format!("page-{page}.json")))).into();
    let mut book = book();
    let mut calls = 0;
    let mut flusher = Flusher::new(&paths, 2, 10);
    flusher.on_flush = Some(Box::new(|_, changed| {
        calls += 1;
        assert_eq!(changed.keys().copied().collect::<Vec<_>>(), [1]);
        if calls == 1 { Err(Error::runtime("磁盘满了")) } else { Ok(()) }
    }));
    flusher.flush_if_due(&mut book, 2, "没有改过的").unwrap();
    flusher.mark_dirty(&ItemsByPage::from([(1, BTreeSet::from(["b3".into()]))]));
    assert!(flusher.flush(&mut book, "第一次").is_err());
    flusher.flush(&mut book, "第二次").unwrap();
    flusher.flush(&mut book, "没有了").unwrap();
    assert_eq!(flusher.stats().get("flush_commit_count"), Some(&1.into()));
    drop(flusher);
    assert_eq!(calls, 2);
    assert!(paths[&1].exists() && !paths[&0].exists());
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn a_block_that_cannot_be_recovered_becomes_a_dead_letter() {
    let mut book = book();
    for item in flat(&mut book) {
        item.set("final_status", "failed").unwrap();
    }
    let ask = |request: &RecoveryRequest| match request.label.ends_with("b3") {
        true => Err(Error::new("HTTPError", "402 | 余额不足").into()),
        false => Ok("热量从高温流向低温。".into()),
    };
    let mut progress = 0;
    let recovery = FinalRecovery {
        ask: &ask,
        target_language: "简体中文",
        max_items: 64,
        workers: 4,
        on_progress: &mut |_, _, _| progress += 1,
    };
    let summary = recover_untranslated(&mut book, recovery).unwrap();
    assert_eq!((summary.recovered, summary.dead_letters, summary.blocking_after, progress), (2, 1, 0, 3));
    let diagnostics = &book[&1][0]["translation_diagnostics"];
    assert_eq!(diagnostics["final_recovery_error"].as_str(), Some("HTTPError: 402 | 余额不足"));
}
