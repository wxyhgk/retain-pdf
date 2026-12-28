//! 测试用 `AppConfig` 与目录布局。
//!
//! 以前 api_tests、app/state、glossaries、jobs/creation 各手写一遍临时目录和
//! 二十多个配置字段，`AppConfig` 每加一个字段就得同步改四处。这里只留一份，
//! 各测试真正在意的差异（python_bin、api_keys、并发上限……）由调用方用 `..`
//! 显式覆盖，差异一眼可见。

use std::collections::HashSet;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

use crate::config::AppConfig;

/// 一棵与生产布局一致的临时目录树（data/jobs、data/uploads、data/downloads……）。
///
/// 故意不实现 `Drop`：很多测试只把 `AppState` 带走，目录得活过这个结构体。
/// 需要清理的测试自己包一层（见 app/state 的测试）。
pub(crate) struct TestDirs {
    pub(crate) root: PathBuf,
    pub(crate) data_root: PathBuf,
    pub(crate) output_root: PathBuf,
    pub(crate) uploads_dir: PathBuf,
    pub(crate) downloads_dir: PathBuf,
    pub(crate) jobs_db_path: PathBuf,
    pub(crate) rust_api_root: PathBuf,
    pub(crate) scripts_dir: PathBuf,
}

/// 这个测试进程的目录。目录不随测试结束删除（见上），以前全堆在系统临时目录里，
/// 2026-10-30 数过有 5.6 万个 `rust-api-*`。现在每个进程一个目录，进程第一次建目录时
/// 删掉已经不在运行的进程留下的（还在跑的不动：几个 worktree 可能同时在测）。
fn run_dir() -> PathBuf {
    static CLEANED: std::sync::Once = std::sync::Once::new();
    let parent = std::env::temp_dir().join("retainpdf-api-tests");
    CLEANED.call_once(|| {
        let Ok(entries) = fs::read_dir(&parent) else { return };
        for entry in entries.flatten() {
            let Some(pid) = entry.file_name().to_str().and_then(|name| name.parse::<u32>().ok()) else { continue };
            if pid != std::process::id() && !retainpdf_proc::worker_process_exists(pid) {
                let _ = fs::remove_dir_all(entry.path());
            }
        }
    });
    parent.join(std::process::id().to_string())
}

impl TestDirs {
    /// 在 `<系统临时目录>/retainpdf-api-tests/<pid>/` 下建 `<name>`；调用方负责让 `name` 唯一（带随机数或 pid）。
    pub(crate) fn create(name: &str) -> Self {
        let root = run_dir().join(name);
        let data_root = root.join("data");
        let dirs = Self {
            output_root: data_root.join("jobs"),
            uploads_dir: data_root.join("uploads"),
            downloads_dir: data_root.join("downloads"),
            jobs_db_path: data_root.join("db").join("jobs.db"),
            rust_api_root: root.join("rust_api"),
            scripts_dir: root.join("scripts"),
            data_root,
            root,
        };
        for dir in [
            &dirs.output_root,
            &dirs.uploads_dir,
            &dirs.downloads_dir,
            &dirs.rust_api_root,
            &dirs.scripts_dir,
        ] {
            fs::create_dir_all(dir).expect("create test dir");
        }
        fs::create_dir_all(dirs.jobs_db_path.parent().expect("db dir")).expect("create db dir");
        dirs
    }

