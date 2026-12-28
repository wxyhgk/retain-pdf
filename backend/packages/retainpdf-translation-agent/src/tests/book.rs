//! 一页、一节、整本书。
use super::*;
use crate::section::{plan_sections, translate_section, Brief};
use crate::units::{merge_groups, split_units};
use crate::{BlockResult, DocumentRun, Error, Glossary, Results, Status, Stop, Structure, EVENTS_FILE};
use std::collections::HashSet;

fn translate(script: &Script, page: PageInput) -> Results {
    let (units, groups) = merge_groups(page);
    let (results, _) = script.agent().translate_units(&units).unwrap();
    split_units(results, &groups)
}

fn text<'a>(results: &'a Results, id: &str) -> &'a str {
    results.get(id).and_then(|result| result.translation.as_deref()).unwrap_or("")
}

#[test]
fn a_group_goes_out_as_one_block_and_comes_back_split() {
    let blocks = vec![
        block("t", "section_heading", "1 Introduction"),
        grouped("a1", "cg-a", 1, "We score every box with $F_1$"),
        grouped("a2", "cg-a", 2, "and count the recall of every page."),
    ];
    let script = Script::new([Ok(says("好的：\n@@ t\n1 引言\n\n@@ cg-a\n我们用 $F_1$ 给框打分，[[BREAK]]并统计每一页的召回率。\n\n@@ 备注\n无"))]);
    let results = translate(&script, page("1", blocks));
    assert_eq!(script.payload(0)["required_ids"], array!["t", "cg-a"]);
    assert_eq!((text(&results, "a1"), text(&results, "a2")), ("我们用 $F_1$ 给框打分，", "并统计每一页的召回率。"));
    assert_eq!(results.get("a2").unwrap().meta.get("unit_id").and_then(Value::as_str), Some("cg-a"));
}

#[test]
fn failed_blocks_are_retried_together_and_then_fall_back_to_the_source() {
    let blocks = vec![
        block("a", "paragraph", "The first paragraph of the report cites [3]."),
        block("b", "paragraph", "The second paragraph of the report is plain."),
        block("c", "paragraph", "The third paragraph of the report is plain."),
    ];
    let script = Script::new([
        Ok(says("@@ a\n报告的第一段。\n\n@@ c\n报告的第三段很平实。")),
        Ok(says("```\n@@ a\n报告的第一段。\n```")),
        Ok(says("@@ b\n报告的第二段很平实。")),
    ]);
    let results = translate(&script, page("1", blocks));
    assert_eq!(script.payload(1)["required_ids"], array!["a", "b"]);
    assert_eq!(script.payload(1)["retry"][0]["problems"], array!["引用标记丢了：['[3]']"]);
    assert_eq!(script.payload(2)["required_ids"], array!["b"], "第一次没交的多一次机会");
    let of = |id| results.get(id).map(|result: &BlockResult| (result.status, result.attempts)).unwrap();
    assert_eq!((of("a"), of("b"), of("c")), ((Status::FallbackSource, 2), (Status::Ok, 3), (Status::Ok, 1)));
    assert_eq!(results.get("a").unwrap().translation, None);
}

#[test]
fn malformed_answers_do_not_panic() {
    let answers = ["", "@@", "@@ \n@@ @@", "@@ a\n", "@@ 术语\n|||\n| a |", "@@ a\n$", "¶", "\u{feff}@@ a\r\n\\", "@@ a\n{{fn:"];
    for text in answers {
        let one = || page("1", vec![block("a", "paragraph", "The paragraph of $x$ is here{{fn:1}}.")]);
        translate(&Script::new((0..3).map(|_| Ok(says(text)))), one());
        let brief = Brief { title: "", style: "", previous: &[], seen_names: &HashSet::new(), story: &[] };
        let script = Script::new((0..6).map(|_| Ok(says(text))));
        let _ = translate_section(&mut script.agent(), &[&one()], &mut Glossary::default(), &brief);
    }
}

#[test]
fn sections_end_at_page_breaks_by_size_or_heading_and_never_inside_a_paragraph() {
    let words = "word ".repeat(700);
    let plain = |id: &str| page(id, vec![block(id, "paragraph", &words)]);
    let titled = |id: &str| page(id, vec![block("h", "heading", "Chapter"), block(id, "paragraph", &words)]);
    assert_eq!(plan_sections(&[plain("1"), titled("2"), plain("3")]), [0..1, 1..3]);
    assert_eq!(plan_sections(&(0..6).map(|index| plain(&index.to_string())).collect::<Vec<_>>()), [0..4, 4..6]);
    let half = |id: &str, index| page(id, vec![grouped(id, "g", index, &words)]);
    assert_eq!(plan_sections(&[half("1", 1), half("2", 2)]).len(), 1);
}

