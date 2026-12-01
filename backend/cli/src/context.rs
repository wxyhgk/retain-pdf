//! 命令运行的环境:配置、数据目录、后端开着没有。
//!
//! 同一个数据目录同一时间只能有一个程序写:后端开着(`~/.retainpdf/run/backend.json` 记着、
//! 进程在、数据目录相同、`/health` 应答)时,会改东西的命令都转给后端;后端没开时直接操作
//! 数据目录;记录说开着却连不上时,会改东西的命令拒绝执行。
//!
//! `--agent`(2026-12-01):给 AI 用。调后端用 AI 专用密钥(环境变量 `RETAINPDF_AGENT_KEY`,没有就读数据目录的
//! `auth/agent-key`,后端第一次启动时生成),只能调后端登记给 AI 的接口;后端没开时不直接改数据目录。

use std::path::{Path, PathBuf};
use std::time::Duration;

use anyhow::{bail, Context, Result};
use retainpdf_config::{BackendRuntime, ConfigHome, Settings};
use serde_json::Value;

use retainpdf_data::db::Db;

pub struct Ctx {
    pub json: bool,
    /// `--agent`:用 AI 专用密钥调后端,不直接改数据目录。
    pub agent: bool,
    /// `--agent` 但找不到钥匙:调后端时再报(看状态之类不调后端的命令照常)。
    missing_agent_key: bool,
    pub home: ConfigHome,
    pub data_dir: PathBuf,
    pub backend: BackendState,
}

pub enum BackendState {
    /// 没有在用这个数据目录的后端。
    Stopped,
    Running(Backend),
    /// 记录说在运行(进程也在),但连不上。
    Unreachable(BackendRuntime),
}

/// 后端回的错（不是 2xx）：带 HTTP 状态和错误码，`--json` 时原样交给调用方。
#[derive(Debug)]
pub struct BackendError {
    pub http_status: u16,
    /// `error.code`（例如 `NOT_FOUND`）；后端没给时为空。
    pub code: String,
    /// `error.details.reason` 之类的细分（任务操作的 409 等），没有为空。
    pub reason: String,
    pub message: String,
}

impl std::fmt::Display for BackendError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{}(HTTP {})", self.message, self.http_status)
    }
}

impl std::error::Error for BackendError {}

/// 读信封：2xx 返回 `data`，否则变成 [`BackendError`]。
fn unwrap_envelope(response: reqwest::blocking::Response) -> Result<Value> {
    let status = response.status();
    let value: Value = response.json().unwrap_or(Value::Null);
    if !status.is_success() {
        let text = |pointer: &str| value.pointer(pointer).and_then(Value::as_str).unwrap_or("").to_string();
        let message = Some(text("/message")).filter(|m| !m.is_empty()).unwrap_or_else(|| text("/error/message"));
        return Err(BackendError {
            http_status: status.as_u16(),
            code: text("/error/code"),
            reason: text("/error/details/reason"),
            message: if message.is_empty() { "后端返回了错误".to_string() } else { message },
        }
        .into());
    }
    Ok(value.get("data").cloned().unwrap_or(value))
}

pub struct Backend {
    pub runtime: BackendRuntime,
    client: reqwest::blocking::Client,
}

/// 桌面版默认的数据目录(打包后的应用名是 RetainPDF)。
pub fn default_data_dir() -> PathBuf {
    let home = std::env::var_os("HOME").or_else(|| std::env::var_os("USERPROFILE")).map(PathBuf::from).unwrap_or_default();
    if cfg!(target_os = "macos") {
        home.join("Library/Application Support/RetainPDF/data")
    } else if cfg!(windows) {
        std::env::var_os("APPDATA")
            .map(PathBuf::from)
            .unwrap_or_else(|| home.join("AppData/Roaming"))
            .join("RetainPDF/data")
    } else {
        std::env::var_os("XDG_CONFIG_HOME")
            .map(PathBuf::from)
            .unwrap_or_else(|| home.join(".config"))
            .join("RetainPDF/data")
    }
}

