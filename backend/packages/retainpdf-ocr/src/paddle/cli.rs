//! PaddleOCR 官方命令行 `paddleocr api`。Token 经环境变量给它，不进命令行参数。
//!
//! 它的 `doc_parsing` 输出没有块的位置：整页当一块，报告里写明只有页级的位置，所以只给「只做 OCR」的任务用。
use super::finish;
use super::markdown::failed_download;
use crate::encode::base64;
use crate::http::{Reach, Request};
use crate::pages::open;
use crate::retry::{send, Retry};
use crate::{env, process, runtime, Done, Job, Result};
use retainpdf_json::{array, object, Object, Value};
use retainpdf_normalize::passes::pdf::Pdf;
use retainpdf_py::{
    dict, float, float_repr, int_or, is_number, list, max, min, read_json, str, str_or_empty, strip, truthy, Py,
};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::io::{save_json, Layout};
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

const TRANSPORT: &str = "official_cli";
const OCR_MODELS: [&str; 3] = ["PP-OCRv5", "PP-OCRv5-latin", "PP-OCRv6"];
/// 直接转给命令行的选项。
const PASSED: [&str; 13] = [
    "use_doc_orientation_classify",
    "use_doc_unwarping",
    "use_textline_orientation",
    "use_layout_detection",
    "use_seal_recognition",
    "use_table_recognition",
    "use_formula_recognition",
    "use_chart_recognition",
    "visualize",
    "prettify_markdown",
    "text_det_limit_side_len",
    "text_det_limit_type",
    "text_rec_score_thresh",
];

fn positive(value: Option<&Value>, default: f64) -> f64 {
    value.and_then(|value| float(value).ok()).filter(|value| *value > 0.0).unwrap_or(default)
}

fn number(value: f64) -> String {
    if value.fract() == 0.0 { format!("{value:.0}") } else { float_repr(value) }
}

fn write(path: &Path, data: impl AsRef<[u8]>) -> Result<()> {
    Ok(std::fs::write(path, data).map_err(|error| retainpdf_py::Error::os(&error, path))?)
}

fn executable() -> Result<String> {
    const VARIABLE: &str = "RETAIN_PADDLE_CLI_PATH";
    let configured = env(VARIABLE);
    if configured.is_empty() {
        let found = std::env::split_paths(&std::env::var_os("PATH").unwrap_or_default())
            .map(|dir| dir.join(format!("paddleocr{}", std::env::consts::EXE_SUFFIX)))
            .find(|path| path.is_file());
        return found.map(|path| path.display().to_string()).ok_or_else(|| {
            runtime(format!(
                "PaddleOCR CLI transport requires the optional `paddleocr` executable; install it separately or set {VARIABLE}"
            ))
        });
    }
    if !configured.contains(std::path::MAIN_SEPARATOR) {
        return Ok(configured);
    }
    let path = match configured.strip_prefix("~/") {
        Some(rest) => Path::new(&env("HOME")).join(rest).display().to_string(),
        None => configured.clone(),
    };
    if !Path::new(&path).is_file() {
        return Err(runtime(format!("configured PaddleOCR CLI executable does not exist: {configured}")));
    }
    Ok(path)
}

/// `doc_parsing` 或 `ocr`；模型得对得上。
fn model_type(job: &Job, model: &str) -> Result<&'static str> {
    let named = job.spec.options.get("cli_model_type").map_or_else(|| "doc_parsing".into(), |name| str_or_empty(name));
    let is_ocr_model = OCR_MODELS.contains(&model);
    match (&*strip(&named).to_lowercase(), is_ocr_model) {
        ("doc_parsing", false) => Ok("doc_parsing"),
        ("ocr", true) => Ok("ocr"),
        ("doc_parsing", true) => {
            Err(runtime(format!("PaddleOCR CLI model_type=doc_parsing does not support OCR-only model {model}")))
        }
        ("ocr", false) => Err(runtime(format!(
            "PaddleOCR CLI model_type=ocr requires one of ['PP-OCRv5', 'PP-OCRv5-latin', 'PP-OCRv6'], got {model}"
        ))),
        (other, _) => Err(runtime(format!("unsupported PaddleOCR CLI model type: {other}; expected doc_parsing, ocr"))),
    }
}

/// 一次运行留下的文件。
struct Run {
    dir: PathBuf,
    payload: Value,
}

impl Run {
    fn path(&self, name: &str) -> PathBuf {
        self.dir.join(name)
    }
}

