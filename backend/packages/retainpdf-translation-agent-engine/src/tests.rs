//! Python 版接线测试（`test_agent_flow.py`、`test_agent_openai.py`）里守着的行为；整条流程的在 `retainpdf-translate`。
use crate::connection::{connect, effort};
use crate::input::{agent_text, build_pages, document_title};
use crate::output::{mark_unanswered, restore_marks, write_back};
use crate::{openai, skip, stopped_error, separate_reviewer, structure};
use retainpdf_json::{array, object, parse_bytes, to_string, Style, Value};
use retainpdf_model_client::{Client, Clock, Connection, Error, Settings};
use retainpdf_net::{Body, Cancel, Failure, Http, Request, Response};
use retainpdf_pdf::Document;
use retainpdf_py::Py;
use retainpdf_translation_agent::{self as agent, BlockResult, Results, Status, Stop, Structure};
use retainpdf_translation_core::Pages;
use retainpdf_translation_workflow::engine::Endpoint;
use std::collections::{BTreeSet, VecDeque};
use std::sync::{Arc, Mutex};
use std::time::Duration;

// ── 交给 agent 的原文 ───────────────────────────────────────────────────────

fn marked(source: &str) -> (String, Vec<(String, String)>) {
    let (text, marks) = agent_text(source, "paragraph").unwrap();
    let mut marks: Vec<_> = marks.into_iter().collect();
    marks.sort();
    (text, marks)
}

#[test]
fn only_citation_superscripts_become_footnote_marks() {
    let source = "as described previously. $ ^{34} $ Cells were seeded (100 ng mL $ ^{-1} $) at $ 2 \\times 10 $ $ ^{5} $ per well \
                  into 100 mm $ ^{3} $ tumors, see refs $ ^{40, 52, 53} $ and $ ^{2-6} $.";
    let (text, marks) = agent_text(source, "paragraph").unwrap();
    for kept in ["{{fn:34}}", "{{fn:40,52,53}}", "{{fn:2-6}}", "mL $ ^{-1} $", "$ ^{5} $", "mm $ ^{3} $"] {
        assert!(text.contains(kept), "{kept}：{text}");
    }
    assert_eq!(text.matches("{{fn:").count(), 3);
    assert_eq!(restore_marks(&text, &[&marks]).unwrap(), source);
    // 表里没有的写成上标公式，不把标记露在译文里
    assert_eq!(restore_marks("由于高表达，{{fn:13,33}} 降低", &[]).unwrap(), "由于高表达，$ ^{13,33} $ 降低");
}

#[test]
fn prices_and_spaced_superscripts() {
    let (text, marks) = marked("Wages ran from $12.59 to $17 an hour.$ ^{1 1} $ See $x$.");
    assert_eq!(text, "Wages ran from \\$12.59 to \\$17 an hour.{{fn:11}} See $x$.");
    assert_eq!(marks, [("11".to_owned(), "$ ^{1 1} $".to_owned())]);
}

#[test]
fn a_number_before_an_element_is_not_a_citation() {
    for source in ["we get a $ ^{2} $ S term", "of, say, $ ^{21} $ Sc is", "the $ ^{87} $Rb ground state", "liquid $ ^{4} $ He flows", "the $ ^{13} $ C NMR"] {
        assert_eq!(marked(source), (source.to_owned(), vec![]));
    }
    for source in ["the wavefunction. $ ^{3} $ He showed", "a known effect $ ^{40} $ and", "as shown, $ ^{5} $ In this", "see Smith $ ^{3,4} $ P"] {
        assert!(marked(source).0.contains("{{fn:"), "{source}");
    }
}

// ── 页的换算、写回 ──────────────────────────────────────────────────────────

fn item(id: &str, sub_type: &str, text: &str) -> Value {
    object! {
        "item_id" => id, "normalized_sub_type" => sub_type, "bbox" => array![50, 100, 550, 160], "source_text" => text, "protected_source_text" => text,
        "should_translate" => true, "translation_unit_id" => id, "translation_unit_kind" => "single", "translation_unit_member_ids" => array![id],
        "protected_map" => array![], "formula_map" => array![], "final_status" => "",
    }
}

fn member(id: &str, text: &str) -> Value {
    let mut item = item(id, "body", text);
    item.set("translation_unit_id", "__cg__:cg-1").unwrap();
    item.set("translation_unit_kind", "group").unwrap();
    item.set("translation_unit_member_ids", array!["p001-b001", "p002-b000"]).unwrap();
    item
}

