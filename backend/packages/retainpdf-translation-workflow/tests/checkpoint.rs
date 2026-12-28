//! 断点：记、崩溃后退回、接着翻、作废、收尾。和 Python 版逐字节的对照在 `tools/compare_workflow.py`。
use retainpdf_json::{object, Object, Value};
use retainpdf_stage_base::events::EventSink;
use retainpdf_translation_core::payload::save_translations;
use retainpdf_translation_core::terms::glossary_from_values;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::policy::PolicyConfig;
use retainpdf_translation_workflow::checkpoint::{Changes, Inputs, Opened, Phase, Session, Store};
use retainpdf_translation_workflow::review_memo;
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

type Events = Mutex<Vec<Value>>;

fn job(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("retainpdf-checkpoint-{}-{name}", std::process::id()));
    _ = fs::remove_dir_all(&dir);
    dir.join("job-1").join("translated")
}

fn identity(fingerprint: &str) -> Object {
    ["parameters_sha256", "fingerprint"].map(|key| (key, fingerprint)).into_iter().collect()
}

fn block(id: &str, translated: &str) -> Value {
    object! {
        "item_id" => id, "should_translate" => true, "protected_source_text" => "Some words", "translation_unit_id" => id,
        "protected_translated_text" => translated, "translated_text" => translated,
        "final_status" => if translated.is_empty() { "" } else { "translated" },
    }
}

fn write(dir: &Path, items: &mut [Value]) -> BTreeMap<i64, PathBuf> {
    let path = dir.join("page-001.json");
    save_translations(&path, items).unwrap();
    BTreeMap::from([(0, path)])
}

fn open<'a>(store: &'a Store, events: &'a dyn EventSink, key: &str) -> Session<'a> {
    match Session::open(store, events, &identity(key), None, || Ok(Vec::new())).unwrap() {
        Opened::Session(session) => session,
        Opened::Mismatch { reason, .. } => panic!("{reason}"),
    }
}

#[test]
fn a_crash_after_a_page_was_written_goes_back_to_the_committed_page() {
    let dir = job("crash");
    let events = Events::default();
    let sink = |event: &Value| {
        events.lock().unwrap().push(event.clone());
        Ok(())
    };
    {
        let store = Store::acquire(&dir).unwrap();
        assert!(Store::acquire(&dir).is_err(), "一个目录同时只有一个在写");
        let mut session = open(&store, &sink, "a");
        let mut book = Pages::from([(0, vec![block("b1", ""), block("b2", "")])]);
        let paths = write(&dir, book.get_mut(&0).unwrap());
        session.update(Phase::PolicyReady, &mut book, &paths, Changes::Ignored).unwrap();
        book.insert(0, vec![block("b1", "译文"), block("b2", "")]);
        write(&dir, book.get_mut(&0).unwrap());
        session.update(Phase::Translating, &mut book, &paths, Changes::Detected).unwrap();
        assert_eq!(session.progress()["completed_item_count"].as_i64(), Some(1));
    }
    let committed = fs::read(dir.join("page-001.json")).unwrap();
    write(&dir, &mut []);
    events.lock().unwrap().clear();

    let store = Store::acquire(&dir).unwrap();
    let mut session = open(&store, &sink, "a");
    assert_eq!(fs::read(dir.join("page-001.json")).unwrap(), committed);
    // 上一次的事件补发一遍，后端按代数去重。
    let replayed = events.lock().unwrap()[0].clone();
    assert_eq!(replayed["payload"]["committed_pages"][0]["changed_item_ids"][0].as_str(), Some("b1"));

    // 译完的块不许变回待办，阶段不许倒退，没译完不许收尾。
    let mut book = Pages::from([(0, vec![block("b1", ""), block("b2", "")])]);
    let paths = write(&dir, book.get_mut(&0).unwrap());
    let error = session.update(Phase::Translating, &mut book, &paths, Changes::Ignored).unwrap_err();
    assert!(error.message.ends_with("regressed to pending: b1"), "{}", error.message);
    book.insert(0, vec![block("b1", "译文"), block("b2", "")]);
    write(&dir, book.get_mut(&0).unwrap());
    session.update(Phase::Validating, &mut book, &paths, Changes::Ignored).unwrap();
    assert!(session.update(Phase::Translating, &mut book, &paths, Changes::Ignored).is_err());
    assert!(session.complete(&dir.join("translation-manifest.json")).is_err());
    book.insert(0, vec![block("b1", "译文"), block("b2", "译文")]);
    write(&dir, book.get_mut(&0).unwrap());
    session.update(Phase::Validating, &mut book, &paths, Changes::Ignored).unwrap();
    session.complete(&dir.join("translation-manifest.json")).unwrap();
    assert_eq!(store.load().unwrap().unwrap()["status"].as_str(), Some("complete"));
    fs::remove_dir_all(dir.parent().unwrap().parent().unwrap()).unwrap();
}

