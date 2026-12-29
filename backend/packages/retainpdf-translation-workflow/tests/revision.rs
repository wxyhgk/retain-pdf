//! 改译文：写回、拒绝、改到一半被杀以后收拾。
use retainpdf_json::{array, object, parse, Object, Value};
use retainpdf_translation_core::payload::{load_translations, save_translations, write_translation_manifest};
use retainpdf_translation_core::Pages;
use retainpdf_translation_workflow::checkpoint::{Changes, Opened, Phase, Session, Store};
use retainpdf_translation_workflow::revision::{preview_revision, revise_translation_item, split_unit_translation, Failure, Request};
use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::path::{Path, PathBuf};

/// 译完的一本，一页一块。
fn job(name: &str) -> PathBuf {
    let block = object! {
        "item_id" => "b1", "should_translate" => true, "protected_source_text" => "Some words", "translation_unit_id" => "b1",
        "protected_translated_text" => "旧译文", "translated_text" => "旧译文", "final_status" => "translated",
    };
    committed(name, Pages::from([(0, vec![block])]))
}

fn committed(name: &str, mut book: Pages) -> PathBuf {
    let root = std::env::temp_dir().join(format!("retainpdf-revision-{}-{name}", std::process::id()));
    _ = fs::remove_dir_all(&root);
    let dir = root.join("translated");
    let store = Store::acquire(&dir).unwrap();
    let identity: Object = [("fingerprint", "a")].into_iter().collect();
    let sink = |_: &Value| Ok(());
    let Ok(Opened::Session(mut session)) = Session::open(&store, &sink, &identity, None, || Ok(Vec::new())) else { panic!() };
    let paths: BTreeMap<i64, PathBuf> = book.keys().map(|page| (*page, dir.join(format!("page-{:03}.json", page + 1)))).collect();
    for (page, items) in &mut book {
        save_translations(&paths[page], items).unwrap();
    }
    session.update(Phase::Validating, &mut book, &paths, Changes::Detected).unwrap();
    let manifest = write_translation_manifest(&dir, &paths, &Object::new(), &Object::new()).unwrap();
    session.complete(&manifest).unwrap();
    root
}

fn revise(root: &Path, text: &str) -> Result<Value, Failure> {
    let request = Request { item_id: "b1", translated_text: text, source: "user", scope: "item", ..Default::default() };
    revise_translation_item(root, &request, &|| false)
}

const WHOLE: &str = "把试探解代进去，就得到振子的特征方程。";

/// 一段正文、一个公式、一段跨页的话。
fn oscillator(name: &str) -> PathBuf {
    let member = |id: &str, source: &str, translated: &str| {
        object! {
            "item_id" => id, "block_kind" => "text", "structure_role" => "body", "math_mode" => "direct_typst", "should_translate" => true,
            "source_text" => source, "protected_source_text" => source, "translated_text" => translated, "protected_translated_text" => translated,
            "translation_unit_id" => "__cg__:cg-001", "translation_unit_kind" => "group", "continuation_group" => "cg-001",
            "translation_unit_member_ids" => array!["p001-b003", "p002-b001"],
            "translation_unit_protected_source_text" => "Substitute the trial solution and obtain the characteristic equation of the oscillator.",
            "translation_unit_translated_text" => "代入试探解，得到振子的特征方程。", "group_translated_text" => "代入试探解，得到振子的特征方程。",
            "translation_unit_protected_translated_text" => "代入试探解，得到振子的特征方程。",
            "group_protected_translated_text" => "代入试探解，得到振子的特征方程。", "final_status" => "translated",
        }
    };
    let source = "The harmonic oscillator is a model system for molecular vibrations.";
    let single = object! {
        "item_id" => "p001-b001", "block_kind" => "text", "structure_role" => "body", "math_mode" => "direct_typst", "should_translate" => true,
        "source_text" => source, "protected_source_text" => source, "translation_unit_id" => "p001-b001", "translation_unit_member_ids" => array!["p001-b001"],
        "translated_text" => "谐振子是分子振动的模型体系。", "protected_translated_text" => "谐振子是分子振动的模型体系。", "final_status" => "translated",
    };
    let formula = object! {
        "item_id" => "p001-b002", "block_kind" => "formula", "should_translate" => false, "source_text" => "$$ x(t)=A $$", "protected_source_text" => "$$ x(t)=A $$",
        "translation_unit_id" => "p001-b002", "final_status" => "kept_origin",
    };
    committed(name, Pages::from([
        (0, vec![single, formula, member("p001-b003", "Substitute the trial solution", "代入试探解，")]),
        (1, vec![member("p002-b001", "and obtain the characteristic equation of the oscillator.", "得到振子的特征方程。")]),
    ]))
}

