//! 接续：规则连上的、问模型的、问到一半出错的。
use retainpdf_json::{object, Value};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_translation_core::payload::flat;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::continuation::{
    annotate_continuations, review_continuations, ContinuationReview, Decisions, PairBatch,
};
use retainpdf_translation_services::{Error, Result};

fn block(page: i64, text: &str) -> Value {
    object! {
        "item_id" => format!("p{page}"), "page_idx" => page, "block_type" => "text", "block_kind" => "text", "block_class" => "text",
        "layout_role" => "paragraph", "semantic_role" => "body", "structure_role" => "body", "protected_source_text" => text,
        "source_text" => text, "should_translate" => true,
    }
}

fn book(texts: &[&str]) -> Pages {
    let mut book: Pages = (0..).zip(texts).map(|(page, text)| (page, vec![block(page, text)])).collect();
    annotate_continuations(&mut flat(&mut book)).unwrap();
    book
}

fn groups(book: &Pages) -> Vec<&str> {
    book.values().map(|items| items[0]["continuation_group"].as_str().unwrap()).collect()
}

/// 每一批里的几对，答案都一样。
fn ask(
    book: &mut Pages, known: &mut Decisions, workers: usize, answer: &(dyn Fn(&PairBatch) -> Result<bool> + Sync),
) -> Result<usize, Box<ErrorInfo>> {
    let ask = |batch: &PairBatch| {
        let joins = answer(batch)?;
        let user = retainpdf_json::parse(&batch.messages()[1]).unwrap();
        let pairs = user["pairs"].as_array().unwrap();
        Ok(pairs.iter().map(|pair| (pair["pair_id"].as_str().unwrap().to_owned(), joins)).collect())
    };
    let review = ContinuationReview { ask: &ask, workers, on_progress: &mut |_, _| (), on_decided: &mut |_, _| Ok(()) };
    review_continuations(book, known, review, |_| Ok(()))
}

#[test]
fn a_sentence_cut_by_a_page_is_joined_and_a_finished_one_is_not() {
    let book = book(&["The value of the", "constant is small.", "Another paragraph starts here."]);
    assert_eq!(groups(&book), ["cg-001-001", "cg-001-001", ""]);
    assert_eq!(book[&0][0]["continuation_next_text"].as_str(), Some("constant is small."));
}

#[test]
fn a_copyright_line_is_not_joined_to_the_next_page() {
    let line = "© 2023 The Authors. Chemistry - A European Journal published by Wiley-VCH GmbH";
    assert_eq!(groups(&book(&[line, "bromine exchange in 2 is not selective."])), ["", ""]);
}

#[test]
fn an_unsure_pair_is_asked_once() {
    let texts = ["It shows the results", "Results of the test were good."];
    let mut first = book(&texts);
    assert_eq!(groups(&first), ["", ""]);
    let mut known = Decisions::new();
    assert_eq!(ask(&mut first, &mut known, 1, &|_| Ok(true)).unwrap(), 2);
    assert_eq!(groups(&first), ["cg-review-1001", "cg-review-1001"]);
    let mut again = book(&texts);
    ask(&mut again, &mut known, 1, &|_| Err(Error::runtime("问过的不该再问"))).unwrap();
    assert_eq!(groups(&again), ["cg-review-1001", "cg-review-1001"]);
}

#[test]
fn answers_already_paid_for_are_kept_when_another_batch_fails() {
    let mut book = book(&["It shows the results"; 60]);
    let mut known = Decisions::new();
    let started = std::sync::Barrier::new(3);
    let error = ask(&mut book, &mut known, 3, &|batch| {
        started.wait();
        if batch.label.ends_with("1/3") { Err(Error::runtime("余额不足")) } else { Ok(false) }
    });
    assert_eq!(error.unwrap_err().message, "余额不足");
    assert_eq!(known.len(), 59 - 24);
}
