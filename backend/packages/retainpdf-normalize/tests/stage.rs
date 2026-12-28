//! 整个阶段：读说明、对齐到真的 PDF、落盘、打印后端要读的行。
use retainpdf_json::Value;
use retainpdf_normalize::passes::ocr_model::no_model;
use retainpdf_normalize::py::read_json;
use retainpdf_normalize::stage::{run, Spec};
use std::cell::RefCell;
use std::fs;
use std::path::{Path, PathBuf};

struct Job(PathBuf);

impl Drop for Job {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

/// 一页 300×400 的 PDF，写着一行字。
const PDF: &str = "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
    3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 400]/Contents 4 0 R/Resources<</Font<</F 5 0 R>>>>>>endobj\n\
    4 0 obj<</Length 37>>stream\nBT /F 10 Tf 50 350 Td (Hello) Tj ET  \nendstream endobj\n\
    5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>";

/// 页面是 PDF 的两倍大。
const MIDDLE: &str = r#"{"_backend": "vlm", "_version_name": "3.1.0", "pdf_info": [{"page_idx": 0, "page_size": [600, 800],
    "discarded_blocks": [], "para_blocks": [
    {"type": "text", "bbox": [100, 80, 200, 104], "index": 0, "lines": [{"bbox": [100, 80, 200, 104],
        "spans": [{"type": "text", "content": "Hello", "bbox": [100, 80, 200, 104], "score": 0.9}]}]},
    {"type": "image", "bbox": [100, 200, 200, 300], "index": 1, "blocks": [{"type": "image_body", "bbox": [100, 200, 200, 300],
        "index": 1, "lines": [{"bbox": [100, 200, 200, 300],
        "spans": [{"type": "image", "image_path": "a.jpg", "bbox": [100, 200, 200, 300]}]}]}]}]}]}"#;

impl Job {
    fn new(name: &str) -> Self {
        let root = std::env::temp_dir().join(format!("retainpdf-normalize-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        for folder in ["source", "ocr/unpacked/images", "specs"] {
            fs::create_dir_all(root.join(folder)).unwrap();
        }
        fs::write(root.join("source/a.pdf"), PDF).unwrap();
        Self(root)
    }

    fn spec(&self, changes: &[(&str, &str)]) -> PathBuf {
        let path = |rest: &str| self.0.join(rest).display().to_string();
        let mut inputs = vec![
            ("provider", "mineru".to_owned()),
            ("source_json", path("ocr/unpacked/layout.json")),
            ("source_pdf", path("source/a.pdf")),
            ("provider_raw_dir", path("ocr/unpacked")),
        ];
        for (key, value) in changes {
            inputs.retain(|input| input.0 != *key);
            inputs.push((key, (*value).to_owned()));
        }
        let inputs: Vec<_> = inputs.iter().map(|(key, value)| format!("{key:?}: {value:?}")).collect();
        let text = format!(
            r#"{{"schema_version": "normalize.stage.v1", "stage": "normalize",
                "job": {{"job_id": "j", "job_root": {:?}, "workflow": "ocr"}}, "inputs": {{{}}}}}"#,
            self.0.display().to_string(),
            inputs.join(", ")
        );
        let file = self.0.join("specs/normalize.spec.json");
        fs::write(&file, text).unwrap();
        file
    }
}

fn normalize(spec: &Path) -> Result<Vec<String>, String> {
    let lines = RefCell::new(Vec::new());
    let log = |line: &str| lines.borrow_mut().push(line.to_owned());
    Spec::load(spec).and_then(|spec| run(&spec, &no_model, &log)).map_err(|error| error.to_string())?;
    Ok(lines.into_inner())
}

#[test]
fn mineru_结果对齐到原文并把图放到页目录() {
    let job = Job::new("mineru");
    // 没有 layout.json，只有现在的文件名；图不在直接的位置
    fs::write(job.0.join("ocr/unpacked/a_middle.json"), MIDDLE).unwrap();
    fs::create_dir_all(job.0.join("ocr/unpacked/deep/images")).unwrap();
    fs::write(job.0.join("ocr/unpacked/deep/images/a.jpg"), "图").unwrap();
    let lines = normalize(&job.spec(&[])).unwrap();

    let document = read_json(&job.0.join("ocr/normalized/document.v1.json")).unwrap();
    let page = &document["pages"][0];
    assert_eq!((page["width"].as_f64(), page["unit"].as_str()), (Some(300.0), Some("pt")));
    let bbox: Vec<_> = page["blocks"][0]["bbox"].as_array().unwrap().iter().filter_map(Value::as_f64).collect();
    assert_eq!(bbox, [50.0, 40.0, 100.0, 52.0]);
    assert_eq!(fs::read_to_string(job.0.join("md/images/page-1/a.jpg")).unwrap(), "图");
    let report = read_json(&job.0.join("ocr/normalized/document.v1.report.json")).unwrap();
    assert_eq!(report["asset_materialization"]["materialized"].as_i64(), Some(1));

    let labels: Vec<_> = lines.iter().map(|line| line.split(':').next().unwrap()).collect();
    assert_eq!(
        labels,
        [
            "job root", "source pdf", "layout json", "normalized document json", "normalization report json",
            "provider raw dir", "provider zip", "provider summary json", "normalized document validated",
            "normalized document report", "schema version"
        ]
    );
    assert!(lines[8].contains("pages=1 blocks=2"), "{}", lines[8]);
    assert!(fs::read_dir(job.0.join("ocr/normalized")).unwrap().count() == 2, "临时文件没清掉");
}

#[cfg(unix)]
#[test]
fn 包里指向外面的图不拷() {
    let job = Job::new("escape");
    fs::write(job.0.join("ocr/unpacked/layout.json"), MIDDLE).unwrap();
    fs::write(job.0.join("secret"), "别处的文件").unwrap();
    std::os::unix::fs::symlink(job.0.join("secret"), job.0.join("ocr/unpacked/images/a.jpg")).unwrap();
    normalize(&job.spec(&[])).unwrap();
    assert!(!job.0.join("md/images/page-1/a.jpg").exists());
    let report = read_json(&job.0.join("ocr/normalized/document.v1.report.json")).unwrap();
    assert_eq!(report["asset_materialization"]["missing"].as_i64(), Some(1));
}

#[test]
fn 说明写错或文件不在说清楚() {
    let job = Job::new("bad");
    let error = |changes: &[(&str, &str)]| normalize(&job.spec(changes)).unwrap_err();
    assert!(error(&[]).contains("MinerU middle/layout JSON not found after unpack"));
    assert!(error(&[("provider", "paddle")]).starts_with("source json not found: "));
    assert!(error(&[("source_pdf", "/没有.pdf")]).starts_with("source pdf not found: "));
    assert_eq!(error(&[("provider", " ")]), "stage spec field 'provider' must be a non-empty string");
    fs::write(job.0.join("ocr/unpacked/a_middle.json"), MIDDLE).unwrap();
    fs::write(job.0.join("ocr/unpacked/b_middle.json"), MIDDLE).unwrap();
    assert!(error(&[]).contains("multiple middle.json candidates"));
}
