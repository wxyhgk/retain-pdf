//! 单独跑自带的提问 agent：`ask_agent` 是标准输入输出上的 ACP，`ask_agent summarize` 压缩一段对话。
//! 环境变量和 `python -m retainpdf_ask_agent` 一样，`retainpdf-ask-agent` 的 `tools/compare.py` 拿它和 Python 版对。
use std::io::{stdin, stdout};
use std::process::ExitCode;
use std::sync::Arc;

fn main() -> ExitCode {
    let env = std::env::vars().collect();
    let http = Arc::new(retainpdf_providers::AskHttp::default());
    let done = match std::env::args().nth(1).as_deref() {
        Some("summarize") => retainpdf_ask_agent::run_summarize(stdin(), stdout(), &env, http),
        _ => retainpdf_ask_agent::run(stdin(), stdout(), &env, http).map(|()| true),
    };
    match done {
        Ok(true) => ExitCode::SUCCESS,
        Ok(false) => ExitCode::FAILURE,
        Err(error) => {
            eprintln!("retainpdf_ask_agent: {}", error.message);
            ExitCode::from(2)
        }
    }
}
