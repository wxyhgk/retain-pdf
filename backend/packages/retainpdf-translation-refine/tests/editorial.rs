//! 编辑部整个跑一遍：主编分流、局部改和重写、复核、几轮、术语争议、留给人、接着跑。模型是假的。
mod common;

use common::*;
use retainpdf_json::{object, Object, Value};
use std::sync::Arc;

const FIRST_PAGE: &str = r#"{"mode": "editorial", "start_page": 1, "end_page": 1}"#;
const PATCH_B002: &str = r#"{"fixes": [{"item_id": "p001-b002", "edits": [{"op": "replace", "find": "289 K", "replace": "298 K"}]}]}"#;

fn decide(all: &[(&str, &str)]) -> String {
    let row = |(id, action): &(&str, &str)| object! { "item_id" => *id, "action" => *action, "reason" => "测试", "note" => "按问题改" };
    text(&object! { "decisions" => all.iter().map(row).collect::<Vec<_>>() })
}

fn rewrite(id: &str, translation: &str) -> String {
    text(&object! { "rewrites" => vec![object! { "item_id" => id, "translation" => translation, "note" => "" }] })
}

fn full() -> String {
    format!("{B001}{B001_REST}")
}

/// 审校提的一处。
fn finding(id: &str, category: &str, target: &str, explanation: &str, suggestion: &str) -> Value {
    object! {
        "item_id" => id, "category" => category, "severity" => "major", "target_span" => target,
        "source_span" => if category == "terminology" { "harmonic oscillator" } else { "" },
        "explanation" => explanation, "suggestion" => suggestion,
    }
}

fn found(findings: Vec<Value>) -> String {
    text(&object! { "findings" => findings })
}

fn term(source: &str, decision: &str, target: &str) -> String {
    text(&object! { "decisions" => vec![object! { "term_source" => source, "decision" => decision, "target" => target, "reason" => "测试" }] })
}

fn attempts(report: &Value, id: &str) -> Vec<String> {
    let own: Vec<_> = rows(report, "fixes").iter().filter(|fix| fix["item_id"].as_str() == Some(id)).cloned().collect();
    shown(&own, &["round", "action", "status", "reject_reason"])
}

/// 留给人的块和原因。
fn escalated(report: &Value) -> Vec<String> {
    shown(rows(&report["editorial"], "escalated"), &["item_id", "reason"])
}

fn kinds(job: &Job) -> Vec<String> {
    shown(&job.ledger(), &["kind"])
}

const LEAVE_BOTH: [(&str, &str); 2] = [("p001-b001", "escalate"), ("p001-b002", "escalate")];

/// b001 重写、b002 局部改。
fn routed() -> Arc<Model> {
    Model::new([
        ("chief", vec![decide(&[("p001-b001", "rewrite"), ("p001-b002", "patch")])]),
        ("rewrite", vec![rewrite("p001-b001", &full())]),
        ("fix", vec![PATCH_B002.into()]),
    ])
}

