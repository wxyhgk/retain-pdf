//! 正文和表格调用进程内 Rust 排版。后备字体沿用原来的资源路径。
use retainpdf_json::{parse, Value};
use retainpdf_stage_base::paths::root_dir;
use std::path::{Path, PathBuf};
/// 译文 PDF 的正文用细一号的思源宋体：阅读器的字体平滑会加粗，常规体看着比网页上粗（2026-11-28 用户看样张定的）。
const DEFAULT_WEIGHT: u32 = 300;
const REGULAR: u32 = 400;

/// 引擎用不了、没排成。`code` 是写进任务摘要的短原因。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Failure {
    pub code: &'static str,
    pub message: String,
}

impl Failure {
    pub fn new(code: &'static str, message: impl Into<String>) -> Self {
        Self {
            code,
            message: message.into(),
        }
    }

    /// 老作业的错误码仍可识别。按需下载的字体失败后可以重试。
    pub fn is_unavailable(&self) -> bool {
        matches!(
            self.code,
            "node_not_found"
                | "engine_not_installed"
                | "engine_dependencies_missing"
                | "engine_not_runnable"
        )
    }
}

impl std::fmt::Display for Failure {
    fn fmt(&self, out: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        out.write_str(&self.message)
    }
}

impl std::error::Error for Failure {}

#[derive(Debug, Clone)]
pub struct Engine {
    dir: PathBuf,
    pub version: String,
    pub fonts: Vec<PathBuf>,
}

/// 排好的译文层。
#[derive(Debug)]
pub struct Run {
    pub overlay: PathBuf,
    /// 每块字排在哪，阅读页照着画。
    pub layout: PathBuf,
    pub report: Value,
    pub seconds: f64,
}

fn env(name: &str) -> Option<String> {
    std::env::var(name)
        .ok()
        .map(|value| value.trim().to_owned())
        .filter(|value| !value.is_empty())
}

fn expand_home(path: &str) -> PathBuf {
    match (path.strip_prefix("~/"), std::env::var_os("HOME")) {
        (Some(rest), Some(home)) => Path::new(&home).join(rest),
        _ => path.into(),
    }
}

impl Engine {
    pub fn find() -> Result<Self, Failure> {
        let dir = env("RETAIN_RPR_ENGINE_DIR").map_or_else(
            || root_dir().join("backend/rendering-engine"),
            |dir| expand_home(&dir),
        );
        Ok(Self {
            dir,
            version: format!("rust-{}", env!("CARGO_PKG_VERSION")),
            fonts: font_dirs(),
        })
    }

    /// 引擎自带的后备字体也算在内的字体目录。
    pub fn all_fonts(&self) -> Vec<PathBuf> {
        self.fonts
            .iter()
            .cloned()
            .chain([self.dir.join("engine/data/fonts/fallback")])
            .collect()
    }

    /// 正文用多粗的字：找不到细体字体文件，就用常规体（桌面版的字体是按需下载的）。
    pub(crate) fn weight(&self) -> u32 {
        let weight = env("RETAIN_RPR_PDF_FONT_WEIGHT")
            .and_then(|raw| raw.parse().ok())
            .unwrap_or(DEFAULT_WEIGHT);
        let font = format!("RetainPDFSerifSC-W{weight}.otf");
        if self.fonts.iter().any(|dir| dir.join(&font).is_file()) {
            weight
        } else {
            REGULAR
        }
    }

    /// 按文件名在字体目录里找。
    pub fn font_file(&self, name: &str) -> Option<PathBuf> {
        self.all_fonts().iter().find_map(|dir| find_file(dir, name))
    }

    /// 正文用的那个字体文件。
    pub fn body_font(&self) -> Option<PathBuf> {
        let light =
            (self.weight() != REGULAR).then(|| format!("RetainPDFSerifSC-W{}.otf", self.weight()));
        let find = |name: &str| self.fonts.iter().find_map(|dir| find_file(dir, name));
        light
            .and_then(|name| find(&name))
            .or_else(|| find(REGULAR_FONT))
    }

