//! 单独跑自带的提问 agent：`ask_agent` 是标准输入输出上的 ACP，`ask_agent summarize` 压缩一段对话。
//! `retainpdf-ask-agent` 的 `tools/compare.py` 拿它和 Python 版对。
fn main() -> std::process::ExitCode {
    retainpdf_providers::ask_agent_main(std::env::args().nth(1).as_deref() == Some("summarize"))
}
