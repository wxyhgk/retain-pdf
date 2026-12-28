//! 失败归类。报错文字取自 issue（#7 #38 #80 #81 #135 #143 #162）和用户报的问题，用户名、论文标题换掉了。
use retainpdf_json::parse;
use retainpdf_stage_base::error::{ErrorInfo, Response};
use retainpdf_stage_base::failure::{classify, report_failure, tokens, StructuredFailure, Worker};
use retainpdf_stage_base::Error;

fn at(error: &ErrorInfo, default_stage: &str, provider: &str) -> StructuredFailure {
    classify(error, &Worker { default_stage, provider, ocr_vendor: "" })
}

fn code(kind: &str, message: &str, stage: &str) -> String {
    at(&ErrorInfo::new(kind, message), stage, "").code
}

fn declared(code: &str, message: &str) -> ErrorInfo {
    ErrorInfo { failure_code: code.into(), ..ErrorInfo::new("AgentStopped", message) }
}

fn response(status: i64, url: &str, body: &str) -> Option<Response> {
    Some(Response { status: Some(status), url: url.into(), body: body.into(), ..Response::default() })
}

#[test]
fn the_line_is_exactly_what_python_writes() {
    let error = ErrorInfo {
        trace: "Traceback (most recent call last):\nRuntimeError: code=A0211: token expired\n".into(),
        response: response(401, "https://mineru.net/api", r#"{"code": "A0211"}"#),
        ..ErrorInfo::new("RuntimeError", "MinerU API error code=A0211: token expired during mineru_processing\n")
    };
    let line = report_failure(&error, &Worker { default_stage: "ocr", provider: "ocr", ocr_vendor: "MinerU" });
    assert_eq!(
        line,
        "structured failure json: {\"failed_stage\":\"ocr\",\"failure_code\":\"auth_failed\",\"failure_category\":\"auth\",\
         \"provider_stage\":\"mineru_processing\",\"provider_code\":\"A0211\",\
         \"suggestion\":\"检查 ocr 凭据、模型 API Key 或相关访问令牌是否有效。\",\
         \"raw_excerpt\":\"MinerU API error code=A0211: token expired during mineru_processing\",\"stage\":\"ocr\",\
         \"error_type\":\"auth_failed\",\"summary\":\"鉴权失败\",\
         \"detail\":\"MinerU API error code=A0211: token expired during mineru_processing\",\"retryable\":false,\
         \"upstream_host\":\"\",\"provider\":\"mineru\",\"raw_exception_type\":\"RuntimeError\",\
         \"raw_exception_message\":\"MinerU API error code=A0211: token expired during mineru_processing\",\
         \"traceback\":\"Traceback (most recent call last):\\nRuntimeError: code=A0211: token expired\",\
         \"upstream\":{\"provider\":\"mineru\",\"http_status\":401,\"code\":\"A0211\"}}"
    );
    assert!(parse(line.split_once(": ").unwrap().1).is_ok());
}

#[test]
fn without_a_trace_the_chain_is_used() {
    let cause = ErrorInfo::new("ConnectionResetError", "[Errno 54] Connection reset by peer");
    let error = ErrorInfo { cause: Some(cause.into()), ..ErrorInfo::new("RuntimeError", "下载失败") };
    let failure = at(&error, "ocr", "");
    assert_eq!(failure.code, "connection_reset");
    assert_eq!(failure.trace, "ConnectionResetError: [Errno 54] Connection reset by peer\nRuntimeError: 下载失败");
}

#[test]
fn local_environment_failures() {
    let long = format!("C:\\Users\\someone\\AppData\\Roaming\\retain-pdf-desktop\\{}.pdf", "A rather long title ".repeat(12));
    let missing = |path: &str| ErrorInfo {
        files: vec![path.into()],
        ..ErrorInfo::new("FileNotFoundError", "[Errno 2] No such file or directory")
    };
    let own = std::env::current_exe().unwrap().with_file_name("gone.json");
    let wrapped = ErrorInfo { cause: Some(ErrorInfo::new("MemoryError", "").into()), ..ErrorInfo::new("RuntimeError", "x") };
    let too_long = std::io::Error::from_raw_os_error(if cfg!(target_os = "macos") { 63 } else { 36 });
    for (error, code) in [
        (ErrorInfo::new("ConnectionError", "('Connection aborted.', PermissionError(13, 'Permission denied'))"), "local_permission_denied"),
        (ErrorInfo::new("PermissionError", "[WinError 5] Access is denied: 'C:\\out.pdf'"), "local_permission_denied"),
        (ErrorInfo::new("RuntimeError", "[WinError 32] being used by another process: 'out.pdf'"), "local_permission_denied"),
        (ErrorInfo::new("MemoryError", ""), "out_of_memory"),
        (wrapped, "out_of_memory"),
        (ErrorInfo::new("ModuleNotFoundError", "No module named 'fitz'"), "runtime_environment_broken"),
        (ErrorInfo::new("ImportError", "_ssl.so: undefined symbol: _PyModule_Add"), "runtime_environment_broken"),
        (missing("/usr/lib/python3.11/site-packages/x/latex_commands.json"), "runtime_environment_broken"),
        (missing(own.to_str().unwrap()), "runtime_environment_broken"),
        (missing(&long), "path_too_long"),
        (
            ErrorInfo::new("RuntimeError", format!("No such file or directory: '{}'", long.replace('\\', "\\\\"))),
            "path_too_long",
        ),
        (ErrorInfo::os(&too_long, "x".as_ref()), "path_too_long"),
        (ErrorInfo::new("OSError", "[WinError 206] too long: 'C:\\x'"), "path_too_long"),
    ] {
        let failure = at(&error, "render", "rendering");
        assert_eq!((failure.code.as_str(), failure.category, failure.is_retryable), (code, "environment", false), "{error:?}");
        assert!(!failure.suggestion.is_empty());
    }
    for path in ["/data/jobs/a/rendered/page-1.typ", "C:\\Users\\someone\\out.pdf"] {
        assert_eq!(at(&missing(path), "render", "").code, "render_failed");
    }
    assert_eq!(code("RuntimeError", "failed to launch typst.exe: [WinError 5] Access is denied", "render"), "typst_runtime_failed");
    let io = std::io::Error::from_raw_os_error(2);
    assert_eq!(ErrorInfo::os(&io, "a.pdf".as_ref()).message, Error::os(&io, "a.pdf".as_ref()).message);
}

#[test]
fn network_failures_get_their_own_codes() {
    for (kind, message, expected) in [
        ("URLError", "<urlopen error [SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: unable to get local issuer certificate>", "tls_certificate_untrusted"),
        ("RuntimeError", "error sending request for url (https://api.anthropic.com/v1): invalid peer certificate: UnknownIssuer", "tls_certificate_untrusted"),
        ("ProxyError", "Unable to connect to proxy: failed to resolve", "proxy_failed"),
        ("URLError", "<urlopen error [Errno 8] nodename nor servname provided, or not known>", "dns_resolution_failed"),
        ("RuntimeError", "client error (Connect): dns error: failed to lookup address information", "dns_resolution_failed"),
        ("RuntimeError", "tcp connect error: Connection refused (os error 61)", "connection_refused"),
        ("OSError", "[WinError 10061] 由于目标计算机积极拒绝，无法连接。", "connection_refused"),
        ("OSError", "[Errno 65] No route to host", "network_unreachable"),
        ("TimeoutError", "The handshake operation timed out", "upstream_timeout"),
        ("SSLError", "[SSL: WRONG_VERSION_NUMBER] wrong version number", "tls_handshake_failed"),
        ("ConnectionError", "('Connection aborted.', RemoteDisconnected('Remote end closed connection'))", "connection_reset"),
    ] {
        let failure = at(&ErrorInfo::new(kind, message), "translation", "");
        assert_eq!(failure.code, expected, "{message}");
        assert_eq!(failure.category, if expected == "upstream_timeout" { "timeout" } else { "network" });
        assert_eq!(failure.is_retryable, expected != "tls_certificate_untrusted");
    }
    let advice = |reason: &str| at(&ErrorInfo::new("SSLError", format!("certificate verify failed: {reason}")), "", "").suggestion;
    assert!(advice("certificate has expired").contains("日期和时间"));
    assert!(advice("NotValidForName").contains("base_url"));
    assert!(advice("self-signed certificate").contains("2026.11.23"));
}

#[test]
fn declared_failures_win_over_words_and_status() {
    let reset = ErrorInfo::new("ConnectionResetError", "Connection reset by peer");
    let quota = ErrorInfo { cause: Some(reset.into()), ..declared("upstream_quota_exhausted", "stopped | HTTP 402") };
    assert_eq!(at(&quota, "translation", "").summary, "上游账户余额或额度不足");
    let limited = ErrorInfo { status_code: Some(429), ..declared("auth_failed", "code=1311") };
    assert_eq!(at(&limited, "translation", "").code, "auth_failed");
    let model = ErrorInfo { status_code: Some(404), ..declared("upstream_model_unavailable", "x") };
    assert!(at(&model, "translation", "").summary.starts_with("翻译模型不可用（HTTP 404）"));
    for (status, summary) in [
        (Some(402), "上游账户余额不足（402）"),
        (Some(429), "上游账户余额或额度不足（HTTP 429）"),
        (None, "上游账户余额或额度不足"),
    ] {
        let error = ErrorInfo { status_code: status, ..ErrorInfo::new("GlmOcrQuotaExhausted", "额度不足（code=1113）") };
        let failure = at(&error, "ocr", "glm_ocr");
        assert_eq!((failure.summary.as_str(), failure.provider_code.as_str(), failure.category), (summary, "1113", "billing"));
    }
}

#[test]
fn an_error_can_carry_its_own_wording() {
    let mut error = ErrorInfo {
        failure_summary: "PaddleOCR 今日额度已用完（12001）".into(),
        failure_suggestion: "明天再试".into(),
        failure_retryable: Some(false),
        ..declared("ocr_provider_failed", "deepseek 说 typst error")
    };
    let failure = at(&error, "ocr", "ocr");
    assert_eq!((failure.summary, failure.suggestion), (error.failure_summary.clone(), error.failure_suggestion.clone()));
    assert_eq!((failure.stage.as_str(), failure.category, failure.is_retryable), ("translation", "provider", false));
    error.failure_stage = "ocr".into();
    error.failure_code = "unknown".into();
    let failure = at(&error, "", "ocr");
    assert_eq!((failure.stage.as_str(), failure.code.as_str()), ("render", "render_failed"));
    let engine = at(&declared("render_engine_unavailable", "找不到 node"), "render", "rendering");
    assert_eq!((engine.category, engine.is_retryable), ("environment", false));
    assert!(engine.suggestion.contains("npm ci --omit=dev"));
    assert_eq!(at(&declared("phone_layout_no_result", "typst error"), "render", "").summary, "模型没有排出能打开的手机版");
}

#[test]
fn rejected_requests_quote_the_provider() {
    let reject = |status: i64, body: &str| {
        let response = response(status, "https://api.deepseek.com/v1", body);
        at(&ErrorInfo { response, ..ErrorInfo::new("HTTPError", "rejected") }, "translation", "")
    };
    let failure = reject(400, r#"{"error": {"message": "Unsupported  parameter:\n x"}}"#);
    assert_eq!(failure.summary, "上游服务拒绝请求（400）：Unsupported parameter: x");
    assert_eq!((failure.category, failure.is_retryable), ("input", false));
    let long = reject(422, &format!("{{\"error\": \"{}\"}}", "长".repeat(200))).summary;
    assert_eq!(long, format!("上游服务拒绝请求（422）：{}…", "长".repeat(159)));
    assert_eq!(reject(413, "not json").summary, "上游服务拒绝请求（413）");
    assert_eq!(reject(403, "").code, "auth_failed");
    assert_eq!(reject(429, "").code, "upstream_rate_limited");
}

#[test]
fn guesses_from_the_text() {
    for (message, stage, code) in [
        ("token expired while calling provider", "x", "auth_failed"),
        ("rate limited after 3 attempts: too many requests retry-after=60", "x", "upstream_rate_limited"),
        ("p007-b004: translated output still contains protocol/json shell", "translation", "translation_protocol_shell"),
        ("placeholder inventory mismatch", "x", "placeholder_unstable"),
        ("failed to download package from packages.typst.org", "x", "typst_dependency_download_failed"),
        ("typst compile exited with 1", "render", "render_failed"),
        ("Expecting value: line 1 column 1 (char 0)", "normalization", "json_decode_failed"),
        ("normalized document schema validation failed", "normalization", "document_schema_validation_failed"),
        ("source pdf not found: a.pdf", "normalization", "source_pdf_missing"),
        ("cannot open broken document", "normalization", "source_pdf_open_failed"),
        ("说不清", "x", "python_unhandled_exception"),
    ] {
        let failure = at(&ErrorInfo::new("RuntimeError", message), "x", "");
        assert_eq!((failure.stage.as_str(), failure.code.as_str()), (stage, code), "{message}");
    }
    assert_eq!(at(&ErrorInfo::new("E", "说不清"), "ocr", "paddle").category, "provider");
    assert_eq!(at(&ErrorInfo::new("E", "说不清"), "x", "translation").category, "internal");
}

#[test]
fn upstream_from_the_text() {
    let message = "0 items translated: HTTPError: 429 Client Error: Too Many for url: https://open.bigmodel.cn/api/v4 | \
                   response_body={\"error\":{\"code\":\"1302\"}} (3/3)";
    let upstream = at(&ErrorInfo::new("NothingTranslatedError", message), "translation", "translation").upstream.unwrap();
    assert_eq!((upstream.provider.as_str(), upstream.http_status, upstream.code.as_str()), ("zhipu", Some(429), "1302"));
    assert_eq!(at(&ErrorInfo::new("E", "https://api.deepseek.com:443/x"), "", "").upstream_host, "api.deepseek.com");
    // 地址写坏了不能让归类自己出错（Python 会）。
    assert!(at(&ErrorInfo::new("E", "400 Client Error for url: https://[::1"), "", "").upstream.is_some());
}

/// 没有结构化失败时 `retainpdf-core` 按同样的子串兜底，两边要一样。
#[test]
fn core_uses_the_same_tokens() {
    let core = include_str!("../../retainpdf-core/src/job_failure_network.rs");
    let strings = |name: &str| -> Vec<&str> {
        let (_, rest) = core.split_once(&format!("const {name}: &[&str] = &[")).expect(name);
        rest.split("];").next().unwrap().split('"').skip(1).step_by(2).collect()
    };
    for (name, ours) in [
        ("TLS_CERTIFICATE_TOKENS", tokens::TLS_CERTIFICATE_TOKENS),
        ("PROXY_FAILURE_TOKENS", tokens::PROXY_FAILURE_TOKENS),
        ("DNS_FAILURE_TOKENS", tokens::DNS_FAILURE_TOKENS),
        ("CONNECTION_REFUSED_TOKENS", tokens::CONNECTION_REFUSED_TOKENS),
        ("NETWORK_UNREACHABLE_TOKENS", tokens::NETWORK_UNREACHABLE_TOKENS),
        ("TIMEOUT_TOKENS", tokens::TIMEOUT_TOKENS),
        ("TLS_HANDSHAKE_TOKENS", tokens::TLS_HANDSHAKE_TOKENS),
        ("CONNECTION_RESET_TOKENS", tokens::CONNECTION_RESET_TOKENS),
    ] {
        assert_eq!(strings(name), ours, "{name}");
    }
}
