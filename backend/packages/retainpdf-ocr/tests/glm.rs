//! GLM-OCR 整段跑：分片、断点、共用缓存、重试、拆页、失败归类。
mod common;

use common::{file, json, reply, text, Fake, FakeClock, Got, Task, KEY};
use retainpdf_json::{array, object, Value};
use retainpdf_ocr::http::{Broken, Reply};
use retainpdf_py::Py;

type Answer = Result<Reply, Broken>;

fn block(content: &str) -> Value {
    object! {
        "index" => 0, "label" => "text", "native_label" => "text", "content" => content,
        "bbox_2d" => array![20, 30, 300, 80], "width" => 400, "height" => 600,
    }
}

fn result(pages: &[usize]) -> Value {
    let layouts: Vec<_> = pages.iter().map(|page| Value::from(vec![block(&format!("page {page}"))])).collect();
    let metas: Vec<_> = pages.iter().map(|_| object! { "width" => 400, "height" => 600 }).collect();
    let markdown: Vec<_> = pages.iter().map(|page| format!("page {page}")).collect();
    object! {
        "model" => "glm-ocr",
        "layout_details" => layouts,
        "md_results" => markdown.join("\n\n"),
        "data_info" => object! { "num_pages" => pages.len(), "pages" => metas },
        "usage" => object! { "total_tokens" => 10 * pages.len(), "prompt_tokens" => 1 },
    }
}

fn recognize(got: &Got) -> Answer {
    json(result(&got.glm_pages()))
}