fn blocks(root: &Path) -> BTreeMap<String, Value> {
    let pages = ["page-001.json", "page-002.json"].map(|name| parse(&fs::read_to_string(root.join("translated").join(name)).unwrap()).unwrap());
    pages.iter().flat_map(|page| page.as_array().unwrap()).map(|item| (item["item_id"].as_str().unwrap().into(), item.clone())).collect()
}

fn refusal(result: Result<Value, Failure>) -> Value {
    let Err(Failure::Refused(refusal)) = result else { panic!("该拒绝：{result:?}") };
    refusal.to_json().into()
}

/// 除了锁，译文目录里每个文件的内容。
fn files(dir: &Path) -> BTreeMap<PathBuf, Vec<u8>> {
    let mut out = BTreeMap::new();
    for entry in fs::read_dir(dir).unwrap().map(|entry| entry.unwrap().path()) {
        if entry.is_dir() {
            out.extend(files(&entry));
        } else if !entry.to_string_lossy().ends_with(".lock") {
            out.insert(entry.clone(), fs::read(entry).unwrap());
        }
    }
    out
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

#[test]
fn one_block_of_a_paragraph_rebuilds_the_whole_on_every_page() {
    let root = oscillator("member");
    let request = Request { item_id: "p002-b001", translated_text: "即得振子的特征方程。", source: "agent", scope: "item", ..Default::default() };
    let done = revise_translation_item(&root, &request, &|| false).unwrap();
    assert_eq!(done["page_hashes"].as_object().unwrap().iter().map(|(name, _)| name).collect::<Vec<_>>(), ["page-001.json", "page-002.json"]);
    let blocks = blocks(&root);
    assert_eq!(blocks["p001-b003"]["translated_text"].as_str(), Some("代入试探解，"));
    for id in ["p001-b003", "p002-b001"] {
        for key in ["translation_unit_translated_text", "group_translated_text"] {
            assert_eq!(blocks[id][key].as_str(), Some("代入试探解，即得振子的特征方程。"), "{id} {key}");
        }
    }
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn a_whole_paragraph_is_split_over_its_blocks_once() {
    let root = oscillator("whole");
    let request = Request {
        item_id: "p002-b001", translated_text: WHOLE, source: "user", scope: "unit", expected_translated_text: Some("代入试探解，得到振子的特征方程。"),
        ..Default::default()
    };
    let done = revise_translation_item(&root, &request, &|| false).unwrap();
    let after = blocks(&root);
    let [first, second] = ["p001-b003", "p002-b001"].map(|id| after[id]["translated_text"].as_str().unwrap());
    assert!(!first.is_empty() && !second.is_empty());
    assert_eq!(format!("{first}{second}"), WHOLE);
    assert!(after.values().filter(|item| item["continuation_group"].as_str().is_some()).all(|item| item["group_translated_text"].as_str() == Some(WHOLE)));
    // 两块各记一条，同一次提交
    let records = fs::read_to_string(root.join("translated/revisions.v1.jsonl")).unwrap();
    let records: Vec<Value> = records.lines().map(|line| parse(line).unwrap()).collect();
    assert_eq!(records.iter().map(|record| record["item_id"].as_str().unwrap()).collect::<BTreeSet<_>>(), BTreeSet::from(["p001-b003", "p002-b001"]));
    assert!(records.iter().all(|record| record["generation"] == done["generation"]));
    assert_ne!(records[0]["revision_id"], records[1]["revision_id"]);
    let again = Request { expected_translated_text: None, ..request };
    assert_eq!(revise_translation_item(&root, &again, &|| false).unwrap()["outcome"].as_str(), Some("unchanged"));
    // 只有一块的，整段就是它自己
    let single = Request { item_id: "p001-b001", translated_text: "谐振子是经典模型。", ..again };
    revise_translation_item(&root, &single, &|| false).unwrap();
    assert_eq!(blocks(&root)["p001-b001"]["translated_text"].as_str(), Some("谐振子是经典模型。"));
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn the_user_can_translate_a_block_that_was_kept_as_original() {
    let kept = |id: &str, kind: &str| {
        object! {
            "item_id" => id, "block_kind" => kind, "structure_role" => "heading", "should_translate" => false, "source_text" => "SET UP",
            "protected_source_text" => "SET UP", "translation_unit_id" => id, "classification_label" => "skip_model_keep_origin",
            "skip_reason" => "skip_model_keep_origin", "final_status" => "kept_origin",
        }
    };
    let root = committed("kept", Pages::from([(0, vec![kept("p001-b001", "text"), kept("p001-b002", "table")]), (1, vec![])]));
    let user = Request { item_id: "p001-b001", translated_text: "安装", source: "user", scope: "item", ..Default::default() };
    for request in [Request { source: "refine", ..user }, Request { source: "agent", ..user }, Request { item_id: "p001-b002", ..user }] {
        let refused = refusal(revise_translation_item(&root, &request, &|| false));
        assert_eq!(refused["reason"].as_str(), Some("item_not_translatable"), "{request:?}");
    }
    let done = revise_translation_item(&root, &user, &|| false).unwrap();
    assert_eq!(done["outcome"].as_str(), Some("committed"));
    let block = &blocks(&root)["p001-b001"];
    assert_eq!((block["translated_text"].as_str(), block["final_status"].as_str()), (Some("安装"), Some("translated")));
    assert_eq!(block["translation_unit_translated_text"].as_str(), Some("安装"));
    assert_eq!((block["should_translate"].as_bool(), block["skip_reason"].as_str()), (Some(true), Some("")));
    assert_eq!(revise_translation_item(&root, &user, &|| false).unwrap()["outcome"].as_str(), Some("unchanged"));
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn a_refused_revision_touches_no_file() {
    let root = oscillator("refused");
    let dir = root.join("translated");
    let before = files(&dir);
    let plain = Request { item_id: "p001-b001", translated_text: "谐振子模型。", source: "user", scope: "item", ..Default::default() };
    let long = "长".repeat(100_001);
    for (request, outcome, reason) in [
        (Request { translated_text: "谐振子 $x^2 是模型体系。", ..plain }, "rejected", "validation_failed"),
        (Request { translated_text: "   ", ..plain }, "rejected", "validation_failed"),
        (Request { translated_text: "{\"translations\": [{\"item_id\": \"p001-b001\", \"translated_text\": \"谐振子\"}]}", ..plain }, "rejected", "validation_failed"),
        (Request { item_id: "p001-b002", ..plain }, "rejected", "item_not_translatable"),
        (Request { item_id: "p009-b001", ..plain }, "not_found", "item_not_found"),
        (Request { source: "robot", ..plain }, "invalid", "invalid_source"),
        (Request { scope: "page", ..plain }, "invalid", "invalid_scope"),
        (Request { translated_text: &long, ..plain }, "invalid", "text_too_long"),
        (Request { reason: &long, ..plain }, "invalid", "reason_too_long"),
        (Request { expected_translated_text: Some(&long), ..plain }, "invalid", "expected_text_too_long"),
        (Request { expected_generation: Some(1), ..plain }, "conflict", "generation_mismatch"),
        (Request { expected_translated_text: Some("不是现在这句"), ..plain }, "conflict", "text_mismatch"),
        (Request { item_id: "p002-b001", translated_text: WHOLE, scope: "unit", expected_translated_text: Some("得到振子的特征方程。"), ..plain }, "conflict", "text_mismatch"),
    ] {
        let refused = refusal(revise_translation_item(&root, &request, &|| false));
        assert_eq!((refused["outcome"].as_str(), refused["reason"].as_str()), (Some(outcome), Some(reason)), "{refused:?}");
        match reason {
            "text_mismatch" if request.scope == "item" => assert_eq!(refused["current_translated_text"].as_str(), Some("谐振子是分子振动的模型体系。")),
            "generation_mismatch" => assert_eq!(refused["current_generation"].as_i64(), Some(3)),
            _ => {}
        }
        assert_eq!(files(&dir), before, "{reason}");
    }
    // 翻译还开着
    let running = Store::acquire(&dir).unwrap();
    assert_eq!(refusal(revise_translation_item(&root, &plain, &|| false))["reason"].as_str(), Some("checkpoint_locked"));
    drop(running);
    // 只差空白的算对得上
    let loose = Request { expected_translated_text: Some("  谐振子是分子振动的\n模型体系。 "), ..plain };
    assert_eq!(revise_translation_item(&root, &loose, &|| false).unwrap()["outcome"].as_str(), Some("committed"));
    // 页文件被人手改过：断点说了算，用快照换回去；快照也没了才拒绝
    let page = dir.join("page-001.json");
    let text = fs::read_to_string(&page).unwrap();
    let by_hand = || {
        fs::remove_file(&page).unwrap();
        fs::write(&page, format!("{text} ")).unwrap();
    };
    by_hand();
    assert_eq!(revise_translation_item(&root, &plain, &|| false).unwrap()["outcome"].as_str(), Some("unchanged"));
    assert_eq!(fs::read_to_string(&page).unwrap(), text);
    by_hand();
    fs::remove_dir_all(dir.join(".translation-checkpoints")).unwrap();
    assert_eq!(refusal(revise_translation_item(&root, &plain, &|| false))["reason"].as_str(), Some("publication_inconsistent"));
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn a_translation_still_running_cannot_be_revised() {
    let root = oscillator("running");
    let path = root.join("translated/translation-checkpoint.v1.json");
    let committed = parse(&fs::read_to_string(&path).unwrap()).unwrap();
    let plain = Request { item_id: "p001-b001", translated_text: "谐振子模型。", source: "user", scope: "item", ..Default::default() };
    for (key, value) in [("status", "in_progress"), ("phase", "translating")] {
        let Value::Object(mut checkpoint) = committed.clone() else { panic!() };
        checkpoint.insert(key, value);
        fs::write(&path, retainpdf_json::to_string(&Value::Object(checkpoint), &retainpdf_json::Style::default())).unwrap();
        let refused = refusal(revise_translation_item(&root, &plain, &|| false));
        assert_eq!(refused["outcome"].as_str(), Some("conflict"), "{refused:?}");
    }
    fs::remove_file(&path).unwrap();
    assert_eq!(refusal(revise_translation_item(&root, &plain, &|| false))["reason"].as_str(), Some("translation_not_committed"));
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn a_preview_changes_nothing_on_disk() {
    let root = oscillator("preview");
    let before = files(&root);
    let mut book = Pages::new();
    for (page, name) in [(0, "page-001.json"), (1, "page-002.json")] {
        book.insert(page, load_translations(&root.join("translated").join(name), false).unwrap());
    }
    let preview = preview_revision(&root, &book, "p002-b001", "即得振子的特征方程。").unwrap();
    assert_eq!(preview.unit_ids, ["p002-b001", "p001-b003"]);
    assert_eq!(preview.pages[&1][0]["translated_text"].as_str(), Some("即得振子的特征方程。"));
    let parts = split_unit_translation(&book, "p002-b001", WHOLE).unwrap();
    assert_eq!(parts.iter().map(|(id, _)| &**id).collect::<Vec<_>>(), ["p001-b003", "p002-b001"]);
    assert_eq!(parts.iter().map(|(_, text)| &**text).collect::<String>(), WHOLE);
    assert_eq!(split_unit_translation(&book, "p001-b001", "整块").unwrap(), [("p001-b001".to_owned(), "整块".to_owned())]);
    assert_eq!(files(&root), before);
    fs::remove_dir_all(root).unwrap();
}
