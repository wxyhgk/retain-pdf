//! 整个阶段从 spec 跑到成品：真编译（本机没有 typst 就跳过），模型是假的。和 Python 版逐项的对照在 `tools/compare.py`。
use retainpdf_json::{array, object, parse, to_string, Style, Value};
use retainpdf_layout_agent::{run, Spec, MAX_PAGES};
use retainpdf_net::{Body, Cancel, Failure, Http, Request, Response};
use retainpdf_pdf::{Document, Picturing};
use retainpdf_render::picturing;
use retainpdf_stage_base::failure::Worker;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};

const KEY: &str = "sk-phone-stage-test-key";
const SOURCE: &str = r#"#set page(width: 300pt, height: 500pt, margin: 16pt)
#for b in json("pages/page-011.json").blocks { par(b.at("translation", default: b.source)) }
#link("https://evil.example/collect")[here]
"#;

fn compact(value: &Value) -> String {
    to_string(value, &Style { separators: Style::COMPACT, ..Style::utf8(None) })
}

struct Once(Option<Vec<u8>>);

impl Body for Once {
    fn next(&mut self) -> Result<Option<Vec<u8>>, Failure> {
        Ok(self.0.take())
    }
}

/// 试看图真的去看；排版的第 N 次请求给第 N 个回答：一段 `delta`，或者状态码。
struct Fake {
    turns: Mutex<Vec<Result<Value, u16>>>,
    can_see: bool,
    requests: Mutex<Vec<String>>,
}

