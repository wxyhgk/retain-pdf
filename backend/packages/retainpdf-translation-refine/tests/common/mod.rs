//! 一本译完的小书和按角色答话的假模型。译文里有意留了两处错：b001 漏译第二句，b002 把 298 K 抄成 289 K。
#![allow(dead_code)]
use retainpdf_json::{object, parse, parse_bytes, to_string, Object, Style, Value};
use retainpdf_model_client::{Client, Clock, Settings};
use retainpdf_net::{Body, Cancel, Failure, Http, Request, Response};
use retainpdf_py::Py;
use retainpdf_stage_base::events::{EventWriter, Events};
use retainpdf_translation_core::hash::sha256;
use retainpdf_translation_core::payload::{save_translations, write_translation_manifest};
use retainpdf_translation_core::prompts::{
    EDITORIAL_CHIEF_SYSTEM, EDITORIAL_REWRITE_SYSTEM, REFINE_FIX_SYSTEM, REFINE_REVIEW_SYSTEM,
};
use retainpdf_translation_core::Pages;
use retainpdf_translation_refine::refine::{self, Config};
use retainpdf_translation_workflow::checkpoint::{Changes, Opened, Phase, Session, Store};
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;

pub const B001_SOURCE: &str = "The harmonic oscillator is a model system for molecular vibrations. Its energy levels are equally spaced and never cross each other.";
pub const B001: &str = "谐振子是分子振动的模型体系。";
pub const B001_REST: &str = "它的能级等间距，而且彼此从不交叉。";
pub const B002_FIXED: &str = "在 298 K 时键长为 1.21 Å。";
pub const B003: &str = "每个量子的能量为 $E = h\\nu$。";
/// 问模型用的 Key 从环境变量取，随便找个一定有值的。
const KEY: &str = "env:PATH";

pub fn json(text: &str) -> Value {
    parse(text).unwrap_or_else(|error| panic!("{error}: {text}"))
}

pub fn text(value: &Value) -> String {
    to_string(value, &Style::utf8(None))
}

pub fn read(path: &Path) -> Value {
    json(&fs::read_to_string(path).unwrap())
}

pub fn rows<'a>(value: &'a Value, key: &str) -> &'a [Value] {
    value[key].as_array().unwrap()
}

/// 各行的几个字符串项，拼成 `甲/乙` 好比。
pub fn shown(rows: &[Value], keys: &[&str]) -> Vec<String> {
    let field = |row: &Value, key: &str| row[key].as_str().map_or_else(|| text(&row[key]), str::to_owned);
    rows.iter().map(|row| keys.iter().map(|key| field(row, key)).collect::<Vec<_>>().join("/")).collect()
}

pub fn block(id: &str, page: i64, order: i64, source: &str, translated: &str) -> Value {
    object! {
        "item_id" => id, "page_idx" => page, "block_idx" => order, "reading_order" => order, "block_kind" => "text",
        "layout_role" => "paragraph", "semantic_role" => "body", "structure_role" => "body", "policy_translate" => true,
        "raw_block_type" => "text", "math_mode" => "direct_typst", "bbox" => vec![72, 100 + order * 40, 520, 130 + order * 40],
        "source_text" => source, "protected_source_text" => source, "should_translate" => true,
        "translation_unit_id" => id, "translation_unit_kind" => "single", "translation_unit_member_ids" => vec![id],
        "translation_unit_protected_source_text" => source, "translation_unit_protected_translated_text" => translated,
        "translation_unit_translated_text" => translated, "protected_translated_text" => translated,
        "translated_text" => translated, "final_status" => "translated",
        "translation_diagnostics" => object! { "final_status" => "translated" },
    }
}

/// 一个任务目录，用完删掉。
pub struct Job(pub PathBuf);

impl Drop for Job {
    fn drop(&mut self) {
        _ = fs::remove_dir_all(&self.0);
    }
}

impl Job {
    pub fn new() -> Self {
        Self::with(Vec::new())
    }

