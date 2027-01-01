//! 重排 agent 的循环：问模型 → 跑它要的工具 → 把结果给它，直到它不再调工具。
//!
//! 排成什么样由一段任务文字说，怎么排由模型决定；这里不挑页、不打分、不选版本、不改稿。管的只有：
//!
//! - 上限（[`Limits`]）：防失控用，放得宽。到了就交出最后一个编译通过的版本，说明是哪个上限；
//! - 模型说完了以后查一次事实：`main.typ` 能不能编译、哪些块的文字没找到，告诉它一次，补不补它定；
//! - 请求失败重试几次；记录全过程（`record`）。
use std::path::PathBuf;
use std::time::{Duration, Instant};

use retainpdf_model_stream::stream::Event;
use retainpdf_json::{object, parse, Object, Value};
use retainpdf_model_wire::base64;
use retainpdf_net::Cancel;
use retainpdf_py::{general, is_int, round, str_or_empty, strip};

use crate::check::{describe, missing_blocks, Block, Missing};
use crate::model::{Ask, ModelError};
use crate::record::push_merged;
use crate::tools::{ToolBox, Version, MAIN, SPECS};
use crate::{viewer, Problem, Timer};

/// 能重试的错误隔多久再发。
pub const RETRY_SECONDS: [u64; 3] = [2, 10, 30];
const SYSTEM: &str = include_str!("../assets/layout_system.txt");
const TRUNCATED: &str = "你上一条回答到了单次长度上限，被截断了。接着做；长文件分几次写。";

/// `tokens` 是各次请求输入加输出的总和，缓存命中的也算在内。
#[derive(Clone, Copy, Debug)]
pub struct Limits {
    pub requests: i64,
    pub tokens: i64,
    pub seconds: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Status {
    /// 模型说完了。
    Done,
    /// 到了上限。
    Limit,
    /// 模型请求失败。
    Error,
    /// 模型拒绝。
    Refused,
}

impl Status {
    pub fn name(self) -> &'static str {
        match self {
            Self::Done => "done",
            Self::Limit => "limit",
            Self::Error => "error",
            Self::Refused => "refused",
        }
    }
}

pub struct RunResult {
    pub status: Status,
    pub note: String,
    /// 交出来的那一版：第几次编译的、PDF 在哪；一版都没编译过是 `None`。
    pub version: Option<(i64, PathBuf)>,
    pub message: String,
    pub requests: i64,
    pub tool_calls: i64,
    pub usage: Object,
    pub missing: Vec<Missing>,
    pub seconds: f64,
    /// 模型请求失败时的原因，文字没抹过密钥。
    pub error: Option<ModelError>,
}

/// 停下来的原因。
enum Stop {
    Early(Status, String, Option<ModelError>),
    /// 自己坏了，整个任务失败。
    Broken(retainpdf_py::Error),
}

impl<E: Into<retainpdf_py::Error>> From<E> for Stop {
    fn from(error: E) -> Self {
        Self::Broken(error.into())
    }
}

/// 模型的一轮回答。
struct Turn {
    text: String,
    /// `{"id", "name", "arguments"}`
    calls: Vec<Value>,
    native: Value,
    stop: &'static str,
}

pub struct LayoutAgent<'a> {
    model: &'a dyn Ask,
    toolbox: ToolBox<'a>,
    blocks: Vec<Block>,
    limits: Limits,
    cancel: Cancel,
    started: Instant,
    has_told_missing: bool,
    /// 说过编译不过的那份源码。
    told_broken: String,
    requests: i64,
    tool_calls: i64,
    usage: Object,
}

/// 模型给的参数可能是一段 JSON 文字。
fn arguments_of(value: &Value) -> Value {
    value.as_str().and_then(|text| parse(text).ok()).unwrap_or_else(|| value.clone())
}

fn joined(notes: [&str; 2]) -> String {
    notes.into_iter().filter(|note| !note.is_empty()).collect::<Vec<_>>().join("；")
}

fn ids(missing: &[Missing]) -> Value {
    missing.iter().map(|item| item.block.id.as_str()).collect()
}

/// 编译、看图里「给模型看的」问题走不到这里来。
fn broken(problem: Problem) -> retainpdf_py::Error {
    match problem {
        Problem::Told(message) => retainpdf_py::Error::runtime(message),
        Problem::Broken(error) => error,
    }
}

