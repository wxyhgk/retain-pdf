//! 快照守卫：`fixtures/synthetic/` 里人造的 OCR 原始输出走完整归一化（适配 → 缩放到原文 PDF、补行 → 报告），
//! 整份 `document.v1` 和报告对上期望文件，数字的整数、小数写法也算。样例说明见那里的 README。
//! 输出确实该变：`UPDATE_OCR_SNAPSHOTS=1` 跑一次重新生成，再看 git diff。
use retainpdf_json::{parse, to_string, Object, Style, Value};
use retainpdf_normalize::passes::ocr_model::no_model;
use retainpdf_normalize::stage::{build, Spec};
use std::fs;
use std::path::{Path, PathBuf};

fn fixtures() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures")
}

fn read(path: &Path) -> Value {
    parse(&fs::read_to_string(path).unwrap()).unwrap()
}

fn cases() -> Vec<(String, PathBuf, Value)> {
    let folders = fs::read_dir(fixtures().join("synthetic")).unwrap().map(|entry| entry.unwrap().path());
    let mut cases: Vec<_> = folders
        .filter(|folder| folder.join("case.json").is_file())
        .map(|folder| (folder.file_name().unwrap().to_string_lossy().into_owned(), folder.clone(), read(&folder.join("case.json"))))
        .collect();
    cases.sort_by(|a, b| a.0.cmp(&b.0));
    assert_eq!(cases.len(), 10);
    cases
}

/// 只有页面尺寸的空白 PDF。
fn blank_pdf(sizes: &[[f64; 2]]) -> String {
    let kids: Vec<_> = (0..sizes.len()).map(|at| format!("{} 0 R", at + 3)).collect();
    let mut pdf = format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count {}/Kids[{}]>>endobj\n",
        sizes.len(),
        kids.join(" ")
    );
    for (at, [width, height]) in sizes.iter().enumerate() {
        pdf += &format!("{} 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 {width} {height}]>>endobj\n", at + 3);
    }
    pdf + "trailer<</Root 1 0 R>>"
}

/// 原始文件名进 `source.raw_files`，用各家惯用的名字；文档编号是任务目录的名字。
fn normalize(name: &str, provider: &str, raw: &Path, sizes: &[[f64; 2]]) -> (Value, Value) {
    let temp = std::env::temp_dir().join(format!("retainpdf-normalize-snapshot-{}", std::process::id()));
    let variant = raw.file_stem().unwrap().to_string_lossy();
    let root = temp.join(&*variant).join(name);
    fs::create_dir_all(&root).unwrap();
    let file = match provider {
        "mineru" => "layout.json",
        "mineru_content_list_v2" => "content_list_v2.json",
        "paddle" => "result.json",
        "glm_ocr" => "glm_ocr_result.json",
        _ => "payload.json",
    };
    fs::copy(raw, root.join(file)).unwrap();
    fs::write(root.join("source.pdf"), blank_pdf(sizes)).unwrap();
    let spec = format!(
        r#"{{"schema_version": "normalize.stage.v1", "stage": "normalize",
            "job": {{"job_id": "j", "job_root": {root:?}, "workflow": "ocr"}},
            "inputs": {{"provider": {provider:?}, "source_json": {:?}, "source_pdf": {:?}}}}}"#,
        root.join(file),
        root.join("source.pdf")
    );
    fs::write(root.join("spec.json"), spec).unwrap();
    let spec = Spec::load(&root.join("spec.json")).unwrap();
    let built = build(&spec, &root.join(file), &no_model, &|_| {}).unwrap_or_else(|error| panic!("{name}: {error}"));
    fs::remove_dir_all(&root).unwrap();
    // 原始文件写着全路径，只留文件名
    let named = |value: &Value| parse(&to_string(value, &Style::utf8(None)).replace(&format!("{}/", root.display()), "")).unwrap();
    (named(&built.0), named(&built.1))
}

fn sizes(case: &Value) -> Vec<[f64; 2]> {
    let pages = case["pdf_pages"].as_array().unwrap().iter();
    pages.map(|size| [size[0].as_f64().unwrap(), size[1].as_f64().unwrap()]).collect()
}

fn normalize_case(name: &str, folder: &Path, case: &Value, raw: &str) -> (Value, Value) {
    normalize(name, case["provider"].as_str().unwrap(), &folder.join(raw), &sizes(case))
}

