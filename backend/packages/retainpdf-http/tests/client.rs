//! 对着本机的假服务器试。
use retainpdf_http::Client;
use retainpdf_net::blocking::{Http, Reach, Reply, Request};
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::mpsc::{channel, Receiver};
use std::time::Duration;

type Answer = Box<dyn Fn(&mut TcpStream) + Send>;

/// 一个连接一个回应；收到的请求原样交回来。
fn serve(answers: Vec<Answer>) -> (String, Receiver<String>) {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    let (sender, received) = channel();
    std::thread::spawn(move || {
        for answer in answers {
            let (mut stream, _) = listener.accept().unwrap();
            let mut request = Vec::new();
            let mut buffer = [0; 65536];
            let is_done = |request: &[u8]| {
                let text = String::from_utf8_lossy(request).to_lowercase();
                let Some((head, body)) = text.split_once("\r\n\r\n") else { return false };
                let length = head.split("content-length: ").nth(1).and_then(|rest| rest.split("\r\n").next());
                body.len() >= length.map_or(0, |length| length.parse().unwrap())
            };
            while !is_done(&request) {
                let count = stream.read(&mut buffer).unwrap();
                request.extend_from_slice(&buffer[..count]);
            }
            _ = sender.send(String::from_utf8_lossy(&request).into_owned());
            answer(&mut stream);
        }
    });
    (url, received)
}

fn reply(text: &str) -> Box<dyn Fn(&mut TcpStream) + Send> {
    let text = text.replace('\n', "\r\n");
    Box::new(move |stream| stream.write_all(text.as_bytes()).unwrap())
}

fn send(method: &'static str, url: &str, body: &[u8]) -> Result<Reply, &'static str> {
    send_within(Reach::Anywhere, method, url, body)
}

fn send_within(reach: Reach, method: &'static str, url: &str, body: &[u8]) -> Result<Reply, &'static str> {
    let headers = [("Authorization", "Bearer secret".to_owned()), ("Content-Type", "text/plain".to_owned())];
    let request = Request { method, url, headers: &headers, body, timeout: Duration::from_millis(400), reach };
    Client::new().unwrap().send(&request).map_err(|broken| broken.kind)
}

#[test]
fn uploads_say_how_long_they_are() {
    let (url, received) = serve(vec![reply("HTTP/1.1 418 Teapot\nX-A: 1\nContent-Length: 2\nConnection: close\n\nhi")]);
    let body = vec![b'a'; 200_000];
    let answer = send("POST", &url, &body).unwrap();
    assert_eq!((answer.status, answer.header("x-a"), &*answer.body), (418, "1", &b"hi"[..]));
    let request = received.recv().unwrap().to_lowercase();
    assert!(request.contains("content-length: 200000\r\n") && !request.contains("transfer-encoding"));
    assert!(request.ends_with(&"a".repeat(200_000)));
}

#[test]
fn redirects_like_requests() {
    let last = "HTTP/1.1 200 OK\nContent-Length: 0\nConnection: close\n\n";
    let (other, other_received) = serve(vec![reply(last)]);
    let moved = |status: u16, to: &str| {
        reply(&format!("HTTP/1.1 {status} Moved\nLocation: {to}\nContent-Length: 0\nConnection: close\n\n"))
    };
    let (url, received) = serve(vec![moved(307, "/again"), moved(302, "/then"), moved(302, &format!("{other}/away?x=1"))]);
    let answer = send("POST", &url, b"body").unwrap();
    assert_eq!(answer.url, format!("{other}/away?x=1"));
    let requests = [(); 3].map(|()| received.recv().unwrap());
    assert!(requests[1].starts_with("POST /again ") && requests[1].ends_with("\r\n\r\nbody"));
    assert!(requests[2].starts_with("GET /then ") && requests[2].contains("Bearer") && !requests[2].contains("text/plain"));
    // 到了别的端口，Key 不跟过去
    assert!(!other_received.recv().unwrap().contains("Bearer"));
}

#[test]
fn failures_have_the_names_requests_uses() {
    let hang = || Box::new(|_: &mut TcpStream| std::thread::sleep(Duration::from_secs(2))) as Box<dyn Fn(&mut TcpStream) + Send>;
    let one = |answer| serve(vec![answer]).0;
    assert_eq!(send("POST", &one(hang()), b"x").unwrap_err(), "ReadTimeout");
    assert_eq!(send("GET", &one(hang()), b"").unwrap_err(), "ConnectionError");
    assert_eq!(send("POST", &one(Box::new(|_| {})), b"x").unwrap_err(), "ConnectionError");
    let short = || reply("HTTP/1.1 200 OK\nContent-Length: 10\n\nhi");
    assert_eq!(send("POST", &one(short()), b"x").unwrap_err(), "ChunkedEncodingError");
    let port = TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port();
    assert_eq!(send("GET", &format!("http://127.0.0.1:{port}"), b"").unwrap_err(), "ConnectionError");
    assert_eq!(send("GET", "ftp://a/b", b"").unwrap_err(), "InvalidSchema");
    assert_eq!(send("GET", "nothing", b"").unwrap_err(), "InvalidURL");
}

#[test]
fn a_slow_body_is_not_a_timeout() {
    let (url, _received) = serve(vec![Box::new(|stream| {
        stream.write_all(b"HTTP/1.1 200 OK\r\nContent-Length: 4\r\n\r\n").unwrap();
        for _ in 0..4 {
            std::thread::sleep(Duration::from_millis(250));
            stream.write_all(b"x").unwrap();
        }
    })]);
    assert_eq!(send("GET", &url, b"").unwrap().body, b"xxxx");
}

#[test]
fn addresses_from_replies_reach_only_the_public_and_the_configured_host() {
    let ok = "HTTP/1.1 200 OK\nContent-Length: 2\nConnection: close\n\nhi";
    let (inner, _received) = serve(vec![reply(ok)]);
    let port = inner.rsplit(':').next().unwrap();
    let get = |url: &str| send_within(Reach::PublicOr(&inner), "GET", url, b"").map(|reply| reply.body);
    for url in [&*format!("http://localhost:{port}/"), &format!("http://[::1]:{port}/"), "http://10.0.0.1/", "file:///etc/hosts"] {
        assert_eq!(get(url), Err("AddressRefused"), "{url}");
    }
    let (away, _received) = serve(vec![reply(&format!("HTTP/1.1 302 Found\nLocation: http://localhost:{port}/\nContent-Length: 0\nConnection: close\n\n"))]);
    assert_eq!(get(&away), Err("AddressRefused"));
    assert_eq!(get(&inner), Ok(b"hi".to_vec()));
}
