//! 假的服务商、假的表，和一个能整段跑的任务目录。
#![allow(dead_code)]

use retainpdf_json::{object, Object, Style, Value};
use retainpdf_normalize::passes::ocr_model::no_model;
use retainpdf_ocr::http::{Broken, Http, Reach, Reply, Request};
use retainpdf_ocr::Clock;
use retainpdf_pdf::Document;
use retainpdf_py::Py;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, Once};
use std::time::Duration;

pub const KEY: &str = "sk-very-secret";

/// 几页，第 i 页宽 200+i，好认出交上去的是哪几页。
pub fn pdf(pages: usize) -> Vec<u8> {
    let kids: Vec<_> = (0..pages).map(|page| format!("{} 0 R", 3 + page)).collect();
    let mut objects = vec![
        "<</Type/Catalog/Pages 2 0 R>>".to_owned(),
        format!("<</Type/Pages/Count {pages}/Kids[{}]>>", kids.join(" ")),
    ];
    objects.extend((0..pages).map(|page| format!("<</Type/Page/Parent 2 0 R/MediaBox[0 0 {} 300]>>", 200 + page)));
    build(&objects)
}

/// 每页一段内容流的书，字体 `/F` 是 Helvetica、`/M` 是 Courier，页宽同上。
pub fn drawn(pages: &[String]) -> Vec<u8> {
    let kids: Vec<_> = (0..pages.len()).map(|page| format!("{} 0 R", 5 + page * 2)).collect();
    let font = |name: &str| format!("<</Type/Font/Subtype/Type1/BaseFont/{name}/Encoding/WinAnsiEncoding>>");
    let mut objects = vec![
        "<</Type/Catalog/Pages 2 0 R>>".to_owned(),
        format!("<</Type/Pages/Count {}/Kids[{}]>>", pages.len(), kids.join(" ")),
        font("Helvetica"),
        font("Courier"),
    ];
    for (page, content) in pages.iter().enumerate() {
        let (width, stream) = (200 + page, 6 + page * 2);
        objects.push(format!(
            "<</Type/Page/Parent 2 0 R/MediaBox[0 0 {width} 300]/Resources<</Font<</F 3 0 R/M 4 0 R>>>>/Contents {stream} 0 R>>"
        ));
        objects.push(format!("<</Length {}>>\nstream\n{content}\nendstream", content.len()));
    }
    build(&objects)
}

/// 一行字：字体、字号、位置。
pub fn line(font: &str, size: f64, at: (f64, f64), text: &str) -> String {
    format!("BT /{font} {size} Tf {} {} Td ({text}) Tj ET ", at.0, at.1)
}

fn build(objects: &[String]) -> Vec<u8> {
    let mut out = b"%PDF-1.4\n".to_vec();
    let mut offsets = Vec::new();
    for (index, object) in objects.iter().enumerate() {
        offsets.push(out.len());
        out.extend(format!("{} 0 obj\n{object}\nendobj\n", index + 1).bytes());
    }
    let (xref, count) = (out.len(), objects.len() + 1);
    out.extend(format!("xref\n0 {count}\n0000000000 65535 f \n").bytes());
    offsets.iter().for_each(|offset| out.extend(format!("{offset:010} 00000 n \n").bytes()));
    out.extend(format!("trailer<</Size {count}/Root 1 0 R>>\nstartxref\n{xref}\n%%EOF\n").bytes());
    out
}

/// 交上来的 PDF 是原文的哪几页；半页的图认不出来，返回空的。
pub fn pages_of(data: &[u8]) -> Vec<usize> {
    let document = Document::parse(data.to_vec()).unwrap();
    let widths = document.page_ids().unwrap().into_iter().map(|page| document.visible_box(page)[2]);
    widths.filter(|width| *width >= 200.0).map(|width| (width - 200.0).round() as usize).collect()
}

