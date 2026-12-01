//! 起后端要的东西（`retainpdf serve`，2026-11-30）：认出这台机器上后端的文件在哪（布局），拼起 `rust_api` 的环境变量。
//!
//! 两种布局：
//! - **安装包**：命令行在桌面版的 `Resources/backend/bin/retainpdf`，旁边是 `rust_api`、`retain-jobsd`、`retainpdf-pipeline`，
//!   上一层有自带的 Python（`python/`）、Typst（`typst/`）、字体（`fonts/`）、流水线脚本（`pipeline/`）。
//! - **源码检出**：命令行在 `<仓库>/target/<debug|release>/retainpdf`（或自己的 `CARGO_TARGET_DIR`），Python 是 `backend/.venv`
//!   （`UV_PROJECT_ENVIRONMENT` 可以指别处），和开发脚本 `ops/development/dev_stack.py` 一样。
//!
//! 环境变量照桌面版的 `frontend/desktop/src/main/backend-env.js`（安装包）和开发脚本（源码）拼，两份对着改。
//! 方案 docs/ops/planning/ai-data-access/20261130-命令行和接口给AI用.md 第 2 步。

use std::path::{Path, PathBuf};

use anyhow::{bail, Result};

/// 桌面版用的本机访问密钥（`frontend/desktop/main.js` 的 `DESKTOP_API_KEY`）。用同一把，桌面版能直接接上 `serve` 起的后端。
pub const DESKTOP_API_KEY: &str = "retain-pdf-desktop";
pub const DEFAULT_API_PORT: u16 = 41000;
pub const DEFAULT_SIMPLE_PORT: u16 = 42000;
pub const DEFAULT_JOBS_PORT: u16 = 41002;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LayoutKind {
    Packaged,
    Source,
}

/// 后端的文件在哪。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Layout {
    pub kind: LayoutKind,
    /// 安装包：`Resources/backend`；源码：`<仓库>/backend`。
    pub backend_root: PathBuf,
    /// 源码：仓库根；安装包：同 `backend_root`。
    pub project_root: PathBuf,
    pub rust_api: PathBuf,
    pub jobsd: PathBuf,
    pub python: PathBuf,
    /// 自带 Python 的 `PYTHONHOME`（安装包；源码的 venv 不设）。
    pub python_home: Option<PathBuf>,
    /// 自带 Python 的 site-packages、lib-dynload（安装包）。
    pub python_paths: Vec<PathBuf>,
    pub pipeline_command: Option<PathBuf>,
    pub scripts_dir: PathBuf,
    pub typst: Option<PathBuf>,
    pub fonts_dir: Option<PathBuf>,
    pub typst_packages: Option<PathBuf>,
    /// 给 Word 导出、rpr 排版引擎用的 node：安装包是桌面版的 Electron（Python 那边带 `ELECTRON_RUN_AS_NODE=1`），没有就用 PATH 上的。
    pub node: Option<PathBuf>,
}

fn exe_name(name: &str) -> String {
    if cfg!(windows) {
        format!("{name}.exe")
    } else {
        name.to_string()
    }
}

fn existing(path: PathBuf) -> Option<PathBuf> {
    path.exists().then_some(path)
}

/// `lib/python3.x/<sub>` 这种目录（自带 Python 的 site-packages、lib-dynload）。
fn python_lib_dirs(lib_root: &Path, sub: &str) -> Vec<PathBuf> {
    let Ok(entries) = std::fs::read_dir(lib_root) else { return Vec::new() };
    let mut dirs: Vec<PathBuf> = entries
        .filter_map(|entry| entry.ok())
        .filter(|entry| {
            let name = entry.file_name().to_string_lossy().to_string();
            name.strip_prefix("python").is_some_and(|version| version.split('.').count() == 2 && version.chars().all(|c| c.is_ascii_digit() || c == '.'))
        })
        .map(|entry| entry.path().join(sub))
        .filter(|path| path.is_dir())
        .collect();
    dirs.sort();
    dirs
}

