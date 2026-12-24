//! 两个端口怎么收连接（2026-12-24，`docs/ops/planning/backend-review/20261224-接口层鲁棒性.md`）。
//!
//! 照着 `axum::serve(..).with_graceful_shutdown(..)`（axum 0.7.9）写的，多一件它做不了的事：请求头迟迟收不完的连接
//! 到点断开。以前没有这个时限，几百个只发半截请求头的连接就能把文件描述符占满，`/health` 都连不上，要等客户端自己断开。
//!
//! 时限只管「请求头收到一半」：
//! - 新连接从连上开始算，[`HEADER_READ_TIMEOUT`] 内要收完第一个请求的请求头（一个字节不发也算）；
//! - 之后每个请求从它的第一个字节开始算。两个请求之间空着的 keep-alive 连接不计时，照旧能一直留着复用；
//! - 请求体、回应（慢速上传、下载、进度流）、升级成 WebSocket 以后都不计时。
//!
//! hyper 自带的 `header_read_timeout` 从「开始等下一个请求」就计时，空闲的 keep-alive 连接也会被断开，客户端正好这时复用
//! 就会失败。所以给它的计时器换成 [`HeadTimer`]：连接上没有新字节时先不走。
//!
//! 只讲 HTTP/1（以前也是：axum 没开 `http2` 特性）。

use std::future::Future;
use std::io;
use std::pin::{pin, Pin};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::Arc;
use std::task::{Context, Poll};
use std::time::{Duration, Instant};

use axum::Router;
use hyper::rt::{Sleep, Timer};
use hyper::server::conn::http1;
use hyper_util::rt::TokioIo;
use hyper_util::service::TowerToHyperService;
use tokio::io::{AsyncRead, AsyncWrite, ReadBuf};
use tokio::net::{TcpListener, TcpStream};
use tokio::sync::watch;

/// 一个请求的请求头最多收多久。和 hyper 自己的默认值一样；正常的客户端一次就发完了。
pub(super) const HEADER_READ_TIMEOUT: Duration = Duration::from_secs(30);

/// 一直收连接，直到 `stopping` 变成 true；然后不再收新的，等在跑的请求做完、连接都关了才返回。
/// 最多等多久由调用方定（丢掉这个 future 就不等了，剩下的连接在进程退出时断开）。
pub(super) async fn serve(
    listener: TcpListener,
    app: Router,
    header_read_timeout: Duration,
    stopping: watch::Receiver<bool>,
) -> io::Result<()> {
    // 路由表先建好，每个连接只是克隆一份引用（`axum::serve` 也是这么做的）。
    let app: Router = app.with_state(());
    // 每个连接拿一个接收端，全放掉了就是连接都关了。
    let (all_closed, open) = watch::channel(());
    let mut stop = pin!(stopped(stopping.clone()));
    loop {
        let stream = tokio::select! {
            accepted = accept(&listener) => match accepted {
                Some(stream) => stream,
                None => continue,
            },
            () = &mut stop => break,
        };
        tokio::spawn(serve_connection(stream, app.clone(), header_read_timeout, stopping.clone(), open.clone()));
    }
    drop(listener);
    drop(open);
    all_closed.closed().await;
    Ok(())
}

async fn serve_connection(
    stream: TcpStream,
    app: Router,
    header_read_timeout: Duration,
    stopping: watch::Receiver<bool>,
    _open: watch::Receiver<()>,
) {
    let received = Arc::new(AtomicU64::new(0));
    let io = TokioIo::new(CountedStream { inner: stream, received: received.clone() });
    let mut builder = http1::Builder::new();
    builder
        .timer(HeadTimer { received, timeout: header_read_timeout, first_request: AtomicBool::new(true) })
        .header_read_timeout(header_read_timeout);
    // 升级（WebSocket）要 with_upgrades。
    let mut connection = pin!(builder.serve_connection(io, TowerToHyperService::new(app)).with_upgrades());
    let mut stop = pin!(stopped(stopping));
    let mut draining = false;
    loop {
        tokio::select! {
            result = connection.as_mut() => {
                if let Err(error) = result {
                    // 客户端断开、请求头超时、请求写坏了：都是那一个连接的事。
                    tracing::debug!("connection ended: {error}");
                }
                return;
            }
            () = &mut stop, if !draining => {
                draining = true;
                connection.as_mut().graceful_shutdown();
            }
        }
    }
}

