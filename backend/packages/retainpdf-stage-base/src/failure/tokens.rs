//! 网络失败的判据：都是小写子串，对着「类型 + 说明 + 错误经过」的小写全文找。
//!
//! 三种写法都要认：Python 标准库、requests / urllib3、Rust 的 reqwest / rustls / hyper；errno 写了 macOS、Linux、Windows
//! 三家的号。`retainpdf-core` 的 `job_failure_network.rs` 有同一套（没有结构化失败时兜底用），改一边两边都改。

pub const TLS_CERTIFICATE_TOKENS: &[&str] = &[
    "certificate_verify_failed",
    "certificate verify failed",
    "sslcertverificationerror",
    "invalid peer certificate",
    "unknownissuer",
    "unable to get local issuer certificate",
    "self signed certificate",
    "self-signed certificate",
    "certificate has expired",
    "certificate is not valid for",
    "notvalidforname",
    "hostname mismatch",
];

pub const PROXY_FAILURE_TOKENS: &[&str] = &[
    "proxyerror",
    "unable to connect to proxy",
    "cannot connect to proxy",
    "tunnel connection failed",
    "proxy authentication required",
];

pub const DNS_FAILURE_TOKENS: &[&str] = &[
    "failed to resolve",
    "temporary failure in name resolution",
    "nameresolutionerror",
    "socket.gaierror",
    "nodename nor servname provided",
    "name or service not known",
    "getaddrinfo failed",
    "no address associated with hostname",
    "failed to lookup address information",
    "dns error",
];

pub const CONNECTION_REFUSED_TOKENS: &[&str] = &[
    "connection refused",
    "connectionrefusederror",
    "errno 61]",
    "errno 111]",
    "winerror 10061",
    "os error 61)",
    "os error 111)",
    "os error 10061)",
    "actively refused",
    "积极拒绝",
];

pub const NETWORK_UNREACHABLE_TOKENS: &[&str] = &[
    "network is unreachable",
    "no route to host",
    "host is down",
    "errno 51]",
    "errno 65]",
    "errno 101]",
    "errno 113]",
    "winerror 10051",
    "winerror 10065",
    "os error 51)",
    "os error 101)",
];

pub const TIMEOUT_TOKENS: &[&str] = &[
    "readtimeout",
    "connecttimeout",
    "timed out",
    "timeouterror",
];

pub const TLS_HANDSHAKE_TOKENS: &[&str] = &[
    "sslerror",
    "[ssl:",
    "wrong_version_number",
    "wrong version number",
    "eof occurred in violation of protocol",
    "unexpected_eof_while_reading",
    "unexpected eof while reading",
    "tlsv1 alert",
    "sslv3 alert",
    "handshake failure",
    "record layer failure",
    "tls handshake",
];

pub const CONNECTION_RESET_TOKENS: &[&str] = &[
    "connection reset",
    "connectionreseterror",
    "connection aborted",
    "connectionabortederror",
    "remotedisconnected",
    "remote end closed connection",
    "incompleteread",
    "connection closed before message completed",
    "errno 54]",
    "errno 104]",
    "winerror 10054",
    "os error 54)",
    "os error 104)",
    "os error 10054)",
];