fn arguments(job: &Job, model: &str, model_type: &str, source: &Path, dir: &Path) -> Result<(Vec<String>, f64)> {
    let options = &job.spec.options;
    let request_timeout = positive(options.get("cli_request_timeout"), 300.0);
    let poll_timeout = if job.spec.poll_timeout == 0 { 600 } else { job.spec.poll_timeout };
    let poll_timeout = positive(options.get("cli_poll_timeout"), poll_timeout as f64);
    let configured = std::env::var("RETAIN_PADDLE_CLI_TIMEOUT_SECONDS").ok().map(Value::from);
    let configured = options.get("cli_timeout").filter(|value| !value.is_null()).or(configured.as_ref());
    let timeout = min(positive(configured, request_timeout + poll_timeout + 30.0), 7200.0);
    let path = |path: PathBuf| path.display().to_string();
    let source = path(retainpdf_stage_base::paths::resolve(source));
    let mut command: Vec<String> = vec![executable()?, "api".into()];
    let mut add = |name: &str, value: String| command.extend([format!("--{name}"), value]);
    add("model_type", model_type.into());
    add("model", model.into());
    add("file_path", source);
    add("output", path(dir.join("result.json")));
    add("save_resources", path(dir.join("resources")));
    add("request_timeout", number(request_timeout));
    add("poll_timeout", number(poll_timeout));
    for (name, value) in [("base_url", &job.spec.paddle_api_url), ("page_ranges", &job.spec.page_ranges)] {
        if !strip(value).is_empty() {
            add(name, strip(value).into());
        }
    }
    for name in PASSED {
        if let Some(value) = options.get(name).filter(|value| !value.is_null()) {
            add(name, str(value).into_owned());
        }
    }
    let disabled = [("use_formula_recognition", job.spec.disable_formula), ("use_table_recognition", job.spec.disable_table)];
    for (name, is_disabled) in disabled {
        let is_given = options.get(name).is_some_and(|value| !value.is_null());
        if model_type == "doc_parsing" && is_disabled && !is_given {
            add(name, "False".into());
        }
    }
    Ok((command, timeout))
}

fn call(job: &Job, model: &str, model_type: &str, source: &Path) -> Result<Run> {
    let time = SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |since| since.as_nanos());
    let dir = job.dirs.ocr.join("paddle_cli").join(format!("run-{time}"));
    let (command, timeout) = arguments(job, model, model_type, source, &dir)?;
    let resources = dir.join("resources");
    std::fs::create_dir_all(&resources).map_err(|error| retainpdf_py::Error::os(&error, &resources))?;
    let variables = HashMap::from([("PADDLEOCR_ACCESS_TOKEN", job.credential.clone())]);
    let finished = process::run(&command, &dir, &variables, timeout)?;
    let is_timeout = finished.code.is_none();
    for (name, output) in [("stdout.log", &finished.stdout), ("stderr.log", &finished.stderr)] {
        let text = if is_timeout { String::from_utf8_lossy(output).into() } else { process::text(output) };
        write(&dir.join(name), text)?;
    }
    let logs = dir.display();
    match finished.code {
        Some(0) => {}
        Some(code) => return Err(runtime(format!("PaddleOCR CLI failed with exit code {code}; logs={logs}"))),
        None => {
            let cause = ErrorInfo::new("TimeoutExpired", format!("Command {command:?} timed out after {timeout} seconds"));
            let message = format!("PaddleOCR CLI timed out after {timeout:.0}s; logs={logs}");
            return Err(ErrorInfo { cause: Some(cause.into()), ..ErrorInfo::new("RuntimeError", message) }.into());
        }
    }
    let result = dir.join("result.json");
    let shown = result.display();
    if !result.is_file() {
        return Err(runtime(format!("PaddleOCR CLI completed without writing result JSON: {shown}")));
    }
    let payload = read_json(&result).map_err(|error| {
        let message = format!("invalid PaddleOCR CLI result JSON: {shown}: {}", error.message);
        ErrorInfo { cause: Some(crate::Error::from(error)), ..ErrorInfo::new("RuntimeError", message) }
    })?;
    if payload.as_object().is_none() {
        return Err(runtime(format!("PaddleOCR CLI result must be a JSON object: {shown}")));
    }
    if payload["pages"].as_array().is_none() {
        return Err(runtime(format!("PaddleOCR CLI result is missing pages[]: {shown}")));
    }
    Ok(Run { dir, payload })
}

