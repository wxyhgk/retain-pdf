use super::*;

struct Dir(PathBuf);

impl Dir {
    fn new() -> Self {
        let path = std::env::temp_dir().join(format!("retain-merge-artifacts-{:016x}", fastrand::u64(..)));
        std::fs::create_dir(&path).unwrap();
        Self(path)
    }

    fn write(&self, name: &str, text: impl AsRef<[u8]>) {
        let path = self.0.join(name);
        std::fs::create_dir_all(path.parent().unwrap()).unwrap();
        std::fs::write(path, text).unwrap();
    }

    fn read(&self, name: &str) -> String {
        std::fs::read_to_string(self.0.join(name)).unwrap()
    }

    fn json(&self, name: &str) -> Value {
        retainpdf_json::parse(&self.read(name)).unwrap()
    }

    fn exists(&self, name: &str) -> bool {
        self.0.join(name).exists()
    }
}

impl Drop for Dir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

fn json(text: &str) -> Value {
    retainpdf_json::parse(text).unwrap()
}

/// 一条译文；`extra` 接在后面，例如 `,"final_status":"failed"`。
fn item(local_page: usize, block: usize, text: &str, extra: &str) -> String {
    format!(
        r#"{{"item_id":"p{local_page:03}-b{block:03}","page_idx":{},"translated_text":"{text}","final_status":"translated"{extra}}}"#,
        local_page - 1
    )
}

