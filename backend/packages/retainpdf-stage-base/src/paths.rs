//! 仓库根、输出根和它下面的缓存目录，任务目录里各子目录的名字。每次调用都重新看环境变量。
use crate::env;
use std::path::{Component, Path, PathBuf};

/// `~`、`~/…` 换成主目录。
fn expand_user(path: &str) -> PathBuf {
    match (path.strip_prefix('~'), std::env::var_os("HOME")) {
        (Some(rest), Some(home)) if rest.is_empty() || rest.starts_with('/') => {
            Path::new(&home).join(rest.trim_start_matches('/'))
        }
        _ => path.into(),
    }
}

/// `os.path.abspath`：补成绝对路径，去掉 `.`、`..`，不看文件系统。
pub(crate) fn absolute(path: &Path) -> PathBuf {
    let mut out = PathBuf::new();
    for part in std::env::current_dir().unwrap_or_default().join(path).components() {
        match part {
            Component::CurDir => {}
            Component::ParentDir => _ = out.pop(),
            other => out.push(other),
        }
    }
    out
}

/// `Path.resolve()`：绝对路径，符号链接换成它指向的地方；不存在的部分照原样留着。
pub fn resolve(path: &Path) -> PathBuf {
    let mut out = PathBuf::new();
    for part in std::env::current_dir().unwrap_or_default().join(path).components() {
        match part {
            Component::CurDir => {}
            Component::ParentDir => _ = out.pop(),
            other => {
                out.push(other);
                if out.is_symlink() {
                    out = out.canonicalize().unwrap_or(out);
                }
            }
        }
    }
    out
}

/// `Path(文字).expanduser().resolve()`
pub(crate) fn expand(path: &str) -> PathBuf {
    resolve(&expand_user(path))
}

/// 仓库根：`RETAIN_PDF_PROJECT_ROOT`、`RUST_API_PROJECT_ROOT`，再看编译时的源码仓库，都没有就是当前目录。
pub fn root_dir() -> PathBuf {
    for name in ["RETAIN_PDF_PROJECT_ROOT", "RUST_API_PROJECT_ROOT"] {
        let value = env(name);
        if !value.is_empty() {
            return expand(&value);
        }
    }
    let is_root = |dir: &&Path| {
        (dir.join("backend/pipeline").is_dir() && dir.join("contracts").is_dir()) || dir.join(".git").exists()
    };
    let source = Path::new(env!("CARGO_MANIFEST_DIR")).ancestors().find(is_root);
    source.map_or_else(|| resolve(Path::new("")), Path::to_path_buf)
}

/// 输出根：`OUTPUT_ROOT`、`RUST_API_OUTPUT_ROOT`，默认是仓库下的 `data`。
pub fn output_dir() -> PathBuf {
    let configured = ["OUTPUT_ROOT", "RUST_API_OUTPUT_ROOT"].map(env).into_iter().find(|value| !value.is_empty());
    configured.map_or_else(|| root_dir().join("data"), |value| expand_user(&value))
}

pub fn translation_unit_cache_dir() -> PathBuf {
    output_dir().join("_translation_unit_cache")
}

pub fn domain_context_cache_dir() -> PathBuf {
    output_dir().join("_domain_context_cache")
}

/// 翻译 agent 的请求缓存，各任务共用。
pub fn agent_request_cache_dir() -> PathBuf {
    output_dir().join("_agent_request_cache")
}

/// GLM-OCR 各片的原始结果，各任务共用：中断后重试不再为做过的页付钱。
pub fn glm_ocr_chunk_cache_dir() -> PathBuf {
    output_dir().join("_glm_ocr_chunk_cache")
}

/// 学习版译文目录里的换词统计，也靠它认出这是学习版。
pub const STUDY_REPORT_FILE_NAME: &str = "study.v1.json";

pub fn is_study_translations_dir(dir: &Path) -> bool {
    dir.join(STUDY_REPORT_FILE_NAME).is_file()
}

/// 任务目录里的子目录。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum JobDir {
    Source,
    Ocr,
    Translated,
    Rendered,
    Artifacts,
    Logs,
    Typst,
}

impl JobDir {
    /// 名字可以用环境变量改，如 `PDF_TRANSLATOR_OCR_DIR_NAME`。
    pub fn name(self) -> String {
        let default = match self {
            Self::Source => "source",
            Self::Ocr => "ocr",
            Self::Translated => "translated",
            Self::Rendered => "rendered",
            Self::Artifacts => "artifacts",
            Self::Logs => "logs",
            Self::Typst => "typst",
        };
        let value = env(&format!("PDF_TRANSLATOR_{}_DIR_NAME", default.to_uppercase()));
        let value = value.trim_matches('/');
        if value.is_empty() { default } else { value }.to_owned()
    }
}