    /// 指向这棵目录树的配置。默认值取自 HTTP 契约测试（带 `test-key`，单并发），
    /// 其余子配置一律 `Default`。
    pub(crate) fn config(&self) -> AppConfig {
        AppConfig {
            project_root: self.root.clone(),
            rust_api_root: self.rust_api_root.clone(),
            data_root: self.data_root.clone(),
            scripts_dir: self.scripts_dir.clone(),
            uploads_dir: self.uploads_dir.clone(),
            downloads_dir: self.downloads_dir.clone(),
            jobs_db_path: self.jobs_db_path.clone(),
            output_root: self.output_root.clone(),
            python_bin: "python3".to_string(),
            worker_command: worker_script(&self.root),
            pipeline_command: "retainpdf-pipeline".to_string(),
            bind_host: "127.0.0.1".to_string(),
            port: 41000,
            simple_port: 42000,
            shutdown_grace_secs: 1,
            upload_max_bytes: 0,
            upload_max_pages: 0,
            // 测试机的磁盘空间不归测试管；要测这条的测试自己设。
            min_free_disk_bytes: 0,
            upload_processing: Default::default(),
            api_keys: HashSet::from(["test-key".to_string()]),
            agent_keys: HashSet::new(),
            max_running_jobs: 1,
            provider_limits: crate::config::ProviderLimitsConfig::default(),
            provider_runtime: crate::config::ProviderRuntimeConfig::default(),
            // 结束 worker 的宽限：默认 3 秒。测试起的假 worker 退出后没人回收（成了僵尸，kill(pid, 0) 仍算在），
            // 每次都等满宽限；1 秒走的是同一条路（先 SIGTERM、到点 SIGKILL）
            job_runner: crate::config::JobRunnerConfig { worker_terminate_grace_secs: 1, ..Default::default() },
            jobs_service: crate::config::JobsServiceConfig::default(),
            cleanup: crate::config::CleanupConfig::default(),
            db: crate::config::DbConfig::default(),
            accounts: Default::default(),
            origin_policy: Default::default(),
        }
    }
}

/// 顶替后端程序的 worker 子命令：翻译、渲染照它的命令行交给 Python（普通引擎、精修这些真 worker 也是这么交的）；
/// 手机版、画页面图、修 PDF、改译文是真的，由这个测试程序自己跑（[`worker_entry`]）；别的不会。
/// 改译文的结果在标准输出，测试程序自己打的那几行滤掉。
pub(crate) fn worker_script(root: &Path) -> String {
    let path = root.join("retainpdf-worker");
    let script = format!(
        "#!/bin/sh\n# <程序> translate-only|render-only --spec <文件> --python <程序>\n\
         what=\"$1\"; grep -q '\"job_pages\"' \"$3\" 2>/dev/null && what=phone\n\
         case \"$what\" in\n\
         translate-only|render-only) exec \"$5\" -m \"retainpdf_pipeline.${{1%-only}}\" --spec \"$3\" ;;\n\
         phone|page-image|repair-pdf) {WORKER_ARGS}=\"$(printf '%s\\n' \"$@\")\" exec '{0}' --exact test_support::config::worker_entry ;;\n\
         translation-revise) {WORKER_ARGS}=\"$(printf '%s\\n' \"$@\")\" '{0}' --exact test_support::config::worker_entry | sed -n 's/^[^{{]*{{/{{/p'; exit ;;\n\
         esac\nexit 127\n",
        std::env::current_exe().expect("test program").display()
    );
    write_script(&path, &script);
    path.to_string_lossy().into_owned()
}

fn write_script(path: &Path, script: &str) {
    fs::write(path, script).expect("write script");
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(path, fs::Permissions::from_mode(0o755)).expect("make script executable");
    }
}

const WORKER_ARGS: &str = "RETAIN_TEST_WORKER_ARGS";

/// 平时什么都不做；[`worker_script`] 带着参数起这个测试程序时，跑真的 worker 子命令。
#[test]
fn worker_entry() {
    let Ok(args) = std::env::var(WORKER_ARGS) else { return };
    // 测试框架先打了半行 `test … ... `，隔开它：后端按行读标准输出
    _ = writeln!(std::io::stdout());
    let code = retainpdf_worker::run(args.lines().map(Into::into).collect()).expect("worker command");
    // `ExitCode` 取不出数，后端认的只有这几个
    std::process::exit((0..=3).find(|known| code == std::process::ExitCode::from(*known)).map_or(1, i32::from));
}