#[test]
fn the_chief_routes_blocks_and_changes_are_reviewed_again() {
    let (job, model) = (Job::new(), routed());
    let report = job.run(&model, FIRST_PAGE);
    assert_eq!(model.asked(), ["review", "chief", "fix", "rewrite", "review"]);
    assert_eq!(model.items("review", 1), ["p001-b001", "p001-b002"]);
    // 主编只看问题清单，不看全文；数字丢了不许不改。
    let (b001, b002) = (model.item("chief", 0, "p001-b001"), model.item("chief", 0, "p001-b002"));
    assert!(b001["translation"].is_null() && b001["source"].is_null());
    assert_eq!(text(&b001["allowed_actions"]), r#"["patch", "rewrite", "keep", "escalate"]"#);
    assert_eq!(text(&b002["allowed_actions"]), r#"["patch", "rewrite", "escalate"]"#);
    // 重写的人拿到主编的话、整段原文、后一块（刚改过）的译文，长度够补一整句。
    let asked = model.item("rewrite", 0, "p001-b001");
    assert_eq!((asked["note"].as_str(), asked["source"].as_str()), (Some("按问题改"), Some(B001_SOURCE)));
    assert!(asked["max_chars"].as_i64().unwrap() >= B001_SOURCE.len() as i64);
    assert!(asked["context_after"].as_str().unwrap().starts_with("在 298 K"));

    assert_eq!((attempts(&report, "p001-b001"), attempts(&report, "p001-b002")), (vec!["1/rewrite/applied/".into()], vec!["1/patch/applied/".into()]));
    assert_eq!((job.translation("p001-b001"), job.translation("p001-b002")), (full(), B002_FIXED.into()));
    assert_eq!(shown(&job.revisions(), &["source"]), ["refine", "refine"]);
    let section = &report["editorial"];
    assert_eq!(text(&section["decisions"]["by_action"]), r#"{"patch": 1, "rewrite": 1}"#);
    assert_eq!(section["models"]["chief"]["thinking"].as_str(), Some("medium"), "翻译设成自动时主编想得深一点");
    let kinds = kinds(&job);
    assert_eq!((kinds[0].as_str(), kinds.last().unwrap().as_str()), ("run.start", "run.end"));
    for kind in ["issue.open", "decision", "issue.resolve", "review.done"] {
        assert!(kinds.contains(&kind.into()), "{kind}");
    }
}

/// 前端的流程图照这几个数画，不从文字里抠。
#[test]
fn events_say_which_round_and_which_batch() {
    let job = Job::new();
    job.run(&routed(), FIRST_PAGE);
    let payloads: Vec<_> = job.events().iter().map(|event| event["payload"].clone()).collect();
    let of = |phase: &str| payloads.iter().filter(|payload| payload["refine_phase"].as_str() == Some(phase)).cloned().collect::<Vec<_>>();
    // 复核改过的块也是审校，算在那一轮里。
    let mut review = of("review");
    assert_eq!(review.pop().unwrap()["refine_round"].as_i64(), Some(1));
    assert!(review.iter().all(|payload| payload["refine_round"].as_i64() == Some(0)));
    for (phase, round) in [("prepare", 0), ("chief", 1), ("fix", 1), ("rewrite", 1), ("recheck", 1)] {
        let all = of(phase);
        assert!(!all.is_empty(), "{phase}");
        assert!(all.iter().all(|payload| payload["refine_round"].as_i64() == Some(round)), "{phase}");
        assert!(all.iter().all(|payload| payload["refine_max_rounds"].as_i64() == Some(2)), "{phase}");
    }
    assert_eq!(shown(&review, &["batch_done", "batch_total"]).last().unwrap(), "1/1");
}

#[test]
fn a_choice_outside_the_frame_becomes_the_default() {
    let model = Model::new([
        ("chief", vec![decide(&[("p001-b001", "escalate"), ("p001-b002", "keep")])]),
        ("rewrite", vec![rewrite("p001-b002", B002_FIXED)]),
    ]);
    let job = Job::new();
    let report = job.run(&model, FIRST_PAGE);
    let decisions = &report["editorial"]["decisions"];
    assert_eq!((decisions["overridden"].as_i64(), text(&decisions["by_source"])), (Some(1), r#"{"model": 1, "rule": 1}"#.into()));
    assert_eq!((attempts(&report, "p001-b002"), job.translation("p001-b002")), (vec!["1/rewrite/applied/".into()], B002_FIXED.into()));
}

#[test]
fn a_patch_that_hits_a_formula_is_rewritten_in_the_next_round() {
    let new = "对每个量子而言，能量为 $E = h\\nu$。";
    let model = Model::new([
        ("review", vec![found(vec![finding("p001-b003", "mistranslation", "每个量子的能量", "语序别扭", "")]), found(vec![])]),
        ("chief", vec![decide(&[("p001-b003", "patch"), LEAVE_BOTH[0], LEAVE_BOTH[1]]), decide(&[("p001-b003", "patch")])]),
        ("fix", vec![r#"{"fixes": [{"item_id": "p001-b003", "edits": [{"op": "replace", "find": "能量为 $E", "replace": "能量是 $E"}]}]}"#.into()]),
        ("rewrite", vec![rewrite("p001-b003", new)]),
    ]);
    let job = Job::new();
    let report = job.run(&model, FIRST_PAGE);
    assert_eq!(attempts(&report, "p001-b003"), ["1/patch/rejected/crosses_protected_token", "2/rewrite/applied/"]);
    let asked = model.item("chief", 1, "p001-b003");
    assert_eq!(text(&asked["allowed_actions"]), r#"["rewrite", "keep", "escalate"]"#);
    assert_eq!(text(&asked["attempts"]), r#"["patch:rejected/crosses_protected_token"]"#);
    assert_eq!((job.translation("p001-b003").as_str(), report["editorial"]["rounds"].as_i64()), (new, Some(2)));
    assert_eq!(escalated(&report), ["p001-b001/测试", "p001-b002/测试"]);
}

#[test]
fn what_two_rounds_cannot_fix_is_left_for_a_person() {
    // 主编的回答读不出来，全按默认的来：重的整块重写，轻的局部改。
    let model = Model::new([("chief", vec!["这不是 JSON".into()]), ("rewrite", vec![rewrite("p001-b002", "在 289 K 时键长为 1.21 Å。")])]);
    let job = Job::new();
    let report = job.run(&model, FIRST_PAGE);
    assert_eq!(attempts(&report, "p001-b002"), ["1/rewrite/rejected/unchanged", "2/patch/skipped/model_returned_no_edit"]);
    assert_eq!(attempts(&report, "p001-b001").len(), 2);
    assert_eq!(escalated(&report)[1], "p001-b002/2 轮后仍未解决");
    assert_eq!(report["editorial"]["decisions"]["by_source"].as_object().unwrap().iter().map(|(key, _)| key).collect::<Vec<_>>(), ["rule"]);
    assert_eq!(shown(rows(&report, "errors"), &["phase"])[0], "chief");
    assert_eq!(job.revisions().len(), 0);
}

#[test]
fn problems_found_when_reviewing_again_go_to_the_next_round() {
    let bad = found(vec![finding("p001-b001", "mistranslation", "彼此从不交叉", "语气过重", "互不交叉")]);
    let model = Model::new([
        ("review", vec![found(vec![]), bad.clone(), found(vec![])]),
        ("chief", vec![decide(&[("p001-b001", "rewrite"), LEAVE_BOTH[1]]), decide(&[("p001-b001", "patch")])]),
        ("rewrite", vec![rewrite("p001-b001", &full())]),
        ("fix", vec![r#"{"fixes": [{"item_id": "p001-b001", "edits": [{"op": "replace", "find": "而且彼此从不交叉", "replace": "且互不交叉"}]}]}"#.into()]),
    ]);
    let job = Job::new();
    let report = job.run(&model, FIRST_PAGE);
    assert_eq!(attempts(&report, "p001-b001"), ["1/rewrite/applied/", "2/patch/applied/"]);
    assert_eq!(job.translation("p001-b001"), format!("{B001}它的能级等间距，且互不交叉。"));
    assert_eq!(shown(rows(&model.item("chief", 1, "p001-b001"), "issues"), &["explanation"]), ["语气过重"]);
    assert_eq!(text(&report["editorial"]["recheck"]), r#"{"item_count": 1, "finding_count": 1}"#);

    // 最后一轮改完才发现的，没有下一轮了。
    let model = Model::new([
        ("review", vec![found(vec![]), bad]),
        ("chief", vec![decide(&[("p001-b001", "patch"), LEAVE_BOTH[1]]), decide(&[("p001-b001", "rewrite")])]),
        ("rewrite", vec![rewrite("p001-b001", &full())]),
    ]);
    let report = Job::new().run(&model, FIRST_PAGE);
    assert!(escalated(&report)[0].starts_with("p001-b001/改过之后审校复核仍发现问题"), "{:?}", escalated(&report));
}

/// 好几批同时发：结果按块的次序记，用量一次不少，每批的进度都有。
#[test]
fn parallel_batches_lose_nothing() {
    let more: Vec<_> = (2..12).map(|at| block(&format!("p002-b{at:03}"), 1, at, &format!("The bond length is 1.{at} Å at 298 K."), &format!("在 289 K 时键长为 1.{at} Å。"))).collect();
    let ids: Vec<_> = more.iter().map(|item| item["item_id"].as_str().unwrap().to_owned()).collect();
    let good = |at: usize| format!("在 298 K 时键长为 1.{} Å。", at + 2);
    let rewrites = ids.iter().enumerate().map(|(at, id)| object! { "item_id" => id.as_str(), "translation" => good(at) });
    let model = Model::new([
        ("chief", vec![decide(&ids.iter().map(|id| (id.as_str(), "rewrite")).collect::<Vec<_>>())]),
        ("rewrite", vec![text(&object! { "rewrites" => rewrites.collect::<Vec<_>>() })]),
    ]);
    let job = Job::with(more);
    let report = job.run(&model, r#"{"mode": "editorial", "start_page": 2}"#);
    assert_eq!(shown(rows(&report, "fixes"), &["item_id", "status"]), ids.iter().map(|id| format!("{id}/applied")).collect::<Vec<_>>());
    assert!(ids.iter().enumerate().all(|(at, id)| job.translation(id) == good(at)));
    let asked = model.asked();
    assert_eq!(asked.iter().filter(|role| **role == "rewrite").count(), 3);
    assert_eq!(report["token_usage"]["total_tokens"].as_i64(), Some(1000 * asked.len() as i64));
    let events = job.events();
    let batches = events.iter().filter(|event| event["payload"]["refine_phase"].as_str() == Some("rewrite"));
    let batches: Vec<_> = batches.filter_map(|event| event["payload"]["batch_done"].as_i64()).collect();
    assert_eq!(batches, [1, 2, 3]);
}

// ── 接着跑 ──────────────────────────────────────────────────────────────────

#[test]
fn an_interrupted_run_goes_on_without_reviewing_again() {
    let job = Job::new();
    let first = job.run(&Model::new([("chief", vec![decide(&LEAVE_BOTH)])]), FIRST_PAGE);
    // 刚审完就被杀了：台账只到这里，下一行写了一半。
    let ledger = job.ledger();
    let at = kinds(&job).iter().position(|kind| kind == "review.done").unwrap();
    let kept: String = ledger[..=at].iter().map(|record| text(record) + "\n").collect();
    job.write("artifacts/editorial/ledger.jsonl", &format!("{kept}{{\"kind\": \"dec\n"));

    let model = routed();
    let report = job.run(&model, FIRST_PAGE);
    // 只剩复核改过的块。
    assert_eq!(model.asked(), ["chief", "fix", "rewrite", "review"]);
    let section = |report: &Value| (report["editorial"]["run_id"].clone(), report["editorial"]["resumed"].as_bool());
    assert_eq!((text(&section(&report).0), section(&report).1), (text(&section(&first).0), Some(true)));
    assert_eq!(job.translation("p001-b001"), full());
    // 这次做完了，再跑是新的一次。
    let model = Model::new([("chief", vec![decide(&LEAVE_BOTH)])]);
    let again = job.run(&model, FIRST_PAGE);
    assert_eq!((model.asked()[0], section(&again).1), ("review", Some(false)));
    assert_ne!(text(&section(&again).0), text(&section(&first).0));
}

// ── 术语 ────────────────────────────────────────────────────────────────────

fn dispute() -> String {
    found(vec![finding("p001-b001", "terminology", "谐振子", "规范名为简正振子", "简正振子")])
}

#[test]
fn a_kept_term_wins_over_the_reviewer() {
    let job = Job::new();
    job.lock_terms(&[("harmonic oscillator", "谐振子")]);
    let both = found(vec![
        finding("p001-b001", "terminology", "谐振子", "规范名为简正振子", "简正振子"),
        // 建议里照样用锁定的译法，不是争议。
        finding("p001-b001", "terminology", "谐振子是分子振动的模型体系", "应统一为「模型系统」", "谐振子是分子振动的模型系统"),
    ]);
    let model = Model::new([("review", vec![both]), ("terms", vec![term("harmonic oscillator", "keep", "")]), ("chief", vec![decide(&LEAVE_BOTH)])]);
    let report = job.run(&model, FIRST_PAGE);
    let asked = &rows(&model.payload("terms", 0), "requests")[0].clone();
    assert_eq!(shown(std::slice::from_ref(asked), &["term_source", "current_target"]), ["harmonic oscillator/谐振子"]);
    assert_eq!(shown(rows(&report["editorial"], "disputes"), &["item_id", "term_target", "ruling"]), ["p001-b001/谐振子/keep_term_base"]);
    let spans = shown(rows(&model.item("chief", 0, "p001-b001"), "issues"), &["target_span"]);
    assert!(spans.contains(&"谐振子是分子振动的模型体系".into()) && !spans.contains(&"谐振子".into()), "{spans:?}");
    assert!(kinds(&job).contains(&"term.decision".into()));
    assert_eq!(report["editorial"]["term_review"]["status"].as_str(), Some("completed"));
}

#[test]
fn a_changed_term_is_changed_in_the_whole_book() {
    let job = Job::new();
    job.lock_terms(&[("harmonic oscillator", "谐振子"), ("quantum harmonic oscillator", "量子谐振子")]);
    let model = Model::new([
        ("review", vec![dispute()]),
        ("terms", vec![term("harmonic oscillator", "change", "简正振子")]),
        ("chief", vec![decide(&LEAVE_BOTH)]),
    ]);
    let report = job.run(&model, FIRST_PAGE);
    assert_eq!(job.translation("p001-b001"), "简正振子是分子振动的模型体系。");
    let base = read(&job.translated().join("term-base.v1.json"));
    // 包着它的长词跟着改。
    assert_eq!(shown(rows(&base, "terms"), &["target"]), ["简正振子", "量子简正振子"]);
    assert_eq!(rows(&base, "terms")[0]["revisions"][0]["from"].as_str(), Some("谐振子"));
    assert_eq!(rows(&report["editorial"], "disputes")[0]["ruling"].as_str(), Some("change_term_base"));
    let changes: Object = rows(&report["editorial"], "term_changes").iter().map(|row| (row["source"].as_str().unwrap(), row["applied_item_ids"].clone())).collect();
    assert_eq!(text(changes.get("harmonic oscillator").unwrap()), r#"["p001-b001"]"#);
    assert_eq!(shown(&rows(&report, "fixes")[..1], &["origin", "item_id", "status"]), ["rule/p001-b001/applied"]);
}

#[test]
fn an_undecided_term_is_left_for_a_person_and_a_users_term_is_never_questioned() {
    let job = Job::new();
    job.lock_terms(&[("harmonic oscillator", "谐振子")]);
    let model = Model::new([
        ("review", vec![dispute()]),
        ("terms", vec![term("harmonic oscillator", "escalate", "")]),
        ("chief", vec![decide(&LEAVE_BOTH[1..])]),
    ]);
    let report = job.run(&model, FIRST_PAGE);
    assert!(escalated(&report)[0].starts_with("p001-b001/术语有争议，需要人定：harmonic oscillator"));
    assert_eq!(model.items("chief", 0), ["p001-b002"]);
    assert_eq!(job.translation("p001-b001"), B001);

    let job = Job::new();
    job.write("specs/translate.spec.json", r#"{"params": {"glossary_entries": [{"source": "harmonic oscillator", "target": "谐振子", "level": "canonical"}]}}"#);
    let model = Model::new([("review", vec![dispute()]), ("chief", vec![decide(&LEAVE_BOTH)])]);
    let report = job.run(&model, FIRST_PAGE);
    assert!(!model.asked().contains(&"terms"));
    assert_eq!(shown(rows(&report["editorial"], "disputes"), &["ruling"]), ["keep_term_base"]);
}

/// 同一个词有的译了有的没译，巡查时定下来。
#[test]
fn the_patrol_settles_words_translated_only_in_places() {
    let old = "Hermite 多项式出现在解中。";
    let whole = r#"{"mode": "editorial"}"#;
    let run = |decision: &str, target: &str, chief: String| {
        let job = Job::with(vec![
            block("p002-b002", 1, 2, "The Hermite polynomials appear in the solution.", old),
            block("p002-b003", 1, 3, "Hermite polynomials are orthogonal.", "埃尔米特多项式是正交的。"),
            block("p002-b004", 1, 4, "We use Hermite polynomials again.", "我们再次使用埃尔米特多项式。"),
        ]);
        let model = Model::new([("terms", vec![term("Hermite", decision, target)]), ("chief", vec![chief])]);
        let report = job.run(&model, whole);
        assert_eq!(rows(&report["editorial"], "term_patrol")[0]["decision"].as_str(), Some(decision));
        (job, model)
    };
    let (job, model) = run("translate", "埃尔米特", decide(&LEAVE_BOTH));
    let asked = model.payload("terms", 0);
    assert_eq!(shown(rows(&asked, "terms"), &["term_source", "kept_in_english", "translated"]), ["Hermite/1/2"]);
    assert_eq!(job.translation("p002-b002"), "埃尔米特多项式出现在解中。");
    let base = read(&job.translated().join("term-base.v1.json"));
    assert_eq!(shown(rows(&base, "terms"), &["source", "target", "treatment"]), ["Hermite/埃尔米特/lock"]);

    // 留英文：译掉的几处成了要改的问题。
    let (job, model) = run("keep_original", "", decide(&[]));
    let items = model.items("chief", 0);
    assert!(["p002-b003", "p002-b004"].iter().all(|id| items.contains(&(*id).into())), "{items:?}");
    assert_eq!(job.translation("p002-b002"), old);

    let (job, _) = run("leave", "", decide(&LEAVE_BOTH));
    assert_eq!(job.translation("p002-b002"), old);
    assert!(!job.translated().join("term-base.v1.json").exists());
}
