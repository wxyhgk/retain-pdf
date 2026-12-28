//! 手机版：把选的几页排成手机上看的单栏 PDF（渲染任务带 `params.phone`），会调模型、要花钱。
//!
//! - `phone`：整个阶段。先试模型看不看得了图，给上限、报进度、记用量，去外链，交成品，删工作目录；
//! - `agent`：重排 agent 的循环，问模型 → 跑它要的工具 → 把结果给它，直到它不再调工具；
//! - `workspace`、`tools`、`typst`、`viewer`：模型能用的五样工具，和它只能进出的那个目录；
//! - `book`：把要排的几页备进工作目录；`check`：事后查哪些块的文字没排进去；`record`：全过程的记录；
//! - `model`、`vision`：问模型，试看图。
//!
//! 给模型的话、工具说明写在 `assets/` 和 `tools`，`tools/compare.py` 拿它和以前的 Python 版对照过。
#![forbid(unsafe_code)]

mod agent;
mod book;
mod check;
mod model;
mod phone;
mod record;
mod tools;
mod typst;
mod viewer;
mod vision;
mod workspace;

pub use phone::{run, Spec, MAX_PAGES};

use retainpdf_net::Cancel;
use std::path::Path;
use std::sync::mpsc;
use std::time::Duration;

/// 工具没做成。
#[derive(Debug)]
pub(crate) enum Problem {
    /// 给模型看的：路径不对、文件不在、太大……
    Told(String),
    /// 自己坏了（Typst 起不来、磁盘满），整个任务失败。
    Broken(retainpdf_py::Error),
}

impl<E: Into<retainpdf_py::Error>> From<E> for Problem {
    fn from(error: E) -> Self {
        Self::Broken(error.into())
    }
}

pub(crate) fn told<T>(message: impl Into<String>) -> Result<T, Problem> {
    Err(Problem::Told(message.into()))
}

/// 系统调用的结果，出错时带上文件名。
pub(crate) fn os<T>(result: std::io::Result<T>, path: &Path) -> retainpdf_py::Result<T> {
    result.map_err(|error| retainpdf_py::Error::os(&error, path))
}

/// 到点就叫停；丢掉它就不叫了。
pub(crate) struct Timer(#[allow(dead_code)] mpsc::Sender<()>);

impl Timer {
    pub fn start(seconds: f64, cancel: &Cancel) -> Self {
        let (stop, stopped) = mpsc::channel();
        let cancel = cancel.clone();
        std::thread::spawn(move || {
            if stopped.recv_timeout(Duration::try_from_secs_f64(seconds).unwrap_or_default()) == Err(mpsc::RecvTimeoutError::Timeout) {
                cancel.set();
            }
        });
        Self(stop)
    }
}

#[cfg(test)]
mod tests {
    use crate::typst::{find, Typst};
    use std::path::PathBuf;

    pub fn temp_dir(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("retainpdf-layout-test-{name}-{}", retainpdf_model_wire::random_hex()));
        std::fs::create_dir_all(&dir).unwrap();
        dir.canonicalize().unwrap()
    }

    /// 本机没装 typst 就没有，用到它的测试跳过。
    pub fn typst() -> Option<Typst> {
        let binary = find().ok()?;
        Some(Typst { binary, font_dirs: retainpdf_render::engine::font_dirs(), limits: Default::default() })
    }
}