fn result(id: &str, translation: &str, status: Status) -> BlockResult {
    BlockResult {
        id: id.into(), translation: Some(translation.into()), issues: vec![], attempts: 1, status, history: vec![], meta: Default::default(),
    }
}

#[test]
fn a_sentence_across_pages_is_translated_with_its_head() {
    let mut book: Pages = [
        (0, vec![member("p001-b001", "The first half of a sentence that")]),
        (1, vec![member("p002-b000", "continues on the next page."), item("p002-b001", "body", "Another paragraph.")]),
    ]
    .into();
    let size = |page: i64| object! { "page_index" => page, "width" => 600, "height" => 800 };
    let (pages, marks) = build_pages(&book, &object! { "pages" => array![size(0), size(1)] }, "书").unwrap();
    let ids = |page: usize| pages[page].blocks.iter().map(|block| &*block.id).collect::<Vec<_>>();
    assert_eq!((ids(0), ids(1)), (vec!["p001-b001", "p002-b000"], vec!["p002-b001"]));
    let tail = pages[0].blocks[1].group.as_ref().unwrap();
    assert_eq!((&*tail.id, tail.index, tail.of), ("__cg__:cg-1", 2, 2));
    assert_eq!(pages[0].blocks[0].place, "第 1 页，通栏上部");

    let mut results = Results::default();
    results.insert(result("p001-b001", "句子的前半句", Status::Ok));
    results.insert(result("p002-b000", "在下一页接着说完。", Status::Ok));
    assert_eq!(write_back(&mut book, &results, &marks).unwrap(), BTreeSet::from([0, 1]));
    let (head, tail) = (&book[&0][0], &book[&1][0]);
    assert_eq!((head["translated_text"].as_str(), tail["translated_text"].as_str()), (Some("句子的前半句"), Some("在下一页接着说完。")));
    for whole in [&head["translation_unit_translated_text"], &tail["group_translated_text"]] {
        assert_eq!(whole.as_str(), Some("句子的前半句在下一页接着说完。"));
    }

    // 没给结果的那块标成死信，免得卡住整份
    assert_eq!(mark_unanswered(&mut book).unwrap(), BTreeSet::from([1]));
    let left = &book[&1][1];
    assert_eq!(left["final_status"].as_str(), Some("failed"));
    assert_eq!(left["translation_diagnostics"]["degradation_reason"].as_str(), Some("agent_no_result"));
}

#[test]
fn a_block_given_back_as_source_is_a_dead_letter() {
    let mut book: Pages = [(0, vec![item("p001-b000", "body", "Stay as you are.")])].into();
    let mut results = Results::default();
    results.insert(result("p001-b000", "Stay as you are.", Status::FallbackSource));
    write_back(&mut book, &results, &Default::default()).unwrap();
    let diagnostics = &book[&0][0]["translation_diagnostics"];
    assert_eq!((diagnostics["dead_letter"].as_bool(), diagnostics["degradation_reason"].as_str()), (Some(true), Some("agent_fallback_source")));
}

#[test]
fn headings_make_the_section_path() {
    let book: Pages = [
        (0, vec![item("a", "title", "Optimization"), item("b", "heading", "1.1 Newton methods"), item("n", "page_number", "170")]),
        (1, vec![item("c", "body", "Text.")]),
    ]
    .into();
    let (pages, _) = build_pages(&book, &object! {}, "").unwrap();
    assert_eq!((&*pages[0].label, &*pages[1].label), ("170", "2"));
    assert_eq!((pages[1].section_path.join("/"), &*pages[1].chapter), ("Optimization/1.1 Newton methods".into(), "a"));
}

// ── 书名、页眉、索引、没话要翻的块 ──────────────────────────────────────────

fn pdf(pages: usize, root: &str, info: &str) -> Document {
    let kids: String = (0..pages).map(|at| format!("{} 0 R ", at + 4)).collect();
    let mut objects = vec![
        format!("<</Type/Catalog/Pages 2 0 R{root}>>"),
        format!("<</Type/Pages/Kids[{kids}]/Count {pages}>>"),
        format!("<<{info}>>"),
    ];
    objects.extend((0..pages).map(|_| "<</Type/Page/Parent 2 0 R/MediaBox[0 0 100 100]>>".to_owned()));
    let body: String = objects.iter().enumerate().map(|(at, object)| format!("{} 0 obj\n{object}\nendobj\n", at + 1)).collect();
    Document::parse(format!("%PDF-1.4\n{body}trailer\n<</Root 1 0 R/Info 3 0 R>>\n%%EOF").into_bytes()).unwrap()
}

