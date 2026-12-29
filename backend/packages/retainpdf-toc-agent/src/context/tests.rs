//! 从以前 Python 的 `backend/toc-agent/tests/test_context.py` 搬来的断言。
use super::checks::check_draft;
use super::tools::apply_actions;
use super::*;
use crate::tests::Script;
use crate::title_key;
use retainpdf_json::{array, parse};
use std::collections::BTreeSet;


type Row<'a> = &'a [(&'a str, i64, &'a str)];

const NORMAL: [Row; 4] = [
    &[("1", 60, "number"), ("Analyzing the Audience", 80, "title"), ("1", 350, "page")],
    &[("Who your audience is", 80, "title"), ("3", 350, "page")],
    &[("References", 80, "title"), ("13", 350, "page")],
    &[("2", 60, "number"), ("Balancing Precision", 80, "title"), ("15", 350, "page")],
];

/// 每行有标题的算一条。
fn draft(rows: &[Row]) -> PageDraft {
    let (mut fragments, mut entries) = (Vec::new(), Vec::new());
    for (line, row) in rows.iter().enumerate() {
        let y = 94 + line as i64 * 14;
        let start = fragments.len();
        for (text, x, role) in *row {
            fragments.push(object! {
                "id" => format!("f{}", fragments.len() + 1), "line" => line + 1, "text" => *text, "role" => *role,
                "bbox" => array![*x, y, x + 5 * text.chars().count() as i64, y + 10], "size" => 10, "baseline" => y + 8, "font" => "Times-Roman",
            });
        }
        if row.iter().any(|part| part.2 == "title") {
            entries.push(object! { "fragments" => (start + 1..=fragments.len()).map(|id| format!("f{id}")).collect::<Value>(), "level" => 1 });
        }
    }
    PageDraft::from_json(&object! { "region" => array![50, 80, 400, 400], "fragments" => fragments, "entries" => entries }).unwrap()
}

fn signals(draft: &PageDraft) -> Vec<String> {
    page_signals(draft, &BTreeSet::new(), &BTreeSet::new())
}

fn act(draft: &PageDraft, actions: &str) -> (PageDraft, Vec<String>) {
    let mut changed = draft.clone();
    let errors = apply_actions(&mut changed, parse(actions).unwrap().as_array().unwrap()).unwrap().errors;
    (changed, errors)
}

fn problems(changed: &PageDraft, base: &PageDraft) -> Vec<String> {
    check_draft(changed, base).iter().map(|problem| problem["code"].as_str().unwrap().to_owned()).collect()
}

fn titles(draft: &PageDraft) -> Vec<String> {
    draft.entries.iter().map(|entry| draft.role_text(entry, "title")).collect()
}

#[test]
fn a_page_without_a_model_follows_the_rules() {
    let page = draft(&NORMAL);
    assert!(signals(&page).is_empty() && check_draft(&page, &page).is_empty());
    assert_eq!(resolve_page(&page, vec![], None, None).status, Status::Rules);
    let few = draft(&NORMAL[..2]);
    assert_eq!(signals(&few), ["few_entries"]);
    assert_eq!(resolve_page(&few, signals(&few), None, None).status, Status::NotAsked);
}

#[test]
fn columns_left_pages_and_scans_are_flagged() {
    let columns = draft(&[
        &[("Basics", 60, "title"), ("1", 200, "title"), ("Advanced topics", 230, "title"), ("90", 380, "page")],
        &[("Setup", 60, "title"), ("5", 200, "title"), ("Tuning", 230, "title"), ("95", 380, "page")],
        &[("Usage", 60, "title"), ("9", 200, "title"), ("Internals", 230, "title"), ("99", 380, "page")],
    ]);
    assert_eq!(signals(&columns), ["two_columns"]);
    let left = draft(&[
        &[("3", 60, "number"), ("Editorial", 90, "title")], &[("7", 60, "number"), ("Typesetting tables", 90, "title")],
        &[("12", 60, "number"), ("Fonts in practice", 90, "title")],
    ]);
    assert!(signals(&left).contains(&"page_left".into()));
    let mut scan = draft(&NORMAL);
    scan.text_layer = "invisible".into();
    scan.fragments[1].italic = true;
    assert_eq!(signals(&scan), ["author_line_unrecognized", "invisible_text_layer"]);
    let headings = heading_keys(&["Chapter 9: Nothing here"; 10]);
    assert_eq!(page_signals(&draft(&NORMAL), &headings, &[title_key("references")].into()), ["headings_unmatched", "translation_rejected"]);
    assert!(heading_keys(&["Too few"; 9]).is_empty());
}

#[test]
fn tools_change_roles_and_entries_only() {
    let page = draft(&[&NORMAL[..], &[&[("Appendix", 80, "other"), ("50", 350, "other")]]].concat());
    let (changed, errors) = act(
        &page,
        r#"[{"tool": "attach", "line": 5, "entry": "new"}, {"tool": "set_role", "fragment": "f12", "role": "page"},
            {"tool": "set_role", "fragment": "f1", "role": "header"}, {"tool": "keep", "entry": "e3", "reason": "name"},
            {"tool": "set_level", "entry": "e2", "level": "2"}, {"tool": "move", "entry": "e5", "after": "start"},
            {"tool": "continue_from_prev_page", "entry": "e5"}]"#,
    );
    assert!(errors.is_empty(), "{errors:?}");
    assert_eq!(titles(&changed)[..2], ["Appendix", "Analyzing the Audience"]);
    assert_eq!((changed.entries[1].fragments.len(), changed.entries[2].level, &*changed.entries[3].keep), (2, 2, "name"));
    assert_eq!(problems(&changed, &page), ["pages_disordered"]);
    let (_, errors) = act(
        &page,
        r#"[{"tool": "set_level", "entry": "e2", "level": 9}, {"tool": "merge", "entries": ["e1", "e1"]}, {"tool": "rewrite"}, null,
            {"tool": "set_role", "role": "x"}, {"tool": "split", "entry": "e1", "at": "f9"}, {"tool": "move", "entry": "e1", "after": "e1"}]"#,
    );
    assert_eq!(errors.len(), 7);
    assert_eq!(errors[1], "第 2 步 merge：要两条以上存在的条目：['e1']");
}

