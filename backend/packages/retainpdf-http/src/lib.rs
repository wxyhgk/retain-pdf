//! 真的去发 HTTP 请求的两个客户端，和阶段 worker 收停止信号（都要用 tokio）。
//!
//! - [`Client`]：识别用。行为照 Python 的 `requests`：不走系统代理、跳转怎么跟、超时怎么算、出错叫什么；
//! - [`ModelHttp`]：问模型用，流式地收，随时能叫停。
#![forbid(unsafe_code)]

mod model;

pub use model::ModelHttp;

use futures_util::stream;
use reqwest::header::{AUTHORIZATION, CONTENT_LENGTH, CONTENT_TYPE, LOCATION};
use reqwest::{Method, Url};
use retainpdf_net_guard::Guarded;
use retainpdf_net::blocking::{Broken, Http, Reach, Reply, Request};
use std::error::Error;
use std::sync::{Arc, Mutex, PoisonError};
use std::time::{Duration, Instant};

const MAX_REDIRECTS: usize = 30;
const UPLOAD_PIECE: usize = 1 << 16;

pub struct Client {
    http: Guarded,
    runtime: tokio::runtime::Runtime,
}

/// 上一次收发是什么时候、发到哪一步了。
#[derive(Clone, Copy, PartialEq, Eq)]
enum Step {
    Connecting,
    Sending,
    /// 发完了，等响应。
    Waiting,
    /// 响应头到了，在收响应体。
    Receiving,
}

type Activity = Arc<Mutex<(Instant, Step)>>;

fn touch(activity: &Activity, step: Step) {
    *activity.lock().unwrap_or_else(PoisonError::into_inner) = (Instant::now(), step);
}

fn broken(kind: &'static str) -> Broken {
    Broken { kind }
}

impl Client {
    pub fn new() -> Result<Self, Box<dyn Error>> {
        // 跳转自己跟：`requests` 换方法、去掉鉴权头的规矩和 reqwest 不一样
        let http = Guarded::new(reqwest::Client::builder)?;
        let runtime = tokio::runtime::Builder::new_multi_thread().worker_threads(2).enable_all().build()?;
        Ok(Self { http, runtime })
    }

    /// 发一次，不跟跳转。
    async fn once(
        &self, http: &reqwest::Client, method: Method, url: Url, headers: &[(&str, &str)], body: Option<&Arc<[u8]>>,
        timeout: Duration,
    ) -> Result<Reply, Broken> {
        let is_get = method == Method::GET;
        let mut request = http.request(method, url);
        for (name, value) in headers {
            request = request.header(*name, *value);
        }
        let activity: Activity = Arc::new(Mutex::new((Instant::now(), Step::Connecting)));
        if let Some(body) = body {
            let (body, activity) = (body.clone(), activity.clone());
            request = request.header(CONTENT_LENGTH, body.len());
            // 一小块一小块地给，才知道还在往外发：网慢时传大文件不算超时
            let pieces = stream::unfold(0, move |at| {
                let end = (at + UPLOAD_PIECE).min(body.len());
                let piece = body[at..end].to_vec();
                touch(&activity, if end == body.len() { Step::Waiting } else { Step::Sending });
                std::future::ready((!piece.is_empty()).then_some((Ok::<_, std::io::Error>(piece), end)))
            });
            request = request.body(reqwest::Body::wrap_stream(pieces));
        }
        let receive = async {
            let mut response = request.send().await.map_err(|error| broken(send_error(&error)))?;
            touch(&activity, Step::Receiving);
            let text = |value: &[u8]| value.iter().copied().map(char::from).collect::<String>();
            let mut reply = Reply {
                status: response.status().as_u16(),
                url: response.url().to_string(),
                headers: response.headers().iter().map(|(name, value)| (name.to_string(), text(value.as_bytes()))).collect(),
                body: Vec::new(),
            };
            while let Some(piece) = response.chunk().await.map_err(|_| broken("ChunkedEncodingError"))? {
                touch(&activity, Step::Receiving);
                reply.body.extend_from_slice(&piece);
            }
            Ok(reply)
        };
        tokio::select! {
            reply = receive => reply,
            step = idle(&activity, timeout) => Err(broken(match step {
                Step::Connecting if !is_get => "ConnectTimeout",
                Step::Waiting => "ReadTimeout",
                // GET 没有请求体可看，连接、等响应都算这个；`requests` 等 GET 的响应超时也叫这个
                _ => "ConnectionError",
            })),
        }
    }