    /// `more` 接在第二页后面。
    pub fn with(more: Vec<Value>) -> Self {
        static NEXT: AtomicUsize = AtomicUsize::new(0);
        let name = format!("retainpdf-refine-{}-{}", std::process::id(), NEXT.fetch_add(1, Ordering::Relaxed));
        let job = Self(std::env::temp_dir().join(name));
        _ = fs::remove_dir_all(&job.0);
        let mut second = vec![block("p002-b001", 1, 1, "The energy of the system is conserved.", "系统的能量守恒。")];
        second.extend(more);
        let first = vec![
            block("p001-b001", 0, 1, B001_SOURCE, B001),
            block("p001-b002", 0, 2, "The bond length is 1.21 Å at 298 K.", "在 289 K 时键长为 1.21 Å。"),
            block("p001-b003", 0, 3, "The energy is $E = h\\nu$ for each quantum.", B003),
        ];
        let mut book = Pages::from([(0, first), (1, second)]);
        let paths = BTreeMap::from([0, 1].map(|page| (page, job.translated().join(format!("page-{:03}.json", page + 1)))));
        let store = Store::acquire(&job.translated()).unwrap();
        let identity: Object = [("fingerprint", "c")].into_iter().collect();
        let sink = |_: &Value| Ok(());
        let Ok(Opened::Session(mut session)) = Session::open(&store, &sink, &identity, None, || Ok(Vec::new())) else { panic!() };
        for (page, path) in &paths {
            save_translations(path, book.get_mut(page).unwrap()).unwrap();
        }
        session.update(Phase::Validating, &mut book, &paths, Changes::Detected).unwrap();
        session.complete(&write_translation_manifest(&job.translated(), &paths, &Object::new(), &Object::new()).unwrap()).unwrap();
        job.write("specs/translate.spec.json", r#"{"params": {"glossary_entries": []}}"#);
        job
    }

    pub fn translated(&self) -> PathBuf {
        self.0.join("translated")
    }

    pub fn write(&self, name: &str, content: &str) {
        let path = self.0.join(name);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(path, content).unwrap();
    }

    /// 术语库里锁定的词：`(原文, 译文)`。
    pub fn lock_terms(&self, terms: &[(&str, &str)]) {
        let term = |(source, target): &(&str, &str)| {
            object! { "source" => *source, "target" => *target, "origin" => "extracted", "treatment" => "lock" }
        };
        let terms: Vec<_> = terms.iter().map(term).collect();
        let base = object! {
            "schema" => "term_base_v1", "schema_version" => 1, "terms" => terms,
            "review" => object! { "status" => "completed", "by_treatment" => object! { "lock" => 1 } },
        };
        self.write("translated/term-base.v1.json", &text(&base));
    }

    /// 精修一次；`config` 盖在默认的上面。
    pub fn try_run(&self, model: &Arc<Model>, config: &str) -> Option<Value> {
        let mut all = object! {
            "mode" => "review_and_fix", "trigger" => "manual", "model" => "mock-model", "base_url" => "http://fake/v1",
            "credential_ref" => KEY,
        };
        for (key, value) in json(config).as_object().unwrap().iter() {
            all.set(key, value.clone()).unwrap();
        }
        let events = Events::from(EventWriter::new("job", &self.0.join("logs"), "", |_: &Value| Ok(())).unwrap());
        let client = Client::new(model.clone(), Settings::default()).with_clock(Arc::new(NoWait)).with_events(events.clone());
        refine::run(&client, &events, &self.0, &self.translated(), &Config::read(&all))
    }

    /// 顺带核对报告合契约、断点里记的页和盘上的一样。
    pub fn run(&self, model: &Arc<Model>, config: &str) -> Value {
        let report = self.try_run(model, config).unwrap();
        assert_eq!(text(&report), text(&self.report()));
        let path = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../contracts/refine-report.v1.schema.json");
        let schema = read(&path);
        check(&schema["definitions"]["RefineReport"], &report, &schema, "$");
        for page in rows(&read(&self.translated().join("translation-checkpoint.v1.json")), "pages") {
            let content = fs::read(self.translated().join(page["path"].as_str().unwrap())).unwrap();
            assert_eq!(page["page_hash"].as_str(), Some(&*sha256(content)));
        }
        report
    }

    pub fn report(&self) -> Value {
        read(&self.0.join("artifacts/refine_report.v1.json"))
    }

    pub fn translation(&self, id: &str) -> String {
        let page = read(&self.translated().join(format!("page-{}.json", &id[1..4])));
        let item = page.as_array().unwrap().iter().find(|item| item["item_id"].as_str() == Some(id)).unwrap();
        item["translated_text"].as_str().unwrap().into()
    }

    fn jsonl(&self, name: &str) -> Vec<Value> {
        fs::read_to_string(self.0.join(name)).unwrap_or_default().lines().map(json).collect()
    }

    pub fn revisions(&self) -> Vec<Value> {
        self.jsonl("translated/revisions.v1.jsonl")
    }

    pub fn ledger(&self) -> Vec<Value> {
        self.jsonl("artifacts/editorial/ledger.jsonl")
    }

    pub fn events(&self) -> Vec<Value> {
        self.jsonl("logs/pipeline_events.jsonl")
    }

    /// `name` 下所有文件的内容，锁文件除外。
    pub fn files(&self, name: &str) -> BTreeMap<PathBuf, Vec<u8>> {
        fn walk(dir: &Path, files: &mut BTreeMap<PathBuf, Vec<u8>>) {
            for entry in fs::read_dir(dir).unwrap() {
                let path = entry.unwrap().path();
                if path.is_dir() {
                    walk(&path, files);
                } else if path.extension().is_none_or(|kind| kind != "lock") {
                    files.insert(path.clone(), fs::read(path).unwrap());
                }
            }
        }
        let mut files = BTreeMap::new();
        walk(&self.0.join(name), &mut files);
        files
    }
}

struct NoWait;

impl Clock for NoWait {
    fn now(&self) -> Duration {
        Duration::ZERO
    }