/// 等停机信号。发送端没了（不会再有信号）就一直等，不能当成收到了。
async fn stopped(mut stopping: watch::Receiver<bool>) {
    if stopping.wait_for(|stopping| *stopping).await.is_err() {
        std::future::pending::<()>().await;
    }
}

/// 收一个连接。出错的处理和 `axum::serve` 一样：单个连接的错跳过；别的错（多半是文件描述符用完了）记日志、歇一秒再试。
async fn accept(listener: &TcpListener) -> Option<TcpStream> {
    match listener.accept().await {
        Ok((stream, _)) => Some(stream),
        Err(error) => {
            if !matches!(
                error.kind(),
                io::ErrorKind::ConnectionRefused | io::ErrorKind::ConnectionAborted | io::ErrorKind::ConnectionReset
            ) {
                tracing::error!("accept error: {error}");
                tokio::time::sleep(Duration::from_secs(1)).await;
            }
            None
        }
    }
}

/// 数着收到多少字节的连接，给 [`HeadSleep`] 看有没有新东西来。
struct CountedStream {
    inner: TcpStream,
    received: Arc<AtomicU64>,
}

impl AsyncRead for CountedStream {
    fn poll_read(mut self: Pin<&mut Self>, cx: &mut Context<'_>, buf: &mut ReadBuf<'_>) -> Poll<io::Result<()>> {
        let before = buf.filled().len();
        let polled = Pin::new(&mut self.inner).poll_read(cx, buf);
        let count = buf.filled().len() - before;
        if count > 0 {
            self.received.fetch_add(count as u64, Ordering::Relaxed);
        }
        polled
    }
}

impl AsyncWrite for CountedStream {
    fn poll_write(mut self: Pin<&mut Self>, cx: &mut Context<'_>, buf: &[u8]) -> Poll<io::Result<usize>> {
        Pin::new(&mut self.inner).poll_write(cx, buf)
    }