#[test]
fn the_title_comes_from_the_pdf_unless_it_is_junk() {
    let book: Pages = [(0, vec![item("a", "body", "Cover")]), (1, vec![item("b", "title", "Introduction")])].into();
    let title = |title: &str| document_title(&book, Some(&pdf(1, "", &format!("/Title({title})")))).unwrap();
    assert_eq!(title("The Interloper"), "The Interloper");
    for junk in ["", "Microsoft Word - draft.docx", "interloper_final.pdf", "12345", "Untitled"] {
        assert_eq!(title(junk), "Introduction", "{junk}");
    }
    assert_eq!(document_title(&book, None).unwrap(), "Introduction");
}

#[test]
fn running_headers_and_the_back_index_keep_the_original() {
    let mut book: Pages = (0..12).map(|at| (at, vec![item("x", "body", &format!("Body text on page {}.", at + 1))])).collect();
    book.insert(8, vec![item("a", "heading", "[7] NOTES"), item("b", "body", "1. Keenan 2013 wrote this.")]);
    // 印着 3，数字对不上，是正经标题
    book.insert(4, vec![item("c", "heading", "2 METHODS")]);
    book.insert(10, vec![item("d", "body", "Last words."), item("e", "heading", "Index"), item("f", "body", "access, 49–50"), item("g", "body", "Keenan, Marie, 92")]);
    book.insert(11, vec![item("h", "body", "Lamont, Michèle, 163n3")]);
    let labels = pdf(12, "/PageLabels<</Nums[0<</S/r>>2<</S/D>>]>>", "");
    assert_eq!(skip::mark_untranslatable(&mut book, Some(&labels)).unwrap(), BTreeSet::from([8, 10, 11]));
    let reasons = |page: i64| book[&page].iter().map(|item| item["skip_reason"].as_str().unwrap_or("")).collect::<Vec<_>>();
    assert_eq!((reasons(8)[0], reasons(4)[0]), ("skip_running_header", ""));
    assert_eq!(reasons(10), ["", "", "skip_back_matter_index", "skip_back_matter_index"]);
    assert_eq!(reasons(11), ["skip_back_matter_index"]);
}

#[test]
fn printed_numbers_come_from_the_footers_when_the_pdf_has_none() {
    let mut book: Pages = (2..8).map(|at| (at, vec![item("n", "page_number", &(at - 1).to_string()), item("x", "body", "Some text here.")])).collect();
    book.get_mut(&6).unwrap().insert(0, item("h", "heading", "CHAPTER NOTES 5"));
    skip::mark_untranslatable(&mut book, None).unwrap();
    assert_eq!(book[&6][0]["skip_reason"].as_str(), Some("skip_running_header"));

    // 都没有页码就不认页眉；靠前的 Index 是正经一节
    let mut book: Pages = (0..10).map(|at| (at, vec![item("x", "body", "Some text here.")])).collect();
    book.insert(2, vec![item("h", "heading", "[7] NOTES"), item("i", "heading", "Index"), item("j", "body", "an early section called Index")]);
    assert!(skip::mark_untranslatable(&mut book, None).unwrap().is_empty());
}

#[test]
fn blocks_with_nothing_to_translate_stay() {
    let group = member("p001-b001", "Ibid., 45.");
    let mut book: Pages = [(0, vec![
        item("a", "body", "35. Brown-Saracino 2014, 43."), item("b", "body", "$$x^2$$"), item("c", "body", "The puppeteers voted to join the guild."), group,
    ])]
    .into();
    skip::mark_untranslatable(&mut book, None).unwrap();
    let states: Vec<_> = book[&0].iter().map(|item| (item["should_translate"].as_bool().unwrap(), item["skip_reason"].as_str().unwrap_or(""))).collect();
    assert_eq!(states, [(false, "skip_citation_only"), (false, "skip_no_prose"), (true, ""), (true, "")]);
    assert_eq!(book[&0][0]["final_status"].as_str(), Some("kept_origin"));
}

// ── 发请求 ──────────────────────────────────────────────────────────────────

