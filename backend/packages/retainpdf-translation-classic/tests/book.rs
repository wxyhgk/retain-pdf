//! 用假模型整本翻一遍。和 Python 版的对照在 `tools/compare.py`。
use retainpdf_json::{array, object, parse, to_string, Object, Value};
use retainpdf_model_client::{Client, Clock, ControlContext, ExecutorRoute, Result, Settings};
use retainpdf_net::{Body, Cancel, Failure, Http, Request as HttpRequest, Response};
use retainpdf_stage_base::events::Events;
use retainpdf_stage_base::ocr_stream::OcrStreamWriter;
use retainpdf_translation_classic::{translate_item, Classic};
use retainpdf_translation_workflow::engine::{Endpoint, Glossary, Request, Shared};
use retainpdf_translation_workflow::execute::{execute, Finished};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::Duration;

const APPLE: &str = "The apple tree grows slowly in cold regions and rarely bears fruit before its tenth year of life.";
const PEAR: &str = "The pear tree prefers a warm valley and needs careful pruning at the end of every single winter.";
const PLUM: &str = "The plum tree tolerates poor soil and will flower early whenever the spring turns out to be mild.";

type Answer = Box<dyn Fn(&str, usize) -> (u16, String) + Send + Sync>;

/// `answer` 收到最后一条消息和这句话问到第几次，给出状态码和回答。
struct Model {
    answer: Answer,
    asked: Mutex<Vec<String>>,
}

struct Whole(Option<Vec<u8>>);

impl Body for Whole {
    fn next(&mut self) -> std::result::Result<Option<Vec<u8>>, Failure> {
        Ok(self.0.take())
    }
}

impl Http for Model {
    fn send(&self, request: &HttpRequest, _: &Cancel) -> std::result::Result<Response, Failure> {
        let sent = parse(std::str::from_utf8(request.body.as_ref().unwrap()).unwrap()).unwrap();
        let question = sent["messages"].as_array().unwrap().last().unwrap()["content"].as_str().unwrap().to_owned();
        let nth = {
            let mut asked = self.asked.lock().unwrap();
            asked.push(question.clone());
            asked.iter().filter(|other| **other == question).count()
        };
        let (status, text) = (self.answer)(&question, nth);
        let reply = match &sent["operation_id"] {
            Value::Null => object! {"choices" => array![object! {"message" => object! {"content" => text}, "finish_reason" => "stop"}]},
            operation => object! {
                "operation_id" => operation.clone(), "unit_id" => sent["unit_id"].clone(), "status" => "succeeded",
                "result" => object! {"content" => text},
            },
        };
        let mut response = Response::new(status, "application/json", Box::new(Whole(Some(to_string(&reply, &Default::default()).into_bytes()))));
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

/// 每页几段的归一化文档。
fn document(pages: &[&[&str]]) -> Value {
    let page = |(index, paragraphs): (usize, &&[&str])| {
        let block = |(at, text): (usize, &&str)| {
            let top = 100 * at as i64;
            let bbox = array![50, top, 500, top + 60];
            let line = object! {"bbox" => bbox.clone(), "spans" => array![object! {"type" => "text", "text" => *text, "bbox" => bbox.clone()}]};
            object! {
                "block_id" => format!("p{index}b{at}"), "page_index" => index as i64, "order" => at as i64, "type" => "text", "sub_type" => "body", "layout_role" => "paragraph", "semantic_role" => "body",
                "bbox" => bbox, "content" => object! {"kind" => "text", "text" => *text}, "text" => *text, "lines" => array![line],
                "policy" => object! {"translate" => true, "translate_reason" => "body"},
            }
        };
        let blocks: Vec<Value> = paragraphs.iter().enumerate().map(block).collect();
        object! {"page_index" => index as i64, "width" => 600, "height" => 800, "unit" => "pt", "blocks" => blocks}
    };
    let count = pages.len() as i64;
    let pages: Vec<Value> = pages.iter().enumerate().map(page).collect();
    object! {"schema" => "normalized_document_v1", "schema_version" => "1.1", "page_count" => count, "pages" => pages}
}

/// 每个测试一个目录；译文缓存各本书共用，所以名字也写进模型名。
struct Job {
    name: &'static str,
    dir: PathBuf,
}

impl Drop for Job {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.dir);
    }
}