    async fn follow(&self, request: &Request<'_>) -> Result<Reply, Broken> {
        let mut url = Url::parse(request.url).map_err(|_| broken("InvalidURL"))?;
        let mut method = Method::from_bytes(request.method.as_bytes()).map_err(|_| broken("InvalidURL"))?;
        let mut headers: Vec<_> = request.headers.iter().map(|(name, value)| (*name, value.as_str())).collect();
        let mut body: Option<Arc<[u8]>> = (method != Method::GET).then(|| request.body.into());
        for _ in 0..=MAX_REDIRECTS {
            let http = match request.reach {
                Reach::Anywhere if !matches!(url.scheme(), "http" | "https") => return Err(broken("InvalidSchema")),
                Reach::Anywhere => self.http.open(),
                Reach::PublicOr(configured) => {
                    self.http.pick(&url, &retainpdf_net_guard::host(configured)).map_err(|_| Broken::REFUSED)?
                }
            };
            let reply = self.once(http, method.clone(), url.clone(), &headers, body.as_ref(), request.timeout).await?;
            let location = reply.header(LOCATION.as_str());
            if !matches!(reply.status, 301 | 302 | 303 | 307 | 308) || location.is_empty() {
                return Ok(reply);
            }
            let next = url.join(location).map_err(|_| broken("InvalidURL"))?;
            if !matches!(reply.status, 307 | 308) {
                method = Method::GET;
                body = None;
                headers.retain(|(name, _)| !name.eq_ignore_ascii_case(CONTENT_TYPE.as_str()));
            }
            if !keeps_credentials(&url, &next) {
                headers.retain(|(name, _)| !name.eq_ignore_ascii_case(AUTHORIZATION.as_str()));
            }
            url = next;
        }
        Err(broken("TooManyRedirects"))
    }
}

impl Http for Client {
    fn send(&self, request: &Request) -> Result<Reply, Broken> {
        self.runtime.block_on(self.follow(request))
    }
}

/// 跳到别的主机、端口就不带 Key 了；同一台主机从 http 升到 https 可以。
fn keeps_credentials(old: &Url, new: &Url) -> bool {
    let port = Url::port_or_known_default;
    let is_upgrade = old.scheme() == "http" && port(old) == Some(80) && new.scheme() == "https" && port(new) == Some(443);
    old.host_str() == new.host_str() && (is_upgrade || old.scheme() == new.scheme() && port(old) == port(new))
}

/// 等到 `timeout` 这么久没有收发，返回停在哪一步。
async fn idle(activity: &Activity, timeout: Duration) -> Step {
    loop {
        let (last, step) = *activity.lock().unwrap_or_else(PoisonError::into_inner);
        let quiet = last.elapsed();
        if quiet >= timeout {
            return step;
        }
        tokio::time::sleep(timeout - quiet).await;
    }
}

/// 第一次收到 SIGTERM 时在另一个线程里叫 `run`；以后再来的不理，进程什么时候退由它定。Windows 上没有这个信号。
#[cfg(unix)]
pub fn on_terminate(run: impl FnOnce() + Send + 'static) -> std::io::Result<()> {
    use tokio::signal::unix::{signal, SignalKind};
    let runtime = tokio::runtime::Builder::new_current_thread().enable_all().build()?;
    let mut terminate = {
        let _inside = runtime.enter();
        signal(SignalKind::terminate())?
    };
    std::thread::Builder::new().name("terminate".into()).spawn(move || {
        if runtime.block_on(terminate.recv()).is_some() {
            run();
        }
    })?;
    Ok(())
}

#[cfg(not(unix))]
pub fn on_terminate(_run: impl FnOnce() + Send + 'static) -> std::io::Result<()> {
    Ok(())
}

fn send_error(error: &reqwest::Error) -> &'static str {
    let mut reasons = std::iter::successors(error.source(), |reason| Error::source(*reason));
    let is_tls = |reason: &dyn Error| {
        let reason = reason.to_string().to_lowercase();
        ["certificate", "tls", "handshake", "received fatal alert"].iter().any(|word| reason.contains(word))
    };
    if retainpdf_net_guard::is_refused(error) {
        Broken::REFUSED.kind
    } else if error.is_builder() {
        "InvalidURL"
    } else if error.is_connect() && reasons.any(is_tls) {
        "SSLError"
    } else {
        "ConnectionError"
    }
}
