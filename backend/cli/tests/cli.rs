//! 跑真的 `retainpdf`:配置目录与数据目录都是临时的,后端没开(或假装开着却连不上)。

use std::path::{Path, PathBuf};
use std::process::{Command, Output};

use serde_json::Value;

struct Sandbox {
    root: PathBuf,
}

impl Sandbox {
    fn new() -> Self {
        let root = std::env::temp_dir().join(format!("retainpdf-cli-{:016x}", fastrand_u64()));
        std::fs::create_dir_all(root.join("data")).unwrap();
        Self { root }
    }

    fn home(&self) -> PathBuf {
        self.root.join("home")
    }

    fn data(&self) -> PathBuf {
        self.root.join("data")
    }

    fn run(&self, args: &[&str]) -> Output {
        Command::new(env!("CARGO_BIN_EXE_retainpdf"))
            .args(["--data", self.data().to_str().unwrap()])
            .args(args)
            .env("RETAINPDF_HOME", self.home())
            .env_remove("RETAINPDF_TRANSLATION_API_KEY")
            .env_remove("RETAINPDF_DATA_DIR")
            .env_remove("RETAINPDF_AGENT_KEY")
            .output()
            .unwrap()
    }

    fn json(&self, args: &[&str]) -> Value {
        let mut all = vec!["--json"];
        all.extend_from_slice(args);
        let out = self.run(&all);
        assert!(out.status.success(), "{args:?}: {}", String::from_utf8_lossy(&out.stderr));
        serde_json::from_slice(&out.stdout).unwrap()
    }

    fn library(&self) {
        let db = retainpdf_data::db::Db::new(self.data().join("db").join("jobs.db"), self.data());
        db.init().unwrap();
    }
}

impl Drop for Sandbox {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.root);
    }
}

fn fastrand_u64() -> u64 {
    use std::hash::{BuildHasher, Hasher};
    let mut h = std::collections::hash_map::RandomState::new().build_hasher();
    h.write_u128(std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos());
    h.finish()
}

fn setting<'a>(show: &'a Value, key: &str) -> &'a Value {
    show["settings"].as_array().unwrap().iter().find(|s| s["key"] == key).unwrap()
}

#[test]
fn config_set_show_and_unset_with_secrets_masked() {
    let sb = Sandbox::new();
    sb.json(&["config", "set", "translation.provider", "custom"]);
    sb.json(&["config", "set", "providers.custom.base_url", "https://llm.example.com/v1"]);
    sb.json(&["config", "set", "providers.custom.model", "m1"]);
    sb.json(&["config", "set", "providers.custom.workers", "8"]);
    sb.json(&["config", "set", "providers.custom.api_key", "sk-cli-test-12345678"]);
    let show = sb.json(&["config", "show"]);
    assert_eq!(setting(&show, "translation.model")["value"], "m1");
    assert_eq!(setting(&show, "translation.workers")["value"], "8");
    assert_eq!(setting(&show, "translation.api_key")["value"], "****5678");
    assert!(!show.to_string().contains("sk-cli-test"), "secret leaked: {show}");
    assert_eq!(sb.json(&["config", "get", "providers.custom.api_key"])["value"], "****5678");

    // 不对的值:不写,说清楚原因。
    let bad = sb.run(&["config", "set", "providers.custom.workers", "0"]);
    assert_eq!(bad.status.code(), Some(1));
    assert!(String::from_utf8_lossy(&bad.stderr).contains("1 到 100"));
    let unknown = sb.run(&["config", "set", "providers.custom.colour", "red"]);
    assert!(String::from_utf8_lossy(&unknown.stderr).contains("没有这个配置项"));

    // 环境变量优先,来源写明。
    let out = Command::new(env!("CARGO_BIN_EXE_retainpdf"))
        .args(["--json", "config", "show"])
        .env("RETAINPDF_HOME", sb.home())
        .env("RETAINPDF_TRANSLATION_WORKERS", "3")
        .output()
        .unwrap();
    let show: Value = serde_json::from_slice(&out.stdout).unwrap();
    assert_eq!(setting(&show, "translation.workers")["value"], "3");
    assert_eq!(setting(&show, "translation.workers")["source"], "环境变量 RETAINPDF_TRANSLATION_WORKERS");

    assert_eq!(sb.json(&["config", "unset", "providers.custom.workers"])["removed"], true);
    let show = sb.json(&["config", "show"]);
    assert_eq!(setting(&show, "translation.workers")["value"], "5", "back to the provider default");
}