impl Job {
    fn new(name: &'static str, paragraphs: &[&str]) -> Self {
        let root = std::env::temp_dir().join(format!("retainpdf-classic-{}", std::process::id()));
        std::env::set_var("OUTPUT_ROOT", &root);
        let dir = root.join(name);
        std::fs::create_dir_all(dir.join("translated")).unwrap();
        let document = document(&[paragraphs]);
        std::fs::write(dir.join("document.json"), to_string(&document, &Default::default())).unwrap();
        Self { name, dir }
    }

    fn request(&self, batch_size: usize) -> Request {
        Request {
            document: self.dir.join("document.json"),
            ocr_dir: None,
            source_pdf: None,
            output_dir: self.dir.join("translated"),
            start_page: 0,
            end_page: -1,
            translator: Endpoint { model: self.name.into(), base_url: "http://model.invalid/v1".into(), api_key: "k".into() },
            reviewer: Endpoint::default(),
            workers: 2,
            batch_size,
            classify_batch_size: 1,
            mode: "fast".into(),
            math_mode: "direct_typst".into(),
            skips_titles: false,
            rule_profile_name: "general_sci".into(),
            custom_rules_text: String::new(),
            context_mode: "off".into(),
            glossary_mode: "matched".into(),
            memory_mode: "off".into(),
            preparation: "off".into(),
            glossary: Glossary::default(),
            invocation: Object::new(),
        }
    }

    /// 翻一遍，交回结果和问了什么。
    fn translate(
        &self, batch_size: usize, route: Option<ExecutorRoute>, answer: impl Fn(&str, usize) -> (u16, String) + Send + Sync + 'static,
    ) -> (Result<Finished>, Vec<String>) {
        let model = Arc::new(Model { answer: Box::new(answer), asked: Mutex::default() });
        let client = Client::new(model.clone(), Settings::default()).with_clock(Arc::new(NoWait)).with_executor(route);
        let (client, gate, events) = (Arc::new(client), Arc::default(), Events::none());
        let shared = Shared { client: &client, events: &events, sink: &|_: &Value| Ok(()), gate: &gate };
        let mut request = self.request(batch_size);
        request.ocr_dir = Some(self.dir.join("ocr")).filter(|dir| dir.exists());
        let finished = execute(request, &Classic, shared, None);
        let asked = model.asked.lock().unwrap().clone();
        (finished, asked)
    }

    fn saved(&self) -> String {
        std::fs::read_to_string(self.dir.join("translated/page-001.json")).unwrap()
    }
}

/// 问到哪棵树就回哪一句。
fn chinese(question: &str) -> String {
    let known = [("apple", "苹果树在寒冷地区长得很慢，很少在第十年之前结果。"), ("pear", "梨树喜欢温暖的山谷，每年冬末都需要仔细修剪。"), ("plum", "李树耐贫瘠的土壤，春天温和时开花很早。")];
    known.iter().find(|(word, _)| question.contains(word)).unwrap().1.into()
}

fn statuses(finished: &Finished) -> Vec<&str> {
    finished.pages.values().flatten().map(|item| item["final_status"].as_str().unwrap()).collect()
}

#[test]
fn waits_out_the_limit_and_asks_nothing_the_second_time() {
    let job = Job::new("resume", &[APPLE, PEAR]);
    let answer = |question: &str, nth| if question.contains("pear") && nth == 1 { (429, String::new()) } else { (200, chinese(question)) };
    let (finished, asked) = job.translate(1, None, answer);
    assert_eq!((statuses(&finished.unwrap()), asked.len()), (vec!["translated"; 2], 3));
    let (finished, asked) = job.translate(1, None, answer);
    assert_eq!((statuses(&finished.unwrap()), asked.len()), (vec!["translated"; 2], 0));
    assert!(Path::new(&job.dir).join("translated/translation-manifest.json").exists());
}

