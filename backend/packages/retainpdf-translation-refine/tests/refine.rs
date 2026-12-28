//! 精修整个跑一遍：挑错、改、把关、停下、出报告。模型是假的。
mod common;

use common::*;
use retainpdf_json::{object, Value};
use std::fs;

const FIRST_PAGE: &str = r#"{"start_page": 1, "end_page": 1}"#;

/// 审校在 b003 上提的一处。
fn b003_finding(severity: &str) -> String {
    text(&object! { "findings" => vec![object! {
        "item_id" => "p001-b003", "category" => "mistranslation", "severity" => severity, "target_span" => "每个量子的能量",
        "source_span" => "for each quantum", "explanation" => "语序", "suggestion" => "",
    }] })
}

fn fix(id: &str, edits: &str) -> String {
    format!(r#"{{"fixes": [{{"item_id": "{id}", "edits": {edits}}}]}}"#)
}

fn fix_of<'a>(report: &'a Value, id: &str) -> &'a Value {
    rows(report, "fixes").iter().find(|fix| fix["item_id"].as_str() == Some(id)).unwrap()
}

fn is(value: &Value, expected: &str) -> bool {
    text(value) == text(&json(expected))
}

// ── 挑错 ────────────────────────────────────────────────────────────────────

#[test]
fn only_the_asked_pages_are_reviewed_and_a_clean_page_is_left_alone() {
    let (job, model) = (Job::new(), Model::silent());
    let before = job.files("translated");
    let report = job.run(&model, r#"{"start_page": 2, "end_page": 2}"#);
    assert_eq!((report["status"].as_str(), rows(&report, "fixes").len()), (Some("completed"), 0));
    assert_eq!((model.asked(), model.items("review", 0)), (vec!["review"], vec!["p002-b001".to_owned()]));
    assert!(is(&report["scope"], r#"{"start_page": 2, "end_page": 2, "page_base": 1}"#));
    assert_eq!(job.files("translated"), before);
}

#[test]
fn findings_that_do_not_fit_are_dropped_and_quality_violations_join_in() {
    let findings = r#"{"findings": [
        {"item_id": "p001-b003", "category": "mistranslation", "severity": "major", "target_span": "并不存在的片段"},
        {"item_id": "p001-b003", "category": "style", "severity": "major", "target_span": "能量"},
        {"item_id": "p999-b001", "category": "omission", "severity": "major", "target_span": "能量"}]}"#;
    let (job, model) = (Job::new(), Model::new([("review", vec![findings.into()])]));
    let report = job.run(&model, r#"{"mode": "review_only"}"#);
    let review = &report["review"];
    assert!(is(&review["discarded"], r#"{"invalid_finding": 1, "target_span_not_found": 1, "unknown_item": 1}"#));
    assert!(is(&review["summary"]["by_origin"], r#"{"review": 0, "qa": 3, "rule": 0}"#));
    let found = shown(rows(review, "findings"), &["item_id", "category"]);
    assert_eq!(found, ["p001-b001/omission", "p001-b002/number_unit", "p001-b002/number_unit"]);
    // 审校也看得到质量检查标出来的。
    let flags = shown(rows(&model.item("review", 0, "p001-b002"), "qa_flags"), &["check"]);
    assert_eq!(flags, ["numbers", "numbers"]);
}

/// 解析放宽时把中文引号换成英文的，整批就读不出来了。
#[test]
fn chinese_quotes_in_an_answer_do_not_break_it() {
    let finding = b003_finding("minor").replace("语序", "漏译了“三维谐振子”");
    let (job, model) = (Job::new(), Model::new([("review", vec![format!("结果如下：\n```json\n{finding}\n```")])]));
    let report = job.run(&model, r#"{"mode": "review_only"}"#);
    assert_eq!(shown(rows(&report["review"], "findings"), &["explanation"])[3], "漏译了“三维谐振子”");
}

// ── 改 ──────────────────────────────────────────────────────────────────────

#[test]
fn a_bad_edit_is_refused_and_the_old_translation_stays() {
    let long = "每个量子的".repeat(6);
    let replace = |find: &str, with: &str| format!(r#"[{{"op": "replace", "find": "{find}", "replace": "{with}"}}]"#);
    for (edits, reason) in [
        (replace("量", "量"), "find_not_unique"),
        (replace("能量为 $E", "能量是 $E"), "crosses_protected_token"),
        (r#"[{"op": "insert_after", "anchor": "$E = h", "text": "x"}]"#.into(), "crosses_protected_token"),
        (replace("不存在", "x"), "find_not_found"),
        (replace("每个量子的", &long), "length_budget_exceeded"),
        (replace("每个量子的", "3个量子的"), "qa_new_violation"),
        (replace("每个量子的", "每个量子的"), "unchanged"),
        (replace("每个", "<f1-abc/>"), "introduces_placeholder"),
        // 多出一个 `$`，写回时的校验不过。
        (replace("每个量子的能量为", "每个量子的能量为 $"), "validation_failed"),
    ] {
        let model = Model::new([("review", vec![b003_finding("major")]), ("fix", vec![fix("p001-b003", &edits)])]);
        let job = Job::new();
        let report = job.run(&model, FIRST_PAGE);
        let fix = fix_of(&report, "p001-b003");
        assert_eq!((fix["status"].as_str(), fix["reject_reason"].as_str()), (Some("rejected"), Some(reason)), "{edits}");
        assert_eq!(report["fix_summary"]["reject_reasons"][reason].as_i64(), Some(1));
        assert_eq!((job.translation("p001-b003").as_str(), job.revisions().len()), (B003, 0));
    }
}

#[test]
fn a_block_that_already_overflows_may_not_grow() {
    let job = Job::new();
    job.write("artifacts/fit_report.v1.json", r#"{"status": "ok", "items": [{"item_id": "p001-b003", "page": 1, "overflow": true, "scale": 0.7}]}"#);
    let edits = r#"[{"op": "replace", "find": "每个量子的", "replace": "每一个量子的"}]"#;
    let model = Model::new([("review", vec![b003_finding("major")]), ("fix", vec![fix("p001-b003", edits)])]);
    let report = job.run(&model, FIRST_PAGE);
    assert_eq!(fix_of(&report, "p001-b003")["reject_reason"].as_str(), Some("fit_no_growth"));
    let asked = model.item("fix", 0, "p001-b003");
    assert_eq!((asked["may_grow"].as_bool(), asked["max_chars"].as_i64()), (Some(false), Some(B003.chars().count() as i64)));
    assert_eq!(model.item("fix", 0, "p001-b001")["may_grow"].as_bool(), Some(true));
}

#[test]
fn minor_findings_are_only_reported_and_no_edit_means_skipped() {
    let model = Model::new([("review", vec![b003_finding("minor")]), ("fix", vec![fix("p001-b001", "[]")])]);
    let report = Job::new().run(&model, FIRST_PAGE);
    assert_eq!(report["review"]["summary"]["by_severity"]["minor"].as_i64(), Some(1));
    let fixes = shown(rows(&report, "fixes"), &["item_id", "status", "reject_reason"]);
    assert_eq!(fixes, ["p001-b001/skipped/model_returned_no_edit", "p001-b002/skipped/model_returned_no_edit"]);
}

#[test]
fn accepted_edits_are_written_back_as_revisions() {
    let review = object! { "findings" => vec![object! {
        "item_id" => "p001-b001", "category" => "omission", "severity" => "critical", "target_span" => B001,
        "source_span" => "Its energy levels are equally spaced and never cross each other.", "explanation" => "漏译第二句",
    }] };
    let insert = object! { "op" => "insert_after", "anchor" => B001, "text" => B001_REST };
    let replace = object! { "op" => "replace", "find" => "289 K", "replace" => "298 K" };
    let fixes = object! { "fixes" => vec![
        object! { "item_id" => "p001-b001", "edits" => vec![insert], "note" => "补译第二句" },
        object! { "item_id" => "p001-b002", "edits" => vec![replace] },
    ] };
    let (job, model) = (Job::new(), Model::new([("review", vec![text(&review)]), ("fix", vec![text(&fixes)])]));
    let report = job.run(&model, FIRST_PAGE);

    assert_eq!(model.asked(), ["review", "fix"]);
    assert_eq!(job.translation("p001-b001"), format!("{B001}{B001_REST}"));
    assert_eq!(job.translation("p001-b002"), B002_FIXED);
    // 补漏译的多给漏掉那句原文的长度，别的只许长一成。
    assert_eq!(model.item("fix", 0, "p001-b001")["max_chars"].as_i64(), Some(15 + 64));
    let revisions = job.revisions();
    assert_eq!(shown(&revisions, &["item_id", "source"]), ["p001-b001/refine", "p001-b002/refine"]);
    assert_eq!(revisions[0]["previous_text"].as_str(), Some(B001));
    assert_eq!(text(&revisions[0]["revision_id"]), text(&fix_of(&report, "p001-b001")["revision_id"]));
    assert!(revisions[0]["reason"].as_str().unwrap().starts_with("refine[omission]"));

    let resolved = shown(rows(&report["qa_delta"], "resolved"), &["item_id", "check"]);
    assert_eq!(resolved, ["p001-b001/omission", "p001-b002/numbers", "p001-b002/numbers"]);
    assert_eq!(rows(&report["qa_delta"], "introduced").len(), 0);
    let generation = |when: &str| report["translation"][when]["generation"].as_i64();
    assert_eq!((generation("before"), generation("after")), (Some(3), Some(5)));
    let usage = &report["token_usage"];
    assert_eq!((usage["usage_source"].as_str(), usage["total_tokens"].as_i64()), (Some("provider"), Some(2000)));
    assert_eq!(usage["by_phase"]["fix"]["requests"].as_i64(), Some(1));
}

#[test]
fn english_cross_references_are_fixed_without_asking_a_model() {
    let source = "It depends on its own eigenfunctions [see Eqs. (5) to (7)] and on the result of Prob. 1.2.";
    let old = "它依赖于自身的本征函数 [见 Eqs. (5) to (7)]，也依赖于 Prob. 1.2 的结果。";
    let new = "它依赖于自身的本征函数 [见式 (5) 至 (7)]，也依赖于习题 1.2 的结果。";
    let (job, model) = (Job::with(vec![block("p002-b002", 1, 2, source, old)]), Model::silent());
    // 只挑错的不动译文。
    assert_eq!(rows(&job.run(&model, r#"{"mode": "review_only"}"#), "fixes").len(), 0);
    assert_eq!(job.translation("p002-b002"), old);

    let model = Model::silent();
    let report = job.run(&model, "{}");
    assert_eq!(job.translation("p002-b002"), new);
    assert_eq!(shown(&rows(&report, "fixes")[..1], &["origin", "item_id", "status"]), ["rule/p002-b002/applied"]);
    // 审校看到的已经是改过的；修改模型不管这一块。
    assert_eq!(model.item("review", 0, "p002-b002")["translation"].as_str(), Some(new));
    assert!(!model.items("fix", 0).contains(&"p002-b002".into()));
    assert!(report["fix_summary"]["rejection_rate"].is_null(), "拒绝率只算模型的修改");
}

// ── 开不开、跑几次 ──────────────────────────────────────────────────────────

#[test]
fn turned_off_or_unknown_modes_touch_nothing() {
    let (job, model) = (Job::new(), Model::silent());
    let before = job.files("");
    for mode in ["null", r#""off""#, r#""OFF""#, r#""bogus""#, "3", "[]"] {
        assert!(job.try_run(&model, &format!(r#"{{"mode": {mode}}}"#)).is_none());
    }
    assert!(model.asked().is_empty());
    assert_eq!(job.files(""), before);
}

#[test]
fn an_automatic_refine_runs_once_and_a_manual_one_always_runs() {
    let job = Job::new();
    // 认不出的触发方式当自动的。
    assert!(job.try_run(&Model::silent(), r#"{"mode": "Review_Only", "trigger": "sometimes"}"#).is_some());
    let model = Model::silent();
    assert!(job.try_run(&model, r#"{"mode": "review_only", "trigger": "auto"}"#).is_none());
    assert!(model.asked().is_empty());
    job.run(&model, r#"{"mode": "review_only", "trigger": "manual"}"#);
    assert_eq!(model.asked(), ["review"]);
}

#[test]
fn a_book_translated_again_is_refined_again() {
    let auto = r#"{"mode": "review_and_fix", "trigger": "auto"}"#;
    let edits = r#"[{"op": "replace", "find": "289 K", "replace": "298 K"}]"#;
    let model = Model::new([("fix", vec![fix("p001-b002", edits)])]);
    let job = Job::new();
    job.run(&model, auto);
    // 精修自己改过译文，不算重翻；报告坏了、没记是哪份译文的，也不算。
    assert_eq!(job.revisions().len(), 1);
    assert!(job.try_run(&model, auto).is_none());
    let report = text(&job.report());
    for broken in ["{", "[]", r#"{"translation": null}"#] {
        job.write("artifacts/refine_report.v1.json", broken);
        assert!(job.try_run(&model, auto).is_none(), "{broken}");
    }
    job.write("artifacts/refine_report.v1.json", &report);

    let path = job.translated().join("translation-checkpoint.v1.json");
    let checkpoint = fs::read_to_string(&path).unwrap();
    fs::write(&path, checkpoint.replace(r#""fingerprint": "c""#, r#""fingerprint": "d""#)).unwrap();
    let report = job.run(&model, auto);
    assert_eq!(report["translation"]["before"]["fingerprint"].as_str(), Some("d"));
    assert!(job.try_run(&model, auto).is_none());
}

// ── 停下、出错 ──────────────────────────────────────────────────────────────

#[test]
fn the_item_limit_stops_early_and_says_where_to_continue() {
    let (job, model) = (Job::new(), Model::silent());
    let report = job.run(&model, r#"{"mode": "review_only", "max_items": 2}"#);
    assert_eq!(model.items("review", 0), ["p001-b001", "p001-b002"]);
    assert_eq!((report["status"].as_str(), report["stopped_reason"].as_str()), (Some("stopped"), Some("max_items")));
    let review = &report["review"];
    let counts = ["candidate_item_count", "reviewed_item_count", "unreviewed_item_count", "next_page"].map(|key| review[key].as_i64());
    assert_eq!(counts, [4, 2, 2, 1].map(Some));
    let message = job.events().last().unwrap()["message"].as_str().unwrap().to_owned();
    assert!(message.contains("只审到第 1 页之前（达到块数上限，审了 2/4 块）"), "{message}");

    // 接着审第二页；上一次的报告留在历史里。
    let model = Model::silent();
    let report = job.run(&model, r#"{"mode": "review_only", "start_page": 2}"#);
    assert_eq!((model.items("review", 0), report["review"]["next_page"].is_null()), (vec!["p002-b001".to_owned()], true));
    let history: Vec<_> = fs::read_dir(job.0.join("artifacts/refine_history")).unwrap().map(|entry| entry.unwrap().path()).collect();
    assert_eq!(history.len(), 1);
    assert_eq!(read(&history[0])["review"]["next_page"].as_i64(), Some(1));
}

/// 上限没填、填负数、填的不是数，都是不限。
#[test]
fn without_a_valid_limit_the_whole_book_is_reviewed() {
    for limits in ["{}", r#"{"max_items": -1, "max_tokens": -5}"#, r#"{"max_items": "x", "max_tokens": true, "start_page": 0}"#] {
        let (job, model) = (Job::new(), Model::silent());
        let report = job.run(&model, limits);
        assert_eq!((model.items("review", 0).len(), report["status"].as_str()), (4, Some("completed")), "{limits}");
        assert!(is(&report["scope"], r#"{"start_page": null, "end_page": null, "page_base": 1}"#));
    }
}

#[test]
fn a_request_that_would_go_over_the_token_limit_is_not_sent() {
    let (job, model) = (Job::new(), Model::silent());
    let report = job.run(&model, r#"{"max_tokens": 50}"#);
    assert!(model.asked().is_empty());
    assert_eq!(report["stopped_reason"].as_str(), Some("max_tokens"));
    assert_eq!(shown(rows(&report, "fixes"), &["reject_reason"]), ["budget_exhausted", "budget_exhausted"]);

    // 挑完错剩下的不够改一批，修改就不发了，挑出来的照样报。
    let model = Model::silent();
    let report = Job::new().run(&model, r#"{"max_tokens": 1900}"#);
    assert_eq!((model.asked(), report["stopped_reason"].as_str()), (vec!["review"], Some("max_tokens")));
    assert_eq!(report["review"]["reviewed_item_count"].as_i64(), Some(4));
}

#[test]
fn failed_requests_are_reported_and_nothing_changes() {
    let (job, model) = (Job::new(), Model::new([("review", vec!["500".into()]), ("fix", vec!["500".into()])]));
    let before = job.files("translated");
    let report = job.run(&model, "{}");
    assert_eq!(report["stopped_reason"].as_str(), Some("llm_error"));
    // 请求失败的不算审过，从第一页再来。
    assert_eq!((report["review"]["unreviewed_item_count"].as_i64(), report["review"]["next_page"].as_i64()), (Some(4), Some(1)));
    assert_eq!(shown(rows(&report, "fixes"), &["reject_reason"]), ["llm_error", "llm_error"]);
    assert_eq!(shown(rows(&report, "errors"), &["phase"]), ["review", "fix"]);
    assert_eq!(job.files("translated"), before);

    let report = Job::new().run(&Model::new([("review", vec!["这不是 JSON".into()])]), r#"{"mode": "review_only"}"#);
    assert_eq!(report["review"]["failed_batch_count"].as_i64(), Some(1));
}

#[test]
fn without_a_key_no_model_is_asked_and_the_variable_is_not_named() {
    let (job, model) = (Job::new(), Model::silent());
    let before = job.files("translated");
    let report = job.run(&model, r#"{"credential_ref": "env:RETAIN_TEST_MISSING_KEY"}"#);
    assert!(model.asked().is_empty());
    assert_eq!(report["stopped_reason"].as_str(), Some("llm_unavailable"));
    assert_eq!(shown(rows(&report, "fixes"), &["reject_reason"]), ["llm_unavailable", "llm_unavailable"]);
    assert!(!text(&report["models"]).contains("RETAIN_TEST_MISSING_KEY"));
    assert_eq!(job.files("translated"), before);
}

#[test]
fn an_unexpected_failure_only_ends_up_in_the_report() {
    let job = Job::new();
    fs::remove_file(job.translated().join("page-002.json")).unwrap();
    let report = job.try_run(&Model::silent(), "{}").unwrap();
    assert_eq!((report["status"].as_str(), report["stopped_reason"].as_str()), (Some("failed"), Some("error")));
    assert_eq!(shown(rows(&job.report(), "errors"), &["phase"]), ["refine"]);
}

// ── 进度 ────────────────────────────────────────────────────────────────────

#[test]
fn progress_belongs_to_the_render_stage_and_never_goes_back() {
    let job = Job::new();
    job.run(&Model::silent(), "{}");
    let events = job.events();
    assert!(events.iter().all(|event| shown(std::slice::from_ref(event), &["stage", "substage"]) == ["rendering/refining"]));
    assert_eq!(events.last().unwrap()["payload"]["refine_phase"].as_str(), Some("done"));
    let steps = events.iter().filter(|event| event["event_type"].as_str() == Some("stage_progress"));
    let steps: Vec<_> = steps.map(|event| event["progress_current"].as_i64().unwrap()).collect();
    assert_eq!(steps, [1, 2, 3]);
}
