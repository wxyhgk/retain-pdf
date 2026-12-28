//! 从 `backend/base/tests` 搬来，加上几条整行对照。和 Python 的大批量对照在 `tools/compare.py`。
use retainpdf_json::{array, object, parse, to_string, Object, Style, Value};
use retainpdf_stage_base::cache_ttl::{prune_expired_once, ttl_seconds};
use retainpdf_stage_base::error::{ErrorInfo, Response};
use retainpdf_stage_base::events::{Event, EventWriter, Events, StdoutSink};
use retainpdf_stage_base::io::*;
use retainpdf_stage_base::ocr_stream::*;
use retainpdf_stage_base::paths::{agent_request_cache_dir, output_dir, resolve, JobDir};
use retainpdf_stage_base::secrets::{get_secret, resolve_credential_ref};
use retainpdf_stage_base::upstream::*;
use retainpdf_stage_base::upstream_wait::{error_code_from_body, vendor_for_base_url, wait_reason, Wait};
use retainpdf_stage_base::usage::{usage_stage, Call, Ledger};
use retainpdf_stage_base::{toc_upgrade, Error};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

/// 用完删掉的临时目录。
struct Dir(PathBuf);

impl Dir {
    fn new(name: &str) -> Self {
        let dir = std::env::temp_dir().join(format!("retainpdf-stage-base-{}-{name}", std::process::id()));
        _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        Self(resolve(&dir))
    }
}

impl Drop for Dir {
    fn drop(&mut self) {
        _ = std::fs::remove_dir_all(&self.0);
    }
}

fn files(dir: &Path) -> Vec<String> {
    let names = std::fs::read_dir(dir).unwrap().map(|entry| entry.unwrap().file_name().into_string().unwrap());
    let mut names: Vec<_> = names.collect();
    names.sort();
    names
}

// ── 事件 ──

type Seen = Arc<Mutex<Vec<Value>>>;

fn events(dir: &Dir) -> (Events, Seen) {
    let seen = Seen::default();
    let sink = seen.clone();
    let publish = move |record: &Value| {
        sink.lock().unwrap().push(record.clone());
        Ok(())
    };
    (EventWriter::new("job-1", &dir.0.join("logs"), "", publish).unwrap().into(), seen)
}

fn rows(events: &Events) -> Vec<Value> {
    let text = std::fs::read_to_string(events.writer().unwrap().path()).unwrap();
    assert!(text.ends_with('\n'));
    text.lines().map(|line| parse(line).unwrap()).collect()
}

fn progress(events: &Events, current: i64) {
    let event = Event {
        stage: "translating",
        substage: "translation_batches",
        message: &format!("已翻译 {current}/10 块"),
        progress_current: Some(current),
        progress_total: Some(10),
        payload: [("progress_unit", Value::from("block")), ("batch_current", current.into())].into_iter().collect(),
        ..Event::default()
    };
    events.stage_progress(event).unwrap();
}

fn transitions(rows: &[Value]) -> Vec<Option<&str>> {
    rows.iter().map(|row| row["payload"]["upstream_wait_transition"].as_str()).collect()
}

fn wait(provider: &str, http_status: i64, seconds: f64) -> Wait<'_> {
    Wait { provider, http_status, seconds, ..Wait::default() }
}

#[test]
fn an_event_line_is_exactly_what_python_writes() {
    let dir = Dir::new("line");
    let (events, seen) = events(&dir);
    progress(&events, 3);
    let row = &rows(&events)[0];
    assert_eq!(seen.lock().unwrap()[0], *row);
    let time = row["ts"].as_str().unwrap();
    let expected = format!(
        "{{\"job_id\": \"job-1\", \"seq\": 1, \"ts\": \"{time}\", \"created_at\": \"{time}\", \"level\": \"info\", \
         \"user_stage\": \"translation\", \"stage\": \"translating\", \"substage\": \"translation_batches\", \
         \"stage_detail\": \"已翻译 3/10 块\", \"provider\": \"\", \"provider_stage\": \"\", \"event_type\": \"stage_progress\", \
         \"semantic_event_type\": \"progress\", \"message\": \"已翻译 3/10 块\", \"progress_current\": 3, \"progress_total\": 10, \
         \"progress_unit\": \"block\", \"retry_count\": null, \"elapsed_ms\": null, \
         \"payload\": {{\"progress_unit\": \"block\", \"batch_current\": 3}}, \
         \"schema\": \"pipeline_stage_observation_v1\", \"schema_version\": 1}}\n"
    );
    assert_eq!(std::fs::read_to_string(events.writer().unwrap().path()).unwrap(), expected);
}