/// 命令行的输出换成适配器认的样子。
fn to_layout(run: &Run, model_type: &str, sizes: &[[f64; 2]]) -> Result<Value> {
    let is_ocr = model_type == "ocr";
    let precision = if is_ocr { "block_bbox" } else { "page_bbox" };
    let (mut layouts, mut metas) = (Vec::new(), Vec::new());
    for (at, page) in run.payload["pages"].as_array().unwrap_or_default().iter().enumerate() {
        let page = page.as_object().cloned().unwrap_or_default();
        let size = sizes.get(at).copied().unwrap_or([1.0; 2]).map(|side| max(side, 1.0));
        let (mut page, [width, height]) =
            if is_ocr { ocr_page(page, size)? } else { (whole_page(page, size, &run.path("resources"))?, size) };
        page.insert("pageIndex", at);
        let mut own = page.get("_cli").and_then(Value::as_object).cloned().unwrap_or_default();
        own.insert("transport", TRANSPORT);
        own.insert("geometry_precision", precision);
        page.insert("_cli", own);
        layouts.push(Value::from(page));
        let unit = if is_ocr { "px" } else { "pt" };
        metas.push(object! { "pageIndex" => at, "width" => width, "height" => height, "unit" => unit });
    }
    let path = |name: &str| run.path(name).display().to_string();
    let info = object! { "numPages" => layouts.len(), "pages" => metas, "cliGeometryPrecision" => precision };
    Ok(object! {
        "layoutParsingResults" => layouts,
        "dataInfo" => info,
        "_meta" => object! {
            "source" => "paddle_cli",
            "transport" => TRANSPORT,
            "taskId" => str_or_empty(&run.payload["jobId"]).into_owned(),
            "cliModelType" => model_type,
            "cliRawPayload" => path("result.json"),
            "cliResources" => path("resources"),
            "cliStdout" => path("stdout.log"),
            "cliStderr" => path("stderr.log"),
            "cliGeometryPrecision" => precision,
        },
    })
}

fn whole_page(mut page: Object, [width, height]: [f64; 2], resources: &Path) -> Result<Object> {
    let text = page.get("markdownText").map(str_or_empty).unwrap_or_default().into_owned();
    let mut images = Object::new();
    for (name, value) in page.get("markdownImages").and_then(Value::as_object).into_iter().flat_map(Object::iter) {
        let name = strip(name);
        if name.is_empty() {
            continue;
        }
        // 只读资源目录里直接放着的文件
        let is_plain = Path::new(name).file_name().is_some_and(|plain| plain == name);
        let file = resources.join(name);
        let image = if is_plain && file.is_file() {
            let data = std::fs::read(&file).map_err(|error| retainpdf_py::Error::os(&error, &file))?;
            format!("data:{};base64,{}", mime(name), base64(&data))
        } else {
            str_or_empty(value).into_owned()
        };
        images.insert(name, image);
    }
    let mut blocks = Vec::new();
    if !strip(&text).is_empty() {
        blocks.push(object! {
            "block_label" => "text",
            "block_content" => text.as_str(),
            "block_bbox" => array![0.0, 0.0, width, height],
            "block_score" => Value::Null,
            "_cli_geometry_precision" => "page_bbox",
        });
    }
    let settings = object! { "transport" => TRANSPORT, "geometry_precision" => "page_bbox" };
    page.insert(
        "prunedResult",
        object! {
            "width" => width,
            "height" => height,
            "page_count" => 1,
            "model_settings" => settings,
            "parsing_res_list" => blocks,
        },
    );
    page.insert("markdown", object! { "text" => text, "images" => images });
    let output_images = dict(page.get("outputImages").unwrap_or(&Value::Null))?;
    page.insert("outputImages", output_images);
    Ok(page)
}

fn mime(name: &str) -> &'static str {
    let extension = name.rsplit_once('.').map(|(_, extension)| extension.to_lowercase()).unwrap_or_default();
    match &*extension {
        "png" => "image/png",
        "jpg" | "jpeg" | "jpe" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "bmp" => "image/bmp",
        "svg" => "image/svg+xml",
        "tif" | "tiff" => "image/tiff",
        _ => "application/octet-stream",
    }
}

