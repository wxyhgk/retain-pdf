//! 归一化阶段：服务商的原始结果 + 原文 PDF → `ocr/normalized/document.v1.json` 和报告。
use crate::passes::geometry::align_document_to_pdf;
use crate::passes::ocr_model::Loader;
use crate::py::{self, Error, Py, Result};
use crate::schema::reporting::{build_normalization_summary, refresh_report_for_final_document};
use crate::schema::{adapt_path, AdaptOptions};
use crate::source_pdf::SourcePdf;
use retainpdf_json::{object, Style, Value};
use std::collections::{HashMap, HashSet};
use std::fs;
use std::io::{BufWriter, Write};
use std::path::{Path, PathBuf};

const LAYOUT_JSON: &str = "layout.json";

/// `normalize.stage.v1`：后端写给这个阶段的说明。
#[derive(Clone, Debug, PartialEq)]
pub struct Spec {
    pub job_root: PathBuf,
    pub provider: String,
    pub provider_version: String,
    pub source_json: PathBuf,
    pub source_pdf: PathBuf,
    pub provider_result_json: Option<PathBuf>,
    pub provider_zip: Option<PathBuf>,
    pub provider_raw_dir: Option<PathBuf>,
}

fn required<'a>(parent: &'a Value, key: &str) -> Result<&'a str> {
    let text = parent.get(key).and_then(Value::as_str).map_or("", py::strip);
    if text.is_empty() {
        return Err(Error::runtime(format!("stage spec field '{key}' must be a non-empty string")));
    }
    Ok(text)
}

/// 绝对路径，解开符号链接；还不存在的部分照写。
fn resolve(path: &str) -> Result<PathBuf> {
    crate::schema::markdown_fallback::resolve(Path::new(path))
}

impl Spec {
    pub fn load(path: &Path) -> Result<Self> {
        if !path.exists() {
            return Err(Error::runtime(format!("stage spec not found: {}", path.display())));
        }
        let spec = py::read_json(path)?;
        if spec.as_object().is_none() {
            return Err(Error::runtime(format!("stage spec must be a JSON object: {}", path.display())));
        }
        let version = required(&spec, "schema_version")?;
        if version != "normalize.stage.v1" {
            return Err(Error::runtime(format!("unsupported normalize stage schema_version: {version}")));
        }
        let stage = required(&spec, "stage")?;
        if stage != "normalize" {
            return Err(Error::runtime(format!("unexpected stage spec kind: {stage}")));
        }
        let child = |key: &str| {
            spec.get(key)
                .filter(|value| value.as_object().is_some())
                .ok_or_else(|| Error::runtime(format!("stage spec field '{key}' must be an object")))
        };
        let (job, inputs) = (child("job")?, child("inputs")?);
        for key in ["job_id", "workflow"] {
            required(job, key)?;
        }
        let text = |key: &str| Ok::<_, Error>(py::strip(&py::str_or_empty(inputs.field(key)?)).to_owned());
        let path = |key: &str| match text(key)? {
            path if path.is_empty() => Ok(None),
            path => resolve(&path).map(Some),
        };
        let spec = Self {
            job_root: resolve(required(job, "job_root")?)?,
            provider: required(inputs, "provider")?.to_lowercase(),
            provider_version: text("provider_version")?,
            source_json: resolve(required(inputs, "source_json")?)?,
            source_pdf: resolve(required(inputs, "source_pdf")?)?,
            provider_result_json: path("provider_result_json")?,
            provider_zip: path("provider_zip")?,
            provider_raw_dir: path("provider_raw_dir")?,
        };
        let discoverable = spec.is_mineru() && spec.provider_raw_dir.as_ref().is_some_and(|dir| dir.is_dir());
        if !spec.source_json.exists() && !discoverable {
            return Err(Error::runtime(format!("source json not found: {}", spec.source_json.display())));
        }
        if !spec.source_pdf.exists() {
            return Err(Error::runtime(format!("source pdf not found: {}", spec.source_pdf.display())));
        }
        Ok(spec)
    }

    fn is_mineru(&self) -> bool {
        self.provider == "mineru"
    }
}

/// 适配、对齐到 PDF、重新出报告。不写文件。
pub fn build(spec: &Spec, source_json: &Path, load: &Loader<'_>, log: &dyn Fn(&str)) -> Result<(Value, Value)> {
    let id = spec.job_root.file_name().map(|name| name.to_string_lossy()).unwrap_or_default();
    let (mut document, report) = adapt_path(&AdaptOptions {
        document_id: &id,
        source_json_path: source_json,
        provider: &spec.provider,
        provider_version: &spec.provider_version,
        allow_provider_mismatch: false,
    })?;
    align_document_to_pdf(&mut document, &SourcePdf::open(&spec.source_pdf)?, load, log)?;
    let report = refresh_report_for_final_document(&report, &document)?;
    Ok((document, report))
}