    fn sleep(&self, _: Duration, _: &Cancel) {}

    fn random(&self) -> f64 {
        0.5
    }
}

/// 每个角色一份台词，第几次问就答第几句，答完了一直答最后一句；没写的角色答空的。`500` 是服务商出错。
pub struct Model {
    scripts: BTreeMap<&'static str, Vec<String>>,
    /// （角色，系统提示词，请求的内容，整个请求体）
    calls: Mutex<Vec<(&'static str, String, Value, Value)>>,
}

impl Model {
    pub fn new<const N: usize>(scripts: [(&'static str, Vec<String>); N]) -> Arc<Self> {
        Arc::new(Self { scripts: scripts.into(), calls: Mutex::default() })
    }

    pub fn silent() -> Arc<Self> {
        Self::new([])
    }

    /// 依次问了哪些角色。
    pub fn asked(&self) -> Vec<&'static str> {
        self.calls.lock().unwrap().iter().map(|call| call.0).collect()
    }

    fn nth(&self, role: &str, at: usize) -> (String, Value, Value) {
        let calls = self.calls.lock().unwrap();
        let (_, system, user, body) = calls.iter().filter(|call| call.0 == role).nth(at).unwrap_or_else(|| panic!("没问第 {at} 次 {role}"));
        (system.clone(), user.clone(), body.clone())
    }

    pub fn system(&self, role: &str) -> String {
        self.nth(role, 0).0
    }

    pub fn payload(&self, role: &str, at: usize) -> Value {
        self.nth(role, at).1
    }

    pub fn body(&self, role: &str) -> Value {
        self.nth(role, 0).2
    }

    /// 第几次问这个角色时问到的块。
    pub fn items(&self, role: &str, at: usize) -> Vec<String> {
        shown(rows(&self.payload(role, at), "items"), &["item_id"])
    }

    /// 问到的这一块的那份。
    pub fn item(&self, role: &str, at: usize, id: &str) -> Value {
        let payload = self.payload(role, at);
        rows(&payload, "items").iter().find(|item| item["item_id"].as_str() == Some(id)).unwrap().clone()
    }
}

struct Whole(Option<Vec<u8>>);

impl Body for Whole {
    fn next(&mut self) -> Result<Option<Vec<u8>>, Failure> {
        Ok(self.0.take())
    }
}

impl Http for Model {
    fn send(&self, request: &Request, _: &Cancel) -> Result<Response, Failure> {
        let body = parse_bytes(request.body.as_deref().unwrap()).unwrap();
        let content = |at: usize| body["messages"][at]["content"].as_str().unwrap().to_owned();
        let system = content(0);
        let roles = [
            ("review", REFINE_REVIEW_SYSTEM), ("fix", REFINE_FIX_SYSTEM), ("chief", EDITORIAL_CHIEF_SYSTEM), ("rewrite", EDITORIAL_REWRITE_SYSTEM),
        ];
        // 剩下的是术语专员，提示词有两份。
        let role = roles.iter().find(|(_, prompt)| system.starts_with(prompt)).map_or("terms", |(role, _)| role);
        let mut calls = self.calls.lock().unwrap();
        let at = calls.iter().filter(|call| call.0 == role).count();
        calls.push((role, system, json(&content(1)), body.clone()));
        let empty = r#"{"findings": [], "fixes": [], "decisions": [], "rewrites": []}"#;
        let answer = self.scripts.get(role).map_or(empty, |script| &script[at.min(script.len() - 1)]);
        let (status, answer) = if answer == "500" {
            (500, object! { "error" => object! { "message" => "upstream broke" } })
        } else {
            let choice = object! { "message" => object! { "role" => "assistant", "content" => answer }, "finish_reason" => "stop" };
            let usage = object! { "prompt_tokens" => 900, "completion_tokens" => 100, "total_tokens" => 1000 };
            (200, object! { "choices" => vec![choice], "usage" => usage })
        };
        Ok(Response {
            url: request.url.clone(),
            ..Response::new(status, "application/json", Box::new(Whole(Some(text(&answer).into_bytes()))))
        })
    }
}

/// JSON Schema 里契约用到的那几样。
fn check(schema: &Value, value: &Value, root: &Value, at: &str) {
    if let Some(problem) = problem(schema, value, root, at) {
        panic!("报告不合契约：{problem}");
    }
}

fn problem(schema: &Value, value: &Value, root: &Value, at: &str) -> Option<String> {
    if let Some(target) = schema["$ref"].as_str() {
        let target = target[2..].split('/').fold(root, |value, key| &value[key]);
        return problem(target, value, root, at);
    }
    if let Some(options) = schema["anyOf"].as_array() {
        let fits = options.iter().any(|option| problem(option, value, root, at).is_none());
        return (!fits).then(|| format!("{at}: 哪个 anyOf 都不合"));
    }
    let is_kind = |kind: &Value| match kind.as_str().unwrap() {
        "object" => value.as_object().is_some(),
        "array" => value.as_array().is_some(),
        "string" => value.as_str().is_some(),
        "integer" => value.as_i64().is_some(),
        "number" => value.as_f64().is_some(),
        "boolean" => value.as_bool().is_some(),
        _ => value.is_null(),
    };
    let kinds = &schema["type"];
    let kinds = kinds.as_array().map_or_else(|| if kinds.is_null() { vec![] } else { vec![kinds.clone()] }, <[Value]>::to_vec);
    if !kinds.is_empty() && !kinds.iter().any(is_kind) {
        return Some(format!("{at}: {} 的类型不对", text(value)));
    }
    let same = |other: &Value| text(other) == text(value);
    let is_listed = schema["enum"].as_array().is_none_or(|all| all.iter().any(same));
    if !is_listed || !(schema["const"].is_null() || same(&schema["const"])) {
        return Some(format!("{at}: 不许是 {}", text(value)));
    }
    if let Some(object) = value.as_object() {
        let missing = schema["required"].as_array().unwrap_or_default().iter().find(|key| !object.contains_key(key.as_str().unwrap()));
        if let Some(key) = missing {
            return Some(format!("{at}: 少了 {}", text(key)));
        }
        let extra = &schema["additionalProperties"];
        for (key, value) in object.iter() {
            let at = format!("{at}.{key}");
            let own = schema["properties"].as_object().and_then(|all| all.get(key));
            if own.is_none() && extra.as_bool() == Some(false) {
                return Some(format!("{at}: 契约里没有"));
            }
            let found = own.or(extra.as_object().map(|_| extra)).and_then(|schema| problem(schema, value, root, &at));
            if found.is_some() {
                return found;
            }
        }
    }
    let items = value.as_array().filter(|_| schema["items"].as_object().is_some()).unwrap_or_default();
    items.iter().enumerate().find_map(|(index, item)| problem(&schema["items"], item, root, &format!("{at}[{index}]")))
}
