//! 整个渲染阶段：直接调用 Rust 排版引擎，一页小 PDF 从译文做到成品。

use std::path::{Path, PathBuf};
use std::sync::Mutex;

use retainpdf_json::{object, parse, to_string, Object, Style, Value};
use retainpdf_pdf::Document;
use retainpdf_render::stage::{run, Spec};
use retainpdf_render::word;
use retainpdf_stage_base::events::{EventWriter, Events};

struct Job(PathBuf);

fn list(items: impl IntoIterator<Item = Value>) -> Value {
    items.into_iter().collect()
}

fn write(path: &Path, value: &Value) {
    std::fs::create_dir_all(path.parent().unwrap()).unwrap();
    std::fs::write(path, to_string(value, &Style::utf8(None))).unwrap();
}

fn read(path: PathBuf) -> Value {
    parse(&std::fs::read_to_string(path).unwrap()).unwrap()
}

impl Job {
    fn new(name: &str) -> Self {
        let root = std::env::temp_dir().join(format!("retainpdf-render-stage-{}-{name}", std::process::id()));
        _ = std::fs::remove_dir_all(&root);
        std::fs::create_dir_all(root.join("source")).unwrap();
        std::fs::write(root.join("source/paper.pdf"), pdf()).unwrap();
        let bbox = || list([60.0, 80.0, 540.0, 110.0].map(Value::from));
        let fields = [
            ("item_id", "p001-b000"), ("block_id", "p001-b000"), ("block_type", "text"), ("block_kind", "text"), ("layout_role", "paragraph"),
            ("semantic_role", "body"), ("structure_role", "body"), ("raw_block_type", "text"), ("normalized_sub_type", "body"), ("asset_id", ""),
            ("source_text", "Atoms emit light."), ("translated_text", "原子发出光。"), ("math_mode", "direct_typst"), ("final_status", "translated"),
        ];
        let mut item: Object = fields.into_iter().collect();
        for (key, value) in [("policy_translate", Value::from(true)), ("should_translate", true.into()), ("reading_order", 0_i64.into()), ("page_idx", 0_i64.into()), ("block_idx", 0_i64.into()), ("bbox", bbox())] {
            item.insert(key, value);
        }
        write(&root.join("translated/page-001.json"), &list([item.into()]));
        let page = object! { "page_index" => 0_i64, "path" => "page-001.json" };
        write(&root.join("translated/translation-manifest.json"), &object! { "schema" => "translation_manifest_v1", "schema_version" => 1_i64, "pages" => list([page]) });
        let block = object! {
            "block_id" => "p001-b000", "page_index" => 0_i64, "order" => 0_i64, "type" => "text", "sub_type" => "body", "bbox" => bbox(),
            "text" => "Atoms emit light.", "lines" => list([]), "segments" => list([]), "tags" => list([]),
        };
        let page = object! { "page_index" => 0_i64, "page" => 1_i64, "width" => 600.0, "height" => 800.0, "unit" => "pt", "blocks" => list([block]) };
        write(&root.join("ocr/normalized/document.v1.json"), &object! { "schema" => "normalized_document_v1", "page_count" => 1_i64, "pages" => list([page]) });
        Self(root)
    }

    fn spec(&self, params: Object) -> retainpdf_py::Result<Spec> {
        let path = |name: &str| self.0.join(name).display().to_string();
        let mut all: Object = [("engine", "rpr_fit"), ("render_mode", "auto"), ("typst_font_family", "Source Han Serif SC")].into_iter().collect();
        params.into_iter().for_each(|(key, value)| _ = all.insert(key, value));
        let spec = object! {
            "schema_version" => "render.stage.v1", "stage" => "render",
            "job" => object! { "job_id" => "j", "job_root" => path(""), "workflow" => "book" },
            "inputs" => object! { "source_pdf" => path("source/paper.pdf"), "translations_dir" => path("translated") },
            "params" => all,
        };
        let file = self.0.join("specs/render.spec.json");
        write(&file, &spec);
        Spec::load(&file)
    }
}

impl Drop for Job {
    fn drop(&mut self) {
        _ = std::fs::remove_dir_all(&self.0);
    }
}

fn pdf() -> Vec<u8> {
    let content = "BT /F 12 Tf 60 700 Td (Atoms emit light.) Tj ET";
    format!(
        "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj \
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Resources<</Font<</F 5 0 R>>>>/Contents 4 0 R>>endobj \
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj 5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj trailer<</Root 1 0 R>>",
        content.len()
    ).into_bytes()
}

