//! Paddle 按片并行整段跑：交、查、下载、补交、断点、业务码。
mod common;

use common::{file, json, reply, text, Fake, FakeClock, Got, Task, KEY};
use retainpdf_json::{array, object, Value};
use retainpdf_ocr::http::{Broken, Reply};
use retainpdf_ocr::Clock;
use std::collections::HashMap;

type Answer = Result<Reply, Broken>;

fn layout(page: usize) -> Value {
    let block = object! {
        "block_label" => "text", "block_content" => format!("page {page}"),
        "block_bbox" => array![20, 30, 300, 80], "block_id" => 0, "global_block_id" => 0, "global_group_id" => 0,
    };
    object! {
        "prunedResult" => object! { "width" => 400, "height" => 600, "parsing_res_list" => array![block] },
        "markdown" => object! { "text" => format!("page {page}\n\n<img src=\"imgs/a.jpg\">"), "images" => object! {
            "imgs/a.jpg" => format!("https://paddle.test/image/{page}.jpg?signature=SECRET"),
        } },
    }
}

/// 照官方的样子：交了给任务号，第二次查才做完，结果几页一行。
#[derive(Default)]
struct Service {
    jobs: HashMap<String, (Vec<usize>, usize)>,
}

impl Service {
    fn answer(&mut self, got: &Got) -> Answer {
        let last = got.url.rsplit('/').next().unwrap();
        if got.method == "POST" {
            let id = format!("job-{}", self.jobs.len());
            self.jobs.insert(id.clone(), (got.paddle_pages(), 0));
            return json(object! { "code" => 0, "data" => object! { "jobId" => id } });
        }
        if got.url.contains("/image/") {
            return reply(200, "image");
        }
        if let Some(id) = last.strip_suffix(".jsonl?signature=SECRET") {
            let all = &self.jobs[id].0;
            let lines = all.chunks(2).map(|pages| {
                let sizes: Vec<_> = pages.iter().map(|_| object! { "width" => 400, "height" => 600 }).collect();
                let layouts: Vec<_> = pages.iter().map(|page| layout(*page)).collect();
                let info = object! { "numPages" => all.len(), "type" => "pdf", "pages" => sizes };
                text(&object! { "result" => object! { "layoutParsingResults" => layouts, "dataInfo" => info } })
            });
            return reply(200, &lines.collect::<Vec<_>>().join("\n"));
        }
        let (_, polls) = self.jobs.get_mut(last).unwrap();
        *polls += 1;
        let state = if *polls > 1 { "done" } else { "pending" };
        let url = object! { "jsonUrl" => format!("https://paddle.test/{last}.jsonl?signature=SECRET") };
        json(object! { "code" => 0, "data" => object! { "state" => state, "resultUrl" => url } })
    }
}

fn run(task: &Task, pages: usize, http: &Fake, clock: &FakeClock) -> bool {
    task.run("paddle", file(&task.source(pages)), object! {}, http, clock)
}

/// 交任务一直这么回，失败成什么样；返回（归类，交了几次）。
fn rejected(name: &str, status: u16, body: &str) -> (Value, usize) {
    let (task, clock) = (Task::new(name), FakeClock::default());
    let http = Fake::new(|_: &Got| reply(status, body));
    assert!(!run(&task, 2, &http, &clock));
    task.assert_no_key();
    (task.failure(), http.count("POST"))
}

fn code(failure: &Value) -> &str {
    failure["failure_code"].as_str().unwrap()
}