#[test]
fn a_copied_checkpoint_from_other_inputs_is_discarded() {
    let dir = job("copied");
    let sink = |_: &Value| Ok(());
    let store = Store::acquire(&dir).unwrap();
    let mut session = open(&store, &sink, "a");
    let mut book = Pages::from([(0, vec![block("b1", "译文")])]);
    let paths = write(&dir, book.get_mut(&0).unwrap());
    session.update(Phase::Translating, &mut book, &paths, Changes::Detected).unwrap();
    let copy = dir.parent().unwrap().with_file_name("job-2").join("translated");
    drop(Store::acquire(&copy).unwrap());
    for name in ["page-001.json", "translation-checkpoint.v1.json"] {
        fs::copy(dir.join(name), copy.join(name)).unwrap();
    }

    let store = Store::acquire(&copy).unwrap();
    let opened = Session::open(&store, &sink, &identity("b"), None, || Ok(Vec::new())).unwrap();
    let Opened::Mismatch { source_attempt_id, reason } = opened else { panic!("输入变了，不该接上") };
    assert_eq!((source_attempt_id.as_str(), reason), ("job-1", "parameters_changed"));
    store.discard_copied(&source_attempt_id).unwrap();
    assert!(!copy.join("page-001.json").exists() && dir.join("page-001.json").exists());
    open(&store, &sink, "b");
    assert!(store.discard_copied("job-1").is_err(), "自己写的断点不许这么删");
    fs::remove_dir_all(dir.parent().unwrap().parent().unwrap()).unwrap();
}

/// 只由输入决定的指纹：模型给的领域提示、定译变了不算，输入变了才算。
#[test]
fn what_the_model_said_does_not_change_the_fingerprint() {
    let dir = job("inputs");
    fs::create_dir_all(&dir).unwrap();
    let (document, pdf) = (dir.join("document.json"), dir.join("book.pdf"));
    fs::write(&document, "{}").unwrap();
    fs::write(&pdf, "pdf").unwrap();
    let domain = |name: &str| -> Object { [("domain", name), ("summary", name), ("translation_guidance", name), ("preview_text", "开头")].into_iter().collect() };
    let config = |domain_context: Object, rules: &str| PolicyConfig { domain_context, ..PolicyConfig::new("sci", "direct_typst", false, "general_sci", rules) };
    let (plain, guided, ruled) = (config(domain(""), ""), config(domain("物理"), ""), config(domain(""), "化学式不译"));
    let glossary = glossary_from_values(&[object! { "source" => "ligand", "target" => "配体" }]);
    let base = || Inputs {
        document: &document, source_pdf: Some(&pdf), follows_ocr: false, start_page: 0, end_page: 3, math_mode: "direct_typst", batch_size: 8,
        classify_batch_size: 12, skip_title_translation: false, model: "m", base_url: "u", context_mode: "", glossary_mode: "", memory_mode: "",
        engine: Object::new(), policy: &plain, glossary: &[], preparation: None, fixed_translations: Object::new(), ocr_preview_text: "识别的开头",
    };
    let fixed: Object = [("p001-b000", "1 引言")].into_iter().collect();
    let key = |inputs: &Inputs| inputs.identity().unwrap().get("fingerprint").cloned();
    let now = key(&base());
    assert_eq!(key(&Inputs { policy: &guided, fixed_translations: fixed.clone(), ..base() }), now);
    let engine: Object = [("version", 2)].into_iter().collect();
    for (name, changed) in [
        ("model", Inputs { model: "n", ..base() }),
        ("base_url", Inputs { base_url: "v", ..base() }),
        ("rules", Inputs { policy: &ruled, ..base() }),
        ("glossary", Inputs { glossary: &glossary, ..base() }),
        ("pages", Inputs { end_page: 4, ..base() }),
        ("engine", Inputs { engine: engine.clone(), ..base() }),
        ("preparation", Inputs { preparation: Some(engine.clone()), ..base() }),
        ("titles", Inputs { skip_title_translation: true, ..base() }),
        ("source", Inputs { follows_ocr: true, ..base() }),
    ] {
        assert_ne!(key(&changed), now, "{name}");
    }

    // 旧断点：记下时领域没识别成功、目录没定译，这次都成功了，照旧接得上
    let candidates = Inputs { policy: &guided, fixed_translations: fixed, ..base() }.legacy_identities().unwrap();
    let without = |contexts: Inputs| contexts.legacy_identities().unwrap()[0].clone();
    assert!(candidates.contains(&without(Inputs { policy: &guided, ..base() })));
    assert!(!candidates.contains(&without(Inputs { policy: &guided, model: "n", ..base() })), "输入变了不认");
    let sink = |_: &Value| Ok(());
    let store = Store::acquire(&dir).unwrap();
    let old = without(Inputs { policy: &guided, ..base() });
    let Opened::Session(session) = Session::open(&store, &sink, &old, None, || Ok(Vec::new())).unwrap() else { panic!() };
    drop(session);
    let identity = base().identity().unwrap();
    assert!(Session::open(&store, &sink, &identity, None, || Ok(Vec::new())).is_err(), "同一次任务里输入变了是错");
    assert!(matches!(Session::open(&store, &sink, &identity, None, || Ok(candidates)), Ok(Opened::Session(_))));
    drop(store);
    fs::remove_dir_all(dir.parent().unwrap().parent().unwrap()).unwrap();
}