#[test]
fn a_section_is_one_request_and_only_broken_paragraphs_are_asked_again() {
    let page = page(
        "46",
        vec![
            block("n", "paragraph", "CHAPTER TWO"),
            BlockInput { fixed_translation: Some("第二章 隐匿于视线之外".into()), ..block("h", "heading", "Hiding from View") },
            block("a", "paragraph", "He left the village after the $x^2$ meeting."),
            block("b", "paragraph", "She stayed there for many long months."),
        ],
    );
    let script = Script::new([
        Ok(says("¶1 他在 ⟦F1⟧ 会议后离开了村子。\n§ x → y\n\n¶2 她在那里留了好几")),
        Ok(says("¶2 她在那里留了好几个月。\n@@ 新词\nvillage | 村子\n@@ 梗概：有人走了。")),
        Ok(submits("submit_review", object! { "issues" => array![] })),
    ]);
    let mut glossary = Glossary::default();
    let brief = Brief { title: "书", style: "", previous: &[], seen_names: &HashSet::new(), story: &[] };
    let outcome = translate_section(&mut script.agent(), &[&page], &mut glossary, &brief).unwrap();
    let sent = script.sent();
    let manuscript = sent[0]["messages"][0]["content"].as_str().unwrap();
    assert!(manuscript.contains("§ CHAPTER TWO → 第二章") && manuscript.contains("§ Hiding from View → 隐匿于视线之外"));
    assert!(manuscript.contains("¶1 He left the village after the ⟦F1⟧ meeting."));
    let complaint = sent[1]["messages"][2]["content"].as_str().unwrap();
    assert!(complaint.contains("¶2：") && !complaint.contains("¶1："));
    assert_eq!(text(&outcome.results, "a"), "他在 $x^2$ 会议后离开了村子。");
    assert_eq!((text(&outcome.results, "b"), text(&outcome.results, "n")), ("她在那里留了好几个月。", "第二章"));
    assert_eq!((&*outcome.summary, &*glossary.terms[0].target), ("有人走了。", "村子"));
}

fn reading(genre: &str) -> Result<Value> {
    let headings = array![object! { "id" => "h", "translation" => "引言" }];
    let input = object! {
        "genre" => genre, "name_policy" => "keep", "style" => "口语", "terms" => array![], "headings" => headings, "book_title" => "",
    };
    Ok(submits("submit_reading", input))
}

/// 两页的书：第一次停在第二页，接着跑只做第二页。
#[test]
fn a_stopped_run_keeps_its_progress_and_resumes_where_it_stopped() {
    let dir = TempDir::new("resume");
    let pages = || {
        vec![
            page("1", vec![block("h", "section_heading", "Introduction"), block("a", "paragraph", "The first page is short.")]),
            page("2", vec![block("b", "paragraph", "The second page is short.")]),
        ]
    };
    let run = |script: &Script| {
        let mut seen = Vec::new();
        let document = DocumentRun { state_dir: dir.0.clone(), glossary: Glossary::default(), structure: Structure::Section };
        let outcome = document.run(&mut script.agent(), pages(), &mut |done| {
            seen.push((done.index, done.results.len(), done.calls.len()));
            Ok(())
        });
        (outcome.unwrap(), seen)
    };
    let first = Script::new([reading("textbook"), Ok(says("@@ a\n第一页很短。")), Err(Error::Stop(Stop::QuotaExhausted, "用完了".into()))]);
    let (outcome, seen) = run(&first);
    assert_eq!((outcome.stopped, outcome.pages_done, outcome.pages_total), (Some((Stop::QuotaExhausted, "用完了".into())), 1, 2));
    assert_eq!(seen, [(0, 2, 2)]);
    let progress = std::fs::read_to_string(dir.0.join("progress.json")).unwrap();
    let expected =
        "{\n \"status\": \"stopped\",\n \"stop_reason\": \"quota_exhausted\",\n \"pages_done\": [\n  \"0000\"\n ],\n \"pages_total\": 2\n}\n";
    assert_eq!(progress, expected);

    let second = Script::new([Ok(says("@@ b\n第二页很短。"))]);
    let (outcome, seen) = run(&second);
    assert_eq!((outcome.stopped, outcome.pages_done), (None, 2));
    assert_eq!(seen, [(0, 2, 0), (1, 1, 1)], "第一页读回来");
    let events = std::fs::read_to_string(dir.0.join(EVENTS_FILE)).unwrap();
    let kinds: Vec<String> = events.lines().map(|line| retainpdf_json::parse(line).unwrap()["type"].as_str().unwrap().to_owned()).collect();
    assert_eq!(kinds.iter().filter(|kind| *kind == "run_started").count(), 2);
    assert!(kinds.contains(&"run_stopped".into()) && kinds.last().unwrap() == "run_done");
}

#[test]
fn literary_books_are_translated_by_section() {
    let dir = TempDir::new("section");
    let script = Script::new([
        reading("humanities"),
        Ok(says("¶1 他走进了那间办公室，等着主任开口说话。")),
        Ok(submits("submit_review", object! { "issues" => array![] })),
    ]);
    let source = "He walked into the office and waited for the director to speak.";
    let pages = vec![page("1", vec![block("a", "paragraph", source)])];
    let document = DocumentRun { state_dir: dir.0.clone(), glossary: Glossary::default(), structure: Structure::Section };
    let outcome = document.run(&mut script.agent(), pages, &mut |_| Ok(())).unwrap();
    assert!(outcome.stopped.is_none());
    assert!(script.sent()[1]["system"][0]["text"].as_str().unwrap().starts_with("你是出版社的资深译者"));
}

#[test]
fn identical_requests_are_served_from_the_cache() {
    let dir = TempDir::new("cache");
    let script = Script::new([Ok(says("@@ a\n第一页很短。"))]);
    for expected in [0, 1] {
        let mut agent = script.agent();
        agent.options.cache_dir = Some(dir.0.clone());
        agent.translate_units(&page("1", vec![block("a", "paragraph", "The first page is short.")])).unwrap();
        assert_eq!((agent.usage.requests, agent.usage.cached), (1, expected));
    }
}