/// 键按名字排好，对比时只看内容。
fn sorted(value: &Value) -> Value {
    if let Some(object) = value.as_object() {
        let mut entries: Vec<_> = object.iter().map(|(key, value)| (key.to_owned(), sorted(value))).collect();
        entries.sort_by(|a, b| a.0.cmp(&b.0));
        return entries.into_iter().collect::<Object>().into();
    }
    match value.as_array() {
        Some(items) => Value::Array(items.iter().map(sorted).collect()),
        None => value.clone(),
    }
}

fn check(path: &Path, value: &Value) -> Result<(), String> {
    let text = to_string(&sorted(value), &Style::utf8(Some(1))) + "\n";
    if std::env::var("UPDATE_OCR_SNAPSHOTS").as_deref() == Ok("1") {
        fs::write(path, text).unwrap();
        return Ok(());
    }
    if text == fs::read_to_string(path).unwrap() {
        return Ok(());
    }
    let actual = path.with_extension("actual.json");
    fs::write(&actual, text).unwrap();
    Err(format!("{} 变了，新的写在 {}；确实该变就用 UPDATE_OCR_SNAPSHOTS=1 重新生成", path.display(), actual.display()))
}

#[test]
fn synthetic_results_match_the_snapshots() {
    let mut changed = Vec::new();
    for (name, folder, case) in cases() {
        let (document, report) = normalize_case(&name, &folder, &case, case["raw_file"].as_str().unwrap());
        assert_eq!(document["pages"].as_array().unwrap().len(), sizes(&case).len(), "{name}");
        changed.extend(check(&folder.join("expected.document.v1.json"), &document).err());
        changed.extend(check(&folder.join("expected.report.json"), &report).err());
    }
    assert!(changed.is_empty(), "{}", changed.join("\n"));
}

/// 以前一个块超出页边一两个单位就让整份文档校验失败；现在夹回页内、记下来，别的块不动。
#[test]
fn a_block_slightly_past_the_page_edge_is_clamped() {
    let raw = "raw_page_overflow.json";
    let overflowing: Vec<_> = cases().into_iter().filter(|(_, folder, _)| folder.join(raw).is_file()).collect();
    assert_eq!(overflowing.len(), 2);
    for (name, folder, case) in overflowing {
        let (document, report) = normalize_case(&name, &folder, &case, raw);
        assert_eq!(report["page_overflow_clamped_block_count"].as_i64(), Some(1), "{name}");
        assert_eq!(document["derived"]["page_overflow_clamped_block_count"].as_i64(), Some(1), "{name}");
        let blocks = |document: &Value| -> Vec<(Value, Value)> {
            let pages = document["pages"].as_array().unwrap().iter();
            pages.flat_map(|page| page["blocks"].as_array().unwrap().iter().map(|block| (page.clone(), block.clone()))).collect()
        };
        let all = blocks(&document);
        let mut clamped = all.iter().filter(|(_, block)| !block["metadata"]["page_overflow_clamped"].is_null());
        let (page, block) = clamped.next().unwrap();
        assert!(clamped.next().is_none(), "{name}");
        assert_ne!(block["bbox"], block["metadata"]["page_overflow_clamped"]["original_bbox"], "{name}");
        let number = |value: &Value| value.as_f64().unwrap();
        for (side, limit) in [(0, "width"), (1, "height")] {
            assert!(number(&block["bbox"][side]) >= 0.0, "{name}");
            assert!(number(&block["bbox"][side + 2]) <= number(&page[limit]) + 1e-3, "{name}");
        }
        let (plain, _) = normalize_case(&name, &folder, &case, case["raw_file"].as_str().unwrap());
        assert_eq!(blocks(&plain).len(), all.len(), "{name}");
    }
}

/// 每家最小的一份：认得出、转得成，至少一页、一个文字块。
#[test]
fn minimal_results_normalize() {
    for (provider, file) in [
        ("generic_flat_ocr", "generic_flat_ocr.minimal.json"),
        ("mineru", "mineru_middle_v3.golden.json"),
        ("mineru_content_list_v2", "mineru_content_list_v2.golden.json"),
    ] {
        let (document, report) = normalize("minimal", provider, &fixtures().join(file), &[[612.0, 792.0]]);
        assert_eq!(report["validation"]["valid"].as_bool(), Some(true), "{file}");
        let blocks = document["pages"][0]["blocks"].as_array().unwrap();
        assert!(blocks.iter().any(|block| block["type"].as_str() == Some("text")), "{file}");
    }
}
