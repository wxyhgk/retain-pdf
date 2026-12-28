//! 不发请求的部分：读回答、说明和术语、重来的队列。
use retainpdf_json::{object, parse, Value};
use retainpdf_model_client::structured::*;
use retainpdf_model_client::{payload, review_retry_delay, ControlContext, GlossaryMode, TailItem, TailQueue, Timeouts};
use retainpdf_translation_core::terms::{GlossaryEntry, Level, MatchMode};
use std::borrow::Cow;

fn structured(text: &str) -> Value {
    parse_structured_json(text).unwrap().into()
}

#[test]
fn json_is_found_in_messy_answers() {
    assert_eq!(extract_json_text("```json\n{\"a\": \"Vue’s\"}\n```").unwrap(), "{\"a\": \"Vue’s\"}");
    assert_eq!(extract_json_text("{“a”：1}").unwrap(), "{\"a\":1}");
    assert_eq!(extract_json_text("\"translations\": []").unwrap(), "{\"translations\": []}");
    assert!(extract_json_text("}{").is_err());
    assert_eq!(structured("{a: 1, \"b\": [2,],}")["b"][0].as_i64(), Some(2));
    assert_eq!(structured("decision: keep\nnoise")["decision"].as_str(), Some("keep"));
    assert_eq!(escape_latex_backslashes(r"$\beta$ \n- \u4e2d \alpha \\frac"), r"$\\beta$ \n- \u4e2d \\alpha \\frac");
    let review = parse_continuation_review(r#"{"decisions":[{"pair_id":"a","decision":"JOIN"},{"pair_id":"b"},3]}"#).unwrap();
    assert_eq!(review, [("a".to_owned(), "join"), ("b".to_owned(), "break")]);
}

#[test]
fn a_single_translation_is_unwrapped() {
    let ours = |text| extract_single_translation(text, "p1").unwrap();
    assert_eq!(ours("<<<ITEM item_id=p0>>>别的<<<END>>>\n<<<ITEM item_id=p1>>>\n译文\n<<<END>>>"), "译文");
    assert_eq!(ours(r#"{"translated_text": "{\"translated_text\": \"译文\"}"}"#), "译文");
    assert_eq!(ours("就是译文"), "就是译文");
    // 像是写坏了的协议，不能当成译文
    assert!(extract_single_translation("{\"translated_text\": ", "p1").is_err());
}

#[test]
fn results_and_previews() {
    assert_eq!(payload::result_entry("No-Translate", "x")["final_status"], Value::from("kept_origin"));
    assert_eq!(payload::text_preview("a  b\nc d", 5), "a b…");
    assert_eq!((review_retry_delay(0, 1.0), review_retry_delay(9, 1.0)), (1.25, 8.0));
}

fn term(source: &str, level: Level) -> GlossaryEntry {
    GlossaryEntry::new(source, "译法", level, MatchMode::Exact).unwrap()
}

#[test]
fn terms_follow_the_block() {
    let context = ControlContext {
        domain_guidance: " 领域 ".into(),
        extra_guidance: "补充".into(),
        glossary: vec![term("beta", Level::Canonical), term("gamma", Level::Preferred)],
        ..ControlContext::default()
    };
    let item = object! { "protected_source_text" => "gamma rays", "source_text" => "beta" };
    let ours = context.for_item(&item).unwrap();
    assert_eq!(ours.glossary.len(), 1);
    assert_eq!(ours.system_guidance(), "领域\n\n补充");
    assert!(ours.merged_guidance().unwrap().contains("gamma"));
    let summary = context.term_scope_summary(&item).unwrap();
    assert_eq!((&summary["glossary_total_count"], &summary["glossary_sources"][0]), (&2.into(), &"beta".into()));
    let all = ControlContext { glossary_mode: GlossaryMode::parse(" ALL"), ..context };
    assert!(matches!(all.for_item(&item).unwrap(), Cow::Borrowed(_)));
    assert_eq!((Timeouts::for_provider("https://api.deepseek.com/v1").plain_text, Timeouts::for_provider("").plain_text), (20, 35));
}

#[test]
fn the_tail_queue_keeps_each_block_once() {
    let queue = TailQueue::default();
    queue.push(TailItem::transport("a", 1));
    queue.push(TailItem { reason: " Transport".into(), ..TailItem::transport("a", 2) });
    queue.push(TailItem { priority: 1, ..TailItem::transport("b", 3) });
    assert_eq!(queue.drain().iter().map(|item| item.job).collect::<Vec<_>>(), [3, 1]);
    assert!(queue.is_empty());
}

/// `strict` 要求每一层写全 `required`、不许有别的字段（`agent_repair` 没开，写法也一样）；照规矩补过一遍还是原样，就是本来就合规矩。
#[test]
fn every_answer_schema_is_strict_already() {
    let refine = include_str!("../../retainpdf-translation-refine/assets/schemas.json");
    for schemas in [include_str!("../assets/schemas.json"), refine] {
        for (name, format) in parse(schemas).unwrap().as_object().unwrap().iter() {
            let schema = &format["json_schema"]["schema"];
            assert_eq!(&retainpdf_model_wire::strict_json_schema(schema), schema, "{name}");
        }
    }
}
