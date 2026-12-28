//! 测试用的假 ACP agent：真子进程（`test_program` 起的测试程序自己），走标准输入输出。不联网、不调模型。
//! rust_api 的测试也用它（`api_tests/ask_sessions.rs`）。
//!
//! 剧本由提示词的最后一行选（`say`、`tools`、`stubborn`……，后面可以带参数），或者环境变量 `FAKE`（握手阶段的毛病，逗号隔开）。
//! `FAKE_LOG` 指一个文件：收到的每条消息记一行，测试据此核对 agent 到底听到了什么。
use std::collections::HashMap;
use std::fs::File;
use std::io::{BufRead, Write};
use std::path::PathBuf;
use std::process::{exit, Child, Stdio};
use std::sync::{Arc, Condvar, Mutex};
use std::thread::sleep;
use std::time::Duration;

use retainpdf_proc::test_fixtures::{another_self, own_group, program_stdout};
use serde_json::{json, Map, Value};

/// `family` 起的孙进程：说一声起来了，然后睡着。
const GRANDCHILD: &str = "FAKE_GRANDCHILD";

struct Agent {
    fake: HashMap<String, String>,
    log: Option<PathBuf>,
    /// 「agent 那边存着的会话」：一个目录，一个会话一个文件。
    state: Option<PathBuf>,
    out: Mutex<File>,
    answers: Mutex<HashMap<String, Value>>,
    answered: Condvar,
    is_cancelled: Mutex<bool>,
    cancelled: Condvar,
    turn: Mutex<u32>,
    /// 一起来就有的帮手（像 MCP 服务），自立进程组；拿着它的标准输入，假 agent 没了它也走（测试结束时不会等收尾）。
    helper: Child,
}

fn wait(seconds: f64) {
    sleep(Duration::from_secs_f64(seconds));
}

fn options(level: &str) -> Value {
    json!([
        {"id": "model", "name": "Model", "category": "model", "type": "select", "currentValue": "m1", "options": [{"value": "m1", "name": "M1"}]},
        {"id": "thought_level", "name": "Thinking", "category": "thought_level", "type": "select", "currentValue": level,
         "options": [{"value": "low", "name": "Low"}, {"value": "high", "name": "High"}]},
    ])
}

impl Agent {
    fn has(&self, flag: &str) -> bool {
        self.fake.contains_key(flag)
    }

    fn raw(&self, data: &[u8]) {
        _ = self.out.lock().unwrap().write_all(data);
    }

    fn send(&self, message: Value) {
        let mut whole = json!({"jsonrpc": "2.0"});
        whole.as_object_mut().unwrap().extend(message.as_object().unwrap().clone());
        self.raw(format!("{whole}\n").as_bytes());
    }

    fn reply(&self, id: &Value, result: Value) {
        self.send(json!({"id": id, "result": result}));
    }

    fn refuse(&self, id: &Value, code: i64, message: &str) {
        self.send(json!({"id": id, "error": {"code": code, "message": message}}));
    }

    fn update(&self, session: &str, what: &str, fields: Value) {
        let mut update = json!({"sessionUpdate": what});
        update.as_object_mut().unwrap().extend(fields.as_object().unwrap().clone());
        self.send(json!({"method": "session/update", "params": {"sessionId": session, "update": update}}));
    }

    fn say(&self, session: &str, kind: &str, text: &str) {
        self.update(session, kind, json!({"content": {"type": "text", "text": text}}));
    }

    fn text(&self, session: &str, text: &str) {
        self.say(session, "agent_message_chunk", text);
    }

    /// 问客户端，等回答。
    fn ask(&self, method: &str, params: Value, key: &str) -> Value {
        self.send(json!({"id": key, "method": method, "params": params}));
        let answers = self.answers.lock().unwrap();
        self.answered.wait_while(answers, |answers| !answers.contains_key(key)).unwrap().remove(key).unwrap()
    }

    fn permission(&self, session: &str, key: &str, tool: &str) -> Value {
        let params = json!({
            "sessionId": session, "toolCall": {"toolCallId": tool, "title": "删掉文件", "kind": "delete", "status": "pending"},
            "options": [{"optionId": "yes", "name": "允许", "kind": "allow_once"}, {"optionId": "no", "name": "拒绝", "kind": "reject_once"}],
        });
        self.ask("session/request_permission", params, key)
    }

    fn is_cancelled(&self) -> bool {
        *self.is_cancelled.lock().unwrap()
    }