/// 收到的一次请求。
#[derive(Clone, Debug)]
pub struct Got {
    pub method: &'static str,
    pub url: String,
    pub headers: Vec<(String, String)>,
    pub body: Vec<u8>,
    /// 只许连公网和这个地址的主机。
    pub public_or: Option<String>,
}

impl Got {
    /// GLM-OCR 请求里的 PDF。
    pub fn glm_pages(&self) -> Vec<usize> {
        let body = retainpdf_json::parse(&String::from_utf8(self.body.clone()).unwrap()).unwrap();
        pages_of(&from_base64(body["file"].as_str().unwrap().split_once(',').unwrap().1))
    }

    /// Paddle 表单里的 PDF。
    pub fn paddle_pages(&self) -> Vec<usize> {
        let start = self.body.windows(5).position(|window| window == b"%PDF-").unwrap();
        pages_of(&self.body[start..])
    }
}

pub fn from_base64(text: &str) -> Vec<u8> {
    let value = |byte: u8| match byte {
        b'A'..=b'Z' => byte - b'A',
        b'a'..=b'z' => byte - b'a' + 26,
        b'0'..=b'9' => byte - b'0' + 52,
        b'+' => 62,
        _ => 63,
    };
    let text: Vec<u8> = text.bytes().filter(|byte| *byte != b'=').map(value).collect();
    let bits = |group: &[u8]| group.iter().enumerate().fold(0u32, |all, (at, byte)| all | u32::from(*byte) << (18 - 6 * at));
    text.chunks(4).flat_map(|group| bits(group).to_be_bytes()[1..group.len()].to_vec()).collect()
}

type Answer<'a> = Box<dyn FnMut(&Got) -> Result<Reply, Broken> + Send + 'a>;

pub struct Fake<'a> {
    answer: Mutex<Answer<'a>>,
    pub got: Mutex<Vec<Got>>,
}

impl<'a> Fake<'a> {
    pub fn new(answer: impl FnMut(&Got) -> Result<Reply, Broken> + Send + 'a) -> Self {
        Self { answer: Mutex::new(Box::new(answer)), got: Mutex::default() }
    }

    pub fn got(&self) -> Vec<Got> {
        self.got.lock().unwrap().clone()
    }

    pub fn count(&self, method: &str) -> usize {
        self.got().iter().filter(|got| got.method == method).count()
    }
}

impl Http for Fake<'_> {
    fn send(&self, request: &Request) -> Result<Reply, Broken> {
        let headers = request.headers.iter().map(|(name, value)| ((*name).to_owned(), value.clone())).collect();
        let public_or = match request.reach {
            Reach::Anywhere => None,
            Reach::PublicOr(configured) => Some(configured.to_owned()),
        };
        let got = Got { method: request.method, url: request.url.into(), headers, body: request.body.into(), public_or };
        self.got.lock().unwrap().push(got.clone());
        (self.answer.lock().unwrap())(&got)
    }
}

/// 不真等，只把表往前拨。
#[derive(Default)]
pub struct FakeClock(pub Mutex<Vec<f64>>);

impl FakeClock {
    pub fn slept(&self) -> Vec<f64> {
        self.0.lock().unwrap().clone()
    }
}

impl Clock for FakeClock {
    fn now(&self) -> f64 {
        self.slept().iter().sum()
    }

    fn sleep(&self, time: Duration) {
        self.0.lock().unwrap().push(time.as_secs_f64());
    }
}

pub fn reply(status: u16, body: &str) -> Result<Reply, Broken> {
    Ok(Reply { status, body: body.into(), ..Reply::default() })
}

pub fn json(value: Value) -> Result<Reply, Broken> {
    reply(200, &text(&value))
}

pub fn text(value: &Value) -> String {
    retainpdf_json::to_string(value, &Style::utf8(None))
}

/// 用完就删的任务目录。
pub struct Task {
    pub base: PathBuf,
    pub root: PathBuf,
    name: String,
}

