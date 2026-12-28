//! 只有阶段子命令的小程序，对照脚本用它，不用编整个后端。
use std::process::ExitCode;

fn main() -> ExitCode {
    retainpdf_worker::run_if_requested().unwrap_or(ExitCode::from(2))
}