    fn wait_for_cancel(&self) {
        drop(self.cancelled.wait_while(self.is_cancelled.lock().unwrap(), |is_cancelled| !*is_cancelled).unwrap());
    }

    fn note(&self, line: &str) {
        if let Some(log) = &self.log {
            append(log, line);
        }
    }

    fn run_prompt(self: Arc<Self>, id: Value, params: Value) {
        let turn = {
            let mut turn = self.turn.lock().unwrap();
            *turn += 1;
            *turn
        };
        let session = params["sessionId"].as_str().unwrap();
        let blocks = params["prompt"].as_array().unwrap();
        let script = blocks.last().unwrap()["text"].as_str().and_then(|text| text.trim().lines().last()).unwrap_or("say");
        let (name, argument) = script.split_once(' ').unwrap_or((script, ""));
        let mut result = json!({"stopReason": "end_turn"});
        if let Some(state) = &self.state {
            append(&state.join(session), script);
        }
        let update = |what: &str, fields: Value| self.update(session, what, fields);
        let text = |value: &str| self.text(session, value);
        match name.trim_start_matches('/') {
            "say" => {
                ["你", "好", "，世界🙂"].into_iter().for_each(text);
                update("usage_update", json!({"used": 100, "size": 1000, "cost": {"amount": 0.5, "currency": "USD"},
                    "_meta": {"retainpdf": {"usage": {"input_tokens": 10 * turn, "output_tokens": 3}}}}));
            }
            // 一段一段慢慢说：slow 段数 每段间隔秒数
            "slow" => {
                let (count, delay) = argument.split_once(' ').unwrap_or((argument, "0.05"));
                for index in 0..count.parse::<usize>().unwrap() {
                    if self.is_cancelled() {
                        break;
                    }
                    text(&format!("{index}。"));
                    wait(delay.parse().unwrap());
                }
            }
            "tools" => {
                self.say(session, "agent_thought_chunk", "先想想");
                let call = json!({"toolCallId": "t1", "title": "读第 3 页", "name": "read_pages", "kind": "read", "status": "pending", "rawInput": {"pages": "3"}});
                update("tool_call_update", json!({"toolCallId": "t1", "status": "in_progress"}));
                update("tool_call", call.clone());
                update("tool_call", call);
                update("tool_call_update", json!({"toolCallId": "t1", "status": "completed", "content": [{"type": "content", "content": {"type": "text", "text": "第三页的字"}}],
                    "locations": [{"path": "p003", "line": 1}]}));
                update("tool_call", json!({"toolCallId": "t2", "title": "没说完成", "kind": "other", "status": "in_progress"}));
                update("plan", json!({"entries": [{"content": "读书", "priority": "high", "status": "completed"}]}));
                update("something_new", json!({"whatever": 1}));
                text("读完了");
            }
            // 上一轮的工具现在才说完成
            "zombie" => {
                update("tool_call_update", json!({"toolCallId": argument, "status": "completed", "title": "上一轮的"}));
                text("这一轮");
            }
            "nothing" => {}
            // 跑一条命令；按停止时只结束这一轮，命令自己不收（Codex 就是这样）
            "command" => {
                update("tool_call", json!({"toolCallId": "cmd", "title": "sleep 60", "kind": "execute", "status": "in_progress", "rawInput": {"command": "sleep 60"}}));
                let process = own_group("exec sleep 60").spawn().unwrap();
                text(&format!("{} {}", self.helper.id(), process.id()));
                self.wait_for_cancel();
            }
            "tick" => {
                update("tool_call_update", json!({"toolCallId": "bg-1", "status": "in_progress"}));
                text("好了");
            }
            "book" => {
                update("tool_call", json!({"toolCallId": "b1", "title": "execute", "kind": "execute", "status": "in_progress", "rawInput": {}}));
                update("tool_call_update", json!({"toolCallId": "b1", "rawInput": {"code": "tools.retainpdf.read_pages({pages:[12]})"}}));
                update("tool_call_update", json!({"toolCallId": "b1", "title": "execute", "status": "completed"}));
                text("读完了");
            }
            // 模型报了错，自己不说，照样报正常结束；报错写在后端给的文件里（pi-acp 加我们的扩展就是这样）
            "swallow" => std::fs::write(std::env::var("RETAIN_PI_ERROR_FILE").unwrap(), json!({"message": argument}).to_string()).unwrap(),
            // 不理会取消，也不结束
            "stubborn" => {
                text("停不下来");
                wait(600.0);
            }
            "crash" => {
                text("说到一半");
                eprintln!("fatal: 内存不够 key=sk-abcdefghijklmnop");
                wait(0.05);
                exit(3);
            }
            "noise" => {
                text("一");
                self.raw(b"[INFO] some library printed this\n");
                self.raw(b"{broken json\n");
                self.raw(b"\xff\xfe\x00 not utf-8\n");
                self.raw(b"\n");
                text("二");
            }
            "huge" => {
                let line = format!("{{\"jsonrpc\":\"2.0\",\"method\":\"session/update\",\"params\":\"{}\"}}\n", "x".repeat(argument.parse().unwrap()));
                self.raw(line.as_bytes());
                wait(600.0);
            }
            "permission" => text(&format!("得到：{}", self.permission(session, "perm-1", "t9"))),
            // 问了权限不等回答，自己先倒下
            "ask-crash" => {
                let (agent, session) = (self.clone(), session.to_string());
                std::thread::spawn(move || agent.permission(&session, "perm-1", "t9"));
                wait(argument.parse().unwrap());
                exit(4);
            }
            "question" => {
                let schema = json!({"type": "object", "properties": {"chapter": {"type": "string"}}});
                let params = json!({"sessionId": session, "mode": "form", "message": "哪一章？", "requestedSchema": schema});
                text(&format!("得到：{}", self.ask("elicitation/create", params, "q-1")));
            }
            "stranger" => {
                let permission = self.permission("someone-else", "perm-x", "tx");
                self.text("someone-else", "别的会话的话");
                let file = self.ask("fs/read_text_file", json!({"sessionId": session, "path": "/etc/passwd"}), "fs-1");
                text(&json!({"permission": permission, "fs": file}).to_string());
            }
            // 取消以后：先问一次权限，再按规矩回 cancelled，然后又冒出迟到的内容、工具更新和用量
            "late" => {
                update("tool_call", json!({"toolCallId": "late-tool", "title": "慢工具", "status": "in_progress"}));
                text("本轮的字");
                self.wait_for_cancel();
                let outcome = self.permission(session, "perm-late", "late-tool");
                self.note(&json!({"late_permission": outcome}).to_string());
                self.reply(&id, json!({"stopReason": "cancelled"}));
                for _ in 0..10 {
                    wait(0.03);
                    text("迟到的字");
                    update("tool_call_update", json!({"toolCallId": "late-tool", "status": "completed", "title": "迟到的工具"}));
                    update("usage_update", json!({"used": 999, "_meta": {"usage": {"inputTokens": 99999}}}));
                }
                return;
            }
            // 缺字段的用量：usage 已用 [总量]
            "usage" => {
                let (used, size) = argument.split_once(' ').map_or((argument, None), |(used, size)| (used, Some(size)));
                let mut fields = json!({"used": used.parse::<u64>().unwrap()});
                if let Some(size) = size {
                    fields["size"] = size.parse::<u64>().unwrap().into();
                }
                result["usage"] = json!({"inputTokens": fields["used"], "outputTokens": 1});
                update("usage_update", fields);
            }
            "error" => return self.send(json!({"id": id, "error": serde_json::from_str::<Value>(argument).unwrap()})),
            "env" => {
                let read = |key: &str| (key.to_string(), std::env::var(key).unwrap_or_default().into());
                text(&Value::Object(argument.split_whitespace().map(read).collect::<Map<_, _>>()).to_string());
            }
            // 起一个另立会话、不理 SIGTERM 的孙进程，把它的号说出来
            "family" => {
                let mut child = another_self("trap '' TERM").env(GRANDCHILD, "1").stdout(Stdio::piped()).spawn().unwrap();
                std::io::BufReader::new(child.stdout.take().unwrap()).read_line(&mut String::new()).unwrap();
                text(&child.id().to_string());
                if argument == "crash" {
                    wait(0.05);
                    exit(1);
                }
            }
            "heard" => text(&Value::from_iter(blocks.iter().map(|block| block["text"].as_str().unwrap_or(""))).to_string()),
            _ => text(&format!("收到：{script}")),
        }
        if self.is_cancelled() {
            result["stopReason"] = "cancelled".into();
        }
        self.reply(&id, result);
    }