#[test]
fn status_and_doctor_work_without_a_library_or_backend() {
    let sb = Sandbox::new();
    let status = sb.json(&["status"]);
    assert_eq!(status["backend"]["state"], "stopped");
    assert!(status["library"].is_null());
    let out = sb.run(&["--json", "doctor"]);
    // 没有密钥:检查不通过(退出码 2),但能把每一项说清楚。
    assert_eq!(out.status.code(), Some(2));
    let report: Value = serde_json::from_slice(&out.stdout).unwrap();
    let key = report["checks"].as_array().unwrap().iter().find(|c| c["check"] == "翻译 API Key").unwrap();
    assert_eq!(key["level"], "bad");
}

#[test]
fn backups_and_sync_work_directly_on_the_data_directory_when_no_backend_runs() {
    let sb = Sandbox::new();
    sb.library();
    let made = sb.json(&["backup", "create"]);
    let id = made["id"].as_str().unwrap().to_string();
    let list = sb.json(&["backup", "list"]);
    assert_eq!(list[0]["id"], id.as_str());
    // 恢复要确认:脚本里不加 --yes 就拒绝。
    let refused = sb.run(&["backup", "restore", "1"]);
    assert_eq!(refused.status.code(), Some(1));
    let restored = sb.json(&["backup", "restore", "1", "--yes"]);
    assert_eq!(restored["restored"], id.as_str());
    assert!(restored["safety_backup"].as_str().unwrap().starts_with("before-restore-"));

    let cloud = sb.root.join("cloud");
    std::fs::create_dir_all(&cloud).unwrap();
    let off = sb.run(&["sync", "on"]);
    assert!(String::from_utf8_lossy(&off.stderr).contains("请先选择同步文件夹"));
    sb.json(&["sync", "set", "--folder", cloud.to_str().unwrap(), "--device-name", "命令行"]);
    sb.json(&["sync", "on"]);
    let after = sb.json(&["sync", "run"]);
    assert_eq!(after["last_run"]["ok"], true, "{after}");
    assert_eq!(after["device_name"], "命令行");
    assert!(Path::new(&cloud.join("RetainPDF-Sync/format.json")).is_file());
    assert_eq!(sb.json(&["sync", "test"])["ok"], true);
}

/// 库坏了，以前存不了「恢复前」备份，恢复就停在那里、退出 1。
#[test]
fn a_damaged_database_can_be_restored_and_the_damaged_file_is_kept() {
    use std::io::{Seek, SeekFrom, Write};
    for header in [true, false] {
        let sb = Sandbox::new();
        sb.library();
        let live = sb.data().join("db").join("jobs.db");
        rusqlite::Connection::open(&live)
            .unwrap()
            .execute_batch(
                "WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 600)
                 INSERT INTO glossaries(glossary_id, name, entries_json, created_at, updated_at)
                 SELECT 'g' || i, 'x', hex(randomblob(1500)), 't', 't' FROM n;",
            )
            .unwrap();
        let id = sb.json(&["backup", "create"])["id"].as_str().unwrap().to_string();
        let mut file = std::fs::OpenOptions::new().write(true).open(&live).unwrap();
        let middle = file.metadata().unwrap().len() / 2 / 4096 * 4096;
        let (at, bytes) = if header { (0, vec![0; 100]) } else { (middle, vec![0xA5; 20 * 4096]) };
        file.seek(SeekFrom::Start(at)).unwrap();
        file.write_all(&bytes).unwrap();
        drop(file);
        let broken = std::fs::read(&live).unwrap();

        // 检查说数据库坏了，建议去恢复备份。
        let doctor = sb.run(&["--json", "doctor"]);
        assert!(String::from_utf8_lossy(&doctor.stdout).contains("backup list"), "{doctor:?}");

        let restored = sb.json(&["backup", "restore", "1", "--yes"]);
        assert_eq!((restored["restored"].as_str(), restored["safety_backup"].as_str()), (Some(id.as_str()), Some("")));
        assert_eq!(restored["sync_reset"], header, "{restored}");
        let kept = restored["damaged_database"].as_str().unwrap();
        // 文件头里的改动计数、SQLite 版本号每次开库建表都会更新，不比。
        assert!(std::fs::read(kept).unwrap()[100..] == broken[100..], "坏库原样留着");
        let count: i64 = rusqlite::Connection::open(&live)
            .unwrap()
            .query_row("SELECT COUNT(*) FROM glossaries", [], |row| row.get(0))
            .unwrap();
        assert_eq!(count, 600);

        // 恢复以后照常：再恢复一次就存得了恢复前备份。
        let again = sb.run(&["backup", "restore", &id, "--yes"]);
        let text = String::from_utf8_lossy(&again.stdout).to_string();
        assert!(again.status.success() && text.contains("before-restore-") && !text.contains("已损坏"), "{again:?}");
    }
}