#[test]
fn progress_never_goes_back() {
    let dir = Dir::new("monotonic");
    let (events, seen) = events(&dir);
    for current in [3, 1, 4] {
        progress(&events, current);
    }
    for (current, total) in [(2, 5), (1, 5), (1, 6)] {
        events.render_page_progress(current, total, "页", Object::new()).unwrap();
    }
    let seen: Vec<_> = seen.lock().unwrap().iter().map(|row| row["progress_current"].as_i64().unwrap()).collect();
    assert_eq!(seen, [3, 3, 4, 2, 2], "倒退的页不发；换了总页数的发，数字照旧不倒退");
}

#[test]
fn published_artifacts_reach_the_sink() {
    let dir = Dir::new("artifact");
    let (events, seen) = events(&dir);
    events.artifact_published("pdf", &dir.0.join("a/../b.pdf"), "saving", "", Object::new()).unwrap();
    let row = &seen.lock().unwrap()[0];
    assert_eq!(row["message"].as_str(), Some("artifact published: pdf"));
    assert_eq!(row["payload"]["path"].as_str(), dir.0.join("b.pdf").to_str());
}

#[test]
fn a_partial_trailing_line_is_dropped_so_seq_keeps_increasing() {
    let dir = Dir::new("partial");
    let mut seqs = Vec::new();
    for count in [5, 3, 1] {
        let writer = EventWriter::new("job-1", &dir.0, "", StdoutSink).unwrap();
        for _ in 0..count {
            let event = Event { stage: "translating", event_type: "note", message: "m", ..Event::default() };
            seqs.push(writer.emit(event).unwrap()["seq"].as_i64().unwrap());
        }
        let mut file = std::fs::OpenOptions::new().append(true).open(writer.path()).unwrap();
        file.write_all(b"{\"job_id\": \"job-1\", \"seq\": 6, \"ts\": \"2026-11-").unwrap();
    }
    assert_eq!(seqs, (1..=9).collect::<Vec<_>>());
    let events = Events::from(EventWriter::new("job-1", &dir.0, "", StdoutSink).unwrap());
    assert_eq!(rows(&events).len(), 9);
}

#[test]
fn a_wait_reports_start_and_end_without_moving_progress() {
    let dir = Dir::new("wait");
    let (events, _) = events(&dir);
    progress(&events, 3);
    let info = Wait {
        attempt: Some(1),
        max_attempts: Some(2),
        code: "rate_limit_exceeded",
        source: "retry_after",
        ..wait("deepseek", 429, 30.0)
    };
    drop(events.upstream_wait("translation", &info).unwrap());
    let rows = rows(&events);
    assert_eq!(transitions(&rows), [None, Some("started"), Some("ended")]);
    for row in &rows[1..] {
        for key in ["event_type", "schema", "stage", "substage", "progress_current", "progress_total", "progress_unit", "stage_detail"] {
            assert_eq!(row[key], rows[0][key], "{key}");
        }
        assert_eq!(row["payload"]["batch_current"].as_i64(), Some(3));
    }
    assert_eq!(rows[1]["message"].as_str(), Some("服务商限流，等待中（deepseek HTTP 429，约 30 秒后重试）"));
    assert!(rows[2]["payload"]["upstream_wait"].is_null());
}

#[test]
fn other_statuses_are_silent() {
    let dir = Dir::new("silent");
    let (events, seen) = events(&dir);
    for status in [500, 502, 504, 0] {
        drop(events.upstream_wait("translation", &wait("deepseek", status, 2.0)).unwrap());
    }
    assert!(seen.lock().unwrap().is_empty());
    let none = Events::none();
    drop(none.upstream_wait("translation", &wait("deepseek", 429, 1.0)).unwrap());
    progress(&none, 1);
}