/// 返回这一页，和它的坐标用的图有多大。
fn ocr_page(mut page: Object, size: [f64; 2]) -> Result<(Object, [f64; 2])> {
    let mut pruned = dict(page.get("prunedResult").unwrap_or(&Value::Null))?;
    let lines = line_blocks(&pruned)?;
    let size = image_size(&pruned, &lines, size)?;
    let blocks = pruned.get("parsing_res_list").and_then(Value::as_array).map_or(lines, <[_]>::to_vec);
    let page_count = int_or(pruned.get("page_count").unwrap_or(&Value::Null), 1)?;
    let mut settings = dict(pruned.get("model_settings").unwrap_or(&Value::Null))?;
    settings.insert("transport", TRANSPORT);
    settings.insert("geometry_precision", "block_bbox");
    let texts = blocks.iter().map(|block| strip(&str_or_empty(&block["block_content"])).to_owned());
    let text = texts.filter(|text| !text.is_empty()).collect::<Vec<_>>().join("\n\n");
    pruned.insert("width", size[0]);
    pruned.insert("height", size[1]);
    pruned.insert("page_count", page_count);
    pruned.insert("parsing_res_list", blocks);
    pruned.insert("model_settings", settings);
    page.insert("prunedResult", pruned);
    page.insert("markdown", object! { "text" => text, "images" => object! {} });
    Ok((page, size))
}

/// 四个数，或者多边形的外框；都不是就全 0。
fn line_box(bbox: Option<&Value>, polygon: Option<&Value>) -> Result<[f64; 4]> {
    let points: Vec<_> = match bbox.and_then(Value::as_array) {
        Some(bbox) if bbox.len() == 4 && bbox.iter().all(is_number) => vec![[&bbox[0], &bbox[1]], [&bbox[2], &bbox[3]]],
        _ => {
            let points = polygon.and_then(Value::as_array).unwrap_or_default().iter().filter_map(Value::as_array);
            points.filter(|point| point.len() >= 2).map(|point| [&point[0], &point[1]]).collect()
        }
    };
    let mut out = [f64::INFINITY, f64::INFINITY, f64::NEG_INFINITY, f64::NEG_INFINITY];
    for [x, y] in &points {
        let (x, y) = (float(x)?, float(y)?);
        out = [min(out[0], x), min(out[1], y), max(out[2], x), max(out[3], y)];
    }
    Ok(if points.is_empty() { [0.0; 4] } else { out })
}

fn line_blocks(pruned: &Object) -> Result<Vec<Value>> {
    let get = |key: &str| list(pruned.get(key).unwrap_or(&Value::Null));
    let (texts, scores, boxes) = (get("rec_texts")?, get("rec_scores")?, get("rec_boxes")?);
    let polygons = if pruned.get("rec_polys").is_some_and(truthy) { get("rec_polys")? } else { get("dt_polys")? };
    let mut blocks = Vec::new();
    for (index, text) in texts.iter().enumerate() {
        let text = str_or_empty(text);
        if !strip(&text).is_empty() {
            blocks.push(object! {
                "block_label" => "text",
                "block_content" => strip(&text),
                "block_bbox" => line_box(boxes.get(index), polygons.get(index))?.to_vec(),
                "block_score" => scores.get(index).cloned(),
                "_cli_ocr_line_index" => index,
            });
        }
    }
    Ok(blocks)
}

fn image_size(pruned: &Object, lines: &[Value], fallback: [f64; 2]) -> Result<[f64; 2]> {
    let preprocessed = pruned.get("doc_preprocessor_res").map(|result| &result["output_img_shape"]);
    for shape in [pruned.get("input_img_shape"), pruned.get("output_img_shape"), preprocessed].into_iter().flatten() {
        let Some([height, width, ..]) = shape.as_array() else { continue };
        if let (Ok(height), Ok(width)) = (float(height), float(width)) {
            if width > 0.0 && height > 0.0 {
                return Ok([width, height]);
            }
        }
    }
    let mut size = fallback;
    for line in lines {
        let bbox = &line["block_bbox"];
        size = [max(size[0], float(&bbox[2])?), max(size[1], float(&bbox[3])?)];
    }
    Ok(size)
}

