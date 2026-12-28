//! 两份报告。和 Python 版的对照在 `tools/compare_services.py`。
use retainpdf_json::{array, object, Value};
use retainpdf_py::read_json;
use retainpdf_translation_core::terms::{GlossaryEntry, Level, MatchMode};
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::review_report::build_translation_review;
use retainpdf_translation_services::qa;

fn block(id: &str, page: i64, source: &str, translated: &str) -> Value {
    object! {
        "item_id" => id, "page_idx" => page, "block_idx" => 1, "block_kind" => "text", "structure_role" => "body",
        "should_translate" => true, "math_mode" => "direct_typst", "source_text" => source, "translated_text" => translated,
        "final_status" => "translated",
    }
}

fn kinds(report: &Value) -> Vec<(&str, &str)> {
    let found = report["violations"].as_array().unwrap().iter();
    found.map(|it| (it["location"]["item_id"].as_str().unwrap(), it["type"].as_str().unwrap())).collect()
}

#[test]
fn a_report_says_what_is_wrong_and_where() {
    let book = Pages::from([
        (0, vec![block("a", 0, "It rose by 3 billion in 1987, see Fig. 3.2.", "1987 年增加了 3 亿，见图 3.2。")]),
        (1, vec![block("b", 1, "The Hermite operator of [12] is linear.", "算符是线性的,见 Table 4。")]),
    ]);
    let glossary = [GlossaryEntry::new("operator", "算子", Level::Canonical, MatchMode::Exact).unwrap()];
    let job = std::env::temp_dir().join(format!("retainpdf-qa-{}", std::process::id()));
    std::fs::create_dir_all(job.join("translated")).unwrap();
    let path = qa::write_for_run(&book, &job.join("translated"), &glossary, &Value::Null).unwrap();
    let report = read_json(&path).unwrap();
    let expected = [
        ("a", "number_scale_mismatch"),
        ("b", "number_extra"),
        ("b", "ref_citation_missing"),
        ("b", "term_violation"),
        ("b", "annotation_missing"),
        ("b", "halfwidth_punctuation"),
    ];
    assert_eq!(kinds(&report), expected);
    assert_eq!(report["checks"]["layout_fit"]["status"].as_str(), Some("skipped"));
    std::fs::remove_dir_all(job).unwrap();
}

#[test]
fn untranslated_references_can_be_rewritten() {
    let rewrites = qa::untranslated_ref_rewrites("见 Eqs. (5) to (7)，如图 Fig. 3，以及 $Fig. 4$。", "方程").unwrap();
    let expected = [(" Eqs. (5) to (7)", "方程 (5) 至 (7)"), ("Fig. 3", "3")];
    assert_eq!(rewrites, expected.map(|(old, new)| (old.to_owned(), new.to_owned())));
}

#[test]
fn a_group_is_reviewed_once_as_a_whole() {
    let source = "The first half of a sentence that goes on for a while and then ".repeat(4);
    let mut book = Pages::from([(0, vec![block("a", 0, &source, "前半"), block("b", 0, "ends.", "后半")])]);
    for item in book.get_mut(&0).unwrap() {
        let Value::Object(item) = item else { unreachable!() };
        item.insert("translation_unit_id", "__cg__:1");
        item.insert("translation_unit_member_ids", array!["a", "b"]);
    }
    let review = build_translation_review(&book, &[]).unwrap();
    assert_eq!(review["reviewed_item_count"].as_i64(), Some(2));
    let issues = review["issues"].as_array().unwrap();
    assert!(issues.iter().any(|issue| issue["kind"].as_str() == Some("truncated_translation")));
    assert!(issues.iter().all(|issue| issue["item_id"].as_str() == Some("a") && issue["page_number"].as_i64() == Some(1)));
}