#[test]
fn a_backend_that_is_recorded_but_unreachable_blocks_changes() {
    let sb = Sandbox::new();
    sb.library();
    std::fs::create_dir_all(sb.home().join("run")).unwrap();
    // 进程在(就是这个测试进程),端口没人听。
    let record = serde_json::json!({
        "api_base": "http://127.0.0.1:9", "api_key": "x",
        "data_dir": std::fs::canonicalize(sb.data()).unwrap(), "pid": std::process::id(), "started_at": "t",
    });
    std::fs::write(sb.home().join("run/backend.json"), record.to_string()).unwrap();
    let out = sb.run(&["backup", "create"]);
    assert_eq!(out.status.code(), Some(1));
    assert!(String::from_utf8_lossy(&out.stderr).contains("连不上"), "{}", String::from_utf8_lossy(&out.stderr));
    // 只读的照样能看。
    assert_eq!(sb.json(&["status"])["backend"]["state"], "unreachable");
}

#[test]
fn compact_backs_up_first_drops_one_jobs_events_and_needs_yes_in_scripts() {
    // 2026-11-20 数据库瘦身：后端没开时整理库；脚本里不加 --yes 拒绝；先备份
    let sb = Sandbox::new();
    sb.library();
    let refused = sb.run(&["compact"]);
    assert_eq!(refused.status.code(), Some(1));
    let done = sb.json(&["compact", "--yes", "--drop-events", "no-such-job"]);
    assert_eq!(done["ok"], true, "{done}");
    assert!(done["backup"].as_str().unwrap().starts_with("manual-"));
    assert_eq!(done["dropped_events"][0]["events"], 0);
    assert!(done["bytes_after"].as_u64().unwrap() > 0);
    let list = sb.json(&["backup", "list"]);
    assert_eq!(list[0]["id"], done["backup"]);
}

// ---- 交翻译、管任务（2026-11-30）：假后端在本机端口上按地址回预先放好的答复 ----

struct FakeBackend {
    base: String,
    requests: std::sync::Arc<std::sync::Mutex<Vec<(String, String, Vec<u8>)>>>,
    /// 每个请求的请求头（原样，小写比较用）。
    heads: std::sync::Arc<std::sync::Mutex<Vec<String>>>,
}

fn read_request(stream: &mut std::net::TcpStream) -> Option<(String, String, Vec<u8>, String)> {
    use std::io::Read;
    let mut buffer = Vec::new();
    let mut chunk = [0u8; 8192];
    let header_end = loop {
        let read = stream.read(&mut chunk).ok()?;
        if read == 0 {
            return None;
        }
        buffer.extend_from_slice(&chunk[..read]);
        if let Some(end) = buffer.windows(4).position(|window| window == b"\r\n\r\n") {
            break end + 4;
        }
    };
    let head = String::from_utf8_lossy(&buffer[..header_end]).to_string();
    let mut first = head.lines().next().unwrap_or("").split_whitespace();
    let (method, path) = (first.next().unwrap_or("").to_string(), first.next().unwrap_or("").to_string());
    let length = head
        .lines()
        .find_map(|line| line.to_ascii_lowercase().strip_prefix("content-length:").map(|v| v.trim().parse::<usize>().unwrap_or(0)))
        .unwrap_or(0);
    let mut body = buffer[header_end..].to_vec();
    while body.len() < length {
        let read = stream.read(&mut chunk).ok()?;
        if read == 0 {
            break;
        }
        body.extend_from_slice(&chunk[..read]);
    }
    Some((method, path, body, head))
}