#[test]
fn a_page_goes_from_translation_to_pdf() {
    let job = Job::new("whole");
    let spec = job.spec(Object::new()).unwrap();
    let lines = Mutex::new(Vec::new());
    let events = Events::from(EventWriter::new("j", &job.0.join("logs"), "", |_: &Value| Ok(())).unwrap());
    run(&spec, &events, &|line| lines.lock().unwrap().push(line.to_owned())).unwrap();

    let made = Document::open(&job.0.join("rendered/paper-translated.pdf")).unwrap();
    let words: String = made.text_page(made.page_ids().unwrap()[0]).unwrap().words().iter().map(|word| word.text.clone()).collect();
    assert_eq!(words, "原子发出光。");

    let summary = read(job.0.join("artifacts/pipeline_summary.json"));
    assert_eq!(summary["ignored_options"], list([]));
    assert_eq!((summary["pages_processed"].as_i64(), summary["effective_render_mode"].as_str()), (Some(1), Some("overlay")));
    assert_eq!(summary["render_engine"]["effective"].as_str(), Some("rpr_fit"));
    assert_eq!(read(job.0.join("artifacts/fit_report.v1.json"))["status"].as_str(), Some("ok"));
    // 后端从这几行读产物在哪
    let lines = lines.into_inner().unwrap();
    for label in ["events jsonl: ", "output pdf: ", "summary: ", "pages processed: 1", "total time: "] {
        assert!(lines.iter().any(|line| line.starts_with(label)), "{label} {lines:?}");
    }
    let log = std::fs::read_to_string(job.0.join("logs/pipeline_events.jsonl")).unwrap();
    let steps: Vec<String> = log.lines().map(|line| parse(line).unwrap()).map(|event| event["message"].as_str().unwrap().to_owned()).collect();
    assert_eq!((&*steps[0], &**steps.last().unwrap()), ("render-only worker 已启动", "render-only 阶段完成"));
    assert!(steps.iter().any(|step| step == "渲染准备：正在分析页面结构（1/4）"));
}

/// Typst 路线去掉以前存的任务还能重新排：照新引擎排，不照做的写进总结。
#[test]
fn settings_of_the_old_route_are_ignored_and_reported() {
    let job = Job::new("old");
    let old: Object = [
        ("engine", Value::from("typst")), ("render_mode", "dual".into()), ("typst_font_family", "LXGW WenKai".into()),
        ("pdf_compress_dpi", 150_i64.into()), ("source_cleanup_strategy", "typst_fill".into()),
    ].into_iter().collect();
    let events = Events::from(EventWriter::new("j", &job.0.join("logs"), "", |_: &Value| Ok(())).unwrap());
    let lines = Mutex::new(Vec::new());
    run(&job.spec(old).unwrap(), &events, &|line| lines.lock().unwrap().push(line.to_owned())).unwrap();
    assert!(job.0.join("rendered/paper-translated.pdf").is_file());
    let summary = read(job.0.join("artifacts/pipeline_summary.json"));
    let row = |name: &str, given: &str, used: &str| object! { "name" => name, "given" => given, "used" => used };
    assert_eq!(summary["ignored_options"], list([
        row("engine", "typst", "rpr_fit"), row("render_mode", "dual", "auto"),
        row("typst_font_family", "LXGW WenKai", "Source Han Serif SC"), row("pdf_compress_dpi", "150", "0"),
    ]));
    assert_eq!((summary["effective_render_mode"].as_str(), summary["pdf_compress_dpi"].as_i64()), (Some("overlay"), Some(0)));
    assert!(lines.into_inner().unwrap().contains(&"render option ignored: engine=typst, using rpr_fit".to_owned()));
}

#[test]
fn missing_inputs_say_which() {
    let job = Job::new("missing");
    std::fs::remove_file(job.0.join("source/paper.pdf")).unwrap();
    assert!(job.spec(Object::new()).unwrap_err().to_string().starts_with("source pdf not found: "));
}

