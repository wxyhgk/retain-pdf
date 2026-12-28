//! 从 Python 的 `backend/translation-agent/tests` 搬来的断言。整本书两边逐字节对照见 `tools/compare.py`。
use crate::checks::check_block;
use crate::contract::{BlockInput, Group, Issue, PageInput};
use crate::{Agent, Options, Result};
use retainpdf_json::{array, object, Value};
use std::sync::Mutex;

mod book;
mod http;
mod memory;
mod pieces;
mod prompts;
mod review;

fn block(id: &str, class: &str, text: &str) -> BlockInput {
    BlockInput { id: id.into(), class: class.into(), text: text.into(), translate: true, ..BlockInput::default() }
}

fn grouped(id: &str, group: &str, index: i64, text: &str) -> BlockInput {
    BlockInput { group: Some(Group { id: group.into(), index, of: 2 }), ..block(id, "paragraph", text) }
}

fn page(label: &str, blocks: Vec<BlockInput>) -> PageInput {
    PageInput { label: label.into(), blocks, ..PageInput::default() }
}

fn codes(issues: &[Issue]) -> Vec<&str> {
    issues.iter().map(|issue| &*issue.code).collect()
}

fn problems(source: &str, translation: &str) -> Vec<String> {
    codes(&check_block(source, Some(translation))).into_iter().map(str::to_owned).collect()
}

fn usage() -> Value {
    object! { "input_tokens" => 10, "output_tokens" => 5 }
}

/// 交回纯文本。
fn says(text: &str) -> Value {
    object! { "content" => array![object! { "type" => "text", "text" => text }], "usage" => usage() }
}

/// 调工具交回。
fn submits(tool: &str, input: Value) -> Value {
    object! { "content" => array![object! { "type" => "tool_use", "name" => tool, "input" => input }], "usage" => usage() }
}

/// 按顺序交回写好的回答，记下收到的请求。
struct Script {
    answers: Mutex<std::collections::VecDeque<Result<Value>>>,
    sent: Mutex<Vec<Value>>,
}

impl Script {
    fn new(answers: impl IntoIterator<Item = Result<Value>>) -> Self {
        Self { answers: Mutex::new(answers.into_iter().collect()), sent: Mutex::default() }
    }

    fn agent(&self) -> Agent<'_> {
        Agent::new(Options {
            model: "fake".into(),
            reviewer_model: None,
            send: Box::new(|body| {
                self.sent.lock().unwrap().push(body.clone());
                self.answers.lock().unwrap().pop_front().expect("没有准备这么多回答")
            }),
            cache_dir: None,
            effort: None,
            instructions: String::new(),
        })
    }

    fn sent(&self) -> Vec<Value> {
        self.sent.lock().unwrap().clone()
    }

    /// 第几次请求里的用户消息（JSON）。
    fn payload(&self, index: usize) -> Value {
        retainpdf_json::parse(self.sent()[index]["messages"][0]["content"].as_str().unwrap()).unwrap()
    }
}

/// 用完就删的目录。
struct TempDir(std::path::PathBuf);

impl TempDir {
    fn new(name: &str) -> Self {
        let dir = std::env::temp_dir().join(format!("retainpdf-translation-agent-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        Self(dir)
    }
}

impl Drop for TempDir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}