impl<'a> LayoutAgent<'a> {
    pub fn new(model: &'a dyn Ask, toolbox: ToolBox<'a>, blocks: Vec<Block>, limits: Limits) -> Self {
        Self {
            model,
            toolbox,
            blocks,
            limits,
            cancel: Cancel::new(),
            started: Instant::now(),
            has_told_missing: false,
            told_broken: String::new(),
            requests: 0,
            tool_calls: 0,
            usage: Object::new(),
        }
    }

    pub fn redact(&self, text: &str) -> String {
        self.toolbox.log.redact(text)
    }

    pub fn run(&mut self, task: &str) -> retainpdf_py::Result<RunResult> {
        self.started = Instant::now();
        let timer = Timer::start(self.limits.seconds, &self.cancel);
        let (status, note, message, error) = match self.work(task) {
            Ok(message) => (Status::Done, String::new(), message, None),
            Err(Stop::Early(status, note, error)) => (status, note, String::new(), error),
            Err(Stop::Broken(error)) => return Err(error),
        };
        drop(timer);
        self.finish(status, note, message, error)
    }

    // ── 循环 ──

    fn work(&mut self, task: &str) -> Result<String, Stop> {
        let opening = format!(
            "## 任务\n\n{}\n\n## 工作目录\n\n{}\n\n（这次最多 {} 次请求、{} 分钟。）",
            strip(task),
            self.toolbox.workspace.list(&"".into()).map_err(broken)?,
            self.limits.requests,
            general(self.limits.seconds / 60.0)
        );
        let mut messages = vec![
            object! { "role" => "system", "content" => strip(SYSTEM) },
            object! { "role" => "user", "content" => opening },
        ];
        let limits =
            object! { "requests" => self.limits.requests, "tokens" => self.limits.tokens, "seconds" => self.limits.seconds };
        let tools = SPECS.iter().map(|spec| spec["name"].clone()).collect();
        self.toolbox.log.event("start", [("limits", limits), ("messages", messages.clone().into()), ("tools", tools)])?;
        loop {
            let Turn { text, calls, native, stop } = self.ask(&messages)?;
            if !text.is_empty() || !calls.is_empty() {
                let mut message = object! { "role" => "assistant", "content" => text.as_str(), "native" => native };
                if let (false, Some(message)) = (calls.is_empty(), message.as_object_mut()) {
                    message.insert("tool_calls", calls.clone());
                }
                messages.push(message);
            }
            if !calls.is_empty() {
                for call in &calls {
                    messages.push(self.call(call)?);
                }
                continue;
            }
            let follow_up = match stop {
                "refusal" => return Err(Stop::Early(Status::Refused, "模型拒绝继续".into(), None)),
                "max_tokens" => TRUNCATED.to_owned(),
                _ => self.review()?,
            };
            if follow_up.is_empty() {
                return Ok(text);
            }
            self.toolbox.log.event("harness", [("text", follow_up.as_str().into())])?;
            messages.push(object! { "role" => "user", "content" => follow_up });
        }
    }

    fn check_limits(&self) -> Result<(), Stop> {
        let Limits { requests, tokens, seconds } = self.limits;
        let count = |key: &str| self.usage.get(key).and_then(Value::as_i64).unwrap_or(0);
        let used = count("input_tokens") + count("output_tokens");
        let note = if self.cancel.is_set() || self.started.elapsed().as_secs_f64() >= seconds {
            format!("到了时间上限（{} 秒）", general(seconds))
        } else if self.requests >= requests {
            format!("到了请求次数上限（{requests} 次）")
        } else if used >= tokens {
            format!("到了 token 上限（用了 {used}，上限 {tokens}）")
        } else {
            return Ok(());
        };
        Err(Stop::Early(Status::Limit, note, None))
    }