impl Layout {
    /// 从命令行自己的位置认；`backend_root` 给了就按它（安装包的 `Resources/backend` 或源码的 `backend/`）。
    pub fn detect(exe: &Path, backend_root: Option<&Path>) -> Result<Self> {
        if let Some(root) = backend_root {
            let root = std::fs::canonicalize(root).unwrap_or_else(|_| root.to_path_buf());
            if root.join("bin").join(exe_name("rust_api")).is_file() && root.join("pipeline").is_dir() {
                return Ok(Self::packaged(&root));
            }
            if root.join("pipeline").is_dir() && root.join("api").is_dir() {
                let project = root.parent().unwrap_or(&root).to_path_buf();
                return Self::source(&project, exe.parent().unwrap_or(Path::new(".")));
            }
            bail!("{} 不像后端目录（要么是桌面版的 Resources/backend，要么是源码的 backend/）", root.display());
        }
        let exe = std::fs::canonicalize(exe).unwrap_or_else(|_| exe.to_path_buf());
        let bin_dir = exe.parent().unwrap_or(Path::new(".")).to_path_buf();
        // 安装包：bin/ 旁边有 pipeline/
        if let Some(root) = bin_dir.parent() {
            if root.join("pipeline").is_dir() && bin_dir.join(exe_name("rust_api")).is_file() {
                return Ok(Self::packaged(root));
            }
        }
        // 源码：往上找有 backend/pipeline 和 Cargo.toml 的目录
        for ancestor in bin_dir.ancestors() {
            if ancestor.join("backend").join("pipeline").is_dir() && ancestor.join("Cargo.toml").is_file() {
                return Self::source(ancestor, &bin_dir);
            }
        }
        // 自己的 CARGO_TARGET_DIR 不在仓库里时，看当前目录
        if let Ok(cwd) = std::env::current_dir() {
            for ancestor in cwd.ancestors() {
                if ancestor.join("backend").join("pipeline").is_dir() && ancestor.join("Cargo.toml").is_file() {
                    return Self::source(ancestor, &bin_dir);
                }
            }
        }
        bail!(
            "找不到后端：retainpdf serve 要用桌面版安装包里的命令行（设置 → 更新 →「安装命令行工具」），或者在源码检出里编出来的；\
             也可以用 --backend-root 指定"
        )
    }

    fn packaged(root: &Path) -> Self {
        let bin = root.join("bin");
        let python_root = root.join("python");
        let python = if cfg!(windows) {
            python_root.join("python.exe")
        } else {
            [python_root.join("bin").join("python3"), python_root.join("bin").join("python")]
                .into_iter()
                .find(|path| path.exists())
                .unwrap_or_else(|| python_root.join("bin").join("python3"))
        };
        // macOS 的自带 Python 是框架；有 pyvenv.cfg 的是 venv，不设 PYTHONHOME
        let framework = python_root.join("Frameworks/Python.framework/Versions/Current");
        let python_home = if framework.is_dir() {
            Some(framework)
        } else if python_root.is_dir() && !python_root.join("pyvenv.cfg").exists() {
            Some(python_root.clone())
        } else {
            None
        };
        let mut python_paths = if cfg!(windows) {
            existing(python_root.join("Lib").join("site-packages")).into_iter().collect()
        } else {
            python_lib_dirs(&python_root.join("lib"), "site-packages")
        };
        if cfg!(target_os = "macos") {
            if let Some(home) = &python_home {
                python_paths.extend(python_lib_dirs(&home.join("lib"), "lib-dynload"));
            }
        }
        let pipeline_command = [
            bin.join(exe_name("retainpdf-pipeline")),
            python_root.join(if cfg!(windows) { "Scripts" } else { "bin" }).join(exe_name("retainpdf-pipeline")),
        ]
        .into_iter()
        .find(|path| path.is_file());
        // macOS：Resources/backend → Contents/MacOS/RetainPDF；Windows、Linux：安装目录下的 RetainPDF(.exe)
        let electron = if cfg!(target_os = "macos") {
            root.parent().and_then(Path::parent).map(|contents| contents.join("MacOS").join("RetainPDF"))
        } else {
            root.parent().and_then(Path::parent).map(|dir| dir.join(exe_name("RetainPDF")))
        };
        Self {
            kind: LayoutKind::Packaged,
            backend_root: root.to_path_buf(),
            project_root: root.to_path_buf(),
            rust_api: bin.join(exe_name("rust_api")),
            jobsd: bin.join(exe_name("retain-jobsd")),
            python,
            python_home,
            python_paths,
            pipeline_command,
            scripts_dir: root.join("pipeline"),
            typst: existing(root.join("typst").join("bin").join(exe_name("typst"))),
            fonts_dir: existing(root.join("fonts")),
            typst_packages: existing(root.join("typst-packages")),
            node: electron.filter(|path| path.is_file()),
        }
    }