#[test]
fn the_word_layout_covers_the_original_text_with_the_translation() {
    let job = Job::new("word");
    let options = |translated_pdf| word::Options {
        job_root: job.0.clone(), source_pdf: job.0.join("source/paper.pdf"), translated_pdf, dpi: 72, watermark: true,
    };
    let dir = job.0.join("rendered/docx");
    std::fs::create_dir_all(&dir).unwrap();
    // 译文 PDF 打不开也照样导出，字号看原文
    for translated in [None, Some(job.0.join("missing.pdf"))] {
        let layout = word::layout(&options(translated), &dir).unwrap();
        let page = &layout["pages"][0];
        assert_eq!((page["pageIndex"].as_i64(), page["widthPt"].as_f64(), page["heightPt"].as_f64()), (Some(0), Some(600.0), Some(800.0)));
        let block = &page["blocks"][0];
        assert_eq!((block["id"].as_str(), block["text"].as_str()), (Some("p001-b000"), Some("原子发出光。")));
        assert_eq!((block["bold"].as_bool(), block["justify"].as_bool()), (Some(false), Some(true)));
        let size = block["fontSizePt"].as_f64().unwrap();
        assert!((8.0..=13.0).contains(&size) && block["lineStepPt"].as_f64().unwrap() >= size, "{size}");
        // 路径相对于规格文件所在的目录
        assert!(dir.join(page["background"]["path"].as_str().unwrap()).is_file());
        assert!(Path::new(layout["watermark"]["path"].as_str().unwrap()).is_file());
        let right = page["watermark"]["rect"][2].as_f64().unwrap();
        assert!(right > 500.0 && right < 600.0, "{right}");
    }
}

#[test]
fn incremental_matches_cold_and_invalidates_after_edits() {
    let job = Job::new("incremental");
    let spec = job.spec(Object::new()).unwrap();
    let events = Events::from(EventWriter::new("j", &job.0.join("logs"), "", |_: &Value| Ok(())).unwrap());
    let pdf = job.0.join("rendered/paper-translated.pdf");
    let layout = job.0.join("rendered/typst/rpr-fit-engine/out/layout.json");
    let render = || {
        let logs = Mutex::new(Vec::new());
        run(&spec, &events, &|line| logs.lock().unwrap().push(line.to_owned())).unwrap();
        let warm = logs.into_inner().unwrap().iter().any(|s| s.starts_with("incremental: pdf_written_ms="));
        (warm, std::fs::read(&pdf).unwrap(), read(layout.clone()))
    };
    let (warm, cold_pdf, cold_layout) = render();
    assert!(!warm);
    let ocr = job.0.join("ocr/normalized/document.v1.json");
    let path = job.0.join("translated/page-001.json");
    let mut items = read(path.clone());
    let cache = job.0.join("artifacts/render_prewarm/layout-v1/0.bin");
    let Some(queue) = retainpdf_render::incremental::Queue::start(Some(&job.0.join("source/paper.pdf")), &job.0.join("translated")) else {
        assert_eq!(std::env::var("RETAIN_INCREMENTAL_LAYOUT").as_deref(), Ok("0"));
        return;
    };
    queue.submit(&read(ocr.clone()), 0, items.as_array().unwrap());
    for _ in 0..500 {
        if cache.exists() {
            break;
        }
        std::thread::sleep(std::time::Duration::from_millis(10));
    }
    drop(queue);
    assert!(cache.exists());
    assert_eq!(render(), (true, cold_pdf.clone(), cold_layout));
    // 同一份原件补译：字体、行距、公式及最终字形必须来自本次的译文。
    items.as_array_mut().unwrap()[0].as_object_mut().unwrap().insert("translated_text", "电子能量 $E=mc^2$ 与质量有关。");
    write(&path, &items);
    let (warm, changed_pdf, changed_layout) = render();
    assert!(warm);
    assert_ne!(changed_pdf, cold_pdf);
    let cached = std::fs::read(&cache).unwrap();
    std::fs::write(&cache, b"interrupted").unwrap();
    assert_eq!(render(), (false, changed_pdf, changed_layout));
    std::fs::write(&cache, cached).unwrap();
    let mut document = read(ocr.clone());
    document.as_object_mut().unwrap().get_mut("pages").unwrap().as_array_mut().unwrap()[0].as_object_mut().unwrap().insert("revision", 2_i64);
    write(&ocr, &document);
    assert!(!render().0);
}

