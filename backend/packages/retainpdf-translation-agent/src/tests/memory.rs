//! 术语表和上下文包。
use super::*;
use crate::checks::{check_terms, Entry};
use crate::context::build_context;
use crate::memory::{extract_abbreviations, find_terms, Category, NewTerm, Place, TermStatus};
use crate::{glossary_from_entries, Glossary};
use std::collections::HashSet;

fn place<'a>(block: &'a str, chapter: &'a str) -> Place<'a> {
    Place { block, page: "1", chapter, quote: "q" }
}

fn approved<'a>(source: &'a str, target: &'a str) -> NewTerm<'a> {
    NewTerm { source, target, status: TermStatus::Approved, reason: "test", ..NewTerm::default() }
}

#[test]
fn abbreviations_are_found_from_their_definition() {
    let text = "We report Intersection over Union (IoU) after optical character recognition (OCR) with convolutional neural networks (CNNs) (see Figure 2).";
    let expected = [("IoU", "Intersection over Union"), ("OCR", "optical character recognition"), ("CNNs", "convolutional neural networks")];
    assert_eq!(extract_abbreviations(text), expected.map(|(abbr, full)| (abbr, full.to_owned())));
}

#[test]
fn a_candidate_is_promoted_after_two_blocks_agree_and_a_rival_opens_a_ticket() {
    let mut glossary = Glossary::default();
    let status = |glossary: &Glossary| glossary.find("bounding box", "c1", Category::Term).unwrap().status;
    glossary.propose("bounding box", "边界框", Category::Term, place("b1", "c1"));
    glossary.propose("bounding box", "边界框", Category::Term, place("b1", "c1"));
    assert_eq!(status(&glossary), TermStatus::Candidate, "同一块只算一次");
    glossary.propose("Bounding boxes", "边界框", Category::Term, place("b2", "c1"));
    assert_eq!(status(&glossary), TermStatus::Approved);
    glossary.propose("bounding box", "包围盒", Category::Term, place("b3", "c1"));
    assert_eq!(glossary.tickets[0]["proposed"].as_str(), Some("包围盒"));
    let term = glossary.find("bounding box", "c1", Category::Term).unwrap();
    assert!(term.target == "边界框" && term.binds("c1") && !term.binds("c2"));
    glossary.propose("bounding box", "边界框", Category::Term, place("b4", "c5"));
    assert!(glossary.find("bounding box", "c2", Category::Term).unwrap().binds("c2"), "两章都这样译就全书照用");
    let saved = Glossary::from_json(&glossary.to_json()).unwrap();
    assert_eq!(saved.to_json(), glossary.to_json());
}

#[test]
fn two_exceptions_in_one_chapter_make_a_term_that_only_that_chapter_uses() {
    let mut glossary = Glossary::default();
    glossary.add(approved("kernel", "卷积核"));
    glossary.declare_exception("kernel", "内核", place("s1", "ch3"), "操作系统的内核");
    glossary.declare_exception("kernel", "内核", place("s2", "ch3"), "操作系统的内核");
    let target = |chapter| glossary.find("kernel", chapter, Category::Term).unwrap().target.clone();
    assert_eq!((target("ch3"), target("ch2")), ("内核".into(), "卷积核".into()));
    assert_eq!(glossary.lookup("the kernel schedules", "ch3")[0].target, "内核");
}

#[test]
fn users_and_hyphenated_names_win() {
    let entry = |source: &str, target: &str, level: &str| object! { "source" => source, "target" => target, "level" => level };
    let mut glossary = glossary_from_entries(&[entry("token", "", "preserve"), entry("layout", "版面", "canonical"), entry("", "x", "")], "");
    assert_eq!(glossary.terms.len(), 2);
    glossary.propose("layout", "布局", Category::Term, place("b", ""));
    glossary.propose("access token", "访问令牌", Category::Term, place("b", ""));
    assert!(glossary.terms.len() == 2 && glossary.tickets.len() == 2);
    glossary.add(approved("Hartree-Fock limit", "哈特里-福克极限"));
    glossary.keep_names(&["Hartree–Fock".into()]);
    assert!(glossary.find("Hartree-Fock limit", "", Category::Term).is_none(), "之前收进来的译法去掉");
    let pinned: Vec<Entry> = glossary.pinned().map(|term| Entry::of(&term.for_context("").into(), None)).collect();
    let lost = check_terms("The Hartree–Fock method.", Some("哈特里-福克方法。"), &pinned, &HashSet::new());
    assert_eq!(codes(&lost), ["keep_original_lost"]);
    assert!(check_terms("The Hartree–Fock method.", Some("Hartree-Fock 方法。"), &pinned, &HashSet::new()).is_empty());
}

#[test]
fn the_longest_term_wins_and_names_are_case_sensitive() {
    let term = |id: &str, source: &str, category| Entry {
        id: id.into(), source: source.into(), target: String::new(), category, status: TermStatus::Approved,
    };
    let terms = [
        term("t1", "box", Category::Term),
        term("t2", "bounding box", Category::Term),
        term("k1", "Pattern Recognition Letters", Category::Keep),
    ];
    let ids = |text| find_terms(text, &terms).into_iter().map(|term| &*term.id).collect::<Vec<_>>();
    assert_eq!(ids("Bounding boxes appeared in Pattern Recognition Letters."), ["t2", "k1"]);
    assert!(ids("pattern recognition letters").is_empty());
}

#[test]
fn the_context_stays_within_its_budget_and_keeps_approved_terms_first() {
    let mut glossary = Glossary::default();
    let words: Vec<String> = (0..200).map(|index| format!("widget{index:03}")).collect();
    for word in &words {
        glossary.propose(word, "小部件的一种很长很长的译法", Category::Term, place("b", "c"));
    }
    glossary.add(approved("zebra", "斑马"));
    let page = page("1", vec![block("a", "paragraph", &(words.join(" ") + " zebra"))]);
    let context = build_context(&page, &glossary, &[], std::iter::empty(), &"文风".repeat(400), &HashSet::new());
    assert_eq!(context.get("terms").unwrap()[0]["target"].as_str(), Some("斑马"));
    assert!(context.get("estimated_tokens").unwrap().as_i64().unwrap() <= 7000);
    assert!(context.get("truncated").unwrap()["terms"].as_i64() > Some(0));
}
