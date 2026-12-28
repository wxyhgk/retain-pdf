//! 打出去的每一行同时抄进 `logs/provider-pipeline.{stdout,stderr}.log`：先写日志，后端不读了也还有一份。
use retainpdf_stage_base::events::EventSink;
use retainpdf_stage_base::{Error, Result};
use retainpdf_json::{to_string, Style, Value};
use std::fs::{File, OpenOptions};
use std::io::Write;
use std::path::Path;
use std::sync::Arc;

#[derive(Clone, Default)]
pub struct Log {
    files: Option<Arc<(File, File)>>,
}

impl Log {
    /// 只打出去，不留文件。
    pub fn new() -> Self {
        Self::default()
    }

    pub fn open(logs_dir: &Path) -> Result<Self> {
        std::fs::create_dir_all(logs_dir).map_err(|error| Error::os(&error, logs_dir))?;
        let open = |name: &str| {
            let path = logs_dir.join(name);
            OpenOptions::new().append(true).create(true).open(&path).map_err(|error| Error::os(&error, &path))
        };
        let files = (open("provider-pipeline.stdout.log")?, open("provider-pipeline.stderr.log")?);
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