/// 按顺序回（状态码，正文）；放完了就断网。
#[derive(Default)]
struct Tape {
    replies: Mutex<VecDeque<(u16, Value)>>,
    sent: Mutex<Vec<(String, Value)>>,
}

struct Whole(Option<Vec<u8>>);

impl Body for Whole {
    fn next(&mut self) -> Result<Option<Vec<u8>>, Failure> {
        Ok(self.0.take())
    }
}

impl Http for Tape {
    fn send(&self, request: &Request, _: &Cancel) -> Result<Response, Failure> {
        self.sent.lock().unwrap().push((request.url.clone(), parse_bytes(request.body.as_deref().unwrap()).unwrap()));
        let (status, body) = self.replies.lock().unwrap().pop_front().ok_or(Failure::Disconnected)?;
        let mut response = Response::new(status, "application/json", Box::new(Whole(Some(to_string(&body, &Style::utf8(None)).into_bytes()))));
        response.url = request.url.clone();
        Ok(response)
    }
}

struct NoWait;

impl Clock for NoWait {
    fn now(&self) -> Duration {
        Duration::ZERO
    }

    fn sleep(&self, _: Duration, _: &Cancel) {}

    fn random(&self) -> f64 {
        0.0
    }
}

fn client(replies: impl IntoIterator<Item = (u16, Value)>) -> (Client, Arc<Tape>) {
    let tape = Arc::new(Tape { replies: Mutex::new(replies.into_iter().collect()), ..Default::default() });
    (Client::new(tape.clone(), Settings::default()).with_clock(Arc::new(NoWait)), tape)
}

fn endpoint(model: &str, base_url: &str) -> Endpoint {
    Endpoint { model: model.into(), base_url: base_url.into(), api_key: "k".into() }
}

const OPENAI: &str = "https://api.openai.com/v1";
const ANTHROPIC: &str = "https://api.anthropic.com/v1";

fn register(client: &Client, endpoint: &Endpoint, protocol: &str, thinking: &str) {
    client.connections.register(Connection { base_url: &endpoint.base_url, model: &endpoint.model, protocol, thinking });
}

fn question(tool: Option<&str>) -> Value {
    let mut body = object! {
        "model" => "gpt-test", "max_tokens" => 16000,
        "system" => array![object! { "type" => "text", "text" => "你是译者。", "cache_control" => object! { "type" => "ephemeral" } }],
        "messages" => array![object! { "role" => "user", "content" => "{\"blocks\": []}" }],
    };
    if let Some(name) = tool {
        let genre = object! { "genre" => object! { "type" => "string" } };
        let schema = object! { "type" => "object", "properties" => genre, "additionalProperties" => false };
        body.set("tools", array![object! { "name" => name, "input_schema" => schema, "strict" => true }]).unwrap();
        body.set("tool_choice", object! { "type" => "tool", "name" => name }).unwrap();
    }
    body
}

fn chat(content: &str) -> (u16, Value) {
    let usage = object! { "prompt_tokens" => 120, "completion_tokens" => 30, "total_tokens" => 150, "prompt_tokens_details" => object! { "cached_tokens" => 100 } };
    let message = object! { "message" => object! { "content" => content }, "finish_reason" => "stop" };
    (200, object! { "choices" => array![message], "usage" => usage })
}

/// 经 OpenAI 协议问一次：回答，发出去的请求体。
fn ask(body: &Value, replies: impl IntoIterator<Item = (u16, Value)>) -> (agent::Result<Value>, Vec<Value>) {
    let ((client, tape), endpoint) = (client(replies), endpoint("gpt-test", OPENAI));
    register(&client, &endpoint, "openai", "auto");
    let answer = connect(&client, &endpoint, None).unwrap().send(body);
    let sent = tape.sent.lock().unwrap().iter().map(|(_, body)| body.clone()).collect();
    (answer, sent)
}

#[test]
fn a_review_reason_is_capped_on_a_custom_endpoint() {
    let reason = object! { "issues" => object! { "type" => "array", "items" => object! { "type" => "object", "properties" => object! { "reason" => object! { "type" => "string" } } } } };
    let mut body = question(Some("submit_review"));
    let schema = object! { "type" => "object", "properties" => reason };
    body.set("tools", array![object! { "name" => "submit_review", "input_schema" => schema, "strict" => true }]).unwrap();
    let ((client, tape), endpoint) = (client([chat("{\"issues\": []}")]), endpoint("qwen", "http://10.0.0.2:8000/v1"));
    register(&client, &endpoint, "openai", "auto");
    connect(&client, &endpoint, None).unwrap().send(&body).unwrap();
    let sent = &tape.sent.lock().unwrap()[0].1;
    let items = &sent["response_format"]["json_schema"]["schema"]["properties"]["issues"]["items"];
    assert_eq!(items["properties"]["reason"]["maxLength"].as_i64(), Some(200));
}

