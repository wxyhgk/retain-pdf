//! 后端写给阶段 worker 的说明（`specs/<阶段>.spec.json`）里各阶段都有的部分。
use crate::paths::resolve;
use crate::{Error, Result};
use retainpdf_json::Value;
use retainpdf_py::{str_or_empty, strip};
use std::path::{Path, PathBuf};

#[derive(Clone, Debug)]
pub struct StageSpec {
    pub job_id: String,
    pub job_root: PathBuf,
    pub workflow: String,
    pub inputs: Value,
    /// 有的阶段没有，是空值。
    pub params: Value,
}

fn broken<T>(message: String) -> Result<T> {
    Err(Error::runtime(message))
}

/// 非空的字。
pub fn required(parent: &Value, key: &str) -> Result<String> {
    match parent[key].as_str().map_or("", strip) {
        "" => broken(format!("stage spec field '{key}' must be a non-empty string")),
        text => Ok(text.to_owned()),
    }
}

/// 没写、写了空的是 `None`；写了就解成绝对路径。
pub fn optional_path(parent: &Value, key: &str) -> Option<PathBuf> {
    let text = str_or_empty(&parent[key]);
    let text = strip(&text);
    (!text.is_empty()).then(|| resolve(Path::new(text)))
}

/// 一定要有、而且真的在的文件或目录；`what` 是报错时怎么叫它。
pub fn existing_path(parent: &Value, key: &str, what: &str) -> Result<PathBuf> {
    let path = resolve(Path::new(&required(parent, key)?));
    if path.exists() { Ok(path) } else { broken(format!("{what} not found: {}", path.display())) }
}

impl StageSpec {
    /// `stage` 如 `render`；格式版本要是 `<stage>.stage.v1`。
    pub fn load(path: &Path, stage: &str) -> Result<Self> {
        if !path.exists() {
            return broken(format!("stage spec not found: {}", path.display()));
        }
        let raw = std::fs::read_to_string(path)?;
        let spec = retainpdf_json::parse(&raw)?;
        if spec.as_object().is_none() {
            return broken(format!("stage spec must be a JSON object: {}", path.display()));
        }
        let version = required(&spec, "schema_version")?;
        if version != format!("{stage}.stage.v1") {
            return broken(format!("unsupported {stage} stage schema_version: {version}"));
        }
        let kind = required(&spec, "stage")?;
        if kind != stage {
            return broken(format!("unexpected stage spec kind: {kind}"));
        }
        for key in ["job", "inputs"] {
            if spec[key].as_object().is_none() {
                return broken(format!("stage spec field '{key}' must be an object"));
            }
        }
        let job = &spec["job"];
        Ok(Self {
            job_id: required(job, "job_id")?,
            job_root: resolve(Path::new(&required(job, "job_root")?)),
            workflow: required(job, "workflow")?,
            inputs: spec["inputs"].clone(),
            params: spec["params"].clone(),
        })
    }
}
