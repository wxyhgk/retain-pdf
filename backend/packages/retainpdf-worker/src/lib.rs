//! 阶段 worker：`rust_api`、`retain-jobsd` 带着子命令再起一份自己，跑一个阶段就退出。
//!
//! 单独一个进程：取消、超时直接结束它，内存用完就还，坏文件弄崩了也碰不到后端。
//! 标准输出每行 `label: value`，由 `retainpdf-runner` 的 `stdout_parser` 读。
#![forbid(unsafe_code)]

mod render;

use retainpdf_normalize::{passes::ocr_model::OcrModel, py, stage};
use retainpdf_ocr_model::SmallOcr;
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_stage_base::failure::{report_failure, Worker};
use std::cell::OnceCell;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::ExitCode;

/// 命令行是 worker 子命令（`<程序> normalize-ocr --spec <文件>`）就跑它，返回退出码；不是就返回 `None`，照常当服务起。
/// `render-only` 后面还能跟 `--python <程序>`：Rust 版做不了的交给它。
pub fn run_if_requested() -> Option<ExitCode> {
    let args: Vec<_> = std::env::args_os().skip(1).collect();
    let stage: fn(&Path, Option<&Path>) -> Result<(), String> = match args.first()?.to_str()? {
        "normalize-ocr" => |spec, _| normalize_ocr(spec),
        "render-only" => render::run,
        _ => return None,
    };
    let (spec, python) = match &args[1..] {
        [flag, spec] if flag == "--spec" => (spec, None),
        [flag, spec, other, python] if flag == "--spec" && other == "--python" => (spec, Some(PathBuf::from(python))),
        _ => return Some(usage()),
    };
    // 嵌套很深的坏文件要的栈比主线程多
    let spec = Path::new(spec).to_owned();
    let done = std::thread::Builder::new().stack_size(64 << 20).spawn(move || stage(&spec, python.as_deref())).map(|thread| thread.join());
    Some(match done {
        Ok(Ok(Ok(()))) => ExitCode::SUCCESS,
        Ok(Ok(Err(error))) => {
            eprintln!("{error}");
            ExitCode::FAILURE
        }
        // 崩溃的原因已经由 panic 自己打印了；没有归类的那一行，后端按退出码和标准错误归类
        Ok(Err(_)) => ExitCode::FAILURE,
        Err(error) => {
            eprintln!("{error}");
            ExitCode::FAILURE
        }
    })
}

fn usage() -> ExitCode {
    eprintln!("usage: <program> normalize-ocr|render-only --spec <file> [--python <program>]");
    ExitCode::from(2)
}

fn say(line: &str) {
    // 后端先退出、管道断了也接着把阶段跑完
    let mut out = std::io::stdout().lock();
    let _ = writeln!(out, "{line}").and_then(|()| out.flush());
}

/// 出错时给后端的那一行归类说明（`structured failure json: …`），前面带上原话。
fn failed(error: py::Error, worker: &Worker<'_>) -> String {
    format!("{}: {error}\n{}", error.kind, report_failure(&ErrorInfo::from(error.clone()), worker))
}

fn normalize_ocr(spec: &Path) -> Result<(), String> {
    let mut worker = Worker { default_stage: "normalization", provider: "ocr", ocr_vendor: "" };
    let spec = stage::Spec::load(spec).map_err(|error| failed(error, &worker))?;
    worker.ocr_vendor = &spec.provider;
    // 有扫描页要认字才加载，成不成都只试一次
    let model = OnceCell::new();
    let load = || model.get_or_init(SmallOcr::load).as_ref().map(|model| model as &dyn OcrModel).map_err(Clone::clone);
    stage::run(&spec, &load, &say).map_err(|error| failed(error, &worker))
}