impl FakeBackend {
    /// `route(method, path, 第几次请求这个地址)` → (状态码, Content-Type, 正文)。
    fn start(route: impl Fn(&str, &str, usize) -> (u16, &'static str, Vec<u8>) + Send + 'static) -> Self {
        use std::io::Write;
        let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let base = format!("http://{}", listener.local_addr().unwrap());
        let requests = std::sync::Arc::new(std::sync::Mutex::new(Vec::new()));
        let heads = std::sync::Arc::new(std::sync::Mutex::new(Vec::new()));
        let seen = requests.clone();
        let seen_heads = heads.clone();
        std::thread::spawn(move || {
            let mut counts = std::collections::HashMap::<String, usize>::new();
            for stream in listener.incoming() {
                let Ok(mut stream) = stream else { continue };
                let Some((method, path, body, head)) = read_request(&mut stream) else { continue };
                seen_heads.lock().unwrap().push(head.to_ascii_lowercase());
                let count = counts.entry(format!("{method} {path}")).or_insert(0);
                *count += 1;
                let (status, kind, reply) = route(&method, &path, *count);
                seen.lock().unwrap().push((method, path, body));
                let head = format!(
                    "HTTP/1.1 {status} X\r\nContent-Type: {kind}\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
                    reply.len()
                );
                let _ = stream.write_all(head.as_bytes());
                let _ = stream.write_all(&reply);
            }
        });
        Self { base, requests, heads }
    }

    fn requests(&self) -> Vec<(String, String, Vec<u8>)> {
        self.requests.lock().unwrap().clone()
    }
}

fn envelope(data: serde_json::Value) -> (u16, &'static str, Vec<u8>) {
    (200, "application/json", serde_json::json!({"code": 0, "message": "ok", "data": data}).to_string().into_bytes())
}

fn not_found(message: &str) -> (u16, &'static str, Vec<u8>) {
    let body = serde_json::json!({"code": 40400, "message": message, "error": {"code": "NOT_FOUND", "http_status": 404, "details": {}}});
    (404, "application/json", body.to_string().into_bytes())
}

impl Sandbox {
    /// 记下一个「正在运行」的后端（进程就是这个测试进程），指向假后端。
    fn point_at(&self, backend: &FakeBackend) {
        std::fs::create_dir_all(self.home().join("run")).unwrap();
        let record = serde_json::json!({
            "api_base": backend.base, "api_key": "local-key",
            "data_dir": std::fs::canonicalize(self.data()).unwrap(), "pid": std::process::id(), "started_at": "t",
        });
        std::fs::write(self.home().join("run/backend.json"), record.to_string()).unwrap();
    }
}

fn fake_jobs_backend() -> FakeBackend {
    FakeBackend::start(|method, path, count| match (method, path) {
        ("GET", "/health") => envelope(serde_json::json!({"status": "ok"})),
        ("POST", "/api/v1/uploads") => envelope(serde_json::json!({"upload_id": "up-1", "document_id": "doc-1", "page_count": 12})),
        ("POST", "/api/v1/documents/doc-1/translate") => envelope(serde_json::json!({"job_id": "job-1", "status": "queued"})),
        ("GET", "/api/v1/jobs/job-1") if count == 1 => envelope(serde_json::json!({
            "job_id": "job-1", "status": "running",
            "stage_snapshot": {"display_stage": "translation", "stage_detail": "正在翻译第 1 / 2 批", "progress": {"percent": 50.0}},
        })),
        ("GET", "/api/v1/jobs/job-1") => envelope(serde_json::json!({"job_id": "job-1", "status": "succeeded", "stage_snapshot": null})),
        ("GET", "/api/v1/jobs/job-1/files/output/translated.pdf?watermark=0") => (200, "application/pdf", b"%PDF-1.4 fake".to_vec()),
        ("GET", "/api/v1/jobs/job-2") => envelope(serde_json::json!({"job_id": "job-2", "status": "running", "stage_snapshot": null})),
        _ => not_found(&format!("job not found: {path}")),
    })
}

#[test]
fn translate_uploads_submits_with_the_configured_keys_waits_and_downloads() {
    let sb = Sandbox::new();
    let backend = fake_jobs_backend();
    sb.point_at(&backend);
    for (key, value) in [
        ("translation.provider", "deepseek"),
        ("providers.deepseek.api_key", "sk-test-0000"),
        ("ocr.provider", "paddle"),
        ("ocr.paddle_token", "pt-0000"),
    ] {
        assert!(sb.run(&["config", "set", key, value]).status.success());
    }
    let pdf = sb.root.join("paper.pdf");
    std::fs::write(&pdf, b"%PDF-1.4\n").unwrap();
    let out = sb.root.join("out");

    let result = sb.json(&[
        "translate", pdf.to_str().unwrap(), "--pages", "1-2", "--engine", "agent",
        "--out", out.to_str().unwrap(), "--no-watermark", "--interval", "1", "--idempotency-key", "agent-try-1",
    ]);
    assert_eq!(result["job_id"], "job-1");
    assert_eq!(result["document_id"], "doc-1");
    assert_eq!(result["finished"], true);
    assert_eq!(result["status"], "succeeded");
    let saved = out.join("job-1-translated.pdf");
    assert_eq!(std::fs::read(&saved).unwrap(), b"%PDF-1.4 fake");
    assert_eq!(result["files"][0]["bytes"], 13);

    let requests = backend.requests();
    let upload = requests.iter().find(|(m, p, _)| m == "POST" && p == "/api/v1/uploads").expect("上传了");
    assert!(String::from_utf8_lossy(&upload.2).contains("filename=\"paper.pdf\""));
    let submit = requests.iter().find(|(m, p, _)| m == "POST" && p == "/api/v1/documents/doc-1/translate").expect("经书的入口建了任务");
    let body: Value = serde_json::from_slice(&submit.2).unwrap();
    assert!(body.get("source").is_none(), "书的入口不带 source：重跑时请求一样，钥匙才能重放");
    assert!(backend.heads.lock().unwrap().iter().any(|head| head.contains("idempotency-key: agent-try-1")));
    assert_eq!(body["translation"]["api_key"], "sk-test-0000");
    assert_eq!(body["translation"]["engine"], "agent");
    assert_eq!(body["translation"]["page_ranges"], serde_json::json!([1, 2]));
    assert_eq!(body["ocr"]["paddle_token"], "pt-0000");
    assert_eq!(body["ocr"]["page_ranges"], "1-2");
}

#[test]
fn translate_without_a_key_stops_before_uploading() {
    let sb = Sandbox::new();
    let backend = fake_jobs_backend();
    sb.point_at(&backend);
    let pdf = sb.root.join("paper.pdf");
    std::fs::write(&pdf, b"%PDF-1.4\n").unwrap();
    let out = sb.run(&["translate", pdf.to_str().unwrap()]);
    assert_eq!(out.status.code(), Some(1));
    assert!(String::from_utf8_lossy(&out.stderr).contains("retainpdf setup"), "{}", String::from_utf8_lossy(&out.stderr));
    assert!(backend.requests().iter().all(|(_, path, _)| path == "/health"), "没上传");
}

#[test]
fn jobs_report_backend_error_codes_and_time_out_with_exit_code_3() {
    let sb = Sandbox::new();
    let backend = fake_jobs_backend();
    sb.point_at(&backend);

    let missing = sb.run(&["--json", "jobs", "show", "job-x"]);
    assert_eq!(missing.status.code(), Some(1));
    let report: Value = serde_json::from_slice(&missing.stderr).unwrap();
    assert_eq!(report["code"], "NOT_FOUND");
    assert_eq!(report["http_status"], 404);

    let waiting = sb.run(&["--json", "jobs", "wait", "job-2", "--timeout", "1", "--interval", "1"]);
    assert_eq!(waiting.status.code(), Some(3));
    let view: Value = serde_json::from_slice(&waiting.stdout).unwrap();
    assert_eq!(view["finished"], false);
    assert_eq!(view["job"]["status"], "running");

    assert!(sb.run(&["jobs", "show", "../x"]).status.code() == Some(1));
}

#[test]
fn jobs_need_a_running_backend() {
    let sb = Sandbox::new();
    let out = sb.run(&["jobs", "list"]);
    assert_eq!(out.status.code(), Some(1));
    assert!(String::from_utf8_lossy(&out.stderr).contains("后端没开"));
}

#[test]
fn books_and_notes_write_through_the_backend() {
    let sb = Sandbox::new();
    let book = "a".repeat(64);
    let book_path = format!("/api/v1/documents/{book}");
    let routes_book = book_path.clone();
    let backend = FakeBackend::start(move |method, path, _| {
        let notes = format!("{routes_book}/notes");
        match (method, path) {
            ("GET", "/health") => envelope(serde_json::json!({"status": "ok"})),
            ("PATCH", p) if p == routes_book => envelope(serde_json::json!({"document_id": "x", "title": "新书名", "reading_status": "done"})),
            ("POST", "/api/v1/tags") => envelope(serde_json::json!({"tag_id": "tag-1", "name": "物理"})),
            ("PUT", p) if p == format!("{routes_book}/tags") => envelope(serde_json::json!({"tags": [{"tag_id": "tag-1", "name": "物理"}]})),
            ("POST", p) if p == notes => envelope(serde_json::json!({"note_id": "note-1", "page": 3})),
            ("PATCH", p) if p == format!("{notes}/note-1") => envelope(serde_json::json!({"note_id": "note-1"})),
            ("DELETE", p) if p == format!("{notes}/note-1") => envelope(serde_json::json!({"note_id": "note-1", "deleted": true})),
            _ => not_found(&format!("no route {method} {path}")),
        }
    });
    sb.point_at(&backend);

    assert_eq!(sb.json(&["books", "rename", &book, " 新书名 "])["title"], "新书名");
    assert_eq!(sb.json(&["books", "mark", &book, "done"])["reading_status"], "done");
    assert_eq!(sb.run(&["books", "mark", &book, "later"]).status.code(), Some(1));
    assert_eq!(sb.json(&["books", "tag", &book, "物理"])["tags"][0]["name"], "物理");
    assert_eq!(sb.json(&["notes", "add", &book, "这里的推导跳了一步", "--page", "3", "--item", "p003-b0002"])["note_id"], "note-1");
    assert_eq!(sb.json(&["notes", "edit", &book, "note-1", "补上了"])["note_id"], "note-1");
    assert_eq!(sb.json(&["notes", "rm", &book, "note-1"])["deleted"], true);
    assert_eq!(sb.run(&["notes", "add", &book, "  ", "--page", "1"]).status.code(), Some(1), "空正文不发");

    let requests = backend.requests();
    let body = |method: &str, path: &str| -> Value {
        let (_, _, body) = requests.iter().find(|(m, p, _)| m == method && p == path).unwrap_or_else(|| panic!("{method} {path}"));
        serde_json::from_slice(body).unwrap()
    };
    assert_eq!(body("PATCH", &book_path)["title"], "新书名");
    assert_eq!(body("POST", "/api/v1/tags"), serde_json::json!({"name": "物理"}));
    assert_eq!(body("PUT", &format!("{book_path}/tags")), serde_json::json!({"tag_ids": ["tag-1"]}));
    assert_eq!(
        body("POST", &format!("{book_path}/notes")),
        serde_json::json!({"pane": "source", "page": 3, "body": "这里的推导跳了一步", "item_id": "p003-b0002"})
    );
    assert_eq!(body("PATCH", &format!("{book_path}/notes/note-1")), serde_json::json!({"body": "补上了"}));
}

#[test]
fn agent_flag_uses_the_issued_key_and_never_touches_the_data_directory() {
    let sb = Sandbox::new();
    let stderr = |out: &Output| String::from_utf8_lossy(&out.stderr).to_string();

    // 后端没开：--agent 不直接改数据目录
    let out = sb.run(&["--agent", "jobs", "list"]);
    assert_eq!(out.status.code(), Some(1));
    assert!(stderr(&out).contains("--agent 只经后端"), "{}", stderr(&out));
    sb.library();
    let out = sb.run(&["--agent", "backup", "create"]);
    assert_eq!(out.status.code(), Some(1));
    assert!(stderr(&out).contains("--agent"), "{}", stderr(&out));

    let backend = FakeBackend::start(|method, path, _| match (method, path) {
        ("GET", "/health") => envelope(serde_json::json!({"status": "ok"})),
        ("GET", p) if p.starts_with("/api/v1/jobs") => envelope(serde_json::json!({"items": [], "total": 0})),
        _ => not_found(&format!("no route {method} {path}")),
    });
    sb.point_at(&backend);

    // 后端开着但还没发钥匙（旧后端）：调后端时说清楚；不调后端的照常
    let out = sb.run(&["--agent", "jobs", "list"]);
    assert_eq!(out.status.code(), Some(1));
    assert!(stderr(&out).contains("还没有 AI 专用密钥"), "{}", stderr(&out));
    assert_eq!(sb.json(&["--agent", "agent", "key", "path"])["exists"], false);

    // 用户换（第一次就是生成）一把；AI 自己不能换
    assert_eq!(sb.json(&["agent", "key", "rotate"])["rotated"], true);
    let out = sb.run(&["--agent", "agent", "key", "rotate"]);
    assert_eq!(out.status.code(), Some(1));
    let shown = sb.json(&["agent", "key", "path"]);
    assert_eq!(shown["exists"], true);
    let key = std::fs::read_to_string(sb.data().join("auth/agent-key")).unwrap().trim().to_string();
    assert!(key.starts_with("rpa_"));
    assert!(!serde_json::to_string(&shown).unwrap().contains(&key), "不打印钥匙");

    // --agent 用这把钥匙；不带用 backend.json 的主密钥
    sb.json(&["--agent", "jobs", "list"]);
    sb.json(&["jobs", "list"]);
    let heads = backend.heads.lock().unwrap().clone();
    let jobs: Vec<&String> = heads.iter().filter(|head| head.starts_with("get /api/v1/jobs")).collect();
    assert_eq!(jobs.len(), 2, "{heads:?}");
    assert!(jobs[0].contains(&format!("x-api-key: {}", key.to_ascii_lowercase())), "{}", jobs[0]);
    assert!(jobs[1].contains("x-api-key: local-key"), "{}", jobs[1]);
}

#[test]
fn held_agent_jobs_exit_with_4_and_only_the_user_approves_them() {
    let sb = Sandbox::new();
    let hold = serde_json::json!({"reason": "agent_daily_pages", "pages": 60, "limit": 100, "used_today": 60, "local_date": "2026-12-02"});
    let held = hold.clone();
    let backend = FakeBackend::start(move |method, path, _| match (method, path) {
        ("GET", "/health") => envelope(serde_json::json!({"status": "ok"})),
        ("POST", "/api/v1/uploads") => envelope(serde_json::json!({"upload_id": "up-1", "document_id": "doc-1", "page_count": 60})),
        ("POST", "/api/v1/documents/doc-1/translate") => envelope(serde_json::json!({"job_id": "job-h", "status": "queued", "hold": held})),
        ("GET", "/api/v1/jobs/job-h") => envelope(serde_json::json!({"job_id": "job-h", "status": "queued", "stage_snapshot": null, "hold": held})),
        ("POST", "/api/v1/jobs/job-h/actions/approve") => envelope(serde_json::json!({"job_id": "job-h", "status": "queued"})),
        _ => not_found(&format!("no route {method} {path}")),
    });
    sb.point_at(&backend);
    for (key, value) in [("translation.provider", "deepseek"), ("providers.deepseek.api_key", "sk-test-0000"), ("ocr.provider", "paddle"), ("ocr.paddle_token", "pt-0000")] {
        assert!(sb.run(&["config", "set", key, value]).status.success());
    }
    let pdf = sb.root.join("paper.pdf");
    std::fs::write(&pdf, b"%PDF-1.4\n").unwrap();

    // 交了、挂着：带 --wait 也不等，退出码 4，JSON 带 hold
    let out = sb.run(&["--json", "translate", pdf.to_str().unwrap(), "--wait"]);
    assert_eq!(out.status.code(), Some(4), "{}", String::from_utf8_lossy(&out.stderr));
    let result: Value = serde_json::from_slice(&out.stdout).unwrap();
    assert_eq!(result["job_id"], "job-h");
    assert_eq!(result["hold"], hold);
    assert!(!backend.requests().iter().any(|(m, p, _)| m == "GET" && p == "/api/v1/jobs/job-h"), "挂着的不轮询");

    // 等挂着的任务：马上回 4；看详情说怎么同意
    assert_eq!(sb.run(&["jobs", "wait", "job-h"]).status.code(), Some(4));
    let shown = sb.run(&["jobs", "show", "job-h"]);
    let shown = String::from_utf8_lossy(&shown.stdout);
    assert!(shown.contains("超了每天 100 页的额度") && shown.contains("retainpdf jobs approve job-h"), "{shown}");

    // 同意：AI 不行，用户可以
    std::fs::create_dir_all(sb.data().join("auth")).unwrap();
    std::fs::write(sb.data().join("auth/agent-key"), "rpa_test\n").unwrap();
    assert_eq!(sb.run(&["--agent", "jobs", "approve", "job-h"]).status.code(), Some(1));
    assert_eq!(sb.json(&["jobs", "approve", "job-h"])["job_id"], "job-h");
    let approvals = backend.requests().iter().filter(|(m, p, _)| m == "POST" && p.ends_with("/actions/approve")).count();
    assert_eq!(approvals, 1);
}