/// 跑完整个阶段。`log` 收到的每一行后端都要读（`label: value`），不能改写法。
pub fn run(spec: &Spec, load: &Loader<'_>, log: &dyn Fn(&str)) -> Result<()> {
    let source_json = &spec.source_json;
    if !source_json.is_file() && spec.is_mineru() {
        let raw = spec.provider_raw_dir.as_deref().or(source_json.parent()).unwrap_or(Path::new("."));
        let found = find_layout_json(raw)?;
        if let Some(parent) = source_json.parent() {
            fs::create_dir_all(parent)?;
        }
        fs::copy(found, source_json)?;
    }
    let (mut document, mut report) = build(spec, source_json, load, log)?;
    if spec.is_mineru() {
        let raw = spec.provider_raw_dir.as_deref().or(source_json.parent()).unwrap_or(Path::new("."));
        let counts = publish_page_images(&mut document, raw, source_json, &spec.job_root.join("md").join("images"))?;
        report.object_mut()?.insert("asset_materialization", counts);
        report = refresh_report_for_final_document(&report, &document)?;
    }
    let ocr = spec.job_root.join("ocr");
    let document_path = ocr.join("normalized").join("document.v1.json");
    let report_path = ocr.join("normalized").join("document.v1.report.json");
    write_json(&document_path, &document, &Style { separators: Some((",", ":")), ..Style::utf8(None) })?;
    write_json(&report_path, &report, &Style::utf8(Some(2)))?;

    let summary = build_normalization_summary(&report)?;
    let checked = report.child("validation")?;
    let given = |path: &Option<PathBuf>, or: &str| path.as_ref().map_or(or.to_owned(), |path| path.display().to_string());
    let fields = |from: &Value, names: &[(&str, &str)]| {
        let parts: Result<Vec<_>> =
            names.iter().map(|(label, key)| Ok(format!("{label}={}", py::str(from.field(key)?)))).collect();
        parts.map(|parts| parts.join(" "))
    };
    log(&format!("job root: {}", spec.job_root.display()));
    log(&format!("source pdf: {}", spec.source_pdf.display()));
    log(&format!("layout json: {}", source_json.display()));
    log(&format!("normalized document json: {}", document_path.display()));
    log(&format!("normalization report json: {}", report_path.display()));
    log(&format!("provider raw dir: {}", given(&spec.provider_raw_dir, &ocr.display().to_string())));
    log(&format!("provider zip: {}", given(&spec.provider_zip, "")));
    log(&format!("provider summary json: {}", given(&spec.provider_result_json, &source_json.display().to_string())));
    let names = [("schema", "schema"), ("version", "schema_version"), ("pages", "page_count"), ("blocks", "block_count")];
    log(&format!("normalized document validated: {} path={}", fields(checked, &names)?, document_path.display()));
    let names = [
        ("provider", "provider"),
        ("detected", "detected_provider"),
        ("pages_observed", "pages_observed"),
        ("blocks_observed", "blocks_observed"),
        ("defaulted_document_fields", "defaulted_document_fields"),
        ("defaulted_page_fields", "defaulted_page_fields"),
        ("defaulted_block_fields", "defaulted_block_fields"),
    ];
    log(&format!("normalized document report: {} path={}", fields(&summary, &names)?, report_path.display()));
    log("schema version: document.v1");
    Ok(())
}

/// 先写同目录的临时文件再换名，读的一方看不到写了一半的。
fn write_json(path: &Path, value: &Value, style: &Style) -> Result<()> {
    let (Some(folder), Some(name)) = (path.parent(), path.file_name()) else { return Err(Error::value("bad path")) };
    fs::create_dir_all(folder)?;
    let temporary = folder.join(format!(".{}.{}.tmp", name.to_string_lossy(), std::process::id()));
    let write = || -> std::io::Result<()> {
        let mut file = BufWriter::new(fs::File::create(&temporary)?);
        retainpdf_json::to_writer(value, style, &mut file)?;
        file.flush()?;
        file.get_ref().sync_all()?;
        fs::rename(&temporary, path)
    };
    write().inspect_err(|_| drop(fs::remove_file(&temporary)))?;
    Ok(())
}

/// 目录里所有文件，按路径排好；不跟着目录的符号链接走。
fn files_under(root: &Path) -> Vec<PathBuf> {
    let mut out = Vec::new();
    let mut folders = vec![root.to_owned()];
    while let Some(folder) = folders.pop() {
        for entry in fs::read_dir(folder).into_iter().flatten().flatten() {
            match entry.file_type() {
                Ok(kind) if kind.is_dir() => folders.push(entry.path()),
                _ if entry.path().is_file() => out.push(entry.path()),
                _ => {}
            }
        }
    }
    out.sort();
    out
}