fn same_dir(a: &Path, b: &Path) -> bool {
    match (std::fs::canonicalize(a), std::fs::canonicalize(b)) {
        (Ok(a), Ok(b)) => a == b,
        _ => a == b,
    }
}

/// AI 专用密钥(给 `retainpdf mcp` 起的、桥传过来的)的环境变量。
pub const AGENT_KEY_ENV: &str = "RETAINPDF_AGENT_KEY";

/// AI 专用密钥:环境变量 `RETAINPDF_AGENT_KEY` 优先,没有就读数据目录的 `auth/agent-key`。都没有为 None。
pub fn agent_key(data_dir: &Path) -> Result<Option<String>> {
    if let Some(key) = std::env::var(AGENT_KEY_ENV).ok().map(|key| key.trim().to_string()).filter(|key| !key.is_empty()) {
        return Ok(Some(key));
    }
    retainpdf_core::agent_key::read_agent_key(data_dir)
}

impl Ctx {
    pub fn load(json: bool, data: Option<PathBuf>) -> Result<Self> {
        Self::load_as(json, data, false)
    }

    /// `agent` 为真时(`--agent`)后端用 AI 专用密钥调;没有这把钥匙就报错。
    pub fn load_as(json: bool, data: Option<PathBuf>, agent: bool) -> Result<Self> {
        let home = ConfigHome::locate()?;
        let runtime = home.backend_runtime().unwrap_or(None);
        // 数据目录:--data > 配置(环境变量 / 文件)> 正在运行的后端用的 > 桌面版默认。
        let configured = home.settings().ok().and_then(|s| s.data_dir);
        let data_dir = data
            .or(configured)
            .or_else(|| runtime.as_ref().map(|r| PathBuf::from(&r.data_dir)))
            .unwrap_or_else(default_data_dir);
        let mut missing_agent_key = false;
        let backend = match runtime {
            Some(runtime) if same_dir(Path::new(&runtime.data_dir), &data_dir) => {
                let mut backend = Backend::new(runtime.clone())?;
                if agent {
                    match agent_key(&data_dir)? {
                        Some(key) => backend = backend.with_api_key(key)?,
                        None => missing_agent_key = true,
                    }
                }
                if backend.healthy() {
                    BackendState::Running(backend)
                } else {
                    BackendState::Unreachable(runtime)
                }
            }
            _ => BackendState::Stopped,
        };
        Ok(Self { json, agent, missing_agent_key, home, data_dir, backend })
    }

    pub fn settings(&self) -> Result<Settings> {
        self.home.settings()
    }

    pub fn db_path(&self) -> PathBuf {
        self.data_dir.join("db").join("jobs.db")
    }

    /// 直接打开数据库(会建表、补迁移)。只在后端没开时用来改东西。
    pub fn db(&self) -> Result<Db> {
        if self.agent {
            bail!("--agent 不直接改数据目录:这件事要用户自己来(不带 --agent),或者先开后端再经后端做");
        }
        if !self.db_path().is_file() {
            bail!("{} 里还没有书库(数据库不存在)。先打开一次 RetainPDF,或用 --data 指定数据目录", self.data_dir.display());
        }
        Ok(Db::new(self.db_path(), self.data_dir.clone()))
    }

    /// 只读打开数据库(查状态用;后端开着时读也安全)。没有数据库为 None。
    pub fn read_db(&self) -> Result<Option<rusqlite::Connection>> {
        if !self.db_path().is_file() {
            return Ok(None);
        }
        let conn = rusqlite::Connection::open_with_flags(
            self.db_path(),
            rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY | rusqlite::OpenFlags::SQLITE_OPEN_NO_MUTEX,
        )
        .with_context(|| format!("无法打开 {}", self.db_path().display()))?;
        conn.busy_timeout(Duration::from_secs(5))?;
        Ok(Some(conn))
    }