fn error(status: u16, code: &str) -> Answer {
    reply(status, &format!(r#"{{"error": {{"code": "{code}", "message": "原话"}}}}"#))
}

fn run(task: &Task, pages: usize, ocr: Value, http: &Fake, clock: &FakeClock) -> bool {
    task.run("glm_ocr", file(&task.source(pages)), ocr, http, clock)
}

/// 一直这么回的话，失败成什么样；返回（归类，请求了几次，睡了几次）。
fn failure(name: &str, status: u16, code: &str) -> (Value, usize, Vec<f64>) {
    let (task, clock) = (Task::new(name), FakeClock::default());
    let http = Fake::new(|_: &Got| error(status, code));
    assert!(!run(&task, 1, object! {}, &http, &clock));
    task.assert_no_key();
    (task.failure(), http.got().len(), clock.slept())
}

#[test]
fn a_book_goes_out_in_chunks_and_comes_back_whole() {
    let (task, clock) = (Task::new("glm-book"), FakeClock::default());
    let mut ready = Vec::new();
    let http = Fake::new(|got| {
        let manifest = task.root.join("ocr/stream/manifest.json");
        ready.push(manifest.exists().then(|| task.json("ocr/stream/manifest.json")["ready_pages"].as_i64().unwrap()));
        recognize(got)
    });
    assert!(run(&task, 23, object! {}, &http, &clock));
    let got = http.got();
    let pages: Vec<_> = got.iter().map(Got::glm_pages).collect();
    assert_eq!(pages, [(0..10).collect::<Vec<_>>(), (10..20).collect(), (20..23).collect()]);
    assert!(got[0].headers.contains(&("Authorization".into(), format!("Bearer {KEY}"))));
    drop(http);
    // 一个线程发请求、一个线程公布，后一片发出去时前一片可能刚公布，也可能还没有
    assert_eq!(ready[0], None);
    let manifest = task.json("ocr/stream/manifest.json");
    assert_eq!((manifest["done"].as_bool(), manifest["ready_pages"].as_i64()), (Some(true), Some(23)));
    assert_eq!(manifest["seq"].as_i64(), Some(4));
    let document = task.json("ocr/normalized/document.v1.json");
    assert_eq!(document["pages"].as_array().unwrap().len(), 23);
    assert_eq!(document["pages"][22]["blocks"][0]["text"].as_str(), Some("page 22"));
    assert!(task.read("md/full.md").contains("page 22"));
    assert!(task.log().contains("glm-ocr: pages=23 chunks=3 cached=0 shared=0 todo=3 workers=1\n"));
    task.assert_no_key();
}

#[test]
fn chunks_already_paid_for_are_never_requested_again() {
    let (task, clock) = (Task::new("glm-resume"), FakeClock::default());
    let mut count = 0;
    let http = Fake::new(|got| {
        count += 1;
        if count == 3 { error(400, "1210") } else { recognize(got) }
    });
    assert!(!run(&task, 23, object! {}, &http, &clock));
    let manifest = task.json("ocr/stream/manifest.json");
    assert_eq!((manifest["failed"].as_bool(), manifest["ready_pages"].as_i64()), (Some(true), Some(20)));
    assert!(manifest["error"].as_str().unwrap().starts_with("GlmOcrRequestRejected: "));
    // 重跑只要第三片
    let http = Fake::new(recognize);
    assert!(run(&task, 23, object! {}, &http, &clock));
    assert_eq!(http.got().iter().map(Got::glm_pages).collect::<Vec<_>>(), [[20, 21, 22]]);
    // 换个任务、同一份原文，一片都不用要
    let source = std::fs::read(task.base.join("book.pdf")).unwrap();
    let other = Task::new("glm-other");
    std::fs::write(other.base.join("same.pdf"), source).unwrap();
    let http = Fake::new(|_: &Got| panic!("already paid for"));
    assert!(other.run("glm_ocr", file(&other.base.join("same.pdf")), object! {}, &http, &clock));
    assert!(other.log().contains("cached=3 shared=3 todo=0"));
}

#[test]
fn a_broken_chunk_file_is_replaced() {
    let (task, clock) = (Task::new("glm-broken"), FakeClock::default());
    assert!(run(&task, 12, object! {}, &Fake::new(recognize), &clock));
    std::fs::write(task.root.join("ocr/glm_ocr_raw/chunk-001-11-12.json"), "{\"layout_det").unwrap();
    let http = Fake::new(recognize);
    assert!(run(&task, 12, object! {}, &http, &clock));
    // 共用缓存里还有好的一份
    assert!(http.got().is_empty() && task.log().contains("cached=2 shared=1"));
    assert_eq!(task.json("ocr/glm_ocr_raw/chunk-001-11-12.json")["layout_details"].as_array().unwrap().len(), 2);
}

#[test]
fn selected_pages_become_the_source_and_are_checked() {
    let (task, clock) = (Task::new("glm-pages"), FakeClock::default());
    let ranges = |ranges: &str| object! { "page_ranges" => ranges };
    for _ in 0..2 {
        let http = Fake::new(recognize);
        assert!(run(&task, 9, ranges("2-4,7"), &http, &clock));
        // 第二次切出来的字节一样，认得出是同一份
        assert!(http.got().first().is_none_or(|got| got.glm_pages() == [1, 2, 3, 6]));
        assert_eq!(task.json("ocr/normalized/document.v1.json")["pages"].as_array().unwrap().len(), 4);
    }
    assert!(task.log().contains("cached=1 shared=0 todo=0"));
    for wrong in ["0-2", "5-10", "x", "3-2"] {
        let http = Fake::new(recognize);
        assert!(!run(&task, 9, ranges(wrong), &http, &clock), "{wrong}");
        assert!(http.got().is_empty());
    }
}

#[test]
fn a_reply_with_the_wrong_number_of_pages_fails() {
    let (task, clock) = (Task::new("glm-wrong"), FakeClock::default());
    assert!(!run(&task, 3, object! {}, &Fake::new(|_| json(result(&[0, 1]))), &clock));
    assert_eq!(task.failure()["raw_exception_message"].as_str(), Some("GLM-OCR 第 1-3 页的结果页数不对（应为 3 页）"));
}

#[test]
fn no_balance_stops_at_once() {
    for code in ["1113", "1308", "1309", "1311", "1313", "1314", "1315"] {
        let (failure, requests, slept) = failure(&format!("glm-{code}"), 429, code);
        assert_eq!((requests, slept.len()), (1, 0), "{code}");
        assert_eq!(failure["failure_code"].as_str(), Some("upstream_quota_exhausted"));
        assert_eq!(failure["provider_code"].as_str(), Some(code));
        assert_eq!(failure["upstream"]["http_status"].as_i64(), Some(429));
    }
}

#[test]
fn busy_replies_back_off_and_say_so() {
    let (failure, requests, slept) = failure("glm-1302", 429, "1302");
    assert_eq!((requests, slept.len()), (5, 4));
    for (slept, base) in slept.iter().zip([15.0, 30.0, 30.0, 30.0]) {
        assert!((base..=base * 1.25).contains(slept), "{slept}");
    }
    assert_eq!(failure["failure_code"].as_str(), Some("upstream_rate_limited"));
    assert_eq!(failure["upstream"]["code"].as_str(), Some("1302"));

    let (task, clock) = (Task::new("glm-wait"), FakeClock::default());
    let mut count = 0;
    let http = Fake::new(|got| {
        count += 1;
        match count {
            1 => reply(429, "slow").map(|reply| Reply { headers: vec![("Retry-After".into(), "7".into())], ..reply }),
            2 => Err(Broken { kind: "ReadTimeout" }),
            _ => recognize(got),
        }
    });
    assert!(run(&task, 1, object! {}, &http, &clock));
    assert_eq!(clock.slept()[0], 7.0);
    let events = task.read("logs/pipeline_events.jsonl");
    assert!(events.contains("retry_after") && task.log().contains("GLM-OCR request retry 2/5 method=POST"));
}

#[test]
fn a_response_cut_short_is_not_sent_again() {
    let (task, clock) = (Task::new("glm-short"), FakeClock::default());
    let http = Fake::new(|_: &Got| Err(Broken { kind: "ChunkedEncodingError" }));
    assert!(!run(&task, 1, object! {}, &http, &clock));
    assert_eq!(http.got().len(), 1);
}

#[test]
fn rejections_are_told_apart() {
    let code = |status, code: &str| {
        let (failure, requests, _) = failure(&format!("glm-{status}-{code}"), status, code);
        assert_eq!(requests, 1);
        let summary = failure["summary"].as_str().unwrap().to_owned();
        (failure["failure_code"].as_str().unwrap().to_owned(), summary)
    };
    assert_eq!(code(401, "1000").0, "auth_failed");
    assert_eq!(code(403, "1220").0, "auth_failed");
    assert_eq!(code(400, "1214").0, "upstream_bad_request");
    assert!(code(400, "1301").1.contains("内容审核"));
    // 没有专门写法的状态码，也带上服务商的原话
    assert_eq!(code(413, "").1, "上游服务拒绝请求（413）：原话");
}

/// 有 `bad` 页的请求一直 500；`halves` 是切成两半认不认得出。
fn choking(name: &str, halves: bool) -> (Task, usize) {
    let (task, clock) = (Task::new(name), FakeClock::default());
    let http = Fake::new(|got| match &*got.glm_pages() {
        [] if halves => json(result(&[7])),
        pages if pages.is_empty() || pages.contains(&2) => error(500, "500"),
        pages => json(result(pages)),
    });
    assert!(run(&task, 4, object! {}, &http, &clock));
    let requests = http.got().len();
    drop(http);
    (task, requests)
}

#[test]
fn a_page_the_server_chokes_on_is_cut_in_two() {
    let (task, requests) = choking("glm-halves", true);
    // 整片 5 次，第 3 页 5 次，另外三页各 1 次，两半各 1 次
    assert_eq!(requests, 15);
    let page = &task.json("ocr/normalized/document.v1.json")["pages"][2];
    assert_eq!(page["blocks"].as_array().unwrap().len(), 2);
    assert!(task.log().contains("glm-ocr: page 3 only recognized as two halves"));
    assert!(task.root.join("ocr/glm_ocr_raw/chunk-000-1-4.json").exists());
}

#[test]
fn a_page_that_never_works_is_left_empty_and_tried_again_next_time() {
    let (task, _) = choking("glm-empty", false);
    let pages = &task.json("ocr/normalized/document.v1.json")["pages"];
    assert_eq!(pages[2]["blocks"].as_array().unwrap().len(), 0);
    assert_eq!(pages[3]["blocks"][0]["text"].as_str(), Some("page 3"));
    assert!(task.log().contains("GLM-OCR 有 1 页认不出来，这几页留空：第 3 页"));
    assert!(!task.root.join("ocr/glm_ocr_raw/chunk-000-1-4.json").exists());
}

/// 从头到尾 5xx 是失败，不是「做完了，每页都是空的」。
#[test]
fn a_service_that_is_down_fails_the_job_and_says_why() {
    let (failed, _, _) = failure("glm-down", 503, "1305");
    let detail = text(&failed);
    assert!(detail.contains("一页都没认出来") && detail.contains("503"), "{detail}");

    // 连着两片一页都认不出就停：第三片不等，也不逐页试
    let (task, clock) = (Task::new("glm-down-long"), FakeClock::default());
    let http = Fake::new(|_: &Got| error(500, "500"));
    let ocr = object! { "glm_ocr_workers" => 1 };
    assert!(!run(&task, 60, ocr, &http, &clock));
    let whole_chunks = http.got().iter().filter(|got| got.glm_pages().len() == 10).count();
    assert!(whole_chunks < 6 * 5, "{whole_chunks}");
    assert!(!task.root.join("ocr/normalized/document.v1.json").exists());
}

/// 只要有一片认出来过，坏掉的页照旧留空。
#[test]
fn a_book_that_got_something_keeps_it() {
    let (task, clock) = (Task::new("glm-partly-down"), FakeClock::default());
    let http = Fake::new(|got| match &*got.glm_pages() {
        pages if pages.contains(&10) => json(result(pages)),
        _ => error(500, "500"),
    });
    assert!(run(&task, 20, object! {}, &http, &clock));
    let pages = &task.json("ocr/normalized/document.v1.json")["pages"];
    assert_eq!(pages[0]["blocks"].as_array().unwrap().len(), 0);
    assert_eq!(pages[10]["blocks"][0]["text"].as_str(), Some("page 10"));
}

#[test]
fn only_server_errors_are_tried_page_by_page() {
    let requests = |name: &str, answer: fn() -> Answer| {
        let http = Fake::new(|_: &Got| answer());
        let task = Task::new(name);
        let is_done = run(&task, 1, object! {}, &http, &FakeClock::default());
        (is_done, http.got().len())
    };
    // 整片、单页、左半各 5 次；左半不行就不试右半
    assert_eq!(requests("glm-502", || error(502, "")), (false, 15));
    assert_eq!(requests("glm-timeout", || Err(Broken { kind: "ReadTimeout" })), (false, 5));
    assert_eq!(requests("glm-refused", || Err(Broken { kind: "ConnectionError" })), (false, 5));
}

#[test]
fn every_image_is_cut_from_the_source_and_linked() {
    let (task, clock) = (Task::new("glm-images"), FakeClock::default());
    let http = Fake::new(|got| {
        let mut payload = result(&got.glm_pages());
        let mut pages = payload["layout_details"].as_array().unwrap().to_vec();
        for page in &mut pages {
            let mut image = block("");
            image.set("label", "image").unwrap();
            image.set("native_label", "image").unwrap();
            image.set("bbox_2d", array![40, 100, 200, 300]).unwrap();
            *page = Value::from(vec![page[0].clone(), image]);
        }
        payload.set("layout_details", pages).unwrap();
        payload.set("md_results", "a\n\n![](page=0,bbox=[40, 100, 200, 300])").unwrap();
        json(payload)
    });
    assert!(run(&task, 11, object! {}, &http, &clock));
    let markdown = task.read("md/full.md");
    let links: Vec<_> = markdown.split("images/page-").skip(1).map(|rest| rest.split('/').next().unwrap()).collect();
    // 第二片的 page=0 是整本的第 11 页
    assert_eq!(links, ["1", "11"]);
    let image = markdown.split("](").nth(1).unwrap().split(')').next().unwrap();
    assert!(std::fs::read(task.root.join("md").join(image)).unwrap().starts_with(b"\xff\xd8"));
}

#[test]
fn nested_garbage_and_missing_keys_do_not_crash() {
    let clock = FakeClock::default();
    let task = Task::new("glm-garbage");
    for body in ["<html>", "[1]", "{}", "{\"layout_details\": [[1, null]]}"] {
        assert!(!run(&task, 1, object! {}, &Fake::new(|_| reply(200, body)), &clock) || body.contains("null"), "{body}");
    }
    let http = Fake::new(recognize);
    assert!(!run(&task, 1, object! { "credential_ref" => "" }, &http, &clock));
    assert!(http.got().is_empty() && text(&task.failure()).contains("缺少 API key"));
}