/// MinerU 现在给的文件叫 `<原文件名>_middle.json`，以前叫 `layout.json`，都认。
fn find_layout_json(root: &Path) -> Result<PathBuf> {
    let expected = root.join(LAYOUT_JSON);
    if expected.is_file() {
        return Ok(expected);
    }
    let mut found = files_under(root);
    found.retain(|path| {
        path.file_name().is_some_and(|name| name == "middle.json" || name.to_string_lossy().ends_with("_middle.json"))
    });
    match &found[..] {
        [only] => Ok(only.clone()),
        [] => Err(Error::runtime(format!(
            "MinerU middle/layout JSON not found after unpack: expected {} or a single *_middle.json under {}",
            expected.display(),
            root.display()
        ))),
        _ => Err(Error::runtime(format!(
            "MinerU bundle contains multiple middle.json candidates; cannot choose the authoritative layout input: {}",
            found.iter().take(8).map(|path| path.display().to_string()).collect::<Vec<_>>().join(", ")
        ))),
    }
}

/// 服务商写的图片路径换成 `images/` 下面的相对路径；绝对路径、网址、带 `..` 的不要。
fn image_path(value: &Value) -> Option<String> {
    let text = py::str_or_empty(value).replace('\\', "/");
    let mut path = py::strip(&text);
    while let Some(rest) = path.strip_prefix("./") {
        path = rest;
    }
    if path.starts_with('/') || path.contains("://") {
        return None;
    }
    let parts: Vec<&str> = path.split('/').filter(|part| !matches!(*part, "" | ".")).collect();
    let parts = match &parts[..] {
        ["md", "images", rest @ ..] | ["images", rest @ ..] => rest,
        all => all,
    };
    (!parts.is_empty() && !parts.contains(&"..")).then(|| parts.join("/"))
}

/// MinerU 包里的图放到 `md/images/page-<页>/` 下，阅读器按页取。返回要几张、放好几张、缺几张。
fn publish_page_images(document: &mut Value, raw: &Path, layout_json: &Path, images: &Path) -> Result<Value> {
    let mut wanted: HashSet<(i64, String)> = HashSet::new();
    let mut placed = wanted.clone();
    let mut found: HashMap<String, Option<PathBuf>> = HashMap::new();
    for (at, page) in crate::passes::support::children_mut(document, "pages")?.iter_mut().enumerate() {
        let index = match page.field("page_index")? {
            Value::Null => at as i64,
            own => py::int(own)?.as_i64().unwrap_or(at as i64),
        };
        for block in crate::passes::support::children_mut(page, "blocks")? {
            let metadata = block.child("metadata")?;
            let mut paths = metadata.field("provider_image_paths")?;
            if !py::truthy(paths) && metadata.text("asset_kind")? == "markdown_image" {
                paths = metadata.field("asset_paths")?;
            }
            let paths: Vec<String> = paths.as_array().unwrap_or_default().iter().filter_map(image_path).collect();
            if paths.is_empty() {
                continue;
            }
            let mut count = 0;
            for path in &paths {
                wanted.insert((index, path.clone()));
                let source = found.entry(path.clone()).or_insert_with(|| find_image(raw, layout_json, path));
                let Some(source) = source else { continue };
                link_or_copy(source, &images.join(format!("page-{}", index + 1)).join(path))?;
                placed.insert((index, path.clone()));
                count += 1;
            }
            let metadata = crate::passes::support::child_object(block, "metadata")?;
            metadata.insert("asset_resolved_count", count);
            metadata.insert("asset_resolved", count == paths.len());
        }
    }
    let missing = wanted.len() - placed.len();
    let signals = crate::passes::support::child_dict(document, "derived", "setdefault")?;
    let signals = crate::passes::support::child_object(signals, "provider_signals")?;
    signals.insert("bundle_image_reference_count", wanted.len());
    signals.insert("materialized_page_asset_count", placed.len());
    signals.insert("missing_page_asset_count", missing);
    Ok(object! { "requested" => wanted.len(), "materialized" => placed.len(), "missing" => missing })
}

/// 图片在包里的位置；只认包目录里面的，名字对得上的不止一个就算没有。
fn find_image(raw: &Path, layout_json: &Path, path: &str) -> Option<PathBuf> {
    let root = raw.canonicalize().ok()?;
    let safe = |file: &Path| file.is_file() && file.canonicalize().is_ok_and(|real| real.starts_with(&root));
    let beside = layout_json.parent().unwrap_or(raw).join("images").join(path);
    let direct = [beside, raw.join("images").join(path)];
    if let Some(file) = direct.into_iter().find(|file| safe(file)) {
        return Some(file);
    }
    let suffix = Path::new("images").join(path);
    let mut matches = files_under(raw).into_iter().filter(|file| file.ends_with(&suffix) && safe(file));
    matches.next().filter(|_| matches.next().is_none())
}

fn link_or_copy(source: &Path, target: &Path) -> Result<()> {
    if target.exists() {
        return Ok(());
    }
    let (Some(folder), Some(name)) = (target.parent(), target.file_name()) else { return Err(Error::value("bad path")) };
    fs::create_dir_all(folder)?;
    if fs::hard_link(source, target).is_err() {
        let temporary = folder.join(format!(".{}.{}.tmp", name.to_string_lossy(), std::process::id()));
        fs::copy(source, &temporary)
            .and_then(|_| fs::rename(&temporary, target))
            .inspect_err(|_| drop(fs::remove_file(&temporary)))?;
    }
    Ok(())
}