    /// 会改东西的命令:后端开着返回它,没开返回 None,连不上报错。
    pub fn writer(&self) -> Result<Option<&Backend>> {
        match &self.backend {
            BackendState::Running(_) if self.missing_agent_key => bail!(
                "{} 里还没有 AI 专用密钥:后端第一次启动时生成。请用户重启一次后端(retainpdf serve 或重开 RetainPDF)再试",
                retainpdf_core::agent_key::agent_key_path(&self.data_dir).display()
            ),
            BackendState::Running(backend) => Ok(Some(backend)),
            BackendState::Stopped if self.agent => {
                bail!("后端没开:--agent 只经后端做事。请用户打开 RetainPDF,或跑 retainpdf serve --detach")
            }
            BackendState::Stopped => Ok(None),
            BackendState::Unreachable(runtime) => bail!(
                "后端在运行(进程 {})但连不上 {}。等它启动完成再试,或者先退出 RetainPDF",
                runtime.pid,
                runtime.api_base
            ),
        }
    }
}

impl Backend {
    fn new(runtime: BackendRuntime) -> Result<Self> {
        // 后端只在本机(backend.json 记的回环地址),不走系统代理。
        let client = reqwest::blocking::Client::builder()
            .no_proxy()
            .connect_timeout(Duration::from_secs(3))
            .timeout(Duration::from_secs(600))
            .build()?;
        Ok(Self { runtime, client })
    }

    fn url(&self, path: &str) -> String {
        format!("{}{}", self.runtime.api_base.trim_end_matches('/'), path)
    }

    fn healthy(&self) -> bool {
        self.client
            .get(self.url("/health"))
            .timeout(Duration::from_secs(3))
            .send()
            .is_ok_and(|r| r.status().is_success())
    }

    /// `/health` 的内容(不需要密钥)。
    pub fn health(&self) -> Result<Value> {
        let value: Value = self.client.get(self.url("/health")).timeout(Duration::from_secs(5)).send()?.json()?;
        Ok(value.get("data").cloned().unwrap_or(value))
    }

    pub fn ready(&self) -> Result<Value> {
        let value: Value = self.client.get(self.url("/ready")).timeout(Duration::from_secs(5)).send()?.json()?;
        Ok(value.get("data").cloned().unwrap_or(value))
    }

    /// 调接口,返回信封里的 `data`;失败时用后端给的说明报错。
    pub fn call(&self, method: reqwest::Method, path: &str, body: Option<&Value>) -> Result<Value> {
        let mut request = self.client.request(method, self.url(path)).header("X-API-Key", &self.runtime.api_key);
        if let Some(body) = body {
            request = request.json(body);
        }
        let response = request.send().with_context(|| format!("连不上后端 {}", self.runtime.api_base))?;
        unwrap_envelope(response)
    }

    /// POST，带上 `Idempotency-Key`（给了的话；后端标了 `[idempotent]` 的接口认它，2026-11-24）。
    pub fn post_idempotent(&self, path: &str, body: &Value, key: Option<&str>) -> Result<Value> {
        let mut request = self.client.post(self.url(path)).header("X-API-Key", &self.runtime.api_key).json(body);
        if let Some(key) = key {
            request = request.header("Idempotency-Key", key);
        }
        let response = request.send().with_context(|| format!("连不上后端 {}", self.runtime.api_base))?;
        unwrap_envelope(response)
    }

