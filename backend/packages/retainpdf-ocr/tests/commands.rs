//! 起外部命令的两种：配置里的本机命令、PaddleOCR 官方命令行。命令都是假的 shell 脚本。
#![cfg(unix)]
mod common;

use common::{file, reply, text, Fake, FakeClock, Got, Task, KEY};
use retainpdf_json::{array, object, Value};
use retainpdf_py::Py;
use std::os::unix::fs::PermissionsExt;
use std::path::Path;
use std::sync::{Mutex, PoisonError};

/// 命令从环境变量来，用它的测试一个个跑。
static ENV: Mutex<()> = Mutex::new(());

/// 环境变量指着这个脚本跑一遍。
fn with_script(task: &Task, variable: &str, script: &str, run: impl FnOnce() -> bool) -> bool {
    let _guard = ENV.lock().unwrap_or_else(PoisonError::into_inner);
    let path = task.base.join("fake command");
    std::fs::write(&path, format!("#!/bin/sh\n{script}\n")).unwrap();
    std::fs::set_permissions(&path, std::fs::Permissions::from_mode(0o755)).unwrap();
    let quote = if variable.contains("LOCAL") { "'" } else { "" };
    std::env::set_var(variable, format!("{quote}{}{quote}", path.display()));
    let done = run();
    std::env::remove_var(variable);
    done
}

fn offline() -> Fake<'static> {
    Fake::new(|got: &Got| panic!("unexpected request to {}", got.url))
}

fn local(task: &Task, source: Value, options: Value, script: &str) -> bool {
    let ocr = object! { "stream_pages" => false, "options" => options };
    let run = || task.run("local", source, ocr, &offline(), &FakeClock::default());
    with_script(task, "RETAIN_LOCAL_OCR_COMMAND", script, run)
}

fn flat(path: &Path) {
    let block = object! { "type" => "text", "sub_type" => "body", "bbox" => array![10, 10, 300, 60], "text" => "一段" };
    let page = object! { "page_index" => 0, "width" => 400, "height" => 600, "unit" => "pt", "blocks" => array![block] };
    std::fs::write(path, text(&object! { "provider" => "generic_flat_ocr", "pages" => array![page] })).unwrap();
}

#[test]
fn a_command_that_writes_raw_output_is_normalized_and_scaled_to_the_pdf() {
    let task = Task::new("local-raw");
    flat(&task.base.join("flat.json"));
    let script = format!(
        "echo hello; test \"$RETAIN_OCR_CREDENTIAL\" = {KEY} || exit 9\ncp '{}/flat.json' \"$RETAIN_OCR_RAW_PAYLOAD_JSON\"",
        task.base.display()
    );
    assert!(local(&task, file(&task.source(1)), object! {}, &script));
    assert!(task.log().contains("hello\n"));
    let page = &task.json("ocr/normalized/document.v1.json")["pages"][0];
    assert_eq!(page["width"].as_f64(), Some(200.0));
    assert_eq!(page["blocks"][0]["text"].as_str(), Some("一段"));
    assert_eq!(task.json("ocr/result.json")["raw_provider"].as_str(), Some("generic_flat_ocr"));
    task.assert_no_key();
}

#[test]
fn a_command_may_download_the_source_itself() {
    let task = Task::new("local-url");
    flat(&task.base.join("flat.json"));
    let source = task.source(1);
    let script = format!(
        "cp '{}' \"$RETAIN_OCR_SOURCE_DIR/dl.pdf\"; cp '{}/flat.json' \"$RETAIN_OCR_RAW_PAYLOAD_JSON\"",
        source.display(),
        task.base.display()
    );
    assert!(local(&task, object! { "file_url" => "https://files.test/a.pdf" }, object! {}, &script));
    assert!(task.json("artifacts/pipeline_summary.json")["source_pdf"].as_str().unwrap().ends_with("source/dl.pdf"));
}

#[test]
fn the_command_never_comes_from_the_request() {
    let task = Task::new("local-options");
    let options = object! { "command" => format!("touch {}/owned", task.base.display()) };
    assert!(!local(&task, file(&task.source(1)), options, "exit 3"));
    assert!(!task.base.join("owned").exists());
    assert_eq!(
        task.failure()["raw_exception_message"].as_str(),
        Some("local OCR provider command failed with exit code 3")
    );
}

const FAKE_CLI: &str = r#"
echo "$PADDLEOCR_ACCESS_TOKEN" | grep -q . || exit 8
for arg in "$@"; do echo "$arg"; done > "$HOME_OF_TEST/args"
while [ $# -gt 0 ]; do
  case "$1" in --output) out="$2";; esac
  shift
