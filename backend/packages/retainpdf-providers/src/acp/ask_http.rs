//! 自带提问 agent（`retainpdf-ask-agent`）发请求用的 HTTP。那边是普通线程，这里把 reqwest 转成阻塞的。
//!
//! 代理照 Python `requests` 的规矩：先看环境变量，都没设再看 macOS 的系统代理（开着代理软件的人模型请求要走它）。
use std::collections::HashMap;
use std::future::Future;
use std::process::ExitCode;
use std::sync::{Arc, Mutex, OnceLock, PoisonError};
use std::time::Duration;

use hyper::ext::ReasonPhrase;
use reqwest::header::{HeaderName, HeaderValue};
use reqwest::{redirect, Client, NoProxy, Proxy};
use retainpdf_ask_agent::http::{Body, Cancel, Failure, Http, Request, Response};
use tokio::runtime::Runtime;

/// 每隔多久看一眼叫停没有。
const CANCEL_POLL: Duration = Duration::from_millis(50);

/// 只能在普通线程（或 `spawn_blocking`）里用。
#[derive(Default)]
pub struct AskHttp {
    /// 连接超时是跟着 client 走的，按（走不走代理、超时）各留一个。
    clients: Mutex<HashMap<(bool, Duration), Client>>,
}

impl AskHttp {
    fn client(&self, direct: bool, connect_timeout: Duration) -> Result<Client, Failure> {
        let mut clients = self.clients.lock().unwrap_or_else(PoisonError::into_inner);
        if let Some(client) = clients.get(&(direct, connect_timeout)) {
            return Ok(client.clone());
        }
        let mut builder = Client::builder()
            .connect_timeout(connect_timeout)
            .user_agent("RetainPDF/1.0")
            .redirect(redirect::Policy::custom(same_host))
            // 和 Python 版一样一次请求一条连接，不会撞上对面已经关掉的旧连接
            .pool_max_idle_per_host(0);
        if direct {
            builder = builder.no_proxy();
        } else {
            for proxy in system_proxies() {
                builder = builder.proxy(proxy);
            }
        }
        let client = builder.build().map_err(|error| Failure::Other(error.to_string()))?;
        clients.insert((direct, connect_timeout), client.clone());
        Ok(client)
    }
}

/// 请求头里带着密钥：只跟同一台主机的，也不从 https 退回 http。
fn same_host(attempt: redirect::Attempt<'_>) -> redirect::Action {
    let same = attempt.previous().last().is_some_and(|from| {
        from.host_str() == attempt.url().host_str() && (from.scheme() == attempt.url().scheme() || from.scheme() == "http")
    });
    if attempt.previous().len() > 10 {
        attempt.error("too many redirects")
    } else if same {
        attempt.follow()
    } else {
        attempt.error("redirected to another host")
    }
}

fn runtime() -> Result<&'static Runtime, Failure> {
    static RUNTIME: OnceLock<Option<Runtime>> = OnceLock::new();
    let start = || tokio::runtime::Builder::new_multi_thread().worker_threads(1).thread_name("ask-http").enable_all().build().ok();
    RUNTIME.get_or_init(start).as_ref().ok_or_else(|| Failure::Other("cannot start the HTTP runtime".into()))
}

/// 命令行是 `<后端程序> ask-agent [summarize]` 就当提问 agent 跑，返回退出码；不是就返回 `None`，照常当服务起。
pub fn run_ask_agent_if_requested() -> Option<ExitCode> {
    let mut args = std::env::args_os().skip(1);
    (args.next()? == *super::BUILTIN_AGENT_COMMAND).then(|| ask_agent_main(args.next().is_some_and(|arg| arg == *"summarize")))
}

/// 当子进程跑：标准输入输出上说 ACP，`summarize` 是压缩一段对话；配置、密钥都在环境变量里，和 `python -m retainpdf_ask_agent` 一样。
pub fn ask_agent_main(summarize: bool) -> ExitCode {
    let env = std::env::vars_os().filter_map(|(key, value)| Some((key.into_string().ok()?, value.into_string().ok()?))).collect();
    let (input, output, http) = (std::io::stdin(), std::io::stdout(), Arc::new(AskHttp::default()));
    let done = if summarize {
        retainpdf_ask_agent::run_summarize(input, output, &env, http)
    } else {
        retainpdf_ask_agent::run(input, output, &env, http).map(|()| true)
    };
    match done {
        Ok(true) => ExitCode::SUCCESS,
        Ok(false) => ExitCode::FAILURE,
        Err(error) => {
            eprintln!("retainpdf_ask_agent: {}", error.message);
            ExitCode::from(2)
        }
    }
}

/// 等一步网络：叫停、超时都算没成。
fn wait<T>(cancel: &Cancel, timeout: Duration, step: impl Future<Output = Result<T, Failure>>) -> Result<T, Failure> {
    let cancelled = async {
        while !cancel.is_set() {
            tokio::time::sleep(CANCEL_POLL).await;
        }
    };
    runtime()?.block_on(async {
        tokio::select! {
            biased;
            () = cancelled => Err(Failure::Cancelled),
            done = step => done,
            () = tokio::time::sleep(timeout) => Err(Failure::ReadTimeout),
        }
    })
}