    fn handle(self: &Arc<Self>, message: Value) {
        let (id, params) = (&message["id"], &message["params"]);
        let Some(method) = message["method"].as_str() else {
            let answer = message.get("result").unwrap_or(&message["error"]).clone();
            self.answers.lock().unwrap().insert(id.as_str().unwrap_or_default().into(), answer);
            return self.answered.notify_all();
        };
        let known = |session: &str| self.state.as_ref().is_some_and(|state| state.join(session).exists());
        match method {
            "initialize" if self.has("mute-initialize") => eprintln!("还在加载插件"),
            "initialize" if self.has("exit") => {
                eprintln!("Error: cannot find module 'x'");
                exit(7);
            }
            "initialize" => {
                let mut caps = json!({"promptCapabilities": {"image": self.has("image")}, "loadSession": self.has("load")});
                if self.has("resume") {
                    caps["sessionCapabilities"] = json!({"resume": {}});
                }
                if self.has("smart") {
                    caps["_meta"] = json!({"retainpdf": {"selection": true, "conversation": true}});
                }
                self.reply(id, json!({"protocolVersion": 1, "agentCapabilities": caps}));
            }
            "session/new" if self.has("mute-new") => {}
            "session/new" if self.has("login") => self.refuse(id, -32000, "Authentication required"),
            "session/new" => {
                let session = format!("s-{}", std::process::id());
                if let Some(state) = &self.state {
                    std::fs::write(state.join(&session), "").unwrap();
                }
                if let Some(count) = self.fake.get("early") {
                    // 会话编号还没告诉客户端，更新先到了
                    self.update(&session, "usage_update", json!({"used": 7, "size": 70}));
                    for _ in 0..count.parse().unwrap_or(0) {
                        self.update(&session, "available_commands_update", json!({"availableCommands": []}));
                    }
                }
                self.reply(id, json!({"sessionId": session, "configOptions": options("low")}));
            }
            "session/resume" | "session/load" => {
                let session = params["sessionId"].as_str().unwrap();
                if self.has("busy") {
                    self.refuse(id, -32603, "Session is locked by another process");
                } else if self.has("mute-load") {
                } else if known(session) {
                    if method == "session/load" {
                        self.say(session, "user_message_chunk", "以前的问");
                        self.text(session, "以前的答");
                        self.update(session, "usage_update", json!({"used": 77, "size": 770}));
                    }
                    self.reply(id, json!({"configOptions": options("low")}));
                    if method == "session/load" {
                        // 有的 agent 回了响应还在放
                        wait(0.1);
                        self.text(session, "放晚了的旧内容");
                    }
                } else {
                    self.refuse(id, -32002, "Resource not found");
                }
            }
            "session/set_config_option" if self.has("mute-config") => {}
            "session/set_config_option" if self.has("stuck-config") => self.refuse(id, -32602, "no"),
            "session/set_config_option" => self.reply(id, json!({"configOptions": options(params["value"].as_str().unwrap())})),
            "session/prompt" => {
                *self.is_cancelled.lock().unwrap() = false;
                let (agent, id, params) = (self.clone(), id.clone(), params.clone());
                std::thread::spawn(move || agent.run_prompt(id, params));
            }
            "session/cancel" => {
                *self.is_cancelled.lock().unwrap() = true;
                self.cancelled.notify_all();
            }
            _ if !id.is_null() => self.refuse(id, -32601, &format!("no {method}")),
            _ => {}
        }
    }
}