#[test]
fn concurrent_waits_are_merged() {
    let dir = Dir::new("merged");
    let (events, _) = events(&dir);
    progress(&events, 4);
    let first = events.upstream_wait("translation", &wait("qwen", 429, 5.0)).unwrap();
    let second = events.upstream_wait("translate", &wait("qwen", 503, 60.0)).unwrap();
    progress(&events, 5);
    drop(first);
    drop(second);
    progress(&events, 6);
    let rows = rows(&events);
    assert_eq!(transitions(&rows), [None, Some("started"), None, Some("ended"), None]);
    assert_eq!(rows[2]["payload"]["upstream_wait"]["http_status"].as_i64(), Some(503));
    assert_eq!(rows[3]["progress_current"].as_i64(), Some(5));
    assert!(rows[4]["payload"].as_object().unwrap().get("upstream_wait").is_none());
}

#[test]
fn waits_from_many_threads_stay_in_order() {
    let dir = Dir::new("threads");
    let (events, seen) = events(&dir);
    std::thread::scope(|scope| {
        for _ in 0..8 {
            scope.spawn(|| drop(events.upstream_wait("ocr", &wait("glm_ocr", 529, 1.0)).unwrap()));
        }
    });
    let rows = rows(&events);
    assert_eq!(rows, *seen.lock().unwrap());
    let seqs: Vec<_> = rows.iter().map(|row| row["seq"].as_i64().unwrap() as usize).collect();
    assert_eq!(seqs, (1..=rows.len()).collect::<Vec<_>>());
    assert_eq!(rows.len() % 2, 0);
    assert!(rows.iter().all(|row| row["stage"].as_str() == Some("ocr_processing")));
    assert_eq!(transitions(&rows).last(), Some(&Some("ended")));
}

#[test]
fn wait_info_and_its_limits() {
    let now = UNIX_EPOCH + Duration::from_micros(1_798_448_645_123_999);
    let info = wait("", 429, 2.0004999).info(now).unwrap();
    assert_eq!(
        to_string(&info.into(), &Style::default()),
        "{\"provider\": \"custom\", \"http_status\": 429, \"reason\": \"rate_limited\", \"code\": null, \"retry_after_s\": 2.0, \
         \"wait_source\": null, \"attempt\": null, \"max_attempts\": null, \"started_at\": \"2026-12-28T09:04:05.123Z\", \
         \"until\": \"2026-12-28T09:04:07.124Z\"}"
    );
    for (seconds, message) in [(f64::INFINITY, "cannot convert float infinity to integer"), (3e11, "date value out of range")] {
        assert_eq!(wait("x", 429, seconds).info(now).unwrap_err(), Error::overflow(message));
    }
    assert_eq!([429, 529, 503, 500].map(wait_reason), [Some("rate_limited"), Some("overloaded"), Some("unavailable"), None]);
}

// ── 上游信息 ──

#[test]
fn vendors_by_address() {
    for (url, vendor, wait_vendor) in [
        ("https://api.openai.com/v1", "openai", "openai"),
        ("https://api.anthropic.com", "anthropic", "anthropic"),
        ("https://api.deepseek.com/v1/chat/completions", "deepseek", "deepseek"),
        ("https://open.bigmodel.cn/api/paas/v4", "zhipu", "zhipu"),
        ("https://api.z.ai/api/paas/v4", "zhipu", "custom"),
        ("https://x.dashscope.aliyuncs.com/compatible-mode/v1", "qwen", "qwen"),
        ("https://dashscope-intl.aliyuncs.com/v1", "qwen", "qwen"),
        ("https://user:pw@OpenCode.ai:443/zen/v1", "opencode", "opencode"),
        ("https://my-proxy.example/v1", "custom", "custom"),
        ("https://api.openai.com.evil.example/v1", "custom", "custom"),
        ("https://notapi.openai.com/v1", "custom", "custom"),
        ("api.openai.com", "openai", "custom"),
        ("", "", "custom"),
    ] {
        assert_eq!(llm_vendor_for_url(url).unwrap(), vendor, "{url}");
        assert_eq!(vendor_for_base_url(url), wait_vendor, "{url}");
    }
    for (url, message) in [
        ("https://[::1", "Invalid IPv6 URL"),
        ("https://[1.2.3.4]/", "An IPv4 address cannot be in brackets"),
        ("https://a℀b.com", "netloc 'a℀b.com' contains invalid characters under NFKC normalization"),
    ] {
        assert_eq!(llm_vendor_for_url(url).unwrap_err(), Error::value(message));
    }
}

