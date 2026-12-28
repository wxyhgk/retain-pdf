//! 改译文：写回、拒绝、改到一半被杀以后收拾。和 Python 版逐字节的对照在 `tools/compare_workflow.py`。
use retainpdf_json::{object, parse, Object, Value};
use retainpdf_translation_core::payload::{save_translations, write_translation_manifest};
use retainpdf_translation_core::Pages;
use retainpdf_translation_workflow::checkpoint::{Changes, Opened, Phase, Session, Store};
use retainpdf_translation_workflow::revision::{revise_translation_item, Failure, Request};
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

/// 译完的一本，一页一块。
fn job(name: &str) -> PathBuf {
    let root = std::env::temp_dir().join(format!("retainpdf-revision-{}-{name}", std::process::id()));
    _ = fs::remove_dir_all(&root);
    let dir = root.join("translated");
    let store = Store::acquire(&dir).unwrap();
    let identity: Object = [("fingerprint", "a")].into_iter().collect();
    let sink = |_: &Value| Ok(());
    let Ok(Opened::Session(mut session)) = Session::open(&store, &sink, &identity, None, || Ok(Vec::new())) else { panic!() };
    let mut book = Pages::from([(0, vec![object! {
        "item_id" => "b1", "should_translate" => true, "protected_source_text" => "Some words", "translation_unit_id" => "b1",
        "protected_translated_text" => "旧译文", "translated_text" => "旧译文", "final_status" => "translated",
    }])]);
    let paths = BTreeMap::from([(0, dir.join("page-001.json"))]);
    save_translations(&paths[&0], book.get_mut(&0).unwrap()).unwrap();
    session.update(Phase::Validating, &mut book, &paths, Changes::Detected).unwrap();
    let manifest = write_translation_manifest(&dir, &paths, &Object::new(), &Object::new()).unwrap();
    session.complete(&manifest).unwrap();
    root
}

fn revise(root: &Path, text: &str) -> Result<Value, Failure> {
    let request = Request { item_id: "b1", translated_text: text, source: "user", scope: "item", ..Default::default() };
    revise_translation_item(root, &request, &|| false)
}

fn text_on_disk(root: &Path) -> String {
    let page = parse(&fs::read_to_string(root.join("translated/page-001.json")).unwrap()).unwrap();
    page[0]["translated_text"].as_str().unwrap().into()
}

fn log(root: &Path) -> Vec<String> {
    let text = fs::read_to_string(root.join("translated/revisions.v1.jsonl")).unwrap_or_default();
    text.lines().map(|line| parse(line).unwrap()["revision_id"].as_str().unwrap().into()).collect()
}

#[test]
fn a_revision_is_written_once_and_a_bad_one_is_not_written() {
    let root = job("write");
    let done = revise(&root, "新译文").unwrap();
    assert_eq!((done["outcome"].as_str(), done["generation"].as_i64()), (Some("committed"), Some(4)));
    assert_eq!((text_on_disk(&root).as_str(), log(&root).len()), ("新译文", 1));
    assert_eq!(revise(&root, "新译文").unwrap()["outcome"].as_str(), Some("unchanged"));
    let Err(Failure::Refused(refusal)) = revise(&root, "") else { panic!("空译文不该收") };
    assert_eq!((refusal.outcome, refusal.reason), ("rejected", "validation_failed"));
    assert_eq!(text_on_disk(&root), "新译文");
    fs::remove_dir_all(root).unwrap();
}

/// 在写盘的每一步停一次，盘上都和没改过一样。
#[test]
fn a_stopped_revision_is_undone() {
    let root = job("stop");
    let dir = root.join("translated");
    let names = ["translation-checkpoint.v1.json", "page-001.json"];
    let before = names.map(|name| fs::read(dir.join(name)).unwrap());
    let request = Request { item_id: "b1", translated_text: "新译文", source: "user", scope: "item", ..Default::default() };
    for step in 0..4 {
        let asked = std::cell::Cell::new(0);
        let is_stopped = || asked.replace(asked.get() + 1) == step;
        let Err(Failure::Failed(_)) = revise_translation_item(&root, &request, &is_stopped) else { panic!("第 {step} 步没停") };
        assert_eq!(names.map(|name| fs::read(dir.join(name)).unwrap()), before);
        assert_eq!(log(&root), Vec::<String>::new());
        assert!(!dir.join(".translation-revision-intent.v1.json").exists() && !dir.join(".translation-checkpoints/generation-4").exists());
    }
    assert_eq!(revise(&root, "新译文").unwrap()["generation"].as_i64(), Some(4));
    fs::remove_dir_all(root).unwrap();
}

/// 被杀以后留在盘上的，用改之前、改之后的文件拼出来。
#[test]
fn an_interrupted_revision_is_finished_or_undone_by_the_checkpoint() {
    for is_committed in [false, true] {
        let root = job(if is_committed { "forward" } else { "back" });
        let dir = root.join("translated");
        let names = ["translation-checkpoint.v1.json", "page-001.json"];
        let old = names.map(|name| fs::read(dir.join(name)).unwrap());
        let record = revise(&root, "新译文").unwrap()["revision"].clone();
        let intent = object! {
            "schema" => "translation_revision_intent_v1", "new_generation" => 4, "record" => record,
            "previous_checkpoint_sha256" => retainpdf_translation_core::hash::sha256(&old[0]),
        };
        let text = retainpdf_json::to_string(&intent, &retainpdf_json::Style::default());
        fs::write(dir.join(".translation-revision-intent.v1.json"), text).unwrap();
        fs::remove_file(dir.join("revisions.v1.jsonl")).unwrap();
        fs::write(dir.join(".page-001.json.x.tmp"), "").unwrap();
        if !is_committed {
            fs::remove_file(dir.join(names[0])).unwrap();
            fs::write(dir.join(names[0]), &old[0]).unwrap();
        }
        let expected = if is_committed { "新译文" } else { "旧译文" };
        assert_eq!(revise(&root, expected).unwrap()["outcome"].as_str(), Some("unchanged"));
        assert_eq!((text_on_disk(&root).as_str(), log(&root).len()), (expected, usize::from(is_committed)));
        assert_eq!(dir.join(".translation-checkpoints/generation-4").exists(), is_committed);
        assert!(!dir.join(".translation-revision-intent.v1.json").exists() && !dir.join(".page-001.json.x.tmp").exists());
        fs::remove_dir_all(root).unwrap();
    }
}
