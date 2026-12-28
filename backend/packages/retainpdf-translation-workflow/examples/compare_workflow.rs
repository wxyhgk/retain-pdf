//! 和 Python 对照用，由 `tools/compare_workflow.py` 调：标准输入每行 `[函数组, 参数…]`，每行回结果；报错回 `{"error": [类型, 文字]}`。
//! 第一个命令行参数是放临时文件的目录。
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_py::{Error, Result};
use retainpdf_translation_core::hash::sha256;
use retainpdf_translation_core::payload::{load_translations, save_translations};
use retainpdf_translation_core::terms::glossary_from_values;
use retainpdf_translation_core::{ItemsByPage, Pages};
use retainpdf_translation_services::policy::PolicyConfig;
use retainpdf_translation_workflow::checkpoint::{Changes, Inputs, Opened, Phase, Session, Store};
use retainpdf_translation_workflow::concurrency::{allocate_workers, floor_limit, initial_limit, slow_worker_limit, warms_prefix_cache, Queues};
use retainpdf_translation_workflow::revision::{
    preview_revision, revise_translation_item, split_unit_translation, Failure, Request,
};
use retainpdf_translation_workflow::{fixed_translations, page_policies, pages};
use std::collections::BTreeMap;
use std::fs;
use std::io::{self, BufRead, Write};
use std::path::{Path, PathBuf};
use std::sync::Mutex;

fn result<T: Into<Value>>(value: Result<T>) -> Value {
    value.map_or_else(|Error { kind, message }| object! { "error" => array![kind, message] }, Into::into)
}

fn text(value: &Value) -> &str {
    value.as_str().unwrap_or_default()
}

fn list(value: &Value) -> &[Value] {
    value.as_array().unwrap_or_default()
}

fn dict(value: &Value) -> Object {
    value.as_object().cloned().unwrap_or_default()
}

/// 目录里每个文件的哈希，断点另给全文（`full` 是全都给全文）；锁文件不算。
fn listing(dir: &Path, full: bool) -> Value {
    fn walk(root: &Path, dir: &Path, full: bool, out: &mut BTreeMap<String, Value>) {
        for entry in fs::read_dir(dir).into_iter().flatten().flatten() {
            let path = entry.path();
            let name = path.strip_prefix(root).expect("在里面").to_string_lossy().into_owned();
            if path.is_dir() {
                walk(root, &path, full, out);
            } else if name != ".translation-checkpoint.lock" {
                let bytes = fs::read(&path).expect("读得出来");
                let is_text = full || name.contains("checkpoint.v1");
                out.insert(name, if is_text { String::from_utf8_lossy(&bytes).as_ref().into() } else { sha256(bytes).into() });
            }
        }
    }
    let mut out = BTreeMap::new();
    walk(dir, dir, full, &mut out);
    out.into_iter().collect::<Object>().into()
}

/// 摆好一个译文目录：从 `source` 拷页文件，再写上另给的几个文件。
fn prepare(dir: &Path, case: &Value) -> PathBuf {
    let dir = dir.join(text(&case["name"])).join("translated");
    fs::create_dir_all(&dir).expect("建目录");
    for name in list(&case["copy"]) {
        fs::copy(Path::new(text(&case["source"])).join(text(name)), dir.join(text(name))).expect("拷页");
    }
    write_files(&dir, &case["files"]);
    dir
}

fn write_files(dir: &Path, files: &Value) {
    for (name, content) in dict(files).iter() {
        let path = dir.join(name);
        fs::create_dir_all(path.parent().expect("有上级")).expect("建目录");
        fs::write(path, text(content)).expect("写文件");
    }
}

struct Book {
    pages: Pages,
    paths: BTreeMap<i64, PathBuf>,
}

impl Book {
    fn load(dir: &Path, files: &Value) -> Result<Self> {
        let mut book = Self { pages: Pages::new(), paths: BTreeMap::new() };
        for (index, name) in dict(files).iter() {
            let (index, path) = (index.parse().expect("页码"), dir.join(text(name)));
            book.pages.insert(index, load_translations(&path, true)?);
            book.paths.insert(index, path);
        }
        Ok(book)
    }

    /// `[页, 第几块, {字段: 值}]`，改完存盘。
    fn edit(&mut self, edits: &Value) -> Result<()> {
        for edit in list(edits) {
            let index = edit[0].as_i64().expect("页码");
            let page = self.pages.get_mut(&index).expect("有这一页");
            let Some(item) = page.get_mut(edit[1].as_i64().expect("下标") as usize) else { continue };
            for (key, value) in dict(&edit[2]).iter() {
                item.as_object_mut().expect("是对象").insert(key, value.clone());
            }
            save_translations(&self.paths[&index], page)?;
        }
        Ok(())
    }
}

fn phase(name: &str) -> Phase {
    match name {
        "preparing" => Phase::Preparing,
        "policy_ready" => Phase::PolicyReady,
        "translating" => Phase::Translating,
        "repairing" => Phase::Repairing,
        _ => Phase::Validating,
    }
}