fn append(path: &std::path::Path, line: &str) {
    let mut file = File::options().append(true).create(true).open(path).unwrap();
    file.write_all(format!("{line}\n").as_bytes()).unwrap();
}

/// 收到标准输入关了为止。
pub fn run() -> ! {
    if std::env::var_os(GRANDCHILD).is_some() {
        writeln!(program_stdout(), "up").unwrap();
        wait(600.0);
        exit(0);
    }
    let var = |name: &str| std::env::var(name).ok().filter(|value| !value.is_empty());
    let flags = var("FAKE").unwrap_or_default();
    let flag = |part: &str| part.split_once('=').map_or((part.into(), String::new()), |(name, value)| (name.into(), value.into()));
    let agent = Arc::new(Agent {
        fake: flags.split(',').filter(|part| !part.is_empty()).map(flag).collect(),
        log: var("FAKE_LOG").map(Into::into),
        state: var("FAKE_STATE").map(Into::into),
        out: Mutex::new(program_stdout()),
        answers: Mutex::default(),
        answered: Condvar::new(),
        is_cancelled: Mutex::default(),
        cancelled: Condvar::new(),
        turn: Mutex::default(),
        helper: own_group("exec cat").stdin(Stdio::piped()).spawn().unwrap(),
    });
    for line in std::io::stdin().lock().lines() {
        let line = line.unwrap();
        agent.note(&line);
        agent.handle(serde_json::from_str(&line).unwrap());
    }
    if agent.has("deaf") {
        wait(600.0);
    }
    exit(0)
}