impl Http for AskHttp {
    fn send(&self, request: &Request, cancel: &Cancel) -> Result<Response, Failure> {
        let client = self.client(request.direct, request.connect_timeout)?;
        let method = request.method.parse().map_err(|_| Failure::Other(format!("bad method {}", request.method)))?;
        let mut builder = client.request(method, &request.url);
        // 地址里写了账号的，reqwest 按它加 Authorization，不能再带一个
        let has_login = url::Url::parse(&request.url).is_ok_and(|url| !url.username().is_empty() || url.password().is_some());
        for (name, value) in request.headers.iter().filter(|(name, _)| !(has_login && *name == "Authorization")) {
            // 有放不进一个字节的字时照 UTF-8 发
            let bytes = value.chars().map(u8::try_from).collect::<Result<Vec<u8>, _>>().unwrap_or_else(|_| value.clone().into());
            builder = builder.header(*name, bytes);
        }
        if let Some(body) = &request.body {
            builder = builder.body(body.clone());
        }
        // 等回应头的时间里有连接那一段，多给一点，连不上的才报成连接超时
        let timeout = request.read_timeout.max(request.connect_timeout) + Duration::from_millis(200);
        let response = wait(cancel, timeout, async { builder.send().await.map_err(sending) })?;
        let header = |(name, value): (&HeaderName, &HeaderValue)| (name.to_string(), String::from_utf8_lossy(value.as_bytes()).into_owned());
        Ok(Response {
            status: response.status().as_u16(),
            reason: response.extensions().get::<ReasonPhrase>().map_or_else(
                || response.status().canonical_reason().unwrap_or_default().to_owned(),
                |reason| String::from_utf8_lossy(reason.as_bytes()).into_owned(),
            ),
            url: response.url().to_string(),
            headers: response.headers().iter().map(header).collect(),
            body: Box::new(Reader { response, cancel: cancel.clone(), timeout: request.read_timeout }),
        })
    }
}

struct Reader {
    response: reqwest::Response,
    cancel: Cancel,
    timeout: Duration,
}

impl Body for Reader {
    fn next(&mut self) -> Result<Option<Vec<u8>>, Failure> {
        let response = &mut self.response;
        wait(&self.cancel, self.timeout, async move {
            let chunk = response.chunk().await.map_err(|error| match cause(&error).0 {
                text if text.contains("unexpected EOF") => Failure::Broken("Response ended prematurely".into()),
                text => Failure::Broken(format!("Connection broken: {text}")),
            })?;
            Ok(chunk.map(|chunk| chunk.to_vec()))
        })
    }
}

/// 最里面那一层的说法，和一路上所有的说法。
fn cause(error: &reqwest::Error) -> (String, String) {
    let mut all = String::new();
    let mut last: &dyn std::error::Error = error;
    while let Some(inner) = last.source() {
        last = inner;
        all += &format!("{last}\n");
    }
    let io = last.downcast_ref::<std::io::Error>();
    let text = last.to_string();
    let text = match io.and_then(std::io::Error::raw_os_error) {
        Some(code) => format!("[Errno {code}] {}", text.split(" (os error").next().unwrap_or(&text)),
        None => text,
    };
    (text, all)
}

fn sending(error: reqwest::Error) -> Failure {
    let (text, all) = cause(&error);
    if error.is_timeout() && error.is_connect() {
        Failure::ConnectTimeout
    } else if all.contains("dns error") {
        let code = if cfg!(target_os = "macos") { 8 } else { -2 };
        Failure::Dns(format!("[Errno {code}] {}", text.trim_start_matches("failed to lookup address information: ")))
    } else if error.is_connect() && ["certificate", "tls", "TLS", "handshake"].iter().any(|word| all.contains(word)) {
        Failure::Tls(text)
    } else if error.is_connect() {
        Failure::Connect(text)
    } else if all.contains("connection closed before message completed") {
        Failure::Disconnected
    } else if text.starts_with("[Errno") {
        Failure::Other(format!("('Connection aborted.', {text})"))
    } else {
        Failure::Other(if all.is_empty() { error.without_url().to_string() } else { text })
    }
}

/// 环境变量里设了代理的由 reqwest 自己读，这里是空的。
fn system_proxies() -> Vec<Proxy> {
    let set = |name: &str| std::env::var(name).is_ok_and(|value| !value.is_empty());
    let names = ["http_proxy", "https_proxy", "all_proxy"];
    if !cfg!(target_os = "macos") || names.iter().any(|name| set(name) || set(&name.to_uppercase())) {
        return Vec::new();
    }
    let output = std::process::Command::new("/usr/sbin/scutil").arg("--proxy").output();
    output.map(|output| parse_scutil(&String::from_utf8_lossy(&output.stdout))).unwrap_or_default().into_iter().filter_map(proxy).collect()
}