fn step(session: &mut Session, book: &mut Book, step: &Value) -> Result<()> {
    if text(&step[0]) == "complete" {
        return session.complete(Path::new(text(&step[1])));
    }
    book.edit(&step[3])?;
    let hint: ItemsByPage = dict(&step[2])
        .iter()
        .map(|(page, ids)| (page.parse().expect("页码"), list(ids).iter().map(|id| text(id).to_owned()).collect()))
        .collect();
    let changes = match &step[2] {
        Value::Null => Changes::Ignored,
        Value::Bool(_) => Changes::Detected,
        _ => Changes::Hinted(&hint),
    };
    session.update(phase(text(&step[1])), &mut book.pages, &book.paths, changes)
}

/// 开几次会话，每次走几步；会话之间可以往目录里写东西，像崩溃时那样。
fn checkpoint(dir: &Path, case: &Value) -> Value {
    let dir = prepare(dir, case);
    let mut out = Vec::new();
    for run in list(&case["runs"]) {
        write_files(&dir, &run["files"]);
        let events = Mutex::new(Vec::new());
        let sink = |event: &Value| {
            events.lock().expect("没坏").push(event.clone());
            Ok(())
        };
        let mut results = Vec::new();
        let mut go = || -> Result<()> {
            let store = Store::acquire(&dir)?;
            let legacy = || Ok(list(&run["legacy"]).iter().map(dict).collect());
            let source_pdf = run["source_pdf"].as_str().map(|name| dir.join(name));
            match Session::open(&store, &sink, &dict(&run["identity"]), source_pdf.as_deref(), legacy)? {
                Opened::Mismatch { source_attempt_id, reason } => {
                    results.push(array![source_attempt_id.as_str(), reason]);
                    store.discard_copied(&source_attempt_id)?;
                }
                Opened::Session(mut session) => {
                    let mut book = Book::load(&dir, &run["pages"])?;
                    for it in list(&run["steps"]) {
                        results.push(result(step(&mut session, &mut book, it).map(|()| Value::Null)));
                    }
                    results.push(session.progress().clone());
                }
            }
            Ok(())
        };
        let done = result(go().map(|()| Value::Null));
        out.push(array![done, results, events.into_inner().expect("没坏"), listing(&dir, false)]);
    }
    _ = fs::remove_dir_all(dir.parent().expect("有上级"));
    out.into_iter().collect()
}

fn identity(dir: &Path, options: &Value) -> Value {
    let get = |key: &str| text(&options[key]);
    let int = |key: &str| options[key].as_i64().unwrap_or_default();
    let document = dir.join("document.bin");
    let pdf = dir.join("source.bin");
    fs::write(&document, get("document")).expect("写文件");
    fs::write(&pdf, "pdf").expect("写文件");
    let mut policy = PolicyConfig::new(get("mode"), get("math_mode"), options["skip"] == true.into(), get("rule"), get("custom"));
    policy.domain_context = dict(&options["domain"]);
    let glossary = glossary_from_values(list(&options["glossary"]));
    let inputs = Inputs {
        document: &document,
        source_pdf: Some(&pdf),
        follows_ocr: options["streamed"] == true.into(),
        start_page: int("start"),
        end_page: int("end"),
        math_mode: get("math_mode"),
        batch_size: int("batch") as usize,
        classify_batch_size: 12,
        skip_title_translation: options["skip"] == true.into(),
        model: get("model"),
        base_url: get("base_url"),
        context_mode: "needed",
        glossary_mode: "matched",
        memory_mode: "matched",
        engine: retainpdf_translation_core::engine::translation_engine_identity(get("mode"), None),
        policy: &policy,
        glossary: &glossary,
        preparation: options["preparation"].as_object().cloned(),
        fixed_translations: dict(&options["fixed"]),
        ocr_preview_text: get("preview"),
    };
    let legacy = inputs.legacy_identities().map(Value::from_iter);
    array![result(inputs.identity()), result(legacy)]
}

fn outcome<T: Into<Value>>(value: std::result::Result<T, Failure>) -> Value {
    match value {
        Ok(value) => value.into(),
        Err(Failure::Refused(refusal)) => refusal.to_json().into(),
        Err(Failure::Failed(error)) => result::<Value>(Err(error)),
    }
}