    fn source(project: &Path, bin_dir: &Path) -> Result<Self> {
        let backend = project.join("backend");
        let venv = std::env::var_os("UV_PROJECT_ENVIRONMENT").map(PathBuf::from).unwrap_or_else(|| backend.join(".venv"));
        let venv_bin = venv.join(if cfg!(windows) { "Scripts" } else { "bin" });
        let python = venv_bin.join(exe_name("python"));
        if !python.exists() {
            bail!(
                "源码检出里没有 Python 环境 {}：先跑一次 ops/development/dev.sh up（会 uv sync），或用 UV_PROJECT_ENVIRONMENT 指过去",
                venv.display()
            );
        }
        let rust_api = bin_dir.join(exe_name("rust_api"));
        if !rust_api.is_file() {
            bail!("{} 不在：先 cargo build -p retainpdf-api -p retainpdf-runnerd", rust_api.display());
        }
        Ok(Self {
            kind: LayoutKind::Source,
            backend_root: backend.clone(),
            project_root: project.to_path_buf(),
            rust_api,
            jobsd: bin_dir.join(exe_name("retain-jobsd")),
            python,
            python_home: None,
            python_paths: Vec::new(),
            pipeline_command: existing(venv_bin.join(exe_name("retainpdf-pipeline"))),
            scripts_dir: backend.join("pipeline"),
            typst: None,
            fonts_dir: None,
            typst_packages: None,
            node: None,
        })
    }
}

/// `serve` 的参数。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ServeOptions {
    pub data_dir: PathBuf,
    pub host: String,
    pub port: u16,
    pub simple_port: u16,
    pub jobs_port: u16,
    pub api_key: String,
}

/// `[backend]` 里的几项（同桌面版的 `applyRetainpdfSettings`）：环境变量里已经有的不盖。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct BackendSettings {
    pub max_running_jobs: Option<u64>,
    pub sync_interval_secs: Option<u64>,
    pub backup_interval_hours: Option<u64>,
}

fn path_str(path: &Path) -> String {
    path.to_string_lossy().to_string()
}

/// 拼 `rust_api` 的环境变量（在当前环境上加这些；`inherited` 是当前环境，用来判断哪些已经给了）。
pub fn backend_env(layout: &Layout, options: &ServeOptions, settings: &BackendSettings, inherited: &[(String, String)]) -> Vec<(String, String)> {
    let has = |name: &str| inherited.iter().any(|(key, value)| key == name && !value.is_empty());
    let root = &layout.backend_root;
    let mut env: Vec<(String, String)> = vec![
        ("RUST_API_BIND_HOST".into(), options.host.clone()),
        ("RUST_API_PORT".into(), options.port.to_string()),
        ("RUST_API_SIMPLE_PORT".into(), options.simple_port.to_string()),
        ("RUST_API_JOBS_PORT".into(), options.jobs_port.to_string()),
        ("RUST_API_KEYS".into(), options.api_key.clone()),
        ("RUST_API_DATA_ROOT".into(), path_str(&options.data_dir)),
        ("RUST_API_ROOT".into(), path_str(&options.data_dir.join("rust_api"))),
        ("RUST_API_PROJECT_ROOT".into(), path_str(&layout.project_root)),
        ("RUST_API_SCRIPTS_DIR".into(), path_str(&layout.scripts_dir)),
        ("RUST_API_JOBSD_COMMAND".into(), path_str(&layout.jobsd)),
        ("RETAIN_OCR_PROVIDER_CONFIG".into(), path_str(&root.join("config").join("ocr_providers.json"))),
        ("PYTHON_BIN".into(), path_str(&layout.python)),
        ("PYTHONUNBUFFERED".into(), "1".into()),
        ("PYTHONUTF8".into(), "1".into()),
        ("PYTHONDONTWRITEBYTECODE".into(), "1".into()),
        ("PDF_TRANSLATOR_TRUST_ENV_PROXY".into(), "1".into()),
        // 命令行 retainpdf 靠这份记录找到后端（~/.retainpdf/run/backend.json）
        ("RUST_API_WRITE_RUNTIME_FILE".into(), "1".into()),
        ("TYPST_PACKAGE_CACHE_PATH".into(), path_str(&options.data_dir.join("typst-package-cache"))),
    ];
    // 没找到就不给，后端用 PATH 上的 retainpdf-pipeline（RUST_API_PYTHON_ENTRYPOINT_MODE 已退役，不再给）
    if let Some(command) = &layout.pipeline_command {
        env.push(("RUST_API_PIPELINE_COMMAND".into(), path_str(command)));
    }
    let separator = if cfg!(windows) { ";" } else { ":" };
    let mut python_path = vec![path_str(&layout.scripts_dir)];
    python_path.extend(layout.python_paths.iter().map(|path| path_str(path)));
    env.push(("PYTHONPATH".into(), python_path.join(separator)));
    if let Some(home) = &layout.python_home {
        env.push(("PYTHONHOME".into(), path_str(home)));
    }
    match layout.kind {
        LayoutKind::Packaged => {
            env.push(("RETAINPDF2DOC_CLI".into(), path_str(&root.join("retainpdf2doc").join("dist").join("cli.mjs"))));
            env.push(("RETAIN_RPR_ENGINE_DIR".into(), path_str(&root.join("rendering-engine"))));
            env.push(("RUST_API_OPENUI_DIR".into(), path_str(&root.join("contracts").join("openui"))));
            env.push(("RUST_API_OPENUI_CHECK_DIR".into(), path_str(&root.join("openui-check"))));
            env.push(("RUST_API_NORMAL_MAX_BYTES".into(), (200u64 * 1024 * 1024).to_string()));
            env.push(("RUST_API_NORMAL_MAX_PAGES".into(), "300".into()));
        }
        LayoutKind::Source => {
            env.push(("RETAIN_PDF_PROJECT_ROOT".into(), path_str(&layout.project_root)));
            env.push(("RETAIN_PDF_SERVICES_ROOT".into(), path_str(root)));
        }
    }
    if let Some(node) = &layout.node {
        env.push(("RETAINPDF_NODE_BIN".into(), path_str(node)));
    }
    if let Some(fonts) = &layout.fonts_dir {
        env.push(("RETAIN_PDF_FONT_PATH".into(), path_str(&fonts.join("SourceHanSerifSC-Regular.otf"))));
        env.push(("RETAIN_PDF_TITLE_BOLD_FONT_PATH".into(), path_str(&fonts.join("SourceHanSerifSC-Bold.otf"))));
        env.push(("RETAIN_PDF_TYPST_FONT_DIRS".into(), path_str(fonts)));
        env.push(("RETAIN_PDF_TYPST_FONT_FAMILY".into(), "Source Han Serif SC".into()));
    }
    if let Some(packages) = &layout.typst_packages {
        env.push(("TYPST_PACKAGE_PATH".into(), path_str(packages)));
    }
    if let Some(typst) = &layout.typst {
        env.push(("TYPST_BIN".into(), path_str(typst)));
    }
    for (name, value) in [
        ("RUST_API_MAX_RUNNING_JOBS", settings.max_running_jobs),
        ("RUST_API_SYNC_INTERVAL_SECS", settings.sync_interval_secs),
        ("RUST_API_BACKUP_INTERVAL_HOURS", settings.backup_interval_hours),
    ] {
        if let (Some(value), false) = (value, has(name)) {
            env.push((name.into(), value.to_string()));
        }
    }
    env
}