/// `(scheme, 代理地址, 不走代理的)`
type SystemProxy = (&'static str, String, String);

fn proxy((scheme, url, except): SystemProxy) -> Option<Proxy> {
    let proxy = if scheme == "https" { Proxy::https(url) } else { Proxy::http(url) };
    Some(proxy.ok()?.no_proxy(NoProxy::from_string(&except)))
}

fn parse_scutil(text: &str) -> Vec<SystemProxy> {
    let pairs: Vec<(&str, &str)> = text.lines().filter_map(|line| line.trim().split_once(" : ")).collect();
    let get = |key: &str| pairs.iter().find(|(name, _)| *name == key).map(|(_, value)| *value);
    // 例外列表的键是序号；`*.local` 在 reqwest 里写 `.local`
    let except: Vec<&str> =
        pairs.iter().filter(|(key, _)| key.parse::<usize>().is_ok()).map(|(_, value)| value.trim_start_matches('*')).collect();
    let one = |scheme, prefix: &str| {
        let key = |name: &str| get(&format!("{prefix}{name}"));
        let host = key("Proxy").filter(|_| key("Enable") == Some("1"))?;
        let port = key("Port").map(|port| format!(":{port}")).unwrap_or_default();
        Some((scheme, format!("http://{host}{port}"), except.join(",")))
    };
    [one("http", "HTTP"), one("https", "HTTPS")].into_iter().flatten().collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::{Read, Write};
    use std::net::TcpListener;
    use std::time::Instant;

    fn request(url: String) -> Request {
        let second = Duration::from_secs(1);
        Request { method: "GET", url, headers: Vec::new(), body: None, connect_timeout: second, read_timeout: second, direct: true }
    }

    /// 接一条连接，回 `reply`，再拖 `hold` 才关。
    fn serve(reply: &'static str, hold: Duration) -> String {
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let address = listener.local_addr().unwrap();
        std::thread::spawn(move || {
            let (mut stream, _) = listener.accept().unwrap();
            let _ = stream.read(&mut [0; 4096]);
            let _ = stream.write_all(reply.as_bytes());
            std::thread::sleep(hold);
        });
        format!("http://{address}/x")
    }

    fn failure(url: String, cancel: &Cancel) -> Failure {
        AskHttp::default().send(&request(url), cancel).err().unwrap()
    }

    #[test]
    fn reads_the_body_and_reports_how_a_request_failed() {
        let second = Duration::from_secs(1);
        let url = serve("HTTP/1.1 503 x\r\nContent-Type: text/plain\r\nContent-Length: 2\r\n\r\nhi", Duration::ZERO);
        let mut response = AskHttp::default().send(&request(url), &Cancel::new()).ok().unwrap();
        assert_eq!((response.status, response.header("Content-Type")), (503, "text/plain"));
        assert_eq!(response.body.next().unwrap().unwrap(), b"hi");
        assert_eq!(response.body.next().unwrap(), None);

        assert_eq!(failure(serve("", Duration::ZERO), &Cancel::new()), Failure::Disconnected);
        assert_eq!(failure(serve("", second * 3), &Cancel::new()), Failure::ReadTimeout);
        let closed = TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap();
        let refused = failure(format!("http://{closed}/"), &Cancel::new());
        assert!(matches!(&refused, Failure::Connect(text) if text.starts_with("[Errno ") && text.ends_with("] Connection refused")), "{refused:?}");
        let away = serve("HTTP/1.1 302 x\r\nLocation: http://localhost:1/\r\nContent-Length: 0\r\n\r\n", Duration::ZERO);
        assert_eq!(failure(away, &Cancel::new()), Failure::Other("redirected to another host".into()));
    }

    #[test]
    fn cancelling_does_not_wait_for_the_server() {
        let cancel = Cancel::new();
        let url = serve("HTTP/1.1 200 x\r\nContent-Length: 9\r\n\r\n", Duration::from_secs(6));
        let mut request = request(url);
        request.read_timeout = Duration::from_secs(30);
        let mut response = AskHttp::default().send(&request, &cancel).ok().unwrap();
        let started = Instant::now();
        let later = cancel.clone();
        std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(100));
            later.set();
        });
        assert_eq!(response.body.next(), Err(Failure::Cancelled));
        assert!(started.elapsed() < Duration::from_secs(3));
    }

    #[test]
    fn system_proxies_come_from_scutil() {
        let text = "<dictionary> {\n  ExceptionsList : <array> {\n    0 : localhost\n    1 : *.local\n    2 : 10.0.0.0/8\n  }\n  \
                    HTTPEnable : 0\n  HTTPProxy : 127.0.0.1\n  HTTPSEnable : 1\n  HTTPSPort : 7890\n  HTTPSProxy : 127.0.0.1\n}\n";
        assert_eq!(parse_scutil(text), [("https", "http://127.0.0.1:7890".into(), "localhost,.local,10.0.0.0/8".into())]);
        assert!(parse_scutil("<dictionary> {\n}\n").is_empty());
    }
}
