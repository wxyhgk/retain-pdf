//! 阶段 worker：`rust_api`、`retain-jobsd` 带着子命令再起一份自己，跑一个阶段就退出。
//!
//! 单独一个进程：取消、超时直接结束它，内存用完就还，坏文件弄崩了也碰不到后端。
//! 标准输出每行 `label: value`，由 `retainpdf-runner` 的 `stdout_parser` 读。
#![forbid(unsafe_code)]

use retainpdf_http::Client;
use retainpdf_normalize::{passes::ocr_model::no_model, stage};
use retainpdf_ocr::SystemClock;
use std::io::Write;
use std::path::Path;
use std::process::ExitCode;

/// 命令行是 worker 子命令（`<程序> normalize-ocr|provider-ocr --spec <文件>`）就跑它，返回退出码；不是就返回 `None`，照常当服务起。
pub fn run_if_requested() -> Option<ExitCode> {
    let args: Vec<_> = std::env::args_os().skip(1).collect();
    let stage: fn(&Path) -> bool = match args.first()?.to_str()? {
        "normalize-ocr" => normalize_ocr,
        "provider-ocr" => provider_ocr,
        _ => return None,
    };
    let [_, flag, spec] = &args[..] else { return Some(usage()) };
    if flag != "--spec" {
        return Some(usage());
    }
    // 嵌套很深的坏文件要的栈比主线程多
    let spec = Path::new(spec).to_owned();
    let done = std::thread::Builder::new().stack_size(64 << 20).spawn(move || stage(&spec)).map(|thread| thread.join());
    Some(match done {
        Ok(Ok(true)) => ExitCode::SUCCESS,
        // 出错、崩溃的原因已经打印了
        Ok(_) => ExitCode::FAILURE,
        Err(error) => {
            eprintln!("{error}");
            ExitCode::FAILURE
        }
    })
}

fn usage() -> ExitCode {
    eprintln!("usage: <program> <normalize-ocr|provider-ocr> --spec <file>");
    ExitCode::from(2)
}

fn say(line: &str) {
    // 后端先退出、管道断了也接着把阶段跑完
    let mut out = std::io::stdout().lock();
    let _ = writeln!(out, "{line}").and_then(|()| out.flush());
}

/// 跑成了返回真；没成时原因已经打到标准错误。
fn normalize_ocr(spec: &Path) -> bool {
    let done = stage::Spec::load(spec).and_then(|spec| stage::run(&spec, &no_model, &say));
    done.inspect_err(|error| eprintln!("{error}")).is_ok()
}

fn provider_ocr(spec: &Path) -> bool {
    match Client::new() {
        Ok(client) => retainpdf_ocr::run(spec, &client, &SystemClock::default()),
        Err(error) => {
            eprintln!("could not start the http client: {error}");
            false
        }
    }
}