/// 上次边 OCR 边翻，这次 OCR 早做完了：同一份 PDF、同样的参数就接着翻。
#[test]
fn a_streamed_attempt_resumes_once_the_document_is_whole() {
    let dir = job("streamed");
    fs::create_dir_all(&dir).unwrap();
    let (pdf, other) = (dir.join("book.pdf"), dir.join("other.pdf"));
    fs::write(&pdf, "pdf").unwrap();
    fs::write(&other, "另一本").unwrap();
    let key = |source: &str, hash: &str, parameters: &str| -> Object {
        [(source, hash), ("parameters_sha256", parameters), ("fingerprint", &*format!("{source}{hash}{parameters}"))].into_iter().collect()
    };
    let streamed = key("ocr_stream_source_pdf_sha256", &retainpdf_translation_core::hash::sha256(b"pdf"), "p");
    let sink = |_: &Value| Ok(());
    let store = Store::acquire(&dir).unwrap();
    let start = || drop(Session::open(&store, &sink, &streamed, None, || Ok(Vec::new())).unwrap());
    start();
    let whole = |parameters: &str| key("normalized_document_sha256", "d", parameters);
    for (identity, pdf) in [(whole("q"), &pdf), (whole("p"), &other)] {
        assert!(Session::open(&store, &sink, &identity, Some(pdf), || Ok(Vec::new())).is_err());
    }
    assert!(matches!(Session::open(&store, &sink, &whole("p"), Some(&pdf), || Ok(Vec::new())), Ok(Opened::Session(_))));
    drop(store);
    fs::remove_dir_all(dir.parent().unwrap().parent().unwrap()).unwrap();
}

/// 模型判过的接续重试时直接用；原文变了的、写坏的文件不用。
#[test]
fn decided_continuations_are_remembered_while_the_text_stays() {
    let dir = job("memo");
    fs::create_dir_all(&dir).unwrap();
    let block = |id: &str, text: &str| object! { "item_id" => id, "source_text" => text };
    let mut book = Pages::from([(0, vec![block("a", "It is"), block("b", "so."), block("c", "Then")])]);
    let pair = |prev: &str, next: &str| (prev.to_owned(), next.to_owned());
    let known = [(pair("a", "b"), true), (pair("b", "c"), false), (pair("c", "没有这块"), true)].into_iter().collect();
    review_memo::save(&dir, &book, &known).unwrap();
    let load = |book: &Pages| review_memo::load(&dir, book).unwrap().into_iter().collect::<BTreeMap<_, _>>();
    assert_eq!(load(&book), BTreeMap::from([(pair("a", "b"), true), (pair("b", "c"), false)]));
    book.insert(0, vec![block("a", "It  is"), block("b", "so."), block("c", "Later")]);
    assert_eq!(load(&book), BTreeMap::from([(pair("a", "b"), true)]), "只差空白的照旧用");
    fs::write(dir.join(review_memo::CONTINUATION_REVIEW_MEMO_FILE_NAME), "{坏").unwrap();
    assert!(load(&book).is_empty());
    fs::remove_dir_all(dir.parent().unwrap().parent().unwrap()).unwrap();
}