/// 一个子集 OCR 任务的产物：页号全是本地的，和流水线真实产出一致。`items[i]` 是本地第 i+1 页的译文。
fn make_job(dir: &Dir, name: &str, ocr_pages: &[u32], items: &[Vec<String>], dead: &str) -> (String, BuildInputs) {
    let mut pages = Vec::new();
    for (index, items) in items.iter().enumerate() {
        let path = format!("page-{:03}-deepseek.json", index + 1);
        dir.write(&format!("{name}/translated/{path}"), format!("[{}]", items.join(",")));
        pages.push(format!(r#"{{"page_index":{index},"page_number":{},"path":"{path}"}}"#, index + 1));
    }
    dir.write(
        &format!("{name}/translated/translation-manifest.json"),
        format!(
            r#"{{"schema":"translation_manifest_v1","status":"running","pages":[{}],"status_summary":{{"translated":999}},"review_issue_count":7,"dead_letter_items":[{dead}],"dead_letter_count":9}}"#,
            pages.join(",")
        ),
    );
    let blocks: Vec<String> = (0..ocr_pages.len())
        .map(|i| {
            format!(
                r#"{{"page_index":{i},"page":{0},"width":100,"height":200,"blocks":[{{"block_id":"p{0:03}-b0000","page_index":{i},"text":"{name} ocr {0}"}}]}}"#,
                i + 1
            )
        })
        .collect();
    dir.write(
        &format!("{name}/ocr/document.v1.json"),
        format!(
            r#"{{"schema":"normalized_document_v1","document_id":"{name}","page_count":{},"pages":[{}],"assets":{{"page-1/h1.jpg":{{"uri":"md/images/page-1/h1.jpg"}},"page-2/h2.jpg":{{"uri":"x"}}}},"markers":{{"x":1}}}}"#,
            ocr_pages.len(),
            blocks.join(",")
        ),
    );
    let inputs = BuildInputs {
        output_pdf: PathBuf::new(),
        translations_dir: Some(dir.0.join(name).join("translated")),
        normalized_document: Some(dir.0.join(name).join("ocr/document.v1.json")),
        markdown_images_dir: Some(dir.0.join(name).join("md/images")),
        ocr_page_numbers: ocr_pages.to_vec(),
    };
    (name.to_string(), inputs)
}

/// `pages[i]` 是文档第 i+1 页取自哪个任务，空串是保留原文。
fn merge(dir: &Dir, jobs: &[(String, BuildInputs)], pages: &[&str]) -> Result<(), AppError> {
    let plan: Vec<PageSource> = pages
        .iter()
        .map(|id| match *id {
            "" => PageSource::Original,
            id => PageSource::Job { job_id: id.to_string(), local_index: 0 },
        })
        .collect();
    let inputs = jobs.iter().map(|(id, inputs)| (id.as_str(), inputs)).collect();
    merge_artifacts(&plan, &inputs, |index| Ok((10.0 + index as f64, 20.5)), &MergedTranslation { root: dir.0.join("out") })
}

#[test]
fn pages_with_the_same_local_number_get_distinct_document_ids() {
    let dir = Dir::new();
    let a = make_job(&dir, "a", &[1, 2], &[vec![item(1, 1, "A1", "")], vec![item(2, 1, "A2", "")]], "");
    let b = make_job(&dir, "b", &[5, 6], &[vec![item(1, 1, "B5", "")], vec![item(2, 1, "B6", "")]], "");
    merge(&dir, &[a, b], &["a", "a", "", "", "b", "b"]).unwrap();
    let manifest = dir.json("out/translated/translation-manifest.json");
    let paths: Vec<_> = manifest["pages"].as_array().unwrap().iter().map(|p| p["path"].as_str().unwrap()).collect();
    assert_eq!(paths, ["page-001.json", "page-002.json", "page-005.json", "page-006.json"]);
    let page = dir.json("out/translated/page-005.json");
    assert_eq!(page, json(&format!("[{}]", item(5, 1, "B5", ""))));
    assert_eq!(dir.json("out/translated/page-001.json")[0]["item_id"], json("\"p001-b001\""));
}

#[test]
fn the_ocr_document_is_full_length_and_matches_the_translations() {
    let dir = Dir::new();
    let b = make_job(&dir, "b", &[3, 4], &[vec![item(1, 1, "", "")]], "");
    merge(&dir, &[b], &["", "", "b", "b"]).unwrap();
    let document = dir.json("out/ocr/normalized/document.v1.json");
    assert_eq!(
        document["pages"][1],
        json(r#"{"page_index":1,"page":2,"width":11.0,"height":20.5,"unit":"pt","blocks":[],"metadata":{}}"#)
    );
    assert_eq!(
        document["pages"][2],
        json(r#"{"page_index":2,"page":3,"width":100,"height":200,"blocks":[{"block_id":"p003-b0000","page_index":2,"text":"b ocr 1"}]}"#)
    );
    assert_eq!(document["pages"].as_array().unwrap().len(), 4);
    assert_eq!((&document["page_count"], &document["markers"]), (&json("4"), &json("{}")));
    assert_eq!(document["assets"], json(r#"{"page-3/h1.jpg":{"uri":"md/images/page-3/h1.jpg"},"page-4/h2.jpg":{"uri":"x"}}"#));
}

#[test]
fn a_reference_to_a_page_supplied_by_another_job_is_detached_not_redirected() {
    // 任务 b 的第 1 页（文档第 3 页）在合并里取自更新的任务 c：两次 OCR 的块编号不同，照改就会指向 c 的另一段文字。
    let dir = Dir::new();
    let refs = r#","translation_unit_member_ids":["p001-b009","p002-b001"]"#;
    let b = make_job(&dir, "b", &[3, 4], &[vec![item(1, 9, "", "")], vec![item(2, 1, "", refs)]], "");
    let c = make_job(&dir, "c", &[3], &[vec![item(1, 1, "", "")]], "");
    merge(&dir, &[b.clone(), c], &["", "", "c", "b"]).unwrap();
    let refs = |dir: &Dir| dir.json("out/translated/page-004.json")[0]["translation_unit_member_ids"].clone();
    assert_eq!(refs(&dir), json(r#"["detached:b:p001-b009","p004-b001"]"#));
    // 两页都取自 b 时照改
    std::fs::remove_dir_all(dir.0.join("out")).unwrap();
    merge(&dir, &[b], &["", "", "b", "b"]).unwrap();
    assert_eq!(refs(&dir), json(r#"["p003-b009","p004-b001"]"#));
}

#[test]
fn only_real_ids_and_paths_are_rewritten() {
    let rewriter = Rewriter { job_id: "j", pages: &[7, 1000], owned: vec![true; 1000] };
    let text = |value: &str| rewriter.text(value).unwrap_or_else(|| value.to_string());
    for (from, to) in [
        ("p001-b002", "p007-b002"),
        ("p0002-b1", "p1000-b1"),
        ("p003-b1", "detached:j:p003-b1"),
        ("p000-b1", "detached:j:p000-b1"),
        ("page-1/a.jpg", "page-7/a.jpg"),
        ("images/page-2/x page-1/y", "images/page-1000/x page-7/y"),
        ("page-9/a.jpg", "page-9/a.jpg"),
        ("homepage-1/a", "homepage-1/a"),
        ("看page-1/a", "看page-7/a"),
        ("page-1", "page-1"),
        ("p01-b1", "p01-b1"),
        ("p001-B", "p001-B"),
        ("see p001-b and fig p002-x", "see p001-b and fig p002-x"),
        ("page-99999999999999999999999/", "page-99999999999999999999999/"),
    ] {
        assert_eq!(text(from), to);
    }
    let value = json(r#"{"page":1,"page_idx":1,"page_index":5,"block":1,"list":{"page":[1,2]},"page_count":1,"p001-b1":true,"n":-1}"#);
    assert_eq!(
        rewriter.value(value, None),
        json(r#"{"page":7,"page_idx":999,"page_index":5,"block":1,"list":{"page":[1,2]},"page_count":1,"p007-b1":true,"n":-1}"#)
    );
}

#[test]
fn images_are_refiled_under_document_pages() {
    let dir = Dir::new();
    let b = make_job(&dir, "b", &[7, 8], &[vec![item(1, 1, "", "")]], "");
    for name in ["page-1/h1.jpg", "h1.jpg", "page-2/h2.jpg", "h2.jpg"] {
        dir.write(&format!("b/md/images/{name}"), name);
    }
    merge(&dir, &[b], &["", "", "", "", "", "", "b", ""]).unwrap();
    assert_eq!(dir.read("out/md/images/page-7/h1.jpg"), "page-1/h1.jpg");
    assert_eq!(dir.read("out/md/images/h1.jpg"), "h1.jpg", "full.md 引用的平铺副本没带过来");
    assert!(!dir.exists("out/md/images/page-1") && !dir.exists("out/md/images/h2.jpg"), "没被采用的页的图片不该带过来");
    assert_eq!(dir.json("out/ocr/normalized/document.v1.json")["assets"].as_object().unwrap().len(), 1);
}

#[test]
fn manifest_statistics_come_from_the_pages_actually_used() {
    let dir = Dir::new();
    let kept = r#"{"item_id":"p001-b002","final_status":"kept_origin"}"#.to_string();
    let failed = r#"{"item_id":"p001-b001","final_status":"failed"}"#.to_string();
    let dead = r#"{"item_id":"p001-b002"},{"item_id":"p002-b001"}"#;
    let a = make_job(&dir, "a", &[1, 2], &[vec![item(1, 1, "", ""), kept], vec![item(2, 1, "", "")]], dead);
    let b = make_job(&dir, "b", &[2], &[vec![failed]], r#"{"item_id":"p001-b001"}"#);
    merge(&dir, &[a, b], &["a", "b"]).unwrap();
    assert_eq!(
        dir.json("out/translated/translation-manifest.json"),
        json(
            r#"{"schema":"translation_manifest_v1","status":"complete",
            "pages":[{"page_index":0,"page_number":1,"path":"page-001.json"},{"page_index":1,"page_number":2,"path":"page-002.json"}],
            "status_summary":{"translated":1,"partially_translated":0,"kept_origin":1,"failed":1},
            "dead_letter_items":[{"item_id":"p001-b002"},{"item_id":"p002-b001"}],"dead_letter_count":2,"merged_from":["a","b"]}"#
        )
    );
    let files = std::fs::read_dir(dir.0.join("out/translated")).unwrap().count();
    assert_eq!(files, 3, "每个文档页最多一个译文文件，也不写断点");
}

#[test]
fn markdown_comes_from_a_whole_book_ocr_or_is_joined_in_page_order() {
    let dir = Dir::new();
    let page = || vec![vec![item(1, 1, "", "")]];
    let whole = make_job(&dir, "whole", &[1, 2, 3], &page(), "");
    let part = make_job(&dir, "part", &[3], &page(), "");
    let early = make_job(&dir, "early", &[1, 2], &page(), "");
    dir.write("whole/md/full.md", "# WHOLE");
    dir.write("part/md/full.md", "# 3\n\n![](images/late.jpg) ![](images/sub/no.jpg)\n");
    dir.write("early/md/full.md", "# 1-2\r\n![](./images/early.jpg)");
    for name in ["part/md/images/late.jpg", "early/md/images/early.jpg", "early/md/images/unused.jpg"] {
        dir.write(name, name);
    }
    merge(&dir, &[whole, part.clone()], &["whole", "whole", "part"]).unwrap();
    assert_eq!(dir.read("out/md/full.md"), "# WHOLE\n");
    std::fs::remove_dir_all(dir.0.join("out")).unwrap();
    merge(&dir, &[part, early], &["early", "", "part"]).unwrap();
    assert_eq!(dir.read("out/md/full.md"), "# 1-2\n![](./images/early.jpg)\n\n# 3\n\n![](images/late.jpg) ![](images/sub/no.jpg)\n");
    assert!(dir.exists("out/md/images/early.jpg") && dir.exists("out/md/images/late.jpg"));
    assert!(!dir.exists("out/md/images/unused.jpg"), "没被引用的图片不该带过来");
}

#[test]
fn bad_inputs_are_refused() {
    let dir = Dir::new();
    let b = make_job(&dir, "b", &[3, 4], &[vec![item(1, 1, "", "")]], "");
    let message = |jobs: &[(String, BuildInputs)], pages: &[&str]| merge(&dir, jobs, pages).unwrap_err().to_string();
    assert!(message(&[b.clone()], &["b", ""]).contains("document page 1 is not in this job's OCR coverage"));
    assert!(message(&[], &[""]).contains("nothing to merge"));
    std::fs::remove_file(dir.0.join("b/translated/page-001-deepseek.json")).unwrap();
    assert!(message(&[b.clone()], &["", "", "b"]).contains("manifest entry points to missing file"));
    std::fs::remove_file(dir.0.join("b/translated/translation-manifest.json")).unwrap();
    assert!(message(&[b], &["", "", "b"]).contains("translation manifest not found"));
}