#[cfg(test)]
mod tests {
    use super::*;

    fn tree(files: &[&str]) -> PathBuf {
        let root = std::env::temp_dir().join(format!("retainpdf-launch-{:016x}", fastrand_u64()));
        for file in files {
            let path = root.join(file);
            std::fs::create_dir_all(path.parent().unwrap()).unwrap();
            if file.ends_with('/') {
                std::fs::create_dir_all(&path).unwrap();
            } else {
                std::fs::write(&path, b"").unwrap();
            }
        }
        std::fs::canonicalize(root).unwrap()
    }

    fn fastrand_u64() -> u64 {
        use std::hash::{BuildHasher, Hasher};
        let mut hasher = std::collections::hash_map::RandomState::new().build_hasher();
        hasher.write_u128(std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos());
        hasher.finish()
    }

    fn options(data: &Path) -> ServeOptions {
        ServeOptions {
            data_dir: data.to_path_buf(),
            host: "127.0.0.1".into(),
            port: DEFAULT_API_PORT,
            simple_port: DEFAULT_SIMPLE_PORT,
            jobs_port: DEFAULT_JOBS_PORT,
            api_key: DESKTOP_API_KEY.into(),
        }
    }

    fn get<'a>(env: &'a [(String, String)], name: &str) -> Option<&'a str> {
        env.iter().find(|(key, _)| key == name).map(|(_, value)| value.as_str())
    }

    #[test]
    fn the_packaged_layout_is_found_from_the_bundled_command() {
        let root = tree(&[
            "Contents/MacOS/RetainPDF",
            "Contents/Resources/backend/bin/rust_api",
            "Contents/Resources/backend/bin/retain-jobsd",
            "Contents/Resources/backend/bin/retainpdf",
            "Contents/Resources/backend/bin/retainpdf-pipeline",
            "Contents/Resources/backend/pipeline/",
            "Contents/Resources/backend/python/bin/python3",
            "Contents/Resources/backend/python/lib/python3.11/site-packages/",
            "Contents/Resources/backend/typst/bin/typst",
            "Contents/Resources/backend/fonts/SourceHanSerifSC-Regular.otf",
            "Contents/Resources/backend/typst-packages/",
        ]);
        let backend = root.join("Contents/Resources/backend");
        let layout = Layout::detect(&backend.join("bin/retainpdf"), None).unwrap();
        assert_eq!(layout.kind, LayoutKind::Packaged);
        assert_eq!(layout.backend_root, backend);
        assert_eq!(layout.pipeline_command, Some(backend.join("bin/retainpdf-pipeline")));
        assert_eq!(layout.python, backend.join("python/bin/python3"));
        assert_eq!(layout.python_home, Some(backend.join("python")), "不是 venv 也没有框架：PYTHONHOME 是它自己");
        assert_eq!(layout.python_paths, vec![backend.join("python/lib/python3.11/site-packages")]);
        assert_eq!(layout.typst, Some(backend.join("typst/bin/typst")));
        if cfg!(target_os = "macos") {
            assert_eq!(layout.node, Some(root.join("Contents/MacOS/RetainPDF")));
        }

        let data = root.join("data");
        let env = backend_env(&layout, &options(&data), &BackendSettings { max_running_jobs: Some(3), ..Default::default() }, &[]);
        assert_eq!(get(&env, "RUST_API_KEYS"), Some(DESKTOP_API_KEY));
        assert_eq!(get(&env, "RUST_API_PORT"), Some("41000"));
        assert_eq!(get(&env, "RUST_API_DATA_ROOT"), Some(data.to_str().unwrap()));
        assert_eq!(get(&env, "RUST_API_ROOT"), Some(data.join("rust_api").to_str().unwrap()));
        assert_eq!(get(&env, "RUST_API_PIPELINE_COMMAND"), Some(backend.join("bin/retainpdf-pipeline").to_str().unwrap()));
        assert_eq!(get(&env, "RUST_API_WRITE_RUNTIME_FILE"), Some("1"));
        assert_eq!(get(&env, "RUST_API_MAX_RUNNING_JOBS"), Some("3"));
        assert_eq!(get(&env, "RETAIN_PDF_TYPST_FONT_FAMILY"), Some("Source Han Serif SC"));
        assert!(get(&env, "PYTHONPATH").unwrap().starts_with(backend.join("pipeline").to_str().unwrap()));
        // 环境变量里已经给了的设置不盖
        let env = backend_env(&layout, &options(&data), &BackendSettings { max_running_jobs: Some(3), ..Default::default() },
            &[("RUST_API_MAX_RUNNING_JOBS".into(), "8".into())]);
        assert_eq!(get(&env, "RUST_API_MAX_RUNNING_JOBS"), None);
        let _ = std::fs::remove_dir_all(root);
    }

    #[test]
    fn the_source_layout_needs_the_venv_and_a_built_backend() {
        let root = tree(&["Cargo.toml", "backend/pipeline/", "backend/api/", "target/debug/retainpdf", "target/debug/rust_api"]);
        let error = Layout::detect(&root.join("target/debug/retainpdf"), None).unwrap_err().to_string();
        assert!(error.contains("dev.sh up"), "{error}");
        std::fs::create_dir_all(root.join("backend/.venv/bin")).unwrap();
        std::fs::write(root.join("backend/.venv/bin/python"), b"").unwrap();
        let layout = Layout::detect(&root.join("target/debug/retainpdf"), None);
        // UV_PROJECT_ENVIRONMENT 指别处时（CI、worktree）找不到这个假的 venv，只在没设时检查
        if std::env::var_os("UV_PROJECT_ENVIRONMENT").is_none() {
            let layout = layout.unwrap();
            assert_eq!(layout.kind, LayoutKind::Source);
            assert_eq!(layout.project_root, root);
            assert_eq!(layout.rust_api, root.join("target/debug/rust_api"));
            let env = backend_env(&layout, &options(&root.join("data")), &BackendSettings::default(), &[]);
            assert_eq!(get(&env, "RETAIN_PDF_SERVICES_ROOT"), Some(root.join("backend").to_str().unwrap()));
            assert_eq!(get(&env, "RUST_API_PIPELINE_COMMAND"), None, "假的 venv 里没有 retainpdf-pipeline");
        }
        assert!(Layout::detect(&root.join("target/debug/retainpdf"), Some(&root.join("nope"))).is_err());
        let _ = std::fs::remove_dir_all(root);
    }
}