/// 报告里写明位置有多细；只有页级的不能说「完整」。
fn annotate(report: &mut Value, model_type: &str) -> Result<()> {
    report.set("transport", TRANSPORT)?;
    report.set("cli_model_type", model_type)?;
    let is_ocr = model_type == "ocr";
    report.set("geometry_precision", if is_ocr { "block_bbox" } else { "page_bbox" })?;
    if is_ocr {
        return Ok(());
    }
    let warn = |object: &mut Value| -> Result<()> {
        let warning = Value::from(
            "PaddleOCR CLI doc_parsing output omits prunedResult/bbox; \
             text geometry is represented only by its containing page",
        );
        object.set("complete", false)?;
        let mut warnings = list(&object["warnings"])?;
        if !warnings.contains(&warning) {
            warnings.push(warning);
        }
        Ok(object.set("warnings", warnings)?)
    };
    warn(report)?;
    match report.object_mut()?.get_mut("validation") {
        Some(validation) if validation.as_object().is_some() => warn(validation),
        _ => Ok(()),
    }
}

fn download(job: &Job) -> Result<PathBuf> {
    let url = &*job.spec.file_url;
    let timeout = Duration::from_secs(300);
    let request = Request { method: "GET", url, headers: &[], body: &[], timeout, reach: Reach::Anywhere };
    let reply = send(job, &request, &Retry::download("Source PDF"));
    let reply = reply.map_err(|error| failed_download("source PDF", url, error))?;
    let path = url.split('?').next().unwrap_or_default();
    let name = path.split('/').rfind(|part| !matches!(*part, "" | ".")).unwrap_or("source.pdf");
    let suffix = if name.to_lowercase().ends_with(".pdf") { "" } else { ".pdf" };
    let target = job.dirs.source.join(format!("{name}{suffix}"));
    write(&target, reply.body)?;
    Ok(target)
}

pub fn run(job: &Job, model: &str) -> Result<Done> {
    let source_pdf = match &job.spec.file_path {
        Some(path) if job.spec.file_url.is_empty() => path.clone(),
        _ => download(job)?,
    };
    let pdf = open(&source_pdf);
    let pages = pdf.as_ref().ok().map(Pdf::page_count);
    let event = |message: &str, current: Option<usize>, payload: Object, is_new: bool| -> Result<()> {
        let event = Event {
            stage: "ocr_processing",
            substage: "ocr_processing",
            message,
            stage_detail: message,
            provider: "paddle",
            provider_stage: "provider_processing",
            progress_current: current.map(|page| page as i64),
            progress_total: pages.map(|pages| pages as i64),
            payload,
            ..Event::default()
        };
        Ok(if is_new { job.events.stage_transition(event) } else { job.events.stage_progress(event) }?)
    };
    event("正在通过 PaddleOCR CLI 解析文件", None, [("transport", TRANSPORT)].into_iter().collect(), true)?;
    let model_type = model_type(job, model)?;
    let called = call(job, model, model_type, &source_pdf)?;
    let sizes = pdf.as_ref().map_or(Ok(vec![]), |pdf| (0..pdf.page_count()).map(|page| pdf.page_size(page)).collect());
    let mut payload = to_layout(&called, model_type, &sizes.map_err(|error: retainpdf_py::Error| error)?)?;
    let task = match str_or_empty(&called.payload["jobId"]) {
        id if id.is_empty() => "paddle-cli".into(),
        id => id.into_owned(),
    };
    let message = match pages {
        Some(1..) => format!("Paddle 解析完成，共 {} 页", pages.unwrap_or(0)),
        _ => "Paddle 正在解析文件".into(),
    };
    let state = [("provider_task_id", task.as_str()), ("provider_state", "done"), ("provider_log_id", "")];
    event(&message, pages, state.into_iter().collect(), false)?;
    let root = job.dirs.root.display();
    job.log.say(&format!("job dir: {root}"));
    job.log.say(&format!("task_id: {task}"));
    let mut meta = dict(&payload["_meta"])?;
    meta.insert("provider", "paddle");
    meta.insert("taskId", task);
    payload.set("_meta", meta)?;
    let result = job.dirs.ocr.join("result.json");
    finish(job, &payload, &result, model, &pdf?, false)?;
    let mut report = read_json(&job.dirs.report())?;
    annotate(&mut report, model_type)?;
    save_json(&job.dirs.report(), &report, Layout::Indent(2))?;
    let dirs = &job.dirs;
    let places = [
        ("source", &dirs.source),
        ("ocr", &dirs.ocr),
        ("translated", &dirs.translated),
        ("rendered", &dirs.rendered),
        ("artifacts", &dirs.artifacts),
        ("logs", &dirs.logs),
    ];
    for (name, dir) in places {
        job.log.say(&format!("{name}: {}", dir.display()));
    }
    Ok(Done { source_pdf, result })
}
