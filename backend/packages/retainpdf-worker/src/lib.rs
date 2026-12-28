//! 阶段 worker：`rust_api`、`retain-jobsd` 带着子命令再起一份自己，跑一个阶段就退出。
//!
//! 单独一个进程：取消、超时直接结束它，内存用完就还，坏文件弄崩了也碰不到后端。
//! 标准输出每行 `label: value`，由 `retainpdf-runner` 的 `stdout_parser` 读。
#![forbid(unsafe_code)]

mod files;
mod refine;
mod render;
mod translate;

use retainpdf_http::Client;
use retainpdf_normalize::passes::ocr_model::{OcrModel, Unavailable};
use retainpdf_normalize::{py, stage};
use retainpdf_ocr::SystemClock;
use retainpdf_ocr_model::SmallOcr;
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_stage_base::failure::{report_failure, Worker};
use std::ffi::OsString;
use std::io::Write;
use std::path::Path;
use std::process::ExitCode;
use std::sync::OnceLock;

type Command = fn(&[OsString]) -> Option<ExitCode>;

/// 命令行是 worker 子命令就跑它，返回退出码；不是就返回 `None`，照常当服务起。
///
/// 阶段：`<程序> normalize-ocr|provider-ocr|translate-only|prewarm-domain|render-only --spec <文件>`，`translate-only`、`render-only` 后面还能跟 `--python <程序>`：Rust 版做不了的交给它。
/// 按需生成文件的几个见 `files.rs`，重翻一块、改一块译文、失败诊断见 `translate.rs`。
pub fn run_if_requested() -> Option<ExitCode> {
    run(std::env::args_os().skip(1).collect())
}

/// 同上，参数由调用方给（不含程序名）。
pub fn run(args: Vec<OsString>) -> Option<ExitCode> {
    let command: Command = match args.first()?.to_str()? {
        "normalize-ocr" => |args| stage(args, |spec, _| normalize_ocr(spec)),
        "provider-ocr" => |args| stage(args, |spec, _| provider_ocr(spec)),
        "translate-only" => |args| stage(args, |spec, python| translate::run(spec, python).map_err(|error| eprintln!("{error}")).is_ok()),
        "prewarm-domain" => |args| stage(args, |spec, _| translate::prewarm(spec)),
        "render-only" => |args| {
            stage(args, |spec, python| {
                render::phone(spec).unwrap_or_else(|| render::run(spec, python).map_err(|error| eprintln!("{error}")).is_ok())
            })
        },
        "layout-docx" => files::layout_docx,
        "page-image" => files::page_image,
        "repair-pdf" => files::repair_pdf,
        "translation-replay" => translate::replay,
        "translation-revise" => translate::revise,
        "diagnose-failure" => translate::diagnose,
        _ => return None,
    };
    let name = args[0].to_string_lossy().into_owned();
    // 嵌套很深的坏文件要的栈比主线程多
    let done = std::thread::Builder::new().stack_size(64 << 20).spawn(move || command(&args[1..])).map(|thread| thread.join());
    Some(match done {
        Ok(Ok(Some(code))) => code,
        Ok(Ok(None)) => {
            eprintln!("{name}: wrong arguments");
            ExitCode::from(2)
        }
        // 崩溃的原因已经打印了，没有归类的那一行；后端按退出码和标准错误归类
        Ok(Err(_)) => ExitCode::FAILURE,
        Err(error) => {
            eprintln!("{error}");
            ExitCode::FAILURE
        }
    })
}

/// 阶段的参数都在 spec 文件里。出错的原因由阶段自己打印，返回假。
fn stage(args: &[OsString], run: fn(&Path, Option<&Path>) -> bool) -> Option<ExitCode> {
    let (spec, python) = match args {
        [flag, spec] if flag == "--spec" => (spec, None),
        [flag, spec, other, python] if flag == "--spec" && other == "--python" => (spec, Some(Path::new(python))),
        _ => return None,
    };
    Some(if run(Path::new(spec), python) { ExitCode::SUCCESS } else { ExitCode::FAILURE })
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

/// 扫描件认编号的小模型：有扫描页要认字才加载，成不成都只试一次。
fn small_ocr() -> Result<&'static dyn OcrModel, Unavailable> {
    static MODEL: OnceLock<Result<SmallOcr, Unavailable>> = OnceLock::new();
    MODEL.get_or_init(SmallOcr::load).as_ref().map(|model| model as &dyn OcrModel).map_err(Clone::clone)
}

/// 跑成了返回真；没成时原因已经打到标准错误。
fn normalize_ocr(spec: &Path) -> bool {
    let mut worker = Worker { default_stage: "normalization", provider: "ocr", ocr_vendor: "" };
    let spec = match stage::Spec::load(spec) {
        Ok(spec) => spec,
        Err(error) => {
            eprintln!("{}", failed(error, &worker));
            return false;
        }
    };
    worker.ocr_vendor = &spec.provider;
    stage::run(&spec, &small_ocr, &say).map_err(|error| eprintln!("{}", failed(error, &worker))).is_ok()
}

fn provider_ocr(spec: &Path) -> bool {
    match Client::new() {
        Ok(client) => retainpdf_ocr::run(spec, &client, &SystemClock::default(), &small_ocr),
        Err(error) => {
            eprintln!("could not start the http client: {error}");
            false
        }
    }
}