#[test]
fn error_codes_in_each_vendor_shape() {
    for (body, code) in [
        (r#"{"error": {"type": "insufficient_quota", "code": "insufficient_quota"}}"#, "insufficient_quota"),
        (r#"{"error": {"type": "rate_limit_error", "code": null}}"#, "rate_limit_error"),
        (r#"{"type": "error", "error": {"type": "rate_limit_error", "details": {"error_code": "spend"}}}"#, "spend"),
        (r#"{"error": {"code": 1302}}"#, "1302"),
        (r#"{"code": "Arrearage", "message": "Access denied"}"#, "Arrearage"),
        (r#"{"code": -60018, "msg": "quota", "data": null}"#, "-60018"),
        (r#"{"errorCode": 10003, "logId": "x"}"#, "10003"),
        (r#"{"code": 0, "msg": "ok"}"#, ""),
        (r#"{"error": {"code": "", "type": ""}}"#, ""),
        ("[]", ""),
        ("null", ""),
    ] {
        assert_eq!(provider_error_code(&parse(body).unwrap()), code, "{body}");
    }
    let text = "429 Client Error | response_body={\"error\":{\"code\":\"1113\",\"message\":\"余额 | 请充值\"}} (3/3 failed)";
    assert_eq!(response_body_code(text), "1113");
    for text in ["response_body=<empty>", "response_body={\"error\":{\"code\":\"1113\"...", "no body"] {
        assert_eq!(response_body_code(text), "");
    }
    assert_eq!(error_code_from_body(r#"{"type":"error","error":{"type":"overloaded_error"}}"#), "overloaded_error");
    assert_eq!(error_code_from_body(&format!("{{\"code\": \"{}\"}}", "x".repeat(65))), "");
}

fn http_error(status: i64, body: &str, url: &str) -> ErrorInfo {
    let response = Response { status: Some(status), url: url.into(), body: body.into(), ..Response::default() };
    ErrorInfo { response: Some(response), ..ErrorInfo::new("HTTPError", status.to_string()) }
}

fn upstream(provider: &str, http_status: i64, code: &str) -> Option<Upstream> {
    Some(Upstream { provider: provider.into(), http_status: Some(http_status), code: code.into() })
}

#[test]
fn upstream_info_of_a_failure() {
    let mut error = http_error(429, r#"{"error": {"code": "quota"}}"#, "https://api.openai.com/v1");
    assert_eq!(upstream_info(&error, ""), upstream("openai", 429, "quota"));
    assert_eq!(upstream_info(&error, "glm_ocr"), upstream("glm_ocr", 429, "quota"));

    let wrapped = ErrorInfo { cause: Some(error.clone().into()), ..ErrorInfo::new("RuntimeError", "wrapped") };
    assert_eq!(upstream_info(&wrapped, ""), upstream("openai", 429, "quota"));
    let unrelated = ErrorInfo { context: Some(error.clone().into()), ..ErrorInfo::default() };
    assert_eq!(upstream_info(&unrelated, ""), None, "处理别的错误时出的错不算");
    let nothing_translated = ErrorInfo { upstream_error: Some(error.clone().into()), ..ErrorInfo::default() };
    assert_eq!(upstream_info(&nothing_translated, ""), upstream("openai", 429, "quota"));

    error.tag("deepseek", Some(503), "b");
    error.tag("openai", Some(400), "c");
    assert_eq!(upstream_info(&error, "x"), upstream("deepseek", 503, "b"), "写明的优先，先写的优先");

    let error = http_error(502, "not json", "https://api.anthropic.com/v1/messages");
    assert_eq!(upstream_info(&error, ""), upstream("anthropic", 502, ""));
    let mut timeout = ErrorInfo::new("TimeoutError", "timed out");
    timeout.tag("openai", Some(0), "0");
    assert_eq!(upstream_info(&timeout, "paddle"), None, "只知道服务商查不了目录");
}

// ── 落盘 ──

#[test]
fn atomic_writes_replace_or_leave_the_old_file() {
    let dir = Dir::new("atomic");
    let path = dir.0.join("a/b.json");
    let value = object! { "中文" => array![1, 2.0] };
    for (layout, text) in [
        (Layout::Indent(2), "{\n  \"中文\": [\n    1,\n    2.0\n  ]\n}"),
        (Layout::Line, "{\"中文\": [1, 2.0]}"),
        (Layout::Compact, "{\"中文\":[1,2.0]}"),
    ] {
        save_json(&path, &Value::Null, layout).unwrap();
        save_json_atomic(&path, &value, layout, true).unwrap();
        assert_eq!(std::fs::read_to_string(&path).unwrap(), text);
        assert_eq!(load_json(&path).unwrap(), value);
    }
    let failed = atomic_write(&path, true, |out| {
        out.write_all(&[b'x'; 100_000])?;
        Err(Error::type_error("写不出来"))
    });
    assert_eq!(failed, Err(Error::type_error("写不出来")));
    assert_eq!(load_json(&path).unwrap(), value);
    assert_eq!(files(path.parent().unwrap()), ["b.json"], "临时文件要换上或删掉");

    std::fs::create_dir(dir.0.join("dir")).unwrap();
    let error = atomic_write_bytes(&dir.0.join("dir"), b"x", false).unwrap_err();
    assert!(error.message.contains("' -> '"), "{error}");
    assert_eq!(files(&dir.0), ["a", "dir"]);
}

#[test]
fn old_cache_files_go_new_ones_and_links_stay() {
    let dir = Dir::new("cache");
    let write = |name: &str, days: u64| {
        let path = dir.0.join(name);
        std::fs::create_dir_all(path.parent().unwrap()).unwrap();
        let file = std::fs::File::create(&path).unwrap();
        file.set_modified(SystemTime::now() - Duration::from_secs(days * 86400)).unwrap();
        path
    };
    let (old, new, outside) = (write("cache/ab/old", 100), write("cache/cd/new", 1), write("keep", 500));
    let root = dir.0.join("cache");
    #[cfg(unix)]
    std::os::unix::fs::symlink(&outside, root.join("link")).unwrap();
    assert_eq!(prune_expired_once(&root, 90.0 * 86400.0, "test cache"), 1);
    assert!(!old.exists() && new.exists() && outside.exists());
    #[cfg(unix)]
    assert!(root.join("link").is_symlink());
    write("cache/again", 100);
    assert_eq!(prune_expired_once(&root, 86400.0, "again"), 0, "一个进程只清一次");
    write("off/a", 100);
    assert_eq!(prune_expired_once(&dir.0.join("off"), 0.0, "off"), 0);
    assert_eq!(prune_expired_once(&dir.0.join("missing"), 1.0, "missing"), 0);
}

#[test]
fn toc_upgrade_marker() {
    let dir = Dir::new("toc");
    let original = dir.0.join("other/document.v1.json");
    assert_eq!(toc_upgrade::upgraded_document_for(&dir.0, &original), None);
    let marker = object! { "schema" => toc_upgrade::MARKER_SCHEMA, "from" => original.to_str() };
    save_json(&toc_upgrade::marker_path(&dir.0), &marker, Layout::Indent(2)).unwrap();
    assert_eq!(toc_upgrade::upgraded_document_for(&dir.0, &original), None, "补拆后的文档还没写");
    let own = toc_upgrade::own_document_path(&dir.0);
    save_json(&own, &Object::new().into(), Layout::Indent(2)).unwrap();
    assert_eq!(toc_upgrade::upgraded_document_for(&dir.0, &dir.0.join("x/../other/document.v1.json")), Some(own));
    assert_eq!(toc_upgrade::upgraded_document_for(&dir.0, &dir.0), None);
}

// ── 台账、OCR 流 ──

#[test]
fn usage_ledger_appends_one_line_per_request() {
    let dir = Dir::new("usage");
    let path = dir.0.join("artifacts/usage.jsonl");
    let ledger = Ledger::new(&path, "job-1");
    let call = Call {
        model: " deepseek-chat ",
        base_url: "https://API.deepseek.com/v1",
        protocol: "openai",
        request_label: "Refine-Editor page 3",
    };
    let usage = parse(r#"{"prompt_tokens": 12, "completion_tokens": 3.9, "prompt_tokens_details": {"cached_tokens": 0}}"#).unwrap();
    ledger.record(&usage, &call).unwrap();
    ledger.record(&Value::Null, &Call::default()).unwrap();
    let text = std::fs::read_to_string(&path).unwrap();
    let rows: Vec<_> = text.lines().map(|line| line.split_once("\"source\"").unwrap().1).collect();
    assert_eq!(
        rows,
        [
            ":\"pipeline\",\"job_id\":\"job-1\",\"stage\":\"refine_editor\",\"model\":\"deepseek-chat\",\"host\":\"api.deepseek.com\",\
             \"protocol\":\"openai\",\"input\":12,\"output\":3,\"cache_hit\":0,\"cache_write\":null,\"reasoning\":null,\"usage_reported\":true}",
            ":\"pipeline\",\"job_id\":\"job-1\",\"stage\":\"unspecified\",\"model\":\"\",\"host\":\"\",\"protocol\":\"\",\
             \"input\":0,\"output\":0,\"cache_hit\":null,\"cache_write\":null,\"reasoning\":null,\"usage_reported\":false}",
        ]
    );
    Ledger::default().record(&usage, &call).unwrap();
    Ledger::new(&path.join("below-a-file"), "").record(&usage, &call).unwrap();
    assert!(ledger.record(&parse(r#"{"prompt_tokens": NaN}"#).unwrap(), &call).is_err());
    assert_eq!(["book: a", "refine-", "ocr page", "ocr", "?"].map(usage_stage), ["translation", "refine", "ocr", "other", "other"]);
}

fn no_wait() -> Result<(), Box<ErrorInfo>> {
    panic!("不该再等")
}

fn pages(count: usize) -> Value {
    object! { "pages" => vec![Value::from(Object::new()); count] }
}

fn old_manifest(dir: &Dir, seq: i64, failed: bool) {
    let manifest = object! {
        "schema" => OCR_STREAM_SCHEMA, "seq" => seq, "ready_pages" => 2, "total_pages" => 3, "failed" => failed, "error" => "old",
    };
    save_json(&manifest_path(&dir.0), &manifest, Layout::Indent(2)).unwrap();
}

#[test]
fn ocr_stream_continues_the_old_seq() {
    let dir = Dir::new("stream-seq");
    old_manifest(&dir, 4, false);
    let old = read_ocr_stream(&dir.0).unwrap().unwrap();
    assert_eq!((old.ready_pages, old.document_path), (vec![0, 1], document_path(&dir.0)), "旧清单没写是哪几页");
    let mut writer = OcrStreamWriter::new(&dir.0, "glm_ocr", 3).unwrap();
    writer.publish(&pages(3), true, Some(&[0])).unwrap();
    let state = wait_for_ocr_stream(&dir.0, 4, no_wait).unwrap();
    assert!(state.seq == 5 && state.done && state.ready_pages == [0, 1, 2]);
    let stopped = wait_for_ocr_stream(&dir.0, 5, || Err(Error::runtime("取消").into())).unwrap_err();
    assert_eq!(stopped.message, "取消");
}

#[test]
fn ocr_stream_clears_an_old_failure_when_it_starts() {
    let dir = Dir::new("stream-failed");
    old_manifest(&dir, 3, true);
    let mut writer = OcrStreamWriter::new(&dir.0, "paddle", 3).unwrap();
    assert_eq!(read_ocr_stream(&dir.0).unwrap(), None);
    writer.publish(&pages(3), false, Some(&[2, 0, 2])).unwrap();
    let state = read_ocr_stream(&dir.0).unwrap().unwrap();
    assert!(state.seq == 4 && !state.failed && state.ready_pages == [0, 2]);
    let error = writer.publish(&pages(3), false, Some(&[3, 0])).unwrap_err();
    assert_eq!(error, Error::value("ready pages [0, 3] out of range for a 3-page stream document"));
}

#[test]
fn ocr_stream_failure_carries_the_upstream() {
    let dir = Dir::new("stream-upstream");
    let mut writer = OcrStreamWriter::new(&dir.0, "glm_ocr", 10).unwrap();
    writer.fail("TimeoutError: timed out", None).unwrap();
    assert!(load_json(&manifest_path(&dir.0)).unwrap().as_object().unwrap().get("upstream").is_none());
    assert_eq!(upstream_info(&wait_for_ocr_stream(&dir.0, 0, no_wait).unwrap_err(), ""), None);

    let quota = upstream("glm_ocr", 429, "1113");
    writer.fail("GlmOcrQuotaExhausted: 额度不足", quota.as_ref()).unwrap();
    let error = wait_for_ocr_stream(&dir.0, 0, no_wait).unwrap_err();
    assert_eq!(error.kind, "OcrStreamFailed");
    assert_eq!(error.message, "OCR stream failed after 0/10 pages: GlmOcrQuotaExhausted: 额度不足");
    assert_eq!(upstream_info(&error, ""), quota);
}

// ── 环境变量 ──

/// 改环境变量的都在这一个测试里，免得并行时互相干扰。
#[test]
fn settings_from_the_environment() {
    let dir = Dir::new("env");
    std::env::set_var("RETAIN_PDF_ENV_DIR", &dir.0);
    std::env::set_var("STAGE_BASE_KEY", " from env ");
    let secret = |explicit: &str| get_secret(explicit, "STAGE_BASE_KEY", "test.env").unwrap();
    assert_eq!((secret(" given "), secret("")), ("given".into(), "from env".into()));
    for (text, expected) in [
        ("# x\nSTAGE_BASE_KEY = \"a\"\nSTAGE_BASE_KEY='b'\n", "b"),
        ("OTHER=1\nbare\nsecond", "bare"),
        ("STAGE_BASE_KEY=\nOTHER=1", "from env"),
    ] {
        std::fs::write(dir.0.join("test.env"), text).unwrap();
        assert_eq!(secret(""), expected);
    }

    assert_eq!(resolve_credential_ref(" env: STAGE_BASE_KEY ").unwrap(), "from env");
    assert_eq!(resolve_credential_ref("").unwrap(), "");
    for (reference, message) in
        [("env:", "invalid credential_ref: missing env var name"), ("vault:x", "unsupported credential_ref: vault:x")]
    {
        assert_eq!(resolve_credential_ref(reference).unwrap_err(), Error::runtime(message));
    }

    assert_eq!(ttl_seconds("STAGE_BASE_TTL", 90.0), 90.0 * 86400.0);
    for (value, days) in [("0", 0.0), ("soon", 90.0), (" 1.5 ", 1.5)] {
        std::env::set_var("STAGE_BASE_TTL", value);
        assert_eq!(ttl_seconds("STAGE_BASE_TTL", 90.0), days * 86400.0);
    }

    std::env::set_var("RUST_API_OUTPUT_ROOT", &dir.0);
    assert_eq!(agent_request_cache_dir(), dir.0.join("_agent_request_cache"));
    std::env::set_var("OUTPUT_ROOT", "relative");
    assert_eq!(output_dir(), Path::new("relative"));
    std::env::set_var("PDF_TRANSLATOR_LOGS_DIR_NAME", " /my-logs/ ");
    assert_eq!((JobDir::Logs.name(), JobDir::Ocr.name()), ("my-logs".into(), "ocr".into()));
}