    pub fn run(&self, input: &Path, out_dir: &Path) -> Result<Run, Failure> {
        crate::native::run(self, input, out_dir, false)
    }
    pub fn run_tables(&self, input: &Path, out_dir: &Path) -> Result<Run, Failure> {
        crate::native::run(self, input, out_dir, true)
    }
}

/// 目录里、再到子目录里找。
fn find_file(dir: &Path, name: &str) -> Option<PathBuf> {
    let file = dir.join(name);
    if file.is_file() {
        return Some(file);
    }
    let mut inside: Vec<PathBuf> = std::fs::read_dir(dir)
        .ok()?
        .flatten()
        .filter(|entry| entry.file_type().is_ok_and(|kind| kind.is_dir()))
        .map(|entry| entry.path())
        .collect();
    inside.sort();
    inside.iter().find_map(|dir| find_file(dir, name))
}

/// 思源宋体常规体。
pub const REGULAR_FONT: &str = "SourceHanSerifSC-Regular.otf";

/// 它的字体文件；不起引擎也能找。
pub fn regular_font() -> Option<PathBuf> {
    font_dirs()
        .iter()
        .find_map(|dir| find_file(dir, REGULAR_FONT))
}

// ── 字体目录 ────────────────────────────────────────────────────────────────

/// 先是 `RETAIN_PDF_FONTS_DIR` 写的，再是安装包、仓库里带的，再是后端首次启动下好的，最后是 `RETAIN_PDF_TYPST_FONT_DIRS`。
pub fn font_dirs() -> Vec<PathBuf> {
    let listed = |name: &str| -> Vec<PathBuf> {
        let raw = env(name).unwrap_or_default();
        let is_end = |char: char| matches!(char, ',' | ';') || char == ':' && cfg!(not(windows));
        raw.split(is_end)
            .map(str::trim)
            .filter(|part| !part.is_empty())
            .map(expand_home)
            .collect()
    };
    let root = root_dir();
    let bundled = ["resources/fonts", "fonts", "services/fonts", "infra/fonts"]
        .map(|dir| root.join(dir))
        .into_iter()
        .find(|dir| dir.is_dir());
    let mut dirs: Vec<PathBuf> = Vec::new();
    let all = listed("RETAIN_PDF_FONTS_DIR")
        .into_iter()
        .chain([bundled.unwrap_or_else(|| root.join("fonts"))])
        .chain(downloaded("fonts").map(|(dir, _)| dir))
        .chain(listed("RETAIN_PDF_TYPST_FONT_DIRS"));
    for dir in all {
        if !dirs.contains(&dir) {
            dirs.push(dir);
        }
    }
    dirs
}

/// 后端下好、核对过的资源（`fonts`、`typst`）在哪，和 `<数据目录>/runtime-assets/current.json` 里它那一条。
pub fn downloaded(name: &str) -> Option<(PathBuf, Value)> {
    let root = env("RETAIN_PDF_RUNTIME_ASSETS_DIR")
        .map(|dir| expand_home(&dir))
        .or_else(|| {
            let data = env("RUST_API_DATA_ROOT").or_else(|| env("RETAIN_PDF_DATA_ROOT"))?;
            Some(expand_home(&data).join("runtime-assets"))
        })?;
    let current = parse(&std::fs::read_to_string(root.join("current.json")).ok()?).ok()?;
    let entry = &current["assets"][name];
    let dir = entry["dir"].as_str()?.trim();
    let is_inside = !dir.is_empty()
        && Path::new(dir).components().all(|part| {
            matches!(
                part,
                std::path::Component::Normal(_) | std::path::Component::CurDir
            )
        });
    let dir = Some(root.join(dir)).filter(|dir| is_inside && dir.is_dir())?;
    Some((dir, entry.clone()))
}