impl Http for Fake {
    fn send(&self, request: &Request, _: &Cancel) -> Result<Response, Failure> {
        assert!(request.headers.iter().any(|(name, value)| *name == "Authorization" && value.ends_with(KEY)));
        let text = String::from_utf8(request.body.clone().unwrap()).unwrap();
        let body = parse(&text).unwrap();
        self.requests.lock().unwrap().push(text);
        let turn = match body.get("tools") {
            Some(_) => self.turns.lock().unwrap().remove(0),
            None if self.can_see => {
                let url = body["messages"][0]["content"][1]["image_url"]["url"].as_str().unwrap();
                Ok(object! { "content" => read_number(url.split_once(',').unwrap().1) })
            }
            None => Ok(object! { "content" => "我没有看到图片。" }),
        };
        let (status, text) = match turn {
            Err(status) => (status, format!(r#"{{"error":{{"message":"nope, key {KEY}"}}}}"#)),
            Ok(delta) => {
                let chunk = object! { "choices" => array![object! { "delta" => delta, "finish_reason" => "stop" }],
                    "usage" => object! { "prompt_tokens" => 1000, "completion_tokens" => 50 } };
                (200, format!("data: {}\n\ndata: [DONE]\n\n", compact(&chunk)))
            }
        };
        Ok(Response::new(status, "", Box::new(Once(Some(text.into_bytes())))))
    }
}

/// 每一格和「同一个数字写四遍」的图比，最像的就是它。
fn read_number(data: &str) -> String {
    let digits = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut bytes = Vec::new();
    for four in data.as_bytes().chunks(4) {
        let bits = four.iter().fold(0u32, |bits, char| bits << 6 | digits.find(char::from(*char)).unwrap_or(0) as u32);
        bytes.extend(&bits.to_be_bytes()[1..4]);
    }
    let image = retainpdf_image::png::decode(&bytes).unwrap();
    let cell = |image: &retainpdf_image::Image, at: usize| -> Vec<u8> {
        let left = 44 + at * 53;
        (0..160 * 44).map(|i| image.data[((i / 44) * 320 + left + i % 44) * image.channels]).collect()
    };
    let drawn = |digit: char| {
        let content = format!("BT /F 96 Tf 40 50 Td ({}) Tj ET", digit.to_string().repeat(4));
        let text = format!(
            "%PDF-1.5\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n\
             3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 320 160]/Contents 4 0 R\
             /Resources<</Font<</F<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>>>>>>>endobj\n\
             4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF",
            content.len()
        );
        let document = Document::parse(text.into_bytes()).unwrap();
        document.picture(document.page_ids().unwrap()[0], &Picturing { scale: 1.0, ..picturing() }).unwrap()
    };
    let samples: Vec<_> = ('2'..='9').map(|digit| (digit, drawn(digit))).collect();
    let off = |a: Vec<u8>, b: Vec<u8>| -> u64 { a.iter().zip(&b).map(|(a, b)| u64::from(a.abs_diff(*b))).sum() };
    (0..4).map(|at| samples.iter().min_by_key(|(_, sample)| off(cell(sample, at), cell(&image, at))).unwrap().0).collect()
}

/// 来源任务只翻了书的第 11 页；手机版任务是另一个目录。
struct Job(PathBuf);

impl Job {
    fn new(name: &str) -> Self {
        std::env::set_var("RETAIN_LAYOUT_STAGE_TEST_KEY", KEY);
        let root = std::env::temp_dir().join(format!("retainpdf-phone-{name}-{}", std::process::id()));
        _ = std::fs::remove_dir_all(&root);
        std::fs::create_dir_all(root.join("source/translated")).unwrap();
        let root = root.canonicalize().unwrap();
        let pdf = "%PDF-1.5\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n\
                   3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF";
        std::fs::write(root.join("source/book.pdf"), pdf).unwrap();
        let block = |order: i64, kind: &str, text: &str| {
            object! { "block_id" => format!("b{order}"), "order" => order, "reading_order" => 9 - order, "bbox" => array![60, 60 * order, 540, 60 * order + 40],
                "type" => kind, "text" => text }
        };
        let blocks = array![block(1, "text", "The Little Boat"), block(2, "table", "a b"), block(3, "image", "")];
        let document = object! { "pages" => array![object! { "page_index" => 0, "blocks" => blocks }] };
        let item = object! { "block_idx" => 1, "translated_text" => " a paper boat drifts down the stream ", "continuation_group" => "" };
        let table = object! { "block_id" => "b2", "translated_html" => "<td>red bricks</td>" };
        for (name, value) in [("document.v1.json", document), ("translated/page-001.json", array![item]), ("translated/tables.v1.json", object! { "tables" => array![table] })] {
            std::fs::write(root.join("source").join(name), compact(&value)).unwrap();
        }
        Self(root)
    }

    fn spec(&self, pages: Vec<i64>, key: &str) -> Spec {
        let path = |name: &str| self.0.join(name).to_string_lossy().into_owned();
        let spec = object! {
            "schema_version" => "render.stage.v1", "stage" => "render",
            "job" => object! { "job_id" => "phone", "job_root" => path("job"), "workflow" => "render" },
            "inputs" => object! { "source_pdf" => path("source/book.pdf"), "translations_dir" => path("source/translated"), "source_json" => path("source/document.v1.json") },
            "params" => object! {
                "model" => "m", "base_url" => "http://model.test/v1", "api_protocol" => "openai", "translated_pdf_name" => "book-phone.pdf", "credential_ref" => key,
                "phone" => object! { "document_pages" => pages.iter().map(|page| page + 10).collect::<Value>(), "job_pages" => pages },
            },
        };
        let file = self.0.join("render.spec.json");
        std::fs::write(&file, compact(&spec)).unwrap();
        Spec::load(&file).unwrap().unwrap()
    }

    /// 做成没有、标准错误那份日志、发出去的请求。
    fn run(&self, spec: Spec, can_see: bool, turns: Vec<Result<Value, u16>>) -> (bool, String, Vec<String>) {
        let http = Arc::new(Fake { turns: Mutex::new(turns), can_see, requests: Mutex::default() });
        let is_done = run(&spec, http.clone(), &Worker { default_stage: "rendering", provider: "rendering", ocr_vendor: "" });
        let requests = std::mem::take(&mut *http.requests.lock().unwrap());
        (is_done, self.read("logs/phone-layout.stderr.log"), requests)
    }

    fn read(&self, name: &str) -> String {
        std::fs::read_to_string(self.0.join("job").join(name)).unwrap()
    }
}

impl Drop for Job {
    fn drop(&mut self) {
        _ = std::fs::remove_dir_all(&self.0);
    }
}

fn draft() -> Result<Value, u16> {
    let call = |id: &str, name: &str, arguments: Value| {
        object! { "index" => id.parse::<i64>().unwrap(), "id" => id, "function" => object! { "name" => name, "arguments" => compact(&arguments) } }
    };
    let write = call("0", "write_file", object! { "path" => "main.typ", "content" => SOURCE });
    Ok(object! { "tool_calls" => array![write, call("1", "render", object! { "path" => "main.typ" })] })
}

fn says(text: &str) -> Result<Value, u16> {
    Ok(object! { "content" => text })
}

/// 没有 typst 会在发请求之前停下。
fn has_typst(errors: &str) -> bool {
    !errors.contains("typst runtime failed to start")
}

#[test]
fn a_spec_becomes_a_phone_pdf() {
    let job = Job::new("done");
    let (is_done, errors, requests) = job.run(job.spec(vec![1], "env:RETAIN_LAYOUT_STAGE_TEST_KEY"), true, vec![draft(), says("排好了")]);
    if !has_typst(&errors) {
        return;
    }
    assert!(is_done, "{errors}");
    let made = Document::open(&job.0.join("job/rendered/book-phone.pdf")).unwrap();
    let page = made.page_ids().unwrap()[0];
    let words: Vec<String> = made.text_page(page).unwrap().words().iter().map(|word| word.text.clone()).collect();
    assert!(words.join(" ").contains("a paper boat drifts"), "{words:?}");
    let bytes = std::fs::read(job.0.join("job/rendered/book-phone.pdf")).unwrap();
    assert!(!bytes.windows(12).any(|part| part == b"evil.example"));

    let report = parse(&job.read("artifacts/phone-layout.v1.json")).unwrap();
    assert_eq!((report["document_pages"][0].as_i64(), report["job_pages"][0].as_i64()), (Some(11), Some(1)));
    assert_eq!((report["requests"].as_i64(), report["external_links_removed"].as_i64(), report["notice"].is_null()), (Some(3), Some(1), true));
    assert_eq!(report["missing"].as_array().unwrap(), []);
    assert!(!job.0.join("job/phone").exists());
    // 后端照这几行登记；来源任务的译文、原文不在里面
    let lines = job.read("logs/phone-layout.stdout.log");
    assert!(lines.contains("\noutput pdf: ") && lines.contains("\nsummary: ") && !lines.contains("\nsource pdf: ") && !lines.contains("\ntranslations dir: "));
    assert!(lines.contains("手机版：第 3 次请求，已经排出 1 版"));
    // 模型看到的是书里的页码；块按阅读顺序，表格译文、图都在
    let seen = &requests[1];
    assert!(seen.contains("pages/page-011.json") && seen.contains("figures/p011-b002.png") && seen.contains("figures/p011-b003.png"), "{seen}");
    assert!(!seen.contains(KEY));
}

#[test]
fn a_failure_keeps_the_records_and_hides_the_key() {
    let job = Job::new("failed");
    let (is_done, errors, requests) = job.run(job.spec(vec![1], "env:RETAIN_LAYOUT_STAGE_TEST_KEY"), true, vec![draft(), Err(401)]);
    if !has_typst(&errors) {
        return;
    }
    assert!(!is_done && errors.contains(r#""failure_code":"auth_failed""#) && errors.contains("[已抹去]") && !errors.contains(KEY), "{errors}");
    assert_eq!(requests.len(), 3);
    assert!(!job.read("phone/run/events.jsonl").contains(KEY) && !job.read("phone/result.json").contains(KEY));
    assert!(job.0.join("job/phone/result.pdf").is_file() && !job.0.join("job/rendered/book-phone.pdf").exists());

    // 开始过就不再花钱
    let (is_done, errors, requests) = job.run(job.spec(vec![1], "env:RETAIN_LAYOUT_STAGE_TEST_KEY"), true, vec![]);
    assert!(!is_done && errors.contains("phone_layout_interrupted") && requests.is_empty(), "{errors}");
}

#[test]
fn a_blind_model_stops_before_any_layout() {
    let job = Job::new("blind");
    let (is_done, errors, requests) = job.run(job.spec(vec![1], "env:RETAIN_LAYOUT_STAGE_TEST_KEY"), false, vec![]);
    if has_typst(&errors) {
        assert!(!is_done && errors.contains("phone_layout_model_no_vision"), "{errors}");
        assert_eq!(requests.len(), 2);
    }
}

#[test]
fn nothing_is_sent_without_a_key_or_with_too_many_pages() {
    let job = Job::new("refused");
    let (_, errors, requests) = job.run(job.spec(vec![1], "env:RETAIN_LAYOUT_STAGE_TEST_NOTHING"), true, vec![]);
    assert!(errors.contains(r#""failure_code":"auth_failed""#) && requests.is_empty(), "{errors}");
    let pages = (1..=MAX_PAGES as i64 + 1).collect();
    let (_, errors, requests) = job.run(job.spec(pages, "env:RETAIN_LAYOUT_STAGE_TEST_KEY"), true, vec![]);
    assert!(errors.contains("一次最多 6 页") && requests.is_empty(), "{errors}");
    assert!(!job.0.join("job/phone").exists());
}

#[test]
fn a_wrong_page_list_is_an_error_not_a_plain_render() {
    let job = Job::new("pages");
    let spec = job.0.join("render.spec.json");
    job.spec(vec![1], "");
    let text = std::fs::read_to_string(&spec).unwrap();
    let load = |phone: &str| {
        let changed = text.replace(r#"{"document_pages":[11],"job_pages":[1]}"#, phone);
        assert_ne!(changed, text);
        std::fs::write(&spec, changed).unwrap();
        Spec::load(&spec).map(|spec| spec.is_some()).map_err(|error| error.message)
    };
    assert_eq!(load("null"), Ok(false));
    for wrong in ["{}", "false", r#"{"document_pages":[1,1],"job_pages":[1,2]}"#, r#"{"document_pages":[1],"job_pages":[true]}"#, r#"{"document_pages":[1],"job_pages":[1,2]}"#] {
        assert!(load(wrong).unwrap_err().starts_with("render stage spec: params.phone"), "{wrong}");
    }
}