    fn poll_flush(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<io::Result<()>> {
        Pin::new(&mut self.inner).poll_flush(cx)
    }

    fn poll_shutdown(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<io::Result<()>> {
        Pin::new(&mut self.inner).poll_shutdown(cx)
    }

    fn poll_write_vectored(
        mut self: Pin<&mut Self>,
        cx: &mut Context<'_>,
        bufs: &[io::IoSlice<'_>],
    ) -> Poll<io::Result<usize>> {
        Pin::new(&mut self.inner).poll_write_vectored(cx, bufs)
    }

    fn is_write_vectored(&self) -> bool {
        self.inner.is_write_vectored()
    }
}

/// 给 hyper 的计时器，一个连接一个。hyper 的 HTTP/1 服务端只拿它计请求头的时限：每次开始等一个请求头时调
/// `sleep_until`，收完就扔掉。
struct HeadTimer {
    received: Arc<AtomicU64>,
    timeout: Duration,
    first_request: AtomicBool,
}

impl Timer for HeadTimer {
    fn sleep(&self, duration: Duration) -> Pin<Box<dyn Sleep>> {
        self.sleep_until(Instant::now() + duration)
    }

    fn sleep_until(&self, _deadline: Instant) -> Pin<Box<dyn Sleep>> {
        let first = self.first_request.swap(false, Ordering::Relaxed);
        Box::pin(HeadSleep {
            received: self.received.clone(),
            received_before: self.received.load(Ordering::Relaxed),
            timeout: self.timeout,
            running: first.then(|| Box::pin(tokio::time::sleep(self.timeout))),
        })
    }
}

/// 等一个请求头的时限。第一个请求马上开始走；后面的等这个请求的第一个字节到了才走。
///
/// 不走的时候不用登记唤醒：有字节来时 hyper 会读，请求头还没收完就会再来看一次它。
/// 唯一漏掉的是和上一个请求挤在同一批字节里、又只来了半截的下一个请求（流水线），它算空闲、不计时。
struct HeadSleep {
    received: Arc<AtomicU64>,
    received_before: u64,
    timeout: Duration,
    running: Option<Pin<Box<tokio::time::Sleep>>>,
}

impl Sleep for HeadSleep {}

impl Future for HeadSleep {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        if self.running.is_none() {
            if self.received.load(Ordering::Relaxed) == self.received_before {
                return Poll::Pending;
            }
            self.running = Some(Box::pin(tokio::time::sleep(self.timeout)));
        }
        self.running.as_mut().expect("just set").as_mut().poll(cx)
    }
}

#[cfg(test)]
mod tests {
    use std::net::SocketAddr;

    use axum::body::{Body, Bytes};
    use axum::extract::ws::{Message, WebSocketUpgrade};
    use axum::extract::Request;
    use axum::routing::{get, post};
    use futures_util::{SinkExt, StreamExt};
    use tokio::io::{AsyncReadExt, AsyncWriteExt};
    use tokio::task::JoinHandle;

    use super::*;

    const TIMEOUT: Duration = Duration::from_millis(400);
    /// 明显超过时限。
    const LONGER: Duration = Duration::from_millis(1500);
    /// 等「应该发生」的事的上限；机器忙的时候也够。
    const PATIENCE: Duration = Duration::from_secs(30);

    struct Server {
        addr: SocketAddr,
        stop: watch::Sender<bool>,
        task: JoinHandle<io::Result<()>>,
    }

    async fn start(app: Router) -> Server {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let (stop, stopping) = watch::channel(false);
        Server { addr, stop, task: tokio::spawn(serve(listener, app, TIMEOUT, stopping)) }
    }

    fn app() -> Router {
        Router::new()
            .route("/ping", get(|| async { "pong" }))
            .route("/upload", post(|body: Bytes| async move { body.len().to_string() }))
            .route(
                "/stream",
                get(|_: Request| async {
                    Body::from_stream(futures_util::stream::unfold(0, |step| async move {
                        if step == 3 {
                            return None;
                        }
                        tokio::time::sleep(LONGER / 3).await;
                        Some((Ok::<_, io::Error>(format!("part{step};")), step + 1))
                    }))
                }),
            )
            .route(
                "/ws",
                get(|upgrade: WebSocketUpgrade| async {
                    upgrade.on_upgrade(|mut socket| async move {
                        while let Some(Ok(message)) = socket.recv().await {
                            if matches!(message, Message::Text(_)) && socket.send(message).await.is_err() {
                                return;
                            }
                        }
                    })
                }),
            )
    }

    /// 读到 `needle` 出现为止。
    async fn read_until(stream: &mut TcpStream, needle: &str) -> String {
        let mut seen = Vec::new();
        let mut chunk = [0_u8; 4096];
        tokio::time::timeout(PATIENCE, async {
            loop {
                let count = stream.read(&mut chunk).await.expect("read");
                seen.extend_from_slice(&chunk[..count]);
                let text = String::from_utf8_lossy(&seen).into_owned();
                if text.contains(needle) {
                    return text;
                }
                assert!(count > 0, "连接关了，还没等到 {needle:?}: {text}");
            }
        })
        .await
        .unwrap_or_else(|_| panic!("等不到 {needle:?}"))
    }

    /// 服务端把连接关掉（读到结尾或者被重置）。
    async fn closed_by_server(stream: &mut TcpStream) {
        let mut rest = Vec::new();
        let _ = tokio::time::timeout(PATIENCE, stream.read_to_end(&mut rest)).await.expect("服务端应该断开它");
    }

    const PING: &[u8] = b"GET /ping HTTP/1.1\r\nHost: x\r\n\r\n";

    /// 反证方式：`serve_connection` 里不设 `.timer(..)`、`.header_read_timeout(..)`，这个测试等到上限变红。
    #[tokio::test]
    async fn connections_that_never_finish_the_request_head_are_closed() {
        let server = start(app()).await;
        for partial in [&b""[..], b"GET /ping HTTP/1.1\r\nHost: x\r\n"] {
            let mut stream = TcpStream::connect(server.addr).await.unwrap();
            stream.write_all(partial).await.unwrap();
            closed_by_server(&mut stream).await;
        }
    }

    /// 空闲超过时限的 keep-alive 连接照样能复用；复用以后只发半截请求头，照样断开。
    ///
    /// 反证方式：`HeadSleep` 一开始就走（像 hyper 自带的那样），第二个请求变红。
    #[tokio::test]
    async fn idle_keep_alive_connections_are_kept_but_a_half_sent_next_request_is_not() {
        let server = start(app()).await;
        let mut stream = TcpStream::connect(server.addr).await.unwrap();
        for _ in 0..2 {
            stream.write_all(PING).await.unwrap();
            read_until(&mut stream, "pong").await;
            tokio::time::sleep(LONGER).await;
        }
        stream.write_all(&PING[..PING.len() - 4]).await.unwrap();
        closed_by_server(&mut stream).await;
    }

    #[tokio::test]
    async fn slow_uploads_and_slow_responses_are_not_timed() {
        let server = start(app()).await;
        let mut stream = TcpStream::connect(server.addr).await.unwrap();
        stream.write_all(b"POST /upload HTTP/1.1\r\nHost: x\r\nContent-Length: 30\r\n\r\n").await.unwrap();
        for _ in 0..3 {
            tokio::time::sleep(LONGER / 3).await;
            stream.write_all(&[b'a'; 10]).await.unwrap();
        }
        let response = read_until(&mut stream, "\r\n\r\n30").await;
        assert!(response.starts_with("HTTP/1.1 200"), "{response}");

        stream.write_all(b"GET /stream HTTP/1.1\r\nHost: x\r\n\r\n").await.unwrap();
        let response = read_until(&mut stream, "part2;").await;
        assert!(response.contains("part0;"), "{response}");
    }

    #[tokio::test]
    async fn websockets_stay_open_while_nothing_is_said() {
        let server = start(app()).await;
        let (mut socket, _) = tokio_tungstenite::connect_async(format!("ws://{}/ws", server.addr)).await.expect("upgrade");
        tokio::time::sleep(LONGER).await;
        let message = tokio_tungstenite::tungstenite::Message::Text("hello".into());
        socket.send(message.clone()).await.unwrap();
        let echo = tokio::time::timeout(PATIENCE, socket.next()).await.unwrap().unwrap().unwrap();
        assert_eq!(echo, message);
    }

    /// 停机：不再收新连接，空闲的连接马上关，正在回的请求做完才返回。
    #[tokio::test]
    async fn shutdown_closes_idle_connections_and_waits_for_running_requests() {
        let server = start(app()).await;
        let mut idle = TcpStream::connect(server.addr).await.unwrap();
        idle.write_all(PING).await.unwrap();
        read_until(&mut idle, "pong").await;
        let mut busy = TcpStream::connect(server.addr).await.unwrap();
        busy.write_all(b"GET /stream HTTP/1.1\r\nHost: x\r\n\r\n").await.unwrap();
        read_until(&mut busy, "part0;").await;

        server.stop.send(true).unwrap();
        closed_by_server(&mut idle).await;
        assert!(!server.task.is_finished(), "还有请求在回");
        read_until(&mut busy, "part2;").await;
        tokio::time::timeout(PATIENCE, server.task).await.expect("连接都关了就返回").unwrap().unwrap();
        assert!(TcpStream::connect(server.addr).await.is_err(), "不再收新连接");
    }
}