#[test]
fn checks_catch_each_problem() {
    let page = draft(&NORMAL);
    for (actions, code) in [
        (r#"[{"tool": "set_role", "fragment": "f2", "role": "page"}]"#, "page_format"),
        (r#"[{"tool": "set_role", "fragment": "f2", "role": "number"}]"#, "number_format"),
        (r#"[{"tool": "merge", "entries": ["e1", "e2"]}]"#, "two_pages"),
        (r#"[{"tool": "split", "entry": "e1", "at": "f3"}]"#, "no_title"),
        (r#"[{"tool": "set_role", "fragment": "f3", "role": "other"}]"#, "pages_dropped"),
        (r#"[{"tool": "merge", "entries": ["e1", "e2", "e3"]}, {"tool": "set_role", "fragment": "f4", "role": "author"}]"#, "title_split"),
        (r#"[{"tool": "continue_from_prev_page", "entry": "e2"}]"#, "continue_not_first"),
    ] {
        assert!(problems(&act(&page, actions).0, &page).contains(&code.into()), "{code}");
    }
}

#[test]
fn scans_accept_misread_page_numbers_in_the_page_column() {
    let mut page = draft(&[
        &[("Infidelity in couples", 80, "title"), ("XVli", 350, "page")], &[("Treating affairs", 80, "title"), ("4]", 350, "page")],
        &[("Prevention", 80, "title"), ("33", 350, "page")],
    ]);
    assert_eq!(problems(&page, &page), ["page_format"]);
    page.text_layer = "invisible".into();
    assert!(problems(&page, &page).is_empty());
    page.fragments[1].bbox = [120.0, 94.0, 140.0, 104.0];
    assert_eq!(problems(&page, &page), ["page_format"]);
}

#[test]
fn the_model_fixes_a_page_in_rounds() {
    let page = draft(&NORMAL);
    let merge = r#"{"actions": [{"tool": "merge", "entries": ["e3", "e4"]}]}"#;
    let script = Script::new(&[merge, "我觉得没问题", r#"{"actions": [{"tool": "split", "entry": "e3", "line": 4}, {"tool": "done"}]}"#]);
    let image = object! { "type" => "image_url" };
    let out = resolve_page(&page, vec!["few_entries".into()], Some(&script.chat()), Some(image.clone()));
    assert_eq!((out.status, out.effect, out.requests), (Status::Model, Effect::None, 3), "拆回去和规则草稿一样：不用重建");
    assert_eq!(script.sent.borrow()[0][1]["content"][0], image);
    assert_eq!(script.asked(1)["problems"][0]["code"].as_str(), Some("two_pages"));
    assert!(script.asked(2)["action_errors"][0].as_str().unwrap().contains("JSON"));
    let saved = Value::from(out.to_json());
    assert_eq!(Value::from(PageOutcome::from_json(&saved).unwrap().to_json()), saved);
    let view = page_view(&out.draft, &out.signals);
    assert_eq!(dumps(&view["lines"][0]["frags"][1]), r#"{"id": "f2", "t": "Analyzing the Audience", "x": 80.0, "s": 10.0, "role": "title", "e": "e1"}"#);
}

#[test]
fn a_page_the_model_cannot_fix_falls_back() {
    let bad = r#"{"actions": [{"tool": "set_role", "fragment": "f2", "role": "page"}]}"#;
    let resolve = |page: &PageDraft, script: Script| {
        let out = resolve_page(page, vec![], Some(&script.chat()), None);
        (out.status, out.effect)
    };
    let page = draft(&NORMAL);
    assert_eq!(resolve(&page, Script::new(&[bad; 3])), (Status::RulesFallback, Effect::None));
    let mut broken = page.clone();
    broken.entries[0].fragments.pop();
    assert_eq!(resolve(&broken, Script::new(&[bad; 3])), (Status::KeepOriginal, Effect::KeepPage));
    let mut rejected = page.clone();
    rejected.accepted = false;
    assert_eq!(resolve(&rejected, Script::new(&[bad; 3])), (Status::Unchanged, Effect::None));
    assert_eq!(resolve(&rejected, Script::new(&[r#"{"actions": []}"#])), (Status::Model, Effect::Rebuild));
    assert_eq!(resolve(&page, Script::new(&[r#"{"actions": [{"tool": "not_toc"}]}"#])), (Status::NotToc, Effect::KeepPage));
    assert_eq!(resolve(&page, Script::new(&[r#"{"actions": [{"tool": "give_up"}]}"#])), (Status::RulesFallback, Effect::None));
    assert_eq!(resolve(&page, Script::failing_after(&[bad])), (Status::RequestFailed, Effect::None));
}
