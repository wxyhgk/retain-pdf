//! 跑一个外部命令，收下它打印的，到时间就结束它。
use crate::{Error, Result};
use retainpdf_stage_base::error::ErrorInfo;
use std::collections::HashMap;
use std::io::Read;
use std::path::Path;
use std::process::{Command, ExitStatus, Stdio};
use std::sync::mpsc::{channel, Sender};
use std::sync::{Arc, Mutex, PoisonError};
use std::time::{Duration, Instant};

pub struct Finished {
    /// 退出码，被信号结束的是负的信号编号；`None` 是超时结束了它。
    pub code: Option<i32>,
    pub stdout: Vec<u8>,
    pub stderr: Vec<u8>,
}

fn collect(mut pipe: impl Read + Send + 'static, done: Sender<()>) -> Arc<Mutex<Vec<u8>>> {
    let all = Arc::new(Mutex::new(Vec::new()));
    let out = all.clone();
    std::thread::spawn(move || {
        let mut buffer = [0; 1 << 16];
        while let Ok(count @ 1..) = pipe.read(&mut buffer) {
            out.lock().unwrap_or_else(PoisonError::into_inner).extend_from_slice(&buffer[..count]);
        }
        _ = done.send(());
    });
    all
}

fn exit_code(status: ExitStatus) -> i32 {
    #[cfg(unix)]
    if let Some(signal) = std::os::unix::process::ExitStatusExt::signal(&status) {
        return -signal;
    }
    status.code().unwrap_or(-1)
}

/// 等它退出、并且两个管道都关上：它起的子进程还拿着管道也算没完。
pub fn run(command: &[String], cwd: &Path, env: &HashMap<&str, String>, timeout: f64) -> Result<Finished> {
    let program = command.first().map(String::as_str).unwrap_or_default();
    let failed = |error: std::io::Error| -> Error { ErrorInfo::os(&error, Path::new(program)).into() };
    let mut child = Command::new(program)
        .args(&command[1..])
        .current_dir(cwd)
        .envs(env)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(failed)?;
    let (sender, closed) = channel();
    let (Some(stdout), Some(stderr)) = (child.stdout.take(), child.stderr.take()) else {
        return Err(failed(std::io::ErrorKind::BrokenPipe.into()));
    };
    let (stdout, stderr) = (collect(stdout, sender.clone()), collect(stderr, sender));
    let deadline = Duration::try_from_secs_f64(timeout).ok().and_then(|timeout| Instant::now().checked_add(timeout));
    let left = || deadline.map_or(Duration::from_secs(3600), |at| at.saturating_duration_since(Instant::now()));
    let mut pipes = 2;
    let code = loop {
        if pipes == 0 {
            if let Some(status) = child.try_wait().map_err(failed)? {
                break Some(exit_code(status));
            }
            std::thread::sleep(left().min(Duration::from_millis(10)));
        } else if closed.recv_timeout(left()).is_ok() {
            pipes -= 1;
        }
        if left().is_zero() {
            _ = child.kill();
            _ = child.wait();
            break None;
        }
    };
    let take = |all: Arc<Mutex<Vec<u8>>>| std::mem::take(&mut *all.lock().unwrap_or_else(PoisonError::into_inner));
    Ok(Finished { code, stdout: take(stdout), stderr: take(stderr) })
}

/// 命令打印的文字；换行统一成 `\n`。
pub fn text(output: &[u8]) -> String {
    String::from_utf8_lossy(output).replace("\r\n", "\n").replace('\r', "\n")
}