    /// 上传一个 PDF（`POST /api/v1/uploads`），返回 `upload_id`、`document_id` 等。
    pub fn upload_pdf(&self, path: &Path) -> Result<Value> {
        let name = path.file_name().and_then(|name| name.to_str()).unwrap_or("source.pdf").to_string();
        let part = reqwest::blocking::multipart::Part::file(path)
            .with_context(|| format!("读不了 {}", path.display()))?
            .file_name(name)
            .mime_str("application/pdf")?;
        let form = reqwest::blocking::multipart::Form::new().part("file", part);
        let response = self
            .client
            .post(self.url("/api/v1/uploads"))
            .header("X-API-Key", &self.runtime.api_key)
            .multipart(form)
            .send()
            .with_context(|| format!("连不上后端 {}", self.runtime.api_base))?;
        unwrap_envelope(response)
    }

    /// 把一个文件下载到 `dest`（先写临时文件，完了再改名）。返回字节数；后端回错时照错误信封报。
    pub fn download_to(&self, path: &str, dest: &Path) -> Result<u64> {
        let mut response = self
            .client
            .get(self.url(path))
            .header("X-API-Key", &self.runtime.api_key)
            .send()
            .with_context(|| format!("连不上后端 {}", self.runtime.api_base))?;
        if !response.status().is_success() {
            return unwrap_envelope(response).map(|_| 0);
        }
        let partial = dest.with_extension("part");
        let mut file = std::fs::File::create(&partial).with_context(|| format!("写不了 {}", partial.display()))?;
        let bytes = response.copy_to(&mut file).with_context(|| format!("下载 {path} 中断"))?;
        drop(file);
        std::fs::rename(&partial, dest).with_context(|| format!("写不了 {}", dest.display()))?;
        Ok(bytes)
    }

    /// 换一把密钥（`retainpdf mcp` 用 AI 专用密钥）。地址、超时都不变。
    pub fn with_api_key(&self, api_key: String) -> Result<Self> {
        let mut runtime = self.runtime.clone();
        runtime.api_key = api_key;
        Self::new(runtime)
    }

    /// 调接口，原样返回状态码和整个 JSON 信封（失败时调用方要看 `error.details`）。连不上才是 `Err`。
    pub fn call_raw(&self, method: reqwest::Method, path: &str, body: Option<&Value>) -> Result<(u16, Value)> {
        let mut request = self.client.request(method, self.url(path)).header("X-API-Key", &self.runtime.api_key);
        if let Some(body) = body {
            request = request.json(body);
        }
        let response = request.send().with_context(|| format!("连不上后端 {}", self.runtime.api_base))?;
        let status = response.status().as_u16();
        Ok((status, response.json().unwrap_or(Value::Null)))
    }

    /// 同 [`Self::call_raw`]，多带一个请求头（AI 控制树的控制会话令牌，2026-11-29）。
    pub fn call_raw_with_header(
        &self,
        method: reqwest::Method,
        path: &str,
        body: Option<&Value>,
        header: (&str, &str),
    ) -> Result<(u16, Value)> {
        let mut request = self
            .client
            .request(method, self.url(path))
            .header("X-API-Key", &self.runtime.api_key)
            .header(header.0, header.1);
        if let Some(body) = body {
            request = request.json(body);
        }
        let response = request.send().with_context(|| format!("连不上后端 {}", self.runtime.api_base))?;
        let status = response.status().as_u16();
        Ok((status, response.json().unwrap_or(Value::Null)))
    }

    /// GET 一个文件（页图之类），返回状态码和正文字节；失败时正文是 JSON 信封。
    pub fn get_bytes(&self, path: &str) -> Result<(u16, Vec<u8>)> {
        let response = self
            .client
            .get(self.url(path))
            .header("X-API-Key", &self.runtime.api_key)
            .send()
            .with_context(|| format!("连不上后端 {}", self.runtime.api_base))?;
        let status = response.status().as_u16();
        Ok((status, response.bytes()?.to_vec()))
    }

    pub fn get(&self, path: &str) -> Result<Value> {
        self.call(reqwest::Method::GET, path, None)
    }

    pub fn post(&self, path: &str, body: Option<&Value>) -> Result<Value> {
        self.call(reqwest::Method::POST, path, body)
    }
}
