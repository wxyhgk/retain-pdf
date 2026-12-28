//! `provider.stage.v1`：后端写给这个阶段的说明。翻译、渲染那两段这里用不着。
use crate::config::Providers;
use crate::{runtime, Result};
use retainpdf_json::{Object, Value};
use retainpdf_py::{int_or, read_json, str_or_empty, strip, truthy, Error, Py};
use retainpdf_stage_base::paths::{resolve, JobDir};
use std::path::{Path, PathBuf};

pub const SCHEMA: &str = "provider.stage.v1";

/// 任务目录和里面的几个子目录，都是绝对路径。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Dirs {
    pub root: PathBuf,
    pub source: PathBuf,
    pub ocr: PathBuf,
    pub translated: PathBuf,
    pub rendered: PathBuf,
    pub artifacts: PathBuf,
    pub logs: PathBuf,
}

impl Dirs {
    pub fn new(root: &Path) -> Self {
        let root = resolve(root);
        let dir = |dir: JobDir| root.join(dir.name());
        Self {
            source: dir(JobDir::Source),
            ocr: dir(JobDir::Ocr),
            translated: dir(JobDir::Translated),
            rendered: dir(JobDir::Rendered),
            artifacts: dir(JobDir::Artifacts),
            logs: dir(JobDir::Logs),
            root,
        }
    }

    /// 后端建好了才起这个阶段；子目录不许是指到别处的链接。
    pub fn check(&self) -> Result<()> {
        let children = [&self.source, &self.ocr, &self.translated, &self.rendered, &self.artifacts, &self.logs];
        if let Some(moved) = children.into_iter().find(|dir| resolve(dir) != **dir) {
            return Err(runtime(format!("invalid job directory contract: {} is a link", moved.display())));
        }
        match [&self.root].into_iter().chain(children).find(|dir| !dir.exists()) {
            Some(missing) => Err(runtime(format!("job directory does not exist: {}", missing.display()))),
            None => Ok(()),
        }
    }

    /// 任务目录的名字，写进文档当编号。
    pub fn id(&self) -> String {
        self.root.file_name().map(|name| name.to_string_lossy().into_owned()).unwrap_or_default()
    }

    pub fn document(&self) -> PathBuf {
        self.ocr.join("normalized/document.v1.json")
    }

    pub fn report(&self) -> PathBuf {
        self.ocr.join("normalized/document.v1.report.json")
    }

    pub fn images(&self) -> PathBuf {
        self.root.join("md/images")
    }

    pub fn markdown(&self) -> PathBuf {
        self.root.join("md/full.md")
    }
}

#[derive(Clone, Debug)]
pub struct Spec {
    pub job_id: String,
    pub job_root: PathBuf,
    pub workflow: String,
    pub file_url: String,
    pub file_path: Option<PathBuf>,
    /// 小写。
    pub provider: String,
    pub credential_ref: String,
    pub paddle_api_url: String,
    pub paddle_model: String,
    pub disable_formula: bool,
    pub disable_table: bool,
    pub page_ranges: String,
    /// 边识别边公布。
    pub stream_pages: bool,
    pub poll_timeout: i64,
    pub options: Object,
}

fn required<'a>(parent: &'a Value, key: &str) -> Result<&'a str> {
    match parent[key].as_str().map_or("", strip) {
        "" => Err(runtime(format!("stage spec field '{key}' must be a non-empty string"))),
        text => Ok(text),
    }
}

fn child<'a>(parent: &'a Value, key: &str) -> Result<&'a Value> {
    let value = &parent[key];
    let is_object = value.as_object().is_some();
    if is_object { Ok(value) } else { Err(runtime(format!("stage spec field '{key}' must be an object"))) }
}

impl Spec {
    pub fn load(path: &Path, providers: &Providers) -> Result<Self> {
        let path = resolve(path);
        if !path.exists() {
            return Err(runtime(format!("stage spec not found: {}", path.display())));
        }
        let spec = read_json(&path)?;
        if spec.as_object().is_none() {
            return Err(runtime(format!("stage spec must be a JSON object: {}", path.display())));
        }
        let version = required(&spec, "schema_version")?;
        if version != SCHEMA {
            return Err(runtime(format!("unsupported provider stage schema_version: {version}")));
        }
        let stage = required(&spec, "stage")?;
        if stage != "provider" {
            return Err(runtime(format!("unexpected stage spec kind: {stage}")));
        }
        let (job, source, ocr) = (child(&spec, "job")?, child(&spec, "source")?, child(&spec, "ocr")?);
        let text = |key: &str| str_or_empty(&ocr[key]).into_owned();
        let or = |text: String, default: &str| if text.is_empty() { default.to_owned() } else { text };
        let file_url = strip(&source.text("file_url")?).to_owned();
        let file_path = source["file_path"].as_str().map(strip).filter(|path| !path.is_empty());
        if file_url.is_empty() && file_path.is_none() {
            return Err(runtime("provider stage spec requires source.file_url or source.file_path"));
        }
        let poll_timeout = int_or(&ocr["poll_timeout"], 1800)?.as_i64();
        Ok(Self {
            job_id: required(job, "job_id")?.into(),
            job_root: resolve(Path::new(required(job, "job_root")?)),
            workflow: required(job, "workflow")?.into(),
            file_url,
            file_path: file_path.map(|path| resolve(Path::new(path))),
            provider: strip(&or(text("provider"), "mineru")).to_lowercase(),
            credential_ref: text("credential_ref"),
            paddle_api_url: text("paddle_api_url"),
            paddle_model: or(text("paddle_model"), &providers.paddle_default_model()),
            disable_formula: truthy(&ocr["disable_formula"]),
            disable_table: truthy(&ocr["disable_table"]),
            page_ranges: text("page_ranges"),
            stream_pages: truthy(&ocr["stream_pages"]),
            poll_timeout: poll_timeout.ok_or_else(|| Error::overflow("poll_timeout is too large"))?,
            options: ocr["options"].as_object().cloned().unwrap_or_default(),
        })
    }
}
