//! 审校和编辑。
use super::*;
use crate::contract::{BlockResult, Results, Status};
use crate::polish::polish_page;
use crate::review::{review_page, Flags, Report};
use retainpdf_json::Object;

const SOURCE: &str = "Adding the font size to the features of each token reduces column merges by about a third, but costs a hundred times as much data.";
const TRANSLATION: &str = "把字号加入每个词元的特征后，栏合并减少了约三分之一，数据量多了一百倍。";

fn the_page() -> PageInput {
    page("4", vec![block("p1", "paragraph", SOURCE), block("h", "section_heading", "2.5 Failure cases")])
}

fn drafts() -> Results {
    let draft = |id, text: &str| BlockResult::checked(id, Some(text.into()), Vec::new(), 1, Vec::new(), Object::new());
    [draft("p1", TRANSLATION), draft("h", "2.5 失败案例")].into_iter().collect()
}

fn ticket(changes: &[(&str, &str)]) -> Value {
    let mut ticket = object! {
        "block_id" => "p1",
        "category" => "mistranslation",
        "source_quote" => "costs a hundred times as much data",
        "translation_quote" => "数据量多了一百倍",
        "fix" => "所需数据是原来的一百倍",
        "reason" => "times as much 是倍数，不是多了",
    };
    for (key, value) in changes {
        ticket.as_object_mut().unwrap().insert(*key, *value);
    }
    ticket
}

fn review(tickets: Vec<Value>, accuracy_only: bool) -> (Report, String) {
    let script = Script::new([Ok(submits("submit_review", object! { "issues" => tickets }))]);
    let mut results = drafts();
    let report = review_page(&mut script.agent(), &the_page(), &mut results, accuracy_only, &Flags::new()).unwrap();
    assert_eq!(script.payload(0)["blocks"].as_array().unwrap().len(), 1, "标题、短块不审");
    let result = results.get("p1").unwrap();
    assert_eq!(result.history.len(), report.applied.len());
    assert_ne!(result.status, Status::Error);
    (report, result.translation.clone().unwrap())
}

fn verdicts(report: &Report) -> Vec<&str> {
    report.rejected.iter().map(|ticket| ticket["verdict"].as_str().unwrap()).collect()
}

#[test]
fn a_valid_ticket_replaces_only_the_quoted_span() {
    let (report, text) = review(vec![ticket(&[])], false);
    assert_eq!((report.reviewed, report.applied.len()), (1, 1));
    assert_eq!(text, TRANSLATION.replace("数据量多了一百倍", "所需数据是原来的一百倍"));
}

#[test]
fn tickets_that_cannot_be_found_or_would_break_a_check_are_rejected() {
    let mut withdrawn = ticket(&[]);
    withdrawn.as_object_mut().unwrap().insert("must_fix", false);
    let (report, text) = review(
        vec![
            ticket(&[("source_quote", "costs a thousand times")]),
            ticket(&[("translation_quote", "不存在的片段")]),
            ticket(&[("translation_quote", "一"), ("fix", "二")]),
            ticket(&[("fix", "数据量多了hundred倍")]),
            ticket(&[("category", "style")]),
            ticket(&[("block_id", "没有")]),
            ticket(&[("fix", "其实数据量多了一百倍")]),
            withdrawn,
            "不是单子".into(),
        ],
        false,
    );
    assert_eq!(
        verdicts(&report),
        [
            "source_quote_not_found", "translation_quote_not_found", "translation_quote_ambiguous", "referee_rejected", "bad_category",
            "unknown_block", "added_words", "withdrawn"
        ]
    );
    assert_eq!((report.tickets, report.withdrawn(), &*text), (8, 1, TRANSLATION));
}

#[test]
fn a_fix_that_rewrites_its_surroundings_does_not_repeat_them() {
    let quote = [("source_quote", "reduces column merges by about a third"), ("translation_quote", "栏合并减少了约三分之一")];
    let fix = |fix| ticket(&[quote[0], quote[1], ("fix", fix)]);
    let (_, text) = review(vec![fix("栏合并减少了大约三分之一，数据量多了一百倍。")], false);
    assert_eq!(text, TRANSLATION.replace("约三分之一", "大约三分之一"), "后文重写的那段去掉");
    let (report, _) = review(vec![fix("字号加入每个词元的特征后的栏合并大约少了三分之一")], false);
    assert_eq!(verdicts(&report), ["duplicates_context"]);
}

#[test]
fn a_block_gets_at_most_two_edits_and_the_accuracy_round_leaves_style_alone() {
    let edit = |quote, fix, source| ticket(&[("translation_quote", quote), ("fix", fix), ("source_quote", source), ("category", "fluency")]);
    let tickets = vec![edit("把字号", "将字号", "Adding the font size"), edit("约三分之一", "大约三分之一", "about a third"), ticket(&[])];
    assert_eq!(verdicts(&review(tickets.clone(), false).0), ["too_many_edits"]);
    assert_eq!(verdicts(&review(tickets, true).0), ["not_accuracy", "not_accuracy"]);
}

#[test]
fn the_editor_returns_whole_blocks_and_the_program_judges_them() {
    let edit = |text: &str| object! { "block_id" => "p1", "category" => "fluency", "translation" => text, "changes" => "顺了" };
    let better = TRANSLATION.replace("数据量多了一百倍", "数据却要多用一百倍");
    let edits = vec![edit("太短"), edit(&format!("说实话，{TRANSLATION}")), edit(TRANSLATION), edit(&better), edit(&better)];
    let script = Script::new([Ok(submits("submit_rewrite", object! { "blocks" => edits }))]);
    let mut results = drafts();
    let report = polish_page(&mut script.agent(), &the_page(), &mut results).unwrap();
    assert_eq!(verdicts(&report), ["length_changed", "added_words", "no_change", "duplicate_block"]);
    let result = results.get("p1").unwrap();
    assert_eq!((result.text(), result.meta.get("rewritten")), (Some(&*better), Some(&true.into())));
}

#[test]
fn a_reviewer_that_does_not_use_the_tool_changes_nothing() {
    let script = Script::new([Ok(says("没有要改的"))]);
    let report = review_page(&mut script.agent(), &the_page(), &mut drafts(), false, &Flags::new()).unwrap();
    assert_eq!(report.error, Some("no submit_review tool call"));
}
