//! 打日志。后端先退出时管道会断，`println!` 这时 panic，正在收模型响应的线程就把已经付了钱的请求记成失败；这里写不出去就算了。
use crate::events::EventSink;
use crate::{Error, Result};
use retainpdf_json::{to_string, Style, Value};
use std::fs::{File, OpenOptions};
use std::io::Write;
use std::path::Path;
use std::sync::Arc;

/// 往标准输出打一行。
#[macro_export]
macro_rules! log {
    ($($part:tt)*) => { $crate::__log_line!(::std::io::stdout(), $($part)*) };
}

/// 往标准错误打一行。
#[macro_export]
macro_rules! log_error {
    ($($part:tt)*) => { $crate::__log_line!(::std::io::stderr(), $($part)*) };
}

#[doc(hidden)]
#[macro_export]
macro_rules! __log_line {
    ($out:expr, $($part:tt)*) => {{
        let line = ::std::format!("{}\n", ::std::format_args!($($part)*));
        let mut out = $out.lock();
        _ = ::std::io::Write::write_all(&mut out, line.as_bytes()).and_then(|()| ::std::io::Write::flush(&mut out));
    }};
}

/// 打出去的每一行同时抄进 `logs/<名字>.{stdout,stderr}.log`：先写日志，后端不读了也还有一份。
#[derive(Clone, Default)]
pub struct Log {
    files: Option<Arc<(File, File)>>,
}

impl Log {
    /// 只打出去，不留文件。
    pub fn new() -> Self {
        Self::default()
    }

    pub fn open(logs_dir: &Path, name: &str) -> Result<Self> {
        std::fs::create_dir_all(logs_dir).map_err(|error| Error::os(&error, logs_dir))?;
        let open = |stream: &str| {
            let path = logs_dir.join(format!("{name}.{stream}.log"));
            OpenOptions::new().append(true).create(true).open(&path).map_err(|error| Error::os(&error, &path))
        };
        let files = (open("stdout")?, open("stderr")?);
        Ok(Self { files: Some(Arc::new(files)) })
    }

    /// 标准输出的一行（几行也行）；整段一次写，几个线程同时打也不会交错。写不出去就算了。
    pub fn say(&self, text: &str) {
        let text = if text.ends_with('\n') { text.into() } else { format!("{text}\n") };
        if let Some(files) = &self.files {
            _ = (&files.0).write_all(text.as_bytes());
        }
        let mut out = std::io::stdout().lock();
        _ = out.write_all(text.as_bytes()).and_then(|()| out.flush());
    }

    /// 标准错误的一行。
    pub fn complain(&self, text: &str) {
        let text = format!("{text}\n");
        if let Some(files) = &self.files {
            _ = (&files.1).write_all(text.as_bytes());
        }
        _ = std::io::stderr().lock().write_all(text.as_bytes());
    }
}

/// 阶段事件一条一行。
impl EventSink for Log {
    fn publish(&self, record: &Value) -> Result<()> {
        self.say(&to_string(record, &Style::utf8(None)));
        Ok(())
    }
}
