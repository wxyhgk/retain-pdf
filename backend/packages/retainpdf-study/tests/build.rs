//! 学习版的译文目录：来源不动、位置对得上、跨页接起来的段落各块和整组一致。
use retainpdf_json::{object, parse, Value};
use retainpdf_py::Py;
use retainpdf_study::{build, build_for_render, Options};
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

fn options(level: &str) -> Options {
    Options { level: level.into(), general: true, terms: true }
}

struct Dir(PathBuf);

impl Dir {
    fn new(name: &str) -> Self {
        let dir = std::env::temp_dir().join(format!("retainpdf-study-{name}-{}", std::process::id()));
        _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        Self(dir)
    }
}

impl Drop for Dir {
    fn drop(&mut self) {
        _ = std::fs::remove_dir_all(&self.0);
    }
}

fn item(id: &str, role: &str, source: &str, translated: &str) -> Value {
    object! {
        "item_id" => id, "structure_role" => role, "source_text" => source, "protected_source_text" => source,
        "translation_unit_id" => id, "translated_text" => translated, "protected_translated_text" => translated,
        "final_status" => "translated",
    }
}

fn with(mut item: Value, fields: &[(&str, &str)]) -> Value {
    for (key, value) in fields {
        item.set(key, *value).unwrap();
    }
    item
}