#[test]
fn keeps_the_original_when_a_block_never_comes_out() {
    let job = Job::new("hopeless", &[APPLE, PEAR]);
    let (finished, asked) = job.translate(1, None, |question, _| (200, if question.contains("pear") { "{\"translated_text\": \"梨".into() } else { chinese(question) }));
    assert_eq!(statuses(&finished.unwrap()), ["translated", "failed"]);
    assert!(job.saved().contains("苹果树"));
    assert_eq!(asked.iter().filter(|question| question.contains("apple")).count(), 1, "只重问没翻成的");
}

#[test]
fn asks_alone_for_the_block_missing_from_a_batch() {
    let job = Job::new("batch", &[APPLE, PEAR, PLUM]);
    let (finished, asked) = job.translate(8, None, |question, _| {
        let blocks: Vec<&str> = question.split("<<<ITEM item_id=").skip(1).collect();
        if blocks.is_empty() {
            return (200, chinese(question));
        }
        let done = blocks.iter().filter(|block| !block.contains("plum"));
        let done = done.map(|block| format!("<<<ITEM item_id={}>>>\n`{}`\n<<<END>>>\n", block.split([' ', '>']).next().unwrap(), chinese(block)));
        (200, done.collect())
    });
    assert_eq!(statuses(&finished.unwrap()), ["translated"; 3]);
    assert!(asked[0].contains("apple") && asked[0].contains("plum"));
    assert!(asked.last().unwrap().contains("plum") && !asked.last().unwrap().contains("<<<ITEM"));
}

/// 走执行器：回答不合格再问一次，再不行整份停下。
#[test]
fn the_executor_gets_one_repair_per_block() {
    let route = || {
        let vars = [
            ("RETAIN_TRANSLATION_TRANSPORT", "rust"), ("RETAIN_MODEL_EXECUTOR_URL", "http://127.0.0.1:9"), ("RETAIN_MODEL_JOB_ID", "job"),
        ];
        let long = "ab".repeat(32);
        let var = |name: &str| match name {
            "RETAIN_MODEL_CAPABILITY" | "RETAIN_MODEL_CONNECTION_FINGERPRINT" => Some(long.clone()),
            _ => vars.iter().find(|(key, _)| *key == name).map(|(_, value)| value.to_string()),
        };
        ExecutorRoute::from_vars(var).unwrap()
    };
    let job = Job::new("executor", &[APPLE]);
    let broken = "{\"translated_text\": \"苹".to_owned();
    let (finished, asked) = job.translate(1, route(), { let broken = broken.clone(); move |_, _| (200, broken.clone()) });
    assert_eq!((finished.err().unwrap().kind(), asked.len()), ("ExecutorError", 2));
    let (finished, asked) = job.translate(1, route(), move |question, nth| (200, if nth == 1 { broken.clone() } else { chinese(question) }));
    assert_eq!((statuses(&finished.unwrap()), asked.len()), (vec!["translated"], 2));
}

