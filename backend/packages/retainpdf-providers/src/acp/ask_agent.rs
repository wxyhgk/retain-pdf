//! 把后端程序当自带提问 agent（`retainpdf-ask-agent`）跑。
use std::process::ExitCode;
use std::sync::Arc;

use retainpdf_http::ModelHttp;

/// 命令行是 `<后端程序> ask-agent [summarize]` 就当提问 agent 跑，返回退出码；不是就返回 `None`，照常当服务起。
pub fn run_ask_agent_if_requested() -> Option<ExitCode> {
    let mut args = std::env::args_os().skip(1);
    (args.next()? == *super::BUILTIN_AGENT_COMMAND).then(|| ask_agent_main(args.next().is_some_and(|arg| arg == *"summarize")))
}

/// 当子进程跑：标准输入输出上说 ACP，`summarize` 是压缩一段对话；配置、密钥都在环境变量里，和以前的 `python -m retainpdf_ask_agent` 一样。
pub fn ask_agent_main(summarize: bool) -> ExitCode {
    let env = std::env::vars_os().filter_map(|(key, value)| Some((key.into_string().ok()?, value.into_string().ok()?))).collect();
    let (input, output, http) = (std::io::stdin(), std::io::stdout(), Arc::new(ModelHttp::default()));
    let done = if summarize {
        retainpdf_ask_agent::run_summarize(input, output, &env, http)
    } else {
        retainpdf_ask_agent::run(input, output, &env, http).map(|()| true)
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