    /// 问一次模型。能重试的错误等一会儿再发，每次都算请求次数。
    fn ask(&mut self, messages: &[Value]) -> Result<Turn, Stop> {
        let mut waits = RETRY_SECONDS.into_iter();
        let events = loop {
            self.check_limits()?;
            self.requests += 1;
            let mut events = Vec::new();
            let Err(error) = self.model.ask(messages, &self.cancel, &SPECS, &mut |event| push_merged(&mut events, event)) else {
                break events;
            };
            // 服务商的报错里可能带着密钥
            let problem = self.redact(&if error.is_retryable { error.message.clone() } else { format!("{}: {}", error.kind, error.message) });
            let request = ("request", Value::from(self.requests));
            if !error.is_retryable {
                // Key 不对、上下文太长……重发没用，交出已有的
                self.toolbox.log.event("model_error", [request, ("error", problem.as_str().into())])?;
                return Err(Stop::Early(Status::Error, format!("模型请求失败：{problem}"), Some(error)));
            }
            let wait = waits.next();
            let retry_in = wait.map(|seconds| seconds as f64);
            self.toolbox.log.event("model_error", [request, ("error", problem.as_str().into()), ("retry_in", retry_in.into())])?;
            let Some(wait) = wait else {
                let note = format!("模型请求失败，重试 {} 次都不行：{problem}", RETRY_SECONDS.len());
                return Err(Stop::Early(Status::Error, note, Some(error)));
            };
            std::thread::sleep(Duration::from_secs(wait));
        };
        self.toolbox.log.model_turn(&events)?;
        let mut turn = Turn { text: String::new(), calls: Vec::new(), native: Value::Null, stop: "end_turn" };
        let (mut thought, mut usage) = (String::new(), Object::new());
        for event in events {
            match event {
                Event::Thought(more) => thought.push_str(&more),
                Event::Text(more) => turn.text.push_str(&more),
                Event::ToolCall(call) => turn.calls.push(object! {
                    "id" => call["id"].clone(),
                    "name" => str_or_empty(&call["name"]).as_ref(),
                    "arguments" => arguments_of(&call["arguments"]),
                }),
                Event::Native(native) if turn.native.is_null() => turn.native = native,
                Event::Native(_) => {}
                Event::Usage(more) => {
                    more.into_iter().filter(|(_, count)| is_int(count)).for_each(|(key, count)| _ = usage.insert(key, count));
                }
                Event::Stop(reason) => turn.stop = reason,
            }
        }
        for (key, count) in usage.iter() {
            let before = self.usage.get(key).and_then(Value::as_i64).unwrap_or(0);
            self.usage.insert(key.to_owned(), before.saturating_add(count.as_i64().unwrap_or(0)));
        }
        self.toolbox.log.event(
            "model",
            [
                ("request", self.requests.into()),
                ("text", turn.text.as_str().into()),
                ("thought", thought.into()),
                ("tool_calls", turn.calls.iter().map(|call| call["name"].clone()).collect()),
                ("usage", usage.into()),
                ("stop", turn.stop.into()),
            ],
        )?;
        if self.cancel.is_set() {
            // 流到一半到点了：这一轮不完整，不往下做
            self.check_limits()?;
        }
        Ok(turn)
    }

    fn call(&mut self, call: &Value) -> Result<Value, Stop> {
        if self.cancel.is_set() {
            self.check_limits()?;
        }
        self.tool_calls += 1;
        let (name, arguments) = (&call["name"], &call["arguments"]);
        let result = self.toolbox.run(name.as_str().unwrap_or_default(), arguments)?;
        let log = &self.toolbox.log;
        let files = result.images.iter().map(|image| log.image(image)).collect::<Result<Vec<_>, _>>()?;
        log.event(
            "tool",
            [
                ("name", name.clone()),
                ("arguments", arguments.clone()),
                ("result", result.text.as_str().into()),
                ("is_error", result.is_error.into()),
                ("images", files.into()),
            ],
        )?;
        let images: Value =
            result.images.iter().map(|image| object! { "mime_type" => image.mime, "data" => base64(&image.data) }).collect();
        Ok(object! {
            "role" => "tool",
            "tool_call_id" => call["id"].clone(),
            "name" => name.clone(),
            "content" => result.text,
            "images" => images,
            "is_error" => result.is_error,
        })
    }

    // ── 事后检查 ──

    /// 模型说完了：查两件事实，有话说就返回给它的一句（各说一次），没有就是空的。
    fn review(&mut self) -> retainpdf_py::Result<String> {
        let version = self.toolbox.compile_main().map_err(broken)?;
        if !version.error.is_empty() {
            if self.told_broken == version.digest {
                // 说过了、它没再改：交出最后一个能编译的
                return Ok(String::new());
            }
            self.told_broken = version.digest.clone();
            return Ok(format!("现在的 {MAIN} 编译不过，成品出不来：\n{}", version.error));
        }
        if self.has_told_missing {
            return Ok(String::new());
        }
        let missing = self.missing(&version)?;
        self.toolbox.log.event("check", [("version", version.number.into()), ("missing", ids(&missing))])?;
        if missing.is_empty() {
            return Ok(String::new());
        }
        self.has_told_missing = true;
        Ok(format!(
            "检查了一遍成品 PDF 里的文字（只查文字在不在，不评判排版，也查不了公式和图；以图片放进去的表格也会列在这里）。\
             这些块的文字没找到：\n{}\n\
             真漏了的补上。有意不放的、换了写法的、用图代替的都不算漏，不用为了这份清单改排版。这份清单只给这一次。\
             最后的说明讲整份成品，不要只讲这一步。",
            describe(&missing)
        ))
    }