#[test]
fn chunks_run_side_by_side_and_come_back_as_one_document() {
    let (task, clock) = (Task::new("paddle-book"), FakeClock::default());
    let mut service = Service::default();
    let http = Fake::new(move |got| service.answer(got));
    assert!(run(&task, 25, &http, &clock));
    let got = http.got();
    let posts: Vec<_> = got.iter().filter(|got| got.method == "POST").collect();
    assert_eq!(posts.iter().map(|got| got.paddle_pages().len()).collect::<Vec<_>>(), [10, 10, 5]);
    // 三片都交了才开始查
    assert!(got[..3].iter().all(|got| got.method == "POST") && got[3].method == "GET");
    assert_eq!(got[0].url, "https://paddle.test/api/v2/ocr/jobs");
    assert!(got[0].headers.contains(&("Authorization".into(), format!("bearer {KEY}"))));
    let form = String::from_utf8_lossy(&got[0].body).into_owned();
    assert!(form.contains("PaddleOCR-VL") && form.contains(r#""max_num_input_imgs": 999"#));
    // 结果、图片在签名地址上，不带 Token
    assert!(got.iter().filter(|got| got.url.contains("SECRET")).all(|got| got.headers.is_empty()));

    let manifest = task.json("ocr/stream/manifest.json");
    assert_eq!((manifest["done"].as_bool(), manifest["seq"].as_i64()), (Some(true), Some(4)));
    let pages = &task.json("ocr/normalized/document.v1.json")["pages"];
    assert_eq!(pages[24]["blocks"][0]["text"].as_str(), Some("page 24"));
    let raw = task.json("ocr/result.json");
    assert_eq!(raw["_meta"]["transport"].as_str(), Some("official_http_chunked"));
    assert_eq!(raw["dataInfo"]["numPages"].as_i64(), Some(25));
    // 每片的块号都从 0 编，拼起来要错开
    let id = |page: usize| raw["layoutParsingResults"][page]["prunedResult"]["parsing_res_list"][0]["global_block_id"].as_i64();
    assert_eq!((id(0), id(10), id(20)), (Some(0), Some(10_000), Some(20_000)));
    assert!(task.root.join("md/images/page-25/imgs/a.jpg").exists());
    assert!(task.read("md/full.md").contains("images/page-25/imgs/a.jpg"));
    task.assert_no_key();
}

#[test]
fn finished_chunks_are_published_in_place_and_never_submitted_again() {
    let (task, clock) = (Task::new("paddle-resume"), FakeClock::default());
    let mut service = Service::default();
    // 第二片一直没做完，第三次查它时断开
    let http = Fake::new(|got| {
        if got.url.ends_with("/job-1") && service.jobs["job-1"].1 >= 1 {
            let manifest = task.json("ocr/stream/manifest.json");
            assert_eq!(manifest["ready_page_indices"].as_array().unwrap().len(), 10);
            let document = task.json("ocr/stream/document.v1.json");
            assert_eq!(document["pages"].as_array().unwrap().len(), 15);
            assert_eq!(document["pages"][12]["blocks"].as_array().unwrap().len(), 0);
            return reply(401, "");
        }
        service.answer(got)
    });
    assert!(!run(&task, 15, &http, &clock));
    assert_eq!(http.count("POST"), 2);
    let mut service = Service::default();
    let http = Fake::new(move |got| service.answer(got));
    assert!(run(&task, 15, &http, &clock));
    let posts = http.got().into_iter().filter(|got| got.method == "POST");
    assert_eq!(posts.map(|got| got.paddle_pages()).collect::<Vec<_>>(), [[10, 11, 12, 13, 14]]);
    assert!(task.log().contains("paddle-chunks: pages=15 chunks=2 cached=1"));
}

#[test]
fn a_chunk_stuck_in_the_queue_is_submitted_once_more() {
    let (task, clock) = (Task::new("paddle-hedge"), FakeClock::default());
    let mut service = Service::default();
    let http = Fake::new(move |got| {
        let answer = service.answer(got);
        if got.url.ends_with("/job-0") {
            return json(object! { "code" => 0, "data" => object! { "state" => "pending" } });
        }
        answer
    });
    assert!(run(&task, 3, &http, &clock));
    assert_eq!(http.count("POST"), 2);
    assert!(clock.now() >= 15.0 && task.log().contains("chunk 1-3 still queued after 15.0s; submitting again"));
}

#[test]
fn a_failed_chunk_is_submitted_three_times() {
    let (task, clock) = (Task::new("paddle-failed"), FakeClock::default());
    let mut service = Service::default();
    let http = Fake::new(move |got| match got.method {
        "GET" => json(object! { "code" => 11003, "msg" => "解析失败" }),
        _ => service.answer(got),
    });
    assert!(!run(&task, 3, &http, &clock));
    assert_eq!(http.count("POST"), 3);
    let failure = task.failure();
    assert_eq!((code(&failure), failure["upstream"]["code"].as_str()), ("ocr_provider_failed", Some("11003")));
    assert_eq!(failure["raw_exception_message"].as_str(), Some("Paddle 第 1-3 页交了 3 次都失败：解析失败"));
}

#[test]
fn a_full_queue_waits_and_is_submitted_again() {
    let full = r#"{"code": 10010, "msg": "queue full"}"#;
    let (task, clock) = (Task::new("paddle-queue"), FakeClock::default());
    let (mut service, mut count) = (Service::default(), 0);
    let http = Fake::new(|got| {
        count += 1;
        if count < 3 { reply(200, full) } else { service.answer(got) }
    });
    assert!(run(&task, 2, &http, &clock));
    assert_eq!(clock.slept()[..2], [10.0, 20.0]);
    let (failure, posts) = rejected("paddle-queue-full", 200, full);
    assert_eq!((code(&failure), posts, failure["retryable"].as_bool()), ("upstream_rate_limited", 3, Some(true)));
}

#[test]
fn business_codes_say_what_is_wrong() {
    let quota = r#"{"traceId": "t", "code": 12001, "msg": "超出额度"}"#;
    let (failure, posts) = rejected("paddle-quota", 403, quota);
    assert_eq!((code(&failure), posts), ("upstream_quota_exhausted", 1));
    let legacy = r#"{"logId": "t", "errorCode": 12001, "errorMsg": "超出额度"}"#;
    assert_eq!(code(&rejected("paddle-legacy", 403, legacy).0), "upstream_quota_exhausted");
    let (failure, posts) = rejected("paddle-401", 401, r#"{"msg": "no"}"#);
    assert_eq!((code(&failure), posts), ("auth_failed", 1));
    let (failure, posts) = rejected("paddle-503", 503, "");
    assert_eq!((code(&failure), posts), ("ocr_provider_failed", 3));
    let (failure, posts) = rejected("paddle-429", 429, "");
    assert_eq!((code(&failure), posts), ("upstream_rate_limited", 3));
    assert!(!rejected("paddle-empty", 200, r#"{"code": 0, "data": {}}"#).0.is_null());
}

#[test]
fn a_signed_url_never_shows_in_logs_or_errors() {
    let (task, clock) = (Task::new("paddle-signed"), FakeClock::default());
    let mut service = Service::default();
    let http = Fake::new(move |got| {
        if got.url.contains("/image/1") { reply(503, "") } else { service.answer(got) }
    });
    assert!(!run(&task, 2, &http, &clock));
    let logs = task.log() + &task.read("logs/provider-pipeline.stderr.log") + &task.read("ocr/stream/manifest.json");
    assert!(logs.contains("https://paddle.test/image/1.jpg?…redacted…") && !logs.contains("SECRET"));
}

/// 名字跑到 `md/images/` 外面的、地址不许连的图跳过；这页的正文和别的图照旧。
#[test]
fn unsafe_images_are_skipped_and_the_page_stays() {
    let (task, clock) = (Task::new("paddle-unsafe"), FakeClock::default());
    let mut service = Service::default();
    let http = Fake::new(|got| {
        if got.url.starts_with("http://169.254.169.254") || got.url.starts_with("file:") {
            return Err(Broken::REFUSED);
        }
        let answer = service.answer(got)?;
        let line = std::str::from_utf8(&answer.body).unwrap_or_default();
        let bad = r#""images": {"../../../../evil.jpg": "aGk=", "page-1/../../../evil.jpg": "aGk=", "a\\..\\..\\..\\evil.jpg": "aGk=",
            "imgs/meta.jpg": "http://169.254.169.254/x?signature=SECRET", "imgs/file.jpg": "file:///etc/hosts", "imgs/b.jpg": "aGk=", "#;
        reply(200, &line.replace(r#""images": {"#, &bad.replace('\n', "")))
    });
    assert!(run(&task, 1, &http, &clock), "{}", task.log());
    let markdown = task.read("md/full.md");
    assert!(markdown.contains("page 0") && markdown.contains("images/page-1/imgs/a.jpg"), "{markdown}");
    let list = |path: &str| {
        let mut names: Vec<_> = std::fs::read_dir(task.root.join(path)).unwrap().map(|file| file.unwrap().file_name().into_string().unwrap()).collect();
        names.sort();
        names
    };
    assert_eq!(list("md/images/page-1/imgs"), ["a.jpg", "b.jpg"]);
    assert_eq!(list("md/images"), ["page-1"]);
    assert_eq!(list("md"), ["full.md", "images"]);
    let log = task.log();
    assert!(log.contains("PaddleOCR 有 5 张图没有保存") && !log.contains("SECRET"), "{log}");
    // 图片只许连公网和配置的服务商主机；自己的接口不限
    let got = http.got();
    assert!(got.iter().all(|got| got.public_or.is_some() == (got.url.contains("/image/") || got.url.contains("signature=SECRET") && got.url.contains("169.254") || got.url.starts_with("file:"))));
    assert!(got.iter().filter_map(|got| got.public_or.as_deref()).all(|configured| configured == "https://paddle.test/"));
}

/// 失败记在真的那一步上，不是一律「整理」。
#[test]
fn failures_say_where_they_happened() {
    let stage = |name, status, body| rejected(name, status, body).0["failed_stage"].as_str().unwrap().to_owned();
    assert_eq!(stage("paddle-stage-token", 401, "{}"), "provider");
    assert_eq!(stage("paddle-stage-down", 503, ""), "provider");
}
