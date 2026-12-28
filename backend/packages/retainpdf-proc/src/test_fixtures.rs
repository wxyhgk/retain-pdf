//! 测试要一个真的子进程、几行 shell 又写不出来时，让测试程序自己当它：`test_program` 起，那条测试里先看
//! `is_test_program`，是就干活、用 `std::process::exit` 退出，不是就什么都不做。
use std::fs::File;
use std::os::unix::process::CommandExt;
use std::process::{Command, Stdio};

const PROGRAM: &str = "RETAINPDF_TEST_PROGRAM";

/// 程序和参数。`module` 传 `module_path!()`，`test` 是那条测试的名字。
pub fn test_program(module: &str, test: &str) -> (String, Vec<String>) {
    let (_, module) = module.split_once("::").expect("测试在模块里");
    let program = std::env::current_exe().unwrap().to_string_lossy().into_owned();
    ("sh".into(), vec!["-c".into(), script(&format!("{module}::{test}")), program])
}

fn script(name: &str) -> String {
    // 测试框架自己往标准输出打字，挪到 3 号
    format!("{PROGRAM}='{name}' exec \"$0\" --exact '{name}' --nocapture 3>&1 1>/dev/null")
}

pub fn is_test_program(test: &str) -> bool {
    std::env::var(PROGRAM).is_ok_and(|name| name.rsplit("::").next() == Some(test))
}

/// 起它的人看到的标准输出。
pub fn program_stdout() -> File {
    File::options().write(true).open("/dev/fd/3").unwrap()
}

/// 再起一份自己，自立进程组，`setup` 是起之前先跑的 shell。要让人从环境里认出来的子孙用它：
/// macOS 上看不到系统自带程序（`sleep`、`cat`）的环境。
pub fn another_self(setup: &str) -> Command {
    let mut command = own_group(&format!("{setup}; {}", script(&std::env::var(PROGRAM).unwrap())));
    command.arg(std::env::current_exe().unwrap());
    command
}

/// 自立进程组的一行 shell，没拿着标准输出。
pub fn own_group(script: &str) -> Command {
    let mut command = Command::new("sh");
    command.args(["-c", &format!("exec 3>&-; {script}")]).process_group(0).stdin(Stdio::null()).stdout(Stdio::null());
    command
}
