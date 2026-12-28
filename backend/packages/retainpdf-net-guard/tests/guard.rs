use retainpdf_net_guard::{host, is_public, GetError, Guarded};
use std::time::Duration;
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpListener;

fn guarded() -> Guarded {
    Guarded::new(|| reqwest::Client::builder().timeout(Duration::from_secs(5))).unwrap()
}

/// 每个连接都回这一段；返回端口。
async fn serve(answer: String) -> u16 {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let port = listener.local_addr().unwrap().port();
    tokio::spawn(async move {
        loop {
            let (mut socket, _) = listener.accept().await.unwrap();
            _ = socket.read(&mut [0; 4096]).await;
            _ = socket.write_all(answer.as_bytes()).await;
        }
    });
    port
}

const OK: &str = "HTTP/1.1 200 OK\r\nContent-Length: 2\r\nConnection: close\r\n\r\nhi";

#[test]
fn only_routable_addresses_are_public() {
    for ip in ["1.1.1.1", "192.0.66.1", "100.63.0.1", "2606:4700::1111", "::ffff:8.8.8.8", "64:ff9b::808:808", "2002:808:808::1"] {
        assert!(is_public(ip.parse().unwrap()), "{ip}");
    }
    for ip in [
        "127.0.0.1", "0.0.0.0", "10.0.0.1", "172.16.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "198.18.0.1",
        "192.0.0.1", "192.0.2.1", "224.0.0.1", "255.255.255.255", "::1", "::", "fe80::1", "fd00::1", "ff02::1",
        "::ffff:127.0.0.1", "64:ff9b::a00:1", "2002:7f00:1::1", "2001:db8::1", "::7f00:1",
    ] {
        assert!(!is_public(ip.parse().unwrap()), "{ip}");
    }
}

#[tokio::test]
async fn inner_addresses_are_refused_however_they_are_written() {
    let port = serve(OK.into()).await;
    for address in ["127.0.0.1", "127.1", "2130706433", "0x7f000001", "[::1]", "[::ffff:127.0.0.1]", "localhost", "localhost."] {
        let refused = guarded().get(&format!("http://{address}:{port}/a.png"), "").await;
        assert!(matches!(refused, Err(GetError::Refused)), "{address}: {refused:?}");
    }
    for url in ["file:///etc/passwd", "ftp://example.com/a", "http://", "http://169.254.169.254/latest/meta-data"] {
        assert!(matches!(guarded().get(url, "").await, Err(GetError::Refused)), "{url}");
    }
}

#[tokio::test]
async fn the_configured_host_is_allowed_but_may_not_lead_inside() {
    let port = serve(OK.into()).await;
    let trusted = host(&format!("http://127.0.0.1:{port}/api"));
    let trusted = &trusted;
    let get = |url: String| async move { guarded().get(&url, trusted).await };
    assert_eq!(get(format!("http://127.0.0.1:{port}/a.png")).await.unwrap().bytes().await.unwrap(), "hi");
    for to in [format!("http://localhost:{port}/a.png"), format!("http://[::1]:{port}/"), "file:///etc/passwd".into()] {
        let away = serve(format!("HTTP/1.1 302 Found\r\nLocation: {to}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")).await;
        assert!(matches!(get(format!("http://127.0.0.1:{away}/a.png")).await, Err(GetError::Refused)), "{to}");
    }
    let back = serve(format!("HTTP/1.1 302 Found\r\nLocation: http://127.0.0.1:{port}/\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")).await;
    assert!(get(format!("http://127.0.0.1:{back}/a.png")).await.is_ok());
}

#[tokio::test]
async fn reasons_do_not_show_the_signed_address() {
    let port = serve("HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".into()).await;
    for url in [format!("http://127.0.0.1:{port}/a?sign=SECRET"), "http://127.0.0.1:1/a?sign=SECRET".into()] {
        let Err(GetError::Failed(reason)) = guarded().get(&url, "127.0.0.1").await else { panic!("{url}") };
        assert!(!reason.is_empty() && !reason.contains("SECRET"), "{reason}");
    }
}