#[test]
fn resident_paint_is_scoped_and_rejected_after_text_changes() {
    let job = Job::new("resident");
    let spec = job.spec(Object::new()).unwrap();
    let events = Events::from(EventWriter::new("j", &job.0.join("logs"), "", |_: &Value| Ok(())).unwrap());
    let output = job.0.join("rendered/paper-translated.pdf");
    let path = job.0.join("translated/page-001.json");
    let ocr = read(job.0.join("ocr/normalized/document.v1.json"));
    let render = || {
        run(&spec, &events, &|_| {}).unwrap();
        let report = read(job.0.join("rendered/typst/rpr-fit-engine/out/report.json"));
        let reused = report["prepainted_blocks"].as_i64() == Some(1) && report["prepainted_pages"].as_i64() == Some(1);
        (reused, std::fs::read(&output).unwrap())
    };
    let (_, baseline) = render();
    let items = read(path.clone());
    let prepare = || {
        let cache = job.0.join("artifacts/render_prewarm/layout-v1/0.bin");
        let _ = std::fs::remove_file(&cache);
        let Some(queue) = retainpdf_render::incremental::Queue::start(Some(&job.0.join("source/paper.pdf")), &job.0.join("translated")) else {
            assert_eq!(std::env::var("RETAIN_INCREMENTAL_LAYOUT").as_deref(), Ok("0"));
            return false;
        };
        queue.submit(&ocr, 0, items.as_array().unwrap());
        for _ in 0..500 {
            if cache.is_file() { return true; }
            std::thread::sleep(std::time::Duration::from_millis(10));
        }
        panic!("prepaint timed out");
    };
    retainpdf_render::incremental::resident(|| {
        if prepare() { assert_eq!(render(), (true, baseline.clone())); }
    });
    assert_eq!(render(), (false, baseline.clone()));
    let changed = retainpdf_render::incremental::resident(|| {
        prepare();
        let mut next = items.clone();
        next.as_array_mut().unwrap()[0].as_object_mut().unwrap().insert("translated_text", "能量 $E=mc^2$。");
        write(&path, &next);
        render()
    });
    assert!(!changed.0);
    assert_ne!(changed.1, baseline);
    assert_eq!(changed, render());
}

#[test]
fn pdf_is_readable_before_reader_work_starts_and_published_once() {
    let job = Job::new("publish-first");
    let spec = job.spec(Object::new()).unwrap();
    let output = job.0.join("rendered/paper-translated.pdf");
    let manifest = job.0.join("rendered/reader-layout/manifest.json");
    write(&manifest, &object!{"stale"=>true});
    let events = Events::from(EventWriter::new("j", &job.0.join("logs"), "", |_: &Value| Ok(())).unwrap());
    let published = std::cell::Cell::new(0);
    run(&spec, &events, &|line| {
        if line.starts_with("output pdf: ") {
            assert!(Document::open(&output).is_ok());
            assert!(!manifest.exists());
            published.set(published.get() + 1);
        }
    }).unwrap();
    assert_eq!(published.get(), 1);
    assert_eq!(read(manifest)["schema"].as_str(), Some("reader_layout_v1"));
    let log = std::fs::read_to_string(job.0.join("logs/pipeline_events.jsonl")).unwrap();
    let keys: Vec<_> = log.lines().map(|line| parse(line).unwrap()).filter_map(|row| row["payload"]["artifact_key"].as_str().map(str::to_owned)).collect();
    assert_eq!(keys.iter().filter(|key| *key == "output_pdf").count(), 1);
    assert!(keys.iter().position(|key| key == "output_pdf").unwrap() < keys.iter().position(|key| key == "fit_report_json").unwrap());
}

#[test]
fn failed_pdf_replacement_preserves_the_previous_reader() {
    let job = Job::new("failed-replace");
    let spec = job.spec(Object::new()).unwrap();
    let events = Events::from(EventWriter::new("j", &job.0.join("logs"), "", |_: &Value| Ok(())).unwrap());
    let manifest = job.0.join("rendered/reader-layout/manifest.json");
    write(&manifest, &object!{"previous"=>true});
    std::fs::create_dir_all(job.0.join("rendered/paper-translated.pdf")).unwrap();
    assert!(run(&spec, &events, &|_| {}).is_err());
    assert_eq!(read(manifest)["previous"].as_bool(), Some(true));
}

#[test]
fn failed_reader_packaging_does_not_lose_the_pdf() {
    let job = Job::new("failed-reader");
    let spec = job.spec(Object::new()).unwrap();
    let events = Events::from(EventWriter::new("j", &job.0.join("logs"), "", |_: &Value| Ok(())).unwrap());
    std::fs::create_dir_all(job.0.join("rendered")).unwrap();
    std::fs::write(job.0.join("rendered/reader-layout"), b"not a directory").unwrap();
    run(&spec, &events, &|_| {}).unwrap();
    assert!(Document::open(&job.0.join("rendered/paper-translated.pdf")).is_ok());
    let summary = read(job.0.join("artifacts/pipeline_summary.json"));
    assert!(summary["render_diagnostics"]["rpr_fit_reader_layout"]["error"].as_str().is_some());
}