impl Task {
    pub fn new(name: &str) -> Self {
        static ENV: Once = Once::new();
        ENV.call_once(|| {
            std::env::set_var("FAKE_OCR_KEY", KEY);
            // GLM-OCR 各任务共用的缓存在这里；各测试的原文不一样，互相撞不上
            let output = Path::new(env!("CARGO_TARGET_TMPDIR")).join("retainpdf-ocr");
            _ = std::fs::remove_dir_all(&output);
            std::env::set_var("RUST_API_OUTPUT_ROOT", output);
        });
        let base = std::env::temp_dir().join(format!("retainpdf-ocr-{}-{name}", std::process::id()));
        _ = std::fs::remove_dir_all(&base);
        std::fs::create_dir_all(&base).unwrap();
        let base = base.canonicalize().unwrap();
        let root = base.join("job-1");
        for dir in ["source", "ocr", "translated", "rendered", "artifacts", "logs"] {
            std::fs::create_dir_all(root.join(dir)).unwrap();
        }
        Self { base, root, name: name.into() }
    }

    /// 原文写在任务目录外面，像用户上传的；末尾带上测试名，每个测试的都不一样。
    pub fn source(&self, pages: usize) -> PathBuf {
        self.save(pdf(pages))
    }

    pub fn save(&self, mut data: Vec<u8>) -> PathBuf {
        let path = self.base.join("book.pdf");
        data.extend(format!("%{}\n", self.name).bytes());
        std::fs::write(&path, data).unwrap();
        path
    }

    /// 跑一遍；`ocr` 里的字段盖住默认的。返回成没成。
    pub fn run(&self, provider: &str, source: Value, ocr: Value, http: &Fake, clock: &FakeClock) -> bool {
        let mut own = object! {
            "provider" => provider,
            "stream_pages" => true,
            "credential_ref" => "env:FAKE_OCR_KEY",
            "paddle_api_url" => if provider == "paddle" { "https://paddle.test/" } else { "" },
            "options" => object! {},
        };
        for (key, value) in ocr.as_object().unwrap_or(&Object::new()).iter() {
            own.set(key, value.clone()).unwrap();
        }
        let spec = object! {
            "schema_version" => "provider.stage.v1",
            "stage" => "provider",
            "job" => object! { "job_id" => "job-1", "job_root" => self.root.display().to_string(), "workflow" => "ocr" },
            "source" => source,
            "ocr" => own,
        };
        let path = self.base.join("provider.spec.json");
        std::fs::write(&path, text(&spec)).unwrap();
        retainpdf_ocr::run(&path, http, clock, &no_model)
    }

    pub fn read(&self, name: &str) -> String {
        std::fs::read_to_string(self.root.join(name)).unwrap_or_else(|error| panic!("{name}: {error}"))
    }

    pub fn json(&self, name: &str) -> Value {
        retainpdf_json::parse(&self.read(name)).unwrap()
    }

    pub fn log(&self) -> String {
        self.read("logs/provider-pipeline.stdout.log")
    }

    /// 标准错误最后一行的失败归类。
    pub fn failure(&self) -> Value {
        let log = self.read("logs/provider-pipeline.stderr.log");
        let line = log.lines().last().unwrap().strip_prefix("structured failure json: ").unwrap();
        retainpdf_json::parse(line).unwrap()
    }

    /// 任务目录里哪个文件都不许有 Key。
    pub fn assert_no_key(&self) {
        fn walk(dir: &Path) {
            for path in std::fs::read_dir(dir).unwrap().map(|entry| entry.unwrap().path()) {
                if path.is_dir() {
                    walk(&path);
                } else {
                    let data = std::fs::read(&path).unwrap();
                    assert!(!data.windows(KEY.len()).any(|window| window == KEY.as_bytes()), "{}", path.display());
                }
            }
        }
        walk(&self.root);
    }
}

impl Drop for Task {
    fn drop(&mut self) {
        _ = std::fs::remove_dir_all(&self.base);
    }
}

pub fn file(path: &Path) -> Value {
    object! { "file_path" => path.display().to_string() }
}
