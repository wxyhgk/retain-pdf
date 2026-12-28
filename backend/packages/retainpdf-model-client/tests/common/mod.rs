//! 假的 HTTP 和钟：回应按顺序给，等待只记不真等。各个测试文件用到的不一样多。
#![allow(dead_code)]
use retainpdf_json::{parse, Value};
use retainpdf_model_client::{Client, Clock, Settings};
use retainpdf_net::{Body, Cancel, Failure, Http, Request, Response};
use std::collections::VecDeque;
use std::sync::{Arc, Mutex};
use std::time::Duration;

pub enum Reply {
    /// 状态码、响应头、正文
    Http(u16, Vec<(&'static str, &'static str)>, String),
    /// 流式，一段一段给
    Stream(Vec<Vec<u8>>),
    Fail(Failure),
}

pub fn json(status: u16, body: &str) -> Reply {
    Reply::Http(status, Vec::new(), body.into())
}

/// OpenAI Chat 的正常回答。
pub fn chat(text: &str) -> Reply {
    json(200, &format!(r#"{{"choices":[{{"message":{{"content":{}}},"finish_reason":"stop"}}]}}"#, retainpdf_json::to_string(&text.into(), &Default::default())))
}

#[derive(Default)]
pub struct FakeHttp {
    replies: Mutex<VecDeque<Reply>>,
    pub sent: Mutex<Vec<Request>>,
}

struct Parts(VecDeque<Vec<u8>>);

impl Body for Parts {
    fn next(&mut self) -> Result<Option<Vec<u8>>, Failure> {
        Ok(self.0.pop_front())
    }
}

impl Http for FakeHttp {
    fn send(&self, request: &Request, cancel: &Cancel) -> Result<Response, Failure> {
        self.sent.lock().unwrap().push(request.clone());
        if cancel.is_set() {
            return Err(Failure::Cancelled);
        }
        let mut response = match self.replies.lock().unwrap().pop_front().expect("多发了一次请求") {
            Reply::Fail(failure) => return Err(failure),
            Reply::Stream(parts) => Response::new(200, "text/event-stream; charset=utf-8", Box::new(Parts(parts.into()))),
            Reply::Http(status, headers, body) => {
                let mut response = Response::new(status, "application/json", Box::new(Parts([body.into_bytes()].into())));
                response.headers.extend(headers.into_iter().map(|(name, value)| (name.into(), value.into())));
                response
            }
        };
        response.url = request.url.clone();
        Ok(response)
    }
}

impl FakeHttp {
    pub fn count(&self) -> usize {
        self.sent.lock().unwrap().len()
    }

    /// 第几次发的体。
    pub fn body(&self, at: usize) -> Value {
        parse(std::str::from_utf8(self.sent.lock().unwrap()[at].body.as_ref().unwrap()).unwrap()).unwrap()
    }
}

/// 只有等待才走字；`cancel_on_sleep` 时一等就叫停。
#[derive(Default)]
pub struct FakeClock {
    pub now: Mutex<Duration>,
    pub sleeps: Mutex<Vec<f64>>,
    pub cancel_on_sleep: bool,
}

impl Clock for FakeClock {
    fn now(&self) -> Duration {
        *self.now.lock().unwrap()
    }

    fn sleep(&self, time: Duration, cancel: &Cancel) {
        *self.now.lock().unwrap() += time;
        self.sleeps.lock().unwrap().push(time.as_secs_f64());
        if self.cancel_on_sleep {
            cancel.set();
        }
    }

    fn random(&self) -> f64 {
        0.0
    }
}

pub fn client(replies: Vec<Reply>) -> (Client, Arc<FakeHttp>, Arc<FakeClock>) {
    with_settings(replies, Settings::default())
}

pub fn with_settings(replies: Vec<Reply>, settings: Settings) -> (Client, Arc<FakeHttp>, Arc<FakeClock>) {
    let http = Arc::new(FakeHttp { replies: Mutex::new(replies.into()), ..Default::default() });
    let clock = Arc::new(FakeClock::default());
    (Client::new(http.clone(), settings).with_clock(clock.clone()), http, clock)
}