done
cp "$HOME_OF_TEST/cli.json" "$out"
"#;

fn cli(task: &Task, source: Value, extra: Value, http: &Fake, script: &str) -> bool {
    let mut options = object! { "transport" => "official_cli" };
    for (key, value) in extra["options"].as_object().unwrap().iter() {
        options.set(key, value.clone()).unwrap();
    }
    let ocr = object! { "stream_pages" => false, "options" => options, "paddle_model" => extra["model"].clone() };
    let script = script.replace("$HOME_OF_TEST", &task.base.display().to_string());
    let run = || task.run("paddle", source, ocr, http, &FakeClock::default());
    with_script(task, "RETAIN_PADDLE_CLI_PATH", &script, run)
}

#[test]
fn doc_parsing_says_it_only_knows_the_page() {
    let task = Task::new("cli-doc");
    let page = object! { "markdownText" => "# 标题", "markdownImages" => object! {} };
    std::fs::write(task.base.join("cli.json"), text(&object! { "jobId" => "j-1", "pages" => array![page] })).unwrap();
    let pdf = std::fs::read(task.source(1)).unwrap();
    let http = Fake::new(move |_| reply(200, "").map(|reply| retainpdf_ocr::http::Reply { body: pdf.clone(), ..reply }));
    let source = object! { "file_url" => "https://files.test/paper?signature=SECRET" };
    let extra = object! { "model" => "PaddleOCR-VL-1.6", "options" => object! { "visualize" => false } };
    assert!(cli(&task, source, extra, &http, FAKE_CLI));
    let args = std::fs::read_to_string(task.base.join("args")).unwrap();
    assert!(args.starts_with("api\n--model_type\ndoc_parsing\n--model\nPaddleOCR-VL-1.6\n--file_path\n"));
    assert!(args.contains("source/paper.pdf\n") && args.contains("--visualize\nFalse\n") && !args.contains(KEY));
    let report = task.json("ocr/normalized/document.v1.report.json");
    assert_eq!((report["geometry_precision"].as_str(), report["complete"].as_bool()), (Some("page_bbox"), Some(false)));
    let summary = task.json("artifacts/pipeline_summary.json");
    assert_eq!(summary["schema_validation"]["complete"].as_bool(), Some(false));
    assert!(!task.log().contains("SECRET"));
    task.assert_no_key();
}

#[test]
fn ocr_lines_keep_their_own_boxes() {
    let task = Task::new("cli-ocr");
    let polygon = array![array![30, 90], array![300, 95], array![300, 130], array![30, 120]];
    let pruned = object! {
        "rec_texts" => array!["一行", " ", "第二行"],
        "rec_scores" => array![0.9],
        "rec_boxes" => array![array![10, 20, 200, 40]],
        "rec_polys" => array![array![], array![], polygon],
        "input_img_shape" => array![600, 400, 3],
    };
    let page = object! { "prunedResult" => pruned };
    std::fs::write(task.base.join("cli.json"), text(&object! { "pages" => array![page] })).unwrap();
    let extra = object! { "model" => "PP-OCRv6", "options" => object! { "cli_model_type" => "ocr" } };
    assert!(cli(&task, file(&task.source(1)), extra, &offline(), FAKE_CLI));
    let raw = task.json("ocr/result.json");
    let blocks = &raw["layoutParsingResults"][0]["prunedResult"]["parsing_res_list"];
    assert_eq!(blocks[1]["block_bbox"], array![30.0, 90.0, 300.0, 130.0]);
    assert_eq!(task.json("ocr/normalized/document.v1.report.json")["geometry_precision"].as_str(), Some("block_bbox"));
}

#[test]
fn a_command_line_that_hangs_or_fails_is_reported_without_the_token() {
    let task = Task::new("cli-hang");
    let message = || task.failure()["raw_exception_message"].as_str().unwrap().to_owned();
    let extra = |timeout: f64| {
        object! { "model" => "PaddleOCR-VL-1.6", "options" => object! { "cli_timeout" => timeout } }
    };
    let source = || file(&task.source(1));
    assert!(!cli(&task, source(), extra(0.3), &offline(), "echo before; exec sleep 20"));
    assert!(message().starts_with("PaddleOCR CLI timed out after 0s; logs="));
    assert!(!cli(&task, source(), extra(20.0), &offline(), "exit 7"));
    assert!(message().starts_with("PaddleOCR CLI failed with exit code 7; logs="));
    assert!(!cli(&task, source(), extra(20.0), &offline(), "true"));
    assert!(message().contains("without writing result JSON"));
    task.assert_no_key();
}