#[test]
fn a_tool_request_asks_for_json_and_comes_back_as_tool_use() {
    // 可选字段交回 null，去掉就和没写一样
    let (answer, sent) = ask(&question(Some("submit_reading")), [chat("```json\n{\"genre\": \"book\", \"domain\": null, \"terms\": [{\"note\": null, \"source\": \"field\"}]}\n```")]);
    let answer = answer.unwrap();
    let part = object! {
        "type" => "tool_use", "name" => "submit_reading",
        "input" => object! { "genre" => "book", "terms" => array![object! { "source" => "field" }] },
    };
    assert_eq!(answer["content"], array![part]);
    assert_eq!(answer["usage"], object! { "input_tokens" => 20, "cache_read_input_tokens" => 100, "output_tokens" => 30 });
    let schema = &sent[0]["response_format"]["json_schema"];
    assert_eq!((schema["name"].as_str(), schema["schema"]["required"].clone()), (Some("submit_reading"), array!["genre"]));
    assert_eq!(schema["schema"]["properties"]["genre"]["type"], array!["string", "null"]);
    // 只认提示的服务也看得到 schema
    let system = sent[0]["messages"][0]["content"].as_str().unwrap();
    assert!(system.starts_with("你是译者。") && system.contains("submit_reading") && system.contains("\"genre\""), "{system}");
    assert_eq!(sent[0]["messages"][1], object! { "role" => "user", "content" => "{\"blocks\": []}" });
}

#[test]
fn a_plain_request_comes_back_as_text() {
    let (answer, sent) = ask(&question(None), [chat("@@ p001-b001\n译文")]);
    assert_eq!(answer.unwrap()["content"], array![object! { "type" => "text", "text" => "@@ p001-b001\n译文" }]);
    assert!(sent[0]["response_format"].is_null() && !to_string(&sent[0], &Style::default()).contains("cache_control"));
    // 要工具却没交 JSON 的，不当成交了
    let (answer, _) = ask(&question(Some("submit_review")), [chat("我不会")]);
    assert_eq!(answer.unwrap()["content"], array![object! { "type" => "text", "text" => "我不会" }]);
}

#[test]
fn a_truncated_answer_is_handed_over_as_it_is() {
    let message = object! { "message" => object! { "content" => "@@ p001-b001\n半截" }, "finish_reason" => "length" };
    let (answer, _) = ask(&question(None), [(200, object! { "choices" => array![message] })]);
    let answer = answer.unwrap();
    assert_eq!((answer["stop_reason"].as_str(), answer["content"][0]["text"].as_str()), (Some("max_tokens"), Some("@@ p001-b001\n半截")));
}

#[test]
fn failures_that_will_not_go_away_stop_the_run() {
    let error = |status: u16, code: &str| (status, object! { "error" => object! { "message" => "no", "code" => code } });
    for (reply, expected) in [
        (Some(error(401, "")), Stop::AuthFailed), (Some(error(403, "")), Stop::AuthFailed), (Some(error(402, "")), Stop::QuotaExhausted),
        (Some(error(429, "insufficient_quota")), Stop::QuotaExhausted), (Some(error(404, "model_not_found")), Stop::ModelUnavailable),
        (Some(error(403, "unsupported_country_region_territory")), Stop::RegionUnsupported),
        (Some(error(429, "")), Stop::RateLimited), (Some(error(503, "")), Stop::RateLimited), (None, Stop::NetworkFailed),
    ] {
        let (answer, _) = ask(&question(None), reply.iter().flat_map(|reply| std::iter::repeat_n(reply.clone(), 20)));
        match answer.unwrap_err() {
            agent::Error::Stop(stop, message) => assert_eq!(stop, expected, "{message}"),
            other => panic!("{expected:?} 没停下：{other}"),
        }
    }
    // 别的错误原样抛出来，换回原来的那个
    let ((client, _), endpoint) = (client([error(400, "bad"), error(400, "bad")]), endpoint("gpt-test", OPENAI));
    register(&client, &endpoint, "openai", "auto");
    let connection = connect(&client, &endpoint, None).unwrap();
    let error = connection.send(&question(None)).unwrap_err();
    assert!(!matches!(error, agent::Error::Stop(..)));
    let restored = connection.restore(error);
    assert_eq!((restored.kind(), restored.http_status()), ("HTTPError", Some(400)));
}

