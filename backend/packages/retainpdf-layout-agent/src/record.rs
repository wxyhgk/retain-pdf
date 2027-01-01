//! 一次运行的完整记录，在工作目录外面（模型读不到、改不了）：
//!
//! - `run/events.jsonl`：按顺序的每一步：开头给模型的话、每次请求的用量、工具调用和结果、事后检查、结局；
//! - `run/model.jsonl`：模型每次请求的回复，一行一次；
//! - `run/images/`：给模型看过的每一张图；
//! - `run/versions/NNN/`：每次编译的源码；过了的有 `output.pdf`，没过的有 `error.txt`。
use std::cell::Cell;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::Instant;

use retainpdf_model_stream::stream::Event;
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_py::{round, Result};

use crate::os;

/// 密钥本来就不会进记录；服务商的报错里可能带一截，写出去之前再抹一遍。
pub fn redact(text: &str, secret: &str) -> String {
    if secret.is_empty() { text.to_owned() } else { text.replace(secret, "[已抹去]") }
}

pub struct RunLog {
    pub dir: PathBuf,
    secret: String,
    started: Instant,
    images: Cell<usize>,
}

impl RunLog {
    pub fn new(dir: &Path, secret: &str) -> Result<Self> {
        os(std::fs::create_dir_all(dir), dir)?;
        // 太短的会把正常的字也抹掉
        let secret = if secret.chars().count() >= 4 { secret.to_owned() } else { String::new() };
        Ok(Self { dir: dir.into(), secret, started: Instant::now(), images: Cell::new(0) })
    }

    pub fn redact(&self, text: &str) -> String {
        redact(text, &self.secret)
    }

    fn append(&self, name: &str, row: Value) -> Result<()> {
        let path = self.dir.join(name);
        let line = self.redact(&to_string(&row, &Style::utf8(None))) + "\n";
        let file = std::fs::OpenOptions::new().append(true).create(true).open(&path);
        os(file.and_then(|mut file| file.write_all(line.as_bytes())), &path)
    }

    pub fn event<const N: usize>(&self, kind: &str, fields: [(&str, Value); N]) -> Result<()> {
        let mut row: Object = [("at", round(self.started.elapsed().as_secs_f64(), 2).into()), ("event", Value::from(kind))].into_iter().collect();
        fields.into_iter().for_each(|(key, value)| _ = row.insert(key, value));
        self.append("events.jsonl", row.into())
    }

    pub fn model_turn(&self, events: &[Event]) -> Result<()> {
        let pair = |event: &Event| match event {
            Event::Thought(text) => array!["thought", text.as_str()],
            Event::Text(text) => array!["text", text.as_str()],
            Event::ToolCall(call) => array!["tool_call", call.clone()],
            Event::Native(native) => array!["native", native.clone()],
            Event::Usage(usage) => array!["usage", usage.clone()],
            Event::Stop(reason) => array!["stop", *reason],
        };
        self.append("model.jsonl", object! { "events" => events.iter().map(pair).collect::<Value>() })
    }

    /// 返回记录里的文件名。
    pub fn image(&self, image: &Image) -> Result<String> {
        self.images.set(self.images.get() + 1);
        let name = format!("images/{:04}.{}", self.images.get(), image.extension());
        let path = self.dir.join(&name);
        os(std::fs::create_dir_all(self.dir.join("images")).and_then(|()| std::fs::write(&path, &image.data)), &path)?;
        Ok(name)
    }
}

/// 编码好的一张图。
#[derive(Clone, Debug, PartialEq)]
pub struct Image {
    pub mime: &'static str,
    pub data: Vec<u8>,
}

impl Image {
    pub fn extension(&self) -> &'static str {
        if self.mime == "image/jpeg" { "jpg" } else { "png" }
    }
}

/// 收下一个事件；连着的文字、思考碎片并成一条。
pub fn push_merged(events: &mut Vec<Event>, event: Event) {
    match (events.last_mut(), event) {
        (Some(Event::Text(last)), Event::Text(more)) | (Some(Event::Thought(last)), Event::Thought(more)) => last.push_str(&more),
        (_, event) => events.push(event),
    }
}