    fn missing(&self, version: &Version) -> retainpdf_py::Result<Vec<Missing>> {
        missing_blocks(&self.blocks, &viewer::text(&version.pdf)?)
    }

    fn finish(&mut self, status: Status, mut note: String, message: String, error: Option<ModelError>) -> retainpdf_py::Result<RunResult> {
        let mut good = self.toolbox.last_good().map_err(broken)?;
        if good.is_none() && self.toolbox.workspace.root.join(MAIN).is_file() {
            // 一次都没 render 过就停了：不花钱，试一下
            self.toolbox.compile_main().map_err(broken)?;
            good = self.toolbox.last_good().map_err(broken)?;
        }
        match &good {
            None => note = joined([&note, "没有一版编译通过，没有成品"]),
            Some((version, true)) => {
                let late = format!("之后的改动没有编译通过或没看过，交的是第 {} 次编译的那一版", version.number);
                note = joined([&note, &late]);
            }
            Some(_) => {}
        }
        let missing = good.as_ref().map_or(Ok(Vec::new()), |(version, _)| self.missing(version))?;
        let result = RunResult {
            status,
            note,
            version: good.map(|(version, _)| (version.number, version.pdf.clone())),
            message,
            requests: self.requests,
            tool_calls: self.tool_calls,
            usage: self.usage.clone(),
            missing,
            seconds: round(self.started.elapsed().as_secs_f64(), 1),
            error,
        };
        self.toolbox.log.event(
            "end",
            [
                ("status", status.name().into()),
                ("note", result.note.as_str().into()),
                ("version", result.version.as_ref().map(|(number, _)| *number).into()),
                ("requests", result.requests.into()),
                ("tool_calls", result.tool_calls.into()),
                ("usage", result.usage.clone().into()),
                ("missing", ids(&result.missing)),
                ("seconds", result.seconds.into()),
            ],
        )?;
        Ok(result)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::record::RunLog;
    use crate::tests::{temp_dir, typst};
    use crate::workspace::Workspace;
    use std::cell::RefCell;

    const LIMITS: Limits = Limits { requests: 20, tokens: 1_000_000, seconds: 100.0 };
    const GOOD: &str = "#set page(width: 200pt, height: 200pt)\n第一段的译文在这里";

    /// 照剧本回答，记下每次收到的消息。
    struct Script(RefCell<Vec<Vec<Event>>>, RefCell<Vec<Value>>);

    impl Ask for Script {
        fn ask(&self, messages: &[Value], _: &Cancel, tools: &[Value], emit: &mut dyn FnMut(Event)) -> Result<(), ModelError> {
            assert_eq!(tools.len(), 5);
            self.1.borrow_mut().push(messages.last().unwrap().clone());
            let mut turns = self.0.borrow_mut();
            if turns.is_empty() {
                return Err(ModelError { kind: "RuntimeError", message: "剧本完了 sk-secret".into(), ..ModelError::default() });
            }
            turns.remove(0).into_iter().for_each(&mut *emit);
            emit(Event::Usage([("input_tokens", 100), ("output_tokens", 10)].into_iter().collect()));
            Ok(())
        }
    }

    fn call(name: &str, arguments: Value) -> Event {
        Event::ToolCall(object! { "id" => "c1", "name" => name, "arguments" => arguments })
    }

    fn write(content: &str) -> Event {
        call("write_file", object! { "path" => MAIN, "content" => content })
    }

    fn says(text: &str) -> Vec<Event> {
        vec![Event::Text(text.into())]
    }

    /// 结局、每次最后一条消息的内容、记录。
    fn run(turns: Vec<Vec<Event>>, limits: Limits) -> Option<(RunResult, Vec<String>, String)> {
        let typst = typst()?;
        let dir = temp_dir("agent");
        std::fs::create_dir(dir.join("workspace")).unwrap();
        let log = RunLog::new(&dir.join("run"), "sk-secret").unwrap();
        let toolbox = ToolBox::new(Workspace::new(&dir.join("workspace")).unwrap(), typst, log, &|_| {});
        let block = |id: &str, text: &str| Block { id: id.into(), page: 1, kind: "body".into(), text: text.into() };
        let blocks = vec![block("p001-b001", "第一段的译文在这里"), block("p001-b002", "第二段讲的是另外一件事")];
        let script = Script(RefCell::new(turns), RefCell::default());
        let result = LayoutAgent::new(&script, toolbox, blocks, limits).run("排一下").unwrap();
        let events = std::fs::read_to_string(dir.join("run/events.jsonl")).unwrap();
        std::fs::remove_dir_all(dir).unwrap();
        let heard = script.1.into_inner().iter().map(|message| message["content"].as_str().unwrap().to_owned()).collect();
        Some((result, heard, events))
    }

    #[test]
    fn what_is_missing_is_told_once() {
        let turns = vec![vec![write(GOOD)], says("好了"), says("故意没放")];
        let Some((result, heard, events)) = run(turns, LIMITS) else { return };
        assert!(heard[0].starts_with("## 任务\n\n排一下\n\n## 工作目录\n\n（空）\n\n（这次最多 20 次请求、1.66667 分钟。）"));
        assert_eq!(heard[1], "写好了：main.typ。");
        assert!(heard[2].contains("- p001-b002（第 1 页，body，找到 0%）：第二段") && !heard[2].contains("b001"), "{}", heard[2]);
        assert_eq!((result.status, &*result.message, &*result.note, result.requests, result.tool_calls), (Status::Done, "故意没放", "", 3, 1));
        assert_eq!((result.version.unwrap().0, result.missing.len()), (1, 1));
        assert_eq!(result.usage.get("input_tokens").unwrap().as_i64(), Some(300));
        assert_eq!(events.lines().last().map(|line| line.contains("\"event\": \"end\", \"status\": \"done\"")), Some(true));
    }

    #[test]
    fn a_broken_source_is_told_once_and_the_last_good_version_is_kept() {
        let turns = vec![vec![write(GOOD), call("render", "{\"path\": \"main.typ\", \"pages\": []}".into())], vec![write("#let")], says("好了"), says("不改了")];
        let Some((result, heard, _)) = run(turns, LIMITS) else { return };
        assert!(heard[1].starts_with("编译通过。"));
        assert!(heard[3].starts_with("现在的 main.typ 编译不过，成品出不来：\n"));
        assert_eq!(result.note, "之后的改动没有编译通过或没看过，交的是第 1 次编译的那一版");
        assert_eq!((result.status, result.version.unwrap().0), (Status::Done, 1));
    }

    #[test]
    fn limits_and_errors_hand_over_what_there_is() {
        let Some((result, ..)) = run(vec![vec![write(GOOD)]; 3], Limits { requests: 2, ..LIMITS }) else { return };
        assert_eq!((result.status, &*result.note, result.version.is_some()), (Status::Limit, "到了请求次数上限（2 次）", true));
        let (result, ..) = run(vec![vec![write("#let")]; 3], Limits { tokens: 150, ..LIMITS }).unwrap();
        assert_eq!(result.note, "到了 token 上限（用了 220，上限 150）；没有一版编译通过，没有成品");
        let (result, ..) = run(vec![], Limits { seconds: 0.0, ..LIMITS }).unwrap();
        assert_eq!((result.requests, &*result.note), (0, "到了时间上限（0 秒）；没有一版编译通过，没有成品"));

        let (result, _, events) = run(vec![vec![write(GOOD)]], LIMITS).unwrap();
        assert_eq!((result.status, &*result.note), (Status::Error, "模型请求失败：RuntimeError: 剧本完了 [已抹去]"));
        assert!(result.error.unwrap().message.contains("sk-secret") && !events.contains("sk-secret"));

        let (result, ..) = run(vec![vec![Event::Stop("refusal")]], LIMITS).unwrap();
        assert_eq!(result.status, Status::Refused);
        let (_, heard, _) = run(vec![vec![Event::Stop("max_tokens")], vec![write(GOOD)]], LIMITS).unwrap();
        assert_eq!(heard[1], TRUNCATED);
    }
}