/// 来源任务的译文目录，一组一页。
fn source(dir: &Dir, pages: Vec<Vec<Value>>) -> PathBuf {
    let root = dir.0.join("source/translated");
    std::fs::create_dir_all(&root).unwrap();
    let mut rows = Vec::new();
    for (index, items) in pages.into_iter().enumerate() {
        let name = format!("page-{:03}-deepseek.json", index + 1);
        std::fs::write(root.join(&name), retainpdf_json::to_string(&Value::from(items), &Default::default())).unwrap();
        rows.push(format!(r#"{{"page_index":{index},"page_number":{},"path":"{name}"}}"#, index + 1));
    }
    let manifest = format!(r#"{{"schema":"translation_manifest_v1","schema_version":1,"pages":[{}]}}"#, rows.join(","));
    std::fs::write(root.join("translation-manifest.json"), manifest).unwrap();
    std::fs::write(root.join("tables.v1.json"), "{}").unwrap();
    root
}

fn snapshot(dir: &Path) -> BTreeMap<PathBuf, Vec<u8>> {
    std::fs::read_dir(dir).unwrap().map(|entry| entry.unwrap().path()).map(|path| (path.clone(), std::fs::read(path).unwrap())).collect()
}

fn page(dir: &Path, number: usize) -> Value {
    parse(&std::fs::read_to_string(dir.join(format!("page-{number:03}-deepseek.json"))).unwrap()).unwrap()
}

/// `study_words` 第一个词按字数取出来的字。
fn first_word(item: &Value) -> String {
    let word = &item["study_words"][0];
    let at = |key: &str| word[key].as_i64().unwrap() as usize;
    item["translated_text"].as_str().unwrap().chars().take(at("end")).skip(at("start")).collect()
}

#[test]
fn body_text_gets_words_and_everything_else_is_copied() {
    let dir = Dir::new("body");
    let source = source(&dir, vec![vec![
        item("t", "title", "The hypothesis", "假设"),
        item("a", "body", "This hypothesis is supported by the data.", "这个假设得到了数据的支持。"),
    ]]);
    let before = snapshot(&source);
    let target = dir.0.join("study/translated");
    let report = build(&source, &target, &options("cet6")).unwrap();

    assert_eq!(snapshot(&source), before);
    let items = page(&target, 1);
    assert_eq!(items[0]["translated_text"].as_str(), Some("假设"));
    assert_eq!(items[1]["translated_text"].as_str(), Some("这个 hypothesis 得到了数据的支持。"));
    assert_eq!(first_word(&items[1]), "hypothesis");
    let word = &items[1]["study_words"][0];
    assert_eq!((word["zh"].as_str(), word["kind"].as_str()), (Some("假设"), Some("general")));
    assert!(target.join("tables.v1.json").is_file());
    assert_eq!(report["replaced"].as_i64(), Some(1));
    assert_eq!(parse(&std::fs::read_to_string(target.join("study.v1.json")).unwrap()).unwrap(), report);
    // 中途被杀重来一遍，结果一样
    let first = snapshot(&target);
    build(&source, &target, &options("cet6")).unwrap();
    assert_eq!(snapshot(&target), first);
}

#[test]
fn positions_count_restored_formulas() {
    let dir = Dir::new("formula");
    let mut block = with(
        item("a", "body", "For <f1/> this hypothesis is supported.", "对于 $x^2+y^2$，这个假设得到支持。"),
        &[("protected_translated_text", "对于 <f1/>，这个假设得到支持。")],
    );
    let tokens = vec![object! {
        "token_tag" => "<f1/>", "token_type" => "formula", "original_text" => "x^2+y^2", "restore_text" => "$x^2+y^2$",
        "source_offset" => 4, "checksum" => "",
    }];
    block.set("protected_map", tokens).unwrap();
    let target = dir.0.join("study");
    build(&source(&dir, vec![vec![block]]), &target, &options("cet6")).unwrap();
    let items = page(&target, 1);
    assert!(items[0]["translated_text"].as_str().unwrap().contains("x^2+y^2"));
    assert_eq!(first_word(&items[0]), "hypothesis");
}

#[test]
fn a_paragraph_across_pages_stays_consistent() {
    let dir = Dir::new("pages");
    let whole = "This hypothesis is supported. The eigenvalue is computed first.";
    let (one, two) = ("这个假设得到支持。", "首先计算特征值。");
    let joined = format!("{one}{two}");
    let shared = [
        ("translation_unit_id", "g"), ("translation_unit_protected_source_text", whole),
        ("translation_unit_protected_translated_text", &*joined), ("translation_unit_translated_text", &*joined),
        ("translation_unit_kind", "group"), ("continuation_group", "g"),
    ];
    let pages = vec![vec![with(item("a", "body", whole, one), &shared)], vec![with(item("b", "body", whole, two), &shared)]];
    let target = dir.0.join("study");
    build(&source(&dir, pages), &target, &options("cet6")).unwrap();
    let (first, second) = (page(&target, 1), page(&target, 2));
    let squeezed = |text: &str| text.split_whitespace().collect::<String>();
    let text = |item: &Value, key: &str| squeezed(item[key].as_str().unwrap());
    let joined = text(&first[0], "translated_text") + &text(&second[0], "translated_text");
    for item in [&first[0], &second[0]] {
        assert_eq!(text(item, "translation_unit_protected_translated_text"), joined);
    }
    assert_eq!((first_word(&first[0]), first_word(&second[0])), ("hypothesis".to_owned(), "eigenvalue".to_owned()));
}

#[test]
fn unusable_requests_fail_instead_of_rendering_plain_text() {
    let dir = Dir::new("bad");
    let source = source(&dir, vec![vec![item("a", "body", "This hypothesis holds.", "这个假设成立。")]]);
    let target = dir.0.join("study");
    assert!(build(&source, &source, &options("cet6")).is_err());
    assert!(build(&source, &target, &options("cet9")).is_err());
    build(&source, &target, &options("cet6")).unwrap();
    assert!(build(&target, &dir.0.join("again"), &options("cet6")).is_err());
}

#[test]
fn only_a_render_spec_with_study_makes_one() {
    let dir = Dir::new("spec");
    let source = source(&dir, vec![vec![item("a", "body", "This hypothesis holds.", "这个假设成立。")]]);
    let root = dir.0.display();
    let spec = dir.0.join("render.spec.json");
    let write = |study: String| {
        let text = format!(
            r#"{{"schema_version":"render.stage.v1","stage":"render","job":{{"job_id":"j","job_root":"{root}","workflow":"render"}},
                "inputs":{{"translations_dir":"{root}/job/translated"}},"params":{{"study":{study}}}}}"#
        );
        std::fs::write(&spec, text).unwrap();
    };
    let made = dir.0.join("job/translated/study.v1.json");
    write("null".into());
    build_for_render(&spec).unwrap();
    assert!(!made.exists());
    write(format!(r#"{{"source_translations_dir":"{}","level":"cet6"}}"#, source.display()));
    build_for_render(&spec).unwrap();
    assert!(made.exists());
}