/// 连着改几次；意图记录写完就删，趁它在的时候留一份硬链接。
fn revise(dir: &Path, case: &Value) -> Value {
    let dir = prepare(dir, case);
    let root = dir.parent().expect("有上级");
    let (intent, kept) = (dir.join(".translation-revision-intent.v1.json"), root.join("intent.json"));
    let mut out = Vec::new();
    for request in list(&case["requests"]) {
        write_files(&dir, &request["files"]);
        let get = |key: &str| text(&request[key]);
        let (item_id, translated_text) = (get("item_id"), get("translated_text"));
        let mut previews = Vec::new();
        if let Ok(book) = Book::load(&dir, &case["pages"]) {
            previews.push(outcome(preview_revision(root, &book.pages, item_id, translated_text).map(|mut preview| {
                preview.unit_ids.sort();
                preview.unit_ids.dedup();
                let pages = preview.pages.into_iter().map(|(page, items)| (page.to_string(), Value::from(items)));
                array![preview.unit_ids, pages.collect::<Object>()]
            })));
            previews.push(outcome(split_unit_translation(&book.pages, item_id, translated_text).map(|parts| {
                parts.into_iter().map(|(id, text)| array![id, text]).collect::<Value>()
            })));
        }
        let request = Request {
            item_id,
            translated_text,
            source: get("source"),
            reason: get("reason"),
            expected_generation: request["expected_generation"].as_i64(),
            expected_translated_text: request["expected_translated_text"].as_str(),
            scope: get("scope"),
        };
        // 本来就有一份（上次被杀）的，分不清是哪一次的，不留。
        let is_done = std::sync::atomic::AtomicBool::new(intent.exists());
        let done = std::thread::scope(|scope| {
            scope.spawn(|| {
                while !is_done.load(std::sync::atomic::Ordering::Relaxed) && fs::hard_link(&intent, &kept).is_err() {
                    std::hint::spin_loop();
                }
            });
            let done = outcome(revise_translation_item(root, &request, &|| false));
            is_done.store(true, std::sync::atomic::Ordering::Relaxed);
            done
        });
        out.push(array![previews, done, fs::read_to_string(&kept).ok(), listing(&dir, true)]);
        _ = fs::remove_file(&kept);
    }
    _ = fs::remove_dir_all(root);
    object! { "revise" => out }
}

fn allocate(family: &str, counts: &[Value]) -> Value {
    let [workers, batched_fast, single_fast, single_slow] = [0, 1, 2, 3].map(|at| counts[at].as_i64().unwrap_or_default().max(0) as usize);
    let queues = allocate_workers(workers, Queues { batched_fast, single_fast, single_slow });
    let limits = [floor_limit(workers), initial_limit(workers, family), slow_worker_limit(workers.max(1), single_slow)];
    let queues = [queues.batched_fast, queues.single_fast, queues.single_slow];
    let numbers: Value = queues.into_iter().chain(limits).map(|count| count as i64).collect();
    array![numbers, warms_prefix_cache(family)]
}

/// 定译写进文档，术语，再把每页的译文文件摆好。
fn begin(dir: &Path, case: &Value) -> Value {
    let dir = dir.join("begin/translated");
    let [mut document, computed, glossary, prepared] = ["document", "fixed", "glossary", "prepared"].map(|key| case[key].clone());
    let [glossary, prepared] = [glossary, prepared].map(|entries| glossary_from_values(list(&entries)));
    let fixed = fixed_translations::or_none(computed.as_object().cloned().ok_or_else(|| Error::runtime("模型不在").into()));
    let applied = fixed_translations::apply(&mut document, &fixed).map(|count| count as i64);
    let terms = fixed_translations::book_terms(&document, &glossary).map(|terms| {
        let all = fixed_translations::with_book_terms(&terms, &prepared);
        let [terms, all] = [terms, all].map(|terms| terms.iter().map(|term| Value::from(term.to_json())).collect::<Value>());
        array![terms, all]
    });
    write_files(&dir, &case["files"]);
    let mut progress = Vec::new();
    let mut config = PolicyConfig::new("sci", "direct_typst", case["skip"] == true.into(), "", "");
    config.domain_context = Object::new();
    let done = (|| {
        let range = pages::resolve_page_range(
            document["pages"].as_array().unwrap_or_default().len(),
            case["start"].as_i64().unwrap_or_default(),
            case["end"].as_i64().unwrap_or_default(),
        )?;
        let (paths, mut book) = pages::load_pages(&document, &dir, range, text(&case["math_mode"]))?;
        page_policies::apply_page_policies(&mut book, &config, &mut |at, total, page| {
            progress.push(array![at as i64, total as i64, page]);
        })?;
        page_policies::join_continuations(&mut book, &paths)?;
        let summaries = pages::page_summaries(&book, &paths)?;
        let book: Object = book.into_iter().map(|(page, items)| (page.to_string(), Value::from(items))).collect();
        Ok(array![summaries, book])
    })();
    let files = listing(&dir, true);
    _ = fs::remove_dir_all(&dir);
    array![fixed, result(applied), document, result(terms), result(done), progress, files]
}

fn call(dir: &Path, d: &Value) -> Value {
    match text(&d[0]) {
        "checkpoint" => checkpoint(dir, &d[1]),
        "revise" => revise(dir, &d[1]),
        "allocate" => allocate(text(&d[1]), list(&d[2])),
        "begin" => begin(dir, &d[1]),
        "identity" => identity(dir, &d[1]),
        name => panic!("没有 {name}"),
    }
}

fn main() -> io::Result<()> {
    let dir = std::env::args().nth(1).expect("要给临时目录");
    let mut out = io::stdout();
    for line in io::stdin().lock().lines() {
        let request = retainpdf_json::parse(&line?).expect("不是 JSON");
        let answer = to_string(&call(Path::new(&dir), &request), &Style::default());
        out.write_all(format!("\u{1}{answer}\n").as_bytes())?;
    }
    out.flush()
}