/// 边识别边翻，一页一轮。返回怎么都翻不成的那一块问了几次。
fn asked_while_following(name: &'static str, trees: &'static [&'static str]) -> usize {
    let job = Job::new(name, &[]);
    let texts: Vec<[String; 2]> = trees
        .iter()
        .map(|tree| {
            [
                format!("The {tree} tree grows slowly in cold regions and rarely bears fruit before its tenth year of life."),
                format!("Farmers who plant the {tree} in poor soil have to water it twice a week during the whole summer."),
            ]
        })
        .collect();
    let publish = move |writer: &mut OcrStreamWriter, count: usize| {
        let empty: &[&str] = &[];
        let pages: Vec<Vec<&str>> = texts.iter().map(|page| page.iter().map(String::as_str).collect()).collect();
        let pages: Vec<&[&str]> = pages.iter().enumerate().map(|(at, page)| if at < count { &page[..] } else { empty }).collect();
        writer.publish(&document(&pages), count == pages.len(), Some(&(0..count).collect::<Vec<_>>())).unwrap();
    };
    let mut writer = OcrStreamWriter::new(&job.dir.join("ocr"), "test", trees.len()).unwrap();
    publish(&mut writer, 1);
    let state = Mutex::new((writer, 1));
    let (finished, asked) = job.translate(1, None, move |question, _| {
        // 问到最新那页的第一段，下一页就到
        let mut state = state.lock().unwrap();
        let (writer, count) = &mut *state;
        if *count < trees.len() && question.contains(&format!("The {} tree", trees[*count - 1])) {
            *count += 1;
            publish(writer, *count);
        }
        (200, if question.contains("The pear tree") { "{\"translated_text\": \"梨".into() } else { "这种树在寒冷的地方长得很慢，要经常浇水。".into() })
    });
    let statuses = finished.unwrap().pages.values().flatten().filter(|item| item["final_status"].as_str() == Some("translated")).count();
    assert_eq!(statuses, trees.len() * 2 - 1);
    asked.iter().filter(|question| question.contains("The pear tree")).count()
}

#[test]
fn a_hopeless_block_is_not_asked_again_every_round() {
    let short = asked_while_following("follow-short", &["pear", "apple", "plum"]);
    let long = asked_while_following("follow-long", &["pear", "apple", "plum", "olive", "cherry", "walnut", "almond"]);
    assert_eq!(short, long);
}

#[test]
fn one_block_alone_says_why_it_failed_and_is_not_asked_again() {
    let job = Job::new("alone", &[APPLE]);
    let end = job.request(1).translator;
    let item = object! { "item_id" => "p001-b001", "source_text" => APPLE, "protected_source_text" => APPLE, "math_mode" => "direct_typst" };
    let ask = |status: u16| {
        let answer = move |question: &str, _: usize| (status, chinese(question));
        let model = Arc::new(Model { answer: Box::new(answer), asked: Mutex::default() });
        let client = Client::new(model.clone(), Settings::default()).with_clock(Arc::new(NoWait));
        let done = translate_item(&client, &end, &ControlContext::default(), &item, "again");
        let asked = model.asked.lock().unwrap().len();
        (done, asked)
    };
    let (failed, _) = ask(502);
    let failed = failed.unwrap_err();
    assert_eq!(failed.kind(), "DeferredTransportRetry");
    assert!(failed.to_string().contains("502"), "{failed}");
    let (done, asked) = ask(200);
    assert_eq!((done.unwrap()["translated_text"].as_str().unwrap(), asked), (&*chinese("apple"), 1));
    assert_eq!(ask(200).1, 0, "缓存里有了");
}

/// 拿不准接不接的一对只问一次模型：连不上时照规则的来，下次再问；判过的存着，重跑不再问。
#[test]
fn an_unsure_pair_across_pages_is_asked_until_decided() {
    let job = Job::new("unsure", &[]);
    let first = "The apple tree grows slowly in cold regions and rarely bears fruit before its tenth year of life";
    let document = document(&[&[PLUM, first], &["Pear trees prefer a warm valley and need careful pruning at the end of every single winter.", PLUM]]);
    std::fs::write(job.dir.join("document.json"), to_string(&document, &Default::default())).unwrap();
    let is_pair = |question: &str| question.contains("prev_text");
    let count = move |asked: &[String]| asked.iter().filter(|question| is_pair(question)).count();
    let run = |status: u16, decision: &'static str| {
        for name in ["translation-checkpoint.v1.json", "page-001.json", "page-002.json"] {
            _ = std::fs::remove_file(job.dir.join("translated").join(name));
        }
        let (finished, asked) = job.translate(1, None, move |question, _| match is_pair(question) {
            true if decision == "说不清" => (200, decision.into()),
            true => (status, format!("{{\"decisions\": [{{\"pair_id\": \"pair-001-001\", \"decision\": \"{decision}\"}}]}}")),
            false => (200, "这种树在寒冷的地方长得很慢，要经常浇水，每年冬末都需要仔细修剪一次。".into()),
        });
        let groups = finished.unwrap().pages.values().flatten().filter(|item| !item["continuation_group"].as_str().unwrap_or("").is_empty()).count();
        (groups, count(&asked))
    };
    let (groups, asked) = run(502, "join");
    assert!(groups == 0 && asked >= 1, "{groups} {asked}");
    assert_eq!(run(200, "说不清").0, 0, "答得认不出来也照规则的来");
    assert_eq!(run(200, "join"), (2, 1));
    assert_eq!(run(200, "break"), (2, 0), "判过了不再问");
}

