//! 断点：记、崩溃后退回、接着翻、作废、收尾。和 Python 版逐字节的对照在 `tools/compare_workflow.py`。
use retainpdf_json::{object, Object, Value};
use retainpdf_stage_base::events::EventSink;
use retainpdf_translation_core::payload::save_translations;
use retainpdf_translation_core::Pages;
use retainpdf_translation_workflow::checkpoint::{Changes, Opened, Phase, Session, Store};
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