#[test]
fn read_only_tools_are_refused_over_openai() {
    let mut body = question(Some("search_book"));
    body.set("tool_choice", object! { "type" => "auto" }).unwrap();
    let (answer, sent) = ask(&body, []);
    assert!(answer.unwrap_err().to_string().contains("not supported over the OpenAI protocol"));
    assert!(sent.is_empty());
}

#[test]
fn anthropic_requests_go_to_the_job_address_and_the_reviewer_to_its_own() {
    let reply = || (200, object! { "content" => array![object! { "type" => "text", "text" => "好" }], "stop_reason" => "end_turn" });
    for (base_url, expected) in [
        (ANTHROPIC, "https://api.anthropic.com/v1/messages"), ("https://proxy.example/v1/", "https://proxy.example/v1/messages"),
        ("https://proxy.example/v1/messages", "https://proxy.example/v1/messages"), ("", "https://api.anthropic.com/v1/messages"),
    ] {
        let ((client, tape), translator) = (client([reply(), reply()]), endpoint("claude-haiku-5-5", base_url));
        let reviewer = endpoint("reviewer", "https://review.example/v1");
        let connection = connect(&client, &translator, Some(&reviewer)).unwrap();
        for model in ["claude-haiku-5-5", "reviewer"] {
            let mut body = question(None);
            body.set("model", model).unwrap();
            connection.send(&body).unwrap();
        }
        let sent: Vec<String> = tape.sent.lock().unwrap().iter().map(|(url, _)| url.clone()).collect();
        assert_eq!(sent, [expected, "https://review.example/v1/messages"]);
    }
    let empty = Endpoint { api_key: String::new(), ..endpoint("m", ANTHROPIC) };
    assert_eq!(connect(&client([]).0, &empty, None).err().unwrap().kind(), "AuthFailed");
}

#[test]
fn the_effort_is_the_one_the_classic_engine_would_use() {
    for (thinking, model, expected) in [
        ("off", "claude-haiku-5-5", Some("low")), ("auto", "claude-haiku-5-5", Some("low")),
        ("high", "claude-haiku-5-5", Some("high")), ("auto", "claude-sonnet-5", None),
    ] {
        let ((client, _), endpoint) = (client([]), endpoint(model, ANTHROPIC));
        register(&client, &endpoint, "anthropic", thinking);
        assert_eq!(effort(&client, &endpoint).as_deref(), expected, "{thinking} {model}");
    }
}

#[test]
fn a_reviewer_needs_its_own_model_and_key() {
    let translator = endpoint("claude-haiku-5-5", ANTHROPIC);
    let reviewer = |reviewer| separate_reviewer(Some(reviewer), &translator).map(|reviewer| reviewer.model);
    assert_eq!(reviewer(endpoint("other", ANTHROPIC)).as_deref(), Some("other"));
    assert_eq!(reviewer(endpoint("claude-haiku-5-5", OPENAI)), None);
    assert_eq!(reviewer(Endpoint { api_key: String::new(), ..endpoint("other", OPENAI) }), None);
}

#[test]
fn a_stopped_run_says_why() {
    for (stop, code) in [
        (Stop::QuotaExhausted, "upstream_quota_exhausted"), (Stop::AuthFailed, "auth_failed"), (Stop::ModelUnavailable, "upstream_model_unavailable"),
        (Stop::RegionUnsupported, "upstream_region_unsupported"), (Stop::NetworkFailed, ""), (Stop::RateLimited, ""),
    ] {
        let error = stopped_error(stop, " 说明 ", 3, 9);
        assert_eq!(error.info.failure_code, code);
        assert_eq!(error.to_string(), format!("translation agent stopped: reason={} pages_done=3/9 | 说明", stop.reason()));
        assert_eq!(!error.info.failure_summary.is_empty(), stop == Stop::RegionUnsupported);
    }
    assert!(openai::stop_of(&Error::value("只是格式不对")).is_none());
    assert!(structure() == Structure::Section, "没设环境变量按节翻");
}