/// 页不按次序到：第三页先到，再是第一页，最后第二页。译文、跨页的接续和整本一次翻的一样，每块只问一次。
#[test]
fn pages_out_of_order_come_out_the_same_as_the_whole_book() {
    const HEAD: &str = "Every farmer in the northern valley knows that the olive harvest cannot begin until the workers have carefully inspected the";
    const TAIL: &str = "lower branches of each tree and removed the leaves that were damaged by the early frost in the previous week.";
    const CHERRY: &str = "The cherry tree is the first to lose its leaves when the nights become cold and the days grow short.";
    let pages: [&[&str]; 3] = [&[APPLE, HEAD], &[TAIL, PEAR], &[PLUM, CHERRY]];
    let answer = |question: &str| -> String {
        let known = [("Every farmer", "北方山谷的农民都知道，工人仔细检查每棵树的低枝、摘掉上周早霜冻坏的叶子以后，橄榄才能开始收。"), ("cherry", "夜里变冷、白天变短时，樱桃树最先落叶。")];
        known.iter().find(|(word, _)| question.contains(word)).map_or_else(|| chinese(question), |(_, text)| text.to_string())
    };
    let shown = |finished: Finished| -> Vec<Value> {
        let brief = |item: &Value| array![item["item_id"].clone(), item["continuation_group"].clone(), item["translated_text"].clone()];
        finished.pages.values().flatten().map(brief).collect()
    };

    let whole = Job::new("whole", &[]);
    std::fs::write(whole.dir.join("document.json"), to_string(&document(&pages), &Default::default())).unwrap();
    let (finished, asked) = whole.translate(1, None, move |question, _| (200, answer(question)));
    let expected = shown(finished.unwrap());
    assert_eq!((expected.len(), asked.len()), (6, 5));
    assert!(!expected[1][1].as_str().unwrap().is_empty() && expected[1][1] == expected[2][1], "跨页那句接上了");

    let job = Job::new("out-of-order", &[]);
    let publish = move |writer: &mut OcrStreamWriter, ready: &[usize]| {
        let shown: Vec<&[&str]> = (0..3).map(|page| if ready.contains(&page) { pages[page] } else { &[] }).collect();
        writer.publish(&document(&shown), ready.len() == 3, Some(ready)).unwrap();
    };
    let mut writer = OcrStreamWriter::new(&job.dir.join("ocr"), "test", 3).unwrap();
    publish(&mut writer, &[2]);
    let writer = Mutex::new(writer);
    let (finished, again) = job.translate(1, None, move |question, nth| {
        assert_eq!(nth, 1, "问了两次：{question}");
        // 只有第三页时问得到樱桃（李树扣着，不知道接不接上一页），再到第一页的苹果
        if question.contains("cherry") {
            publish(&mut writer.lock().unwrap(), &[0, 2]);
        } else if question.contains("apple") {
            publish(&mut writer.lock().unwrap(), &[0, 1, 2]);
        }
        (200, answer(question))
    });
    assert_eq!(shown(finished.unwrap()), expected);
    let order: Vec<_> = again.iter().map(|question| ["cherry", "apple"].iter().position(|word| question.contains(word))).collect();
    assert_eq!((&order[..2], again.len()), (&[Some(0), Some(1)][..], asked.len()));
}

#[test]
fn a_failed_ocr_stops_the_translation_that_follows_it() {
    let job = Job::new("ocr-failed", &[]);
    let mut writer = OcrStreamWriter::new(&job.dir.join("ocr"), "test", 10).unwrap();
    writer.publish(&document(&[&[APPLE, PEAR]]), false, Some(&[0])).unwrap();
    let writer = Mutex::new(writer);
    let (finished, _) = job.translate(1, None, move |question, _| {
        writer.lock().unwrap().fail("GLM-OCR 请求被拒绝 status=401", None).unwrap();
        (200, chinese(question))
    });
    let error = finished.err().unwrap();
    assert!(error.to_string().contains("1/10 pages") && error.to_string().contains("status=401"), "{error}");
}
