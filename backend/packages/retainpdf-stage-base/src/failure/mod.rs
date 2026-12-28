//! 失败归类：看一次失败的 [`ErrorInfo`]，定下失败码、阶段、能不能重试、给用户看的说法，写成
//! `structured failure json: {…}` 一行。后端（`retainpdf-core` 的 `job_failure`）解析这一行，前端按失败码给入口。
//!
//! 只有错误的类型、属性和文字可看，所以各分支的先后就是判据的一部分，改顺序会改结果。
mod advice;
pub mod tokens;

use crate::error::ErrorInfo;
use crate::paths::absolute;
use crate::upstream::{llm_vendor_for_url, response_body_code, upstream_info, Upstream};
use retainpdf_json::{object, to_string, Style, Value};
use retainpdf_py::{filled_lines, prefix, squeeze, strip};
use retainpdf_regex::{is_word, regex, Regex};
use std::path::Path;
use tokens::*;

pub const STRUCTURED_FAILURE_LABEL: &str = "structured failure json";
/// OCR worker 入口传的泛称，报出去时换成真正的服务商。
pub const GENERIC_OCR_PROVIDER: &str = "ocr";
/// Windows 的路径上限是 260，建目录时还要留 12 个字符，所以 248 个字符起就可能报「找不到文件」。
const WINDOWS_LONG_PATH_CHARS: usize = 248;

/// 是哪个 worker 出的错。
#[derive(Clone, Copy, Debug, Default)]
pub struct Worker<'a> {
    /// 从错误里看不出阶段时用它，如 `ocr`、`translation`。
    pub default_stage: &'a str,
    /// 服务商或泛称（`ocr`、`translation`、`rendering`）。
    pub provider: &'a str,
    /// 泛称是 `ocr` 时，spec 里写的服务商（`paddle`、`mineru`、`glm_ocr`）；读到 spec 之前是空的。
    pub ocr_vendor: &'a str,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct StructuredFailure {
    pub stage: String,
    pub code: String,
    pub category: &'static str,
    pub provider_stage: &'static str,
    pub provider_code: String,
    pub suggestion: String,
    pub raw_excerpt: String,
    pub summary: String,
    pub detail: String,
    pub is_retryable: bool,
    pub upstream_host: String,
    pub provider: String,
    pub error_kind: String,
    pub error_message: String,
    pub trace: String,
    pub upstream: Option<Upstream>,
}

impl StructuredFailure {
    /// 阶段、失败码各有新旧两个键，都要写。
    pub fn to_json(&self) -> Value {
        object! {
            "failed_stage" => self.stage.as_str(),
            "failure_code" => self.code.as_str(),
            "failure_category" => self.category,
            "provider_stage" => self.provider_stage,
            "provider_code" => self.provider_code.as_str(),
            "suggestion" => self.suggestion.as_str(),
            "raw_excerpt" => self.raw_excerpt.as_str(),
            "stage" => self.stage.as_str(),
            "error_type" => self.code.as_str(),
            "summary" => self.summary.as_str(),
            "detail" => self.detail.as_str(),
            "retryable" => self.is_retryable,
            "upstream_host" => self.upstream_host.as_str(),
            "provider" => self.provider.as_str(),
            "raw_exception_type" => self.error_kind.as_str(),
            "raw_exception_message" => self.error_message.as_str(),
            "traceback" => self.trace.as_str(),
            "upstream" => self.upstream.as_ref().map(Upstream::to_json),
        }
    }

    pub fn to_line(&self) -> String {
        let style = Style { separators: Style::COMPACT, ..Style::utf8(None) };
        format!("{STRUCTURED_FAILURE_LABEL}: {}", to_string(&self.to_json(), &style))
    }
}

/// worker 失败时要写到标准错误的那一行，不带换行。错误经过（[`StructuredFailure::trace`]）要不要另外打由调用方定。
pub fn report_failure(error: &ErrorInfo, worker: &Worker) -> String {
    classify(error, worker).to_line()
}

fn any(text: &str, tokens: &[&str]) -> bool {
    tokens.iter().any(|token| text.contains(token))
}

/// 第一处匹配的第 `group` 组。
fn find<'t>(pattern: &Regex, text: &'t str, group: usize) -> Option<&'t str> {
    pattern.search(text).ok().flatten().and_then(|found| found.group(group))
}

/// 链上第一个写了的说法。
fn declared_text<'a>(chain: &[&'a ErrorInfo], field: impl Fn(&'a ErrorInfo) -> &'a str) -> Option<&'a str> {
    chain.iter().map(|error| strip(field(error))).find(|text| !text.is_empty())
}

pub fn classify(error: &ErrorInfo, worker: &Worker) -> StructuredFailure {
    let chain = error.chain();
    let chain_text;
    let trace = if error.trace.is_empty() {
        chain_text = error.chain_text();
        &chain_text
    } else {
        &error.trace
    };
    let message = strip(&error.message);
    let detail = if message.is_empty() { &error.kind } else { message };
    let text = format!("{detail}\n{trace}");
    let facts = Facts {
        error,
        missing_paths: missing_paths(&chain, &text),
        lowered: format!("{}\n{text}", error.kind).to_lowercase(),
        http_status: http_status(error, &text),
        // 自己写明阶段的照它：说明里可能有模型名 deepseek，按文字猜会猜成翻译。
        stage: declared_text(&chain, |error| &error.failure_stage)
            .unwrap_or_else(|| infer_stage(&text.to_lowercase(), worker.default_stage)),
        chain,
    };
    let verdict = facts.verdict();
    let stage = verdict.stage.unwrap_or(facts.stage);
    let mut is_retryable = verdict.is_retryable;
    if error.failure_code == verdict.code {
        is_retryable = facts.chain.iter().find_map(|error| error.failure_retryable).unwrap_or(is_retryable);
    }
    let provider = strip(worker.provider);
    let mut category = advice::category(verdict.code, stage);
    if category == "internal" && !provider.is_empty() && provider != "translation" {
        category = "provider";
    }
    let suggestion = match (declared_text(&facts.chain, |error| &error.failure_suggestion), verdict.suggestion) {
        (Some(text), _) => text.into(),
        (None, Some(text)) => text.into(),
        (None, None) => advice::suggestion(verdict.code, category, provider),
    };
    let summary = declared_text(&facts.chain, |error| &error.failure_summary).map_or(verdict.summary, str::to_owned);
    let vendor = strip(worker.ocr_vendor).to_lowercase();
    let is_ocr = !any(&stage.to_lowercase(), &["translat", "render"]);
    let is_generic_ocr = provider == GENERIC_OCR_PROVIDER && !vendor.is_empty() && is_ocr;
    let provider = if is_generic_ocr { &vendor } else { provider };
    StructuredFailure {
        stage: stage.into(),
        code: verdict.code.into(),
        category,
        provider_stage: provider_stage(&text.to_lowercase()),
        provider_code: provider_code(&text),
        suggestion,
        raw_excerpt: raw_excerpt(detail, trace),
        summary,
        detail: detail.into(),
        is_retryable,
        upstream_host: upstream_host(&text),
        provider: provider.into(),
        error_kind: error.kind.clone(),
        error_message: message.into(),
        trace: strip(trace).into(),
        upstream: upstream(error, &text, facts.http_status, if is_ocr { provider } else { "" }),
    }
}

/// 归类时看的东西。
struct Facts<'a> {
    error: &'a ErrorInfo,
    chain: Vec<&'a ErrorInfo>,
    missing_paths: Vec<String>,
    /// 类型、说明、错误经过，小写。
    lowered: String,
    http_status: Option<i64>,
    stage: &'a str,
}

struct Verdict {
    code: &'static str,
    summary: String,
    is_retryable: bool,
    stage: Option<&'static str>,
    suggestion: Option<&'static str>,
}

fn verdict(code: &'static str, summary: impl Into<String>, is_retryable: bool) -> Verdict {
    Verdict { code, summary: summary.into(), is_retryable, stage: None, suggestion: None }
}

impl Verdict {
    fn at(self, stage: &'static str) -> Self {
        Self { stage: Some(stage), ..self }
    }
}

impl Facts<'_> {
    fn has(&self, tokens: &[&str]) -> bool {
        any(&self.lowered, tokens)
    }

    fn is_any(&self, kinds: &[&str]) -> bool {
        self.chain.iter().any(|error| kinds.contains(&error.kind.as_str()))
    }

    fn verdict(&self) -> Verdict {
        let declared = self.error.failure_code.as_str();
        // 手机版的说明里带着模型写的东西和 Typst 的报错，不能按文字猜。
        match declared {
            "phone_layout_model_no_vision" => {
                return verdict("phone_layout_model_no_vision", "这个模型看不了图，做不了手机版", false);
            }
            "phone_layout_no_result" => {
                return verdict("phone_layout_no_result", "模型没有排出能打开的手机版", true);
            }
            "phone_layout_interrupted" => {
                return verdict("phone_layout_interrupted", "手机版上次做到一半断了", true);
            }
            // 引擎的原话也一样。
            "render_engine_unavailable" => return verdict("render_engine_unavailable", "排版引擎用不了", false),
            "render_engine_failed" => return verdict("render_engine_failed", "排版引擎没排成", true),
            _ => {}
        }
        // 本机环境类的证据是错误类型本身，比后面按文字、状态码猜的可靠。
        if self.is_any(&["MemoryError"]) || self.has(&["memoryerror", "cannot allocate memory"]) {
            return verdict("out_of_memory", "内存不足，处理中断", false);
        }
        if self.is_runtime_broken() {
            return verdict("runtime_environment_broken", "运行环境不完整：缺少模块、依赖库或安装文件", false);
        }
        if self.is_path_too_long() {
            return verdict("path_too_long", "文件路径过长，超出系统限制", false);
        }
        // OCR 服务商按业务码写明的。
        match declared {
            "ocr_file_rejected" => return verdict("ocr_file_rejected", "OCR 服务商拒收了这份文件", false),
            "ocr_provider_failed" => return verdict("ocr_provider_failed", "OCR 服务商处理失败", true),
            "upstream_bad_request" => return verdict("upstream_bad_request", "上游服务拒绝请求", false),
            "upstream_rate_limited" => return verdict("upstream_rate_limited", "外部服务请求失败", true),
            "upstream_timeout" => return verdict("upstream_timeout", "外部服务请求失败", true),
            _ => {}
        }
        if self.stage == "render" && self.has(&["filenotfounderror", "no such file or directory"]) {
            return verdict("render_failed", "排版或编译阶段失败", true);
        }
        let status = self.http_status;
        if declared == "upstream_quota_exhausted" || status == Some(402) || self.has(&["quotaexhausted"]) {
            let summary = match status {
                Some(402) => "上游账户余额不足（402）".into(),
                Some(status) => format!("上游账户余额或额度不足（HTTP {status}）"),
                None => "上游账户余额或额度不足".into(),
            };
            return verdict("upstream_quota_exhausted", summary, false);
        }
        match declared {
            // 状态码可能是 429（智谱 1311、1315），要在限流前面。
            "auth_failed" => return verdict("auth_failed", "鉴权失败", false),
            "upstream_model_unavailable" => {
                let place = status.map_or_else(|| "上游".into(), |status| format!("HTTP {status}"));
                let summary = format!("翻译模型不可用（{place}）：模型名写错、这个 Key 没开通该模型，或接口地址写错");
                return verdict("upstream_model_unavailable", summary, false);
            }
            "upstream_region_unsupported" => {
                return verdict("upstream_region_unsupported", "所在地区不支持这个翻译服务商", false);
            }
            _ => {}
        }
        // 安全软件拦了联网时报错里也有 Connection aborted，那是本机权限，不算网络。
        let is_denied = self.is_locally_denied();
        if let Some(verdict) = self.network().filter(|_| !is_denied) {
            return verdict;
        }
        let limited = ["rate limited", "rate limit", "rate_limited", "too many requests", "retry-after"];
        if status == Some(429) || self.has(&limited) {
            return verdict("upstream_rate_limited", "外部服务请求被限流", true);
        }
        let unauthorized = [
            "unauthorized",
            "forbidden",
            "invalid api key",
            "token expired",
            "missing api key",
            "missing or invalid x-api-key",
        ];
        if matches!(status, Some(401 | 403)) || self.has(&unauthorized) {
            return verdict("auth_failed", "鉴权失败", false);
        }
        if let Some(status @ (400 | 405 | 409 | 413 | 415 | 422)) = status {
            let summary = match provider_message(&self.chain) {
                Some(message) => format!("上游服务拒绝请求（{status}）：{message}"),
                None => format!("上游服务拒绝请求（{status}）"),
            };
            return verdict("upstream_bad_request", summary, false);
        }
        if self.has(&[
            "placeholderinventoryerror",
            "unexpectedplaceholdererror",
            "placeholder inventory mismatch",
            "placeholder instability",
        ]) {
            return verdict("placeholder_unstable", "公式占位符校验失败", true);
        }
        if self.has(&["translationprotocolerror", "protocol/json shell"]) {
            return verdict("translation_protocol_shell", "翻译模型返回了协议或 JSON 外壳", true).at("translation");
        }
        if self.has(&["failed to download package", "packages.typst.org", "downloading @preview/"]) {
            return verdict("typst_dependency_download_failed", "Typst 渲染依赖下载失败", true);
        }
        // 5（拒绝访问）、193（不是有效程序）和 typst 一起出现才算 typst 起不来。
        let not_runnable = ["winerror 193", "winerror 5]", "winerror 5)"];
        if self.has(&["typst runtime failed to start"]) || self.has(&["typst"]) && self.has(&not_runnable) {
            return verdict("typst_runtime_failed", "Typst 运行时启动失败", false).at("render");
        }
        if is_denied {
            return verdict("local_permission_denied", "本机权限不足，文件或网络访问被拒绝", false);
        }
        let render =
            ["typst compile", "typst error", "render failed", "failed to render", "font not found", "missing bundled font"];
        if self.has(&render) {
            return verdict("render_failed", "排版或编译阶段失败", false).at("render");
        }
        if self.has(&["jsondecodeerror", "expecting value", "extra data", "invalid control character"]) {
            return verdict("json_decode_failed", "OCR 结果 JSON 解析失败", false).at("normalization");
        }
        if self.has(&["validationerror", "normalized document schema validation failed"]) {
            return verdict("document_schema_validation_failed", "标准化文档校验失败", false).at("normalization");
        }
        if self.has(&["source pdf not found"]) {
            return verdict("source_pdf_missing", "源 PDF 缺失", false).at("normalization");
        }
        if self.has(&["fitz.fitzerror", "pymupdf", "cannot open broken document", "file data error"]) {
            return verdict("source_pdf_open_failed", "源 PDF 打开失败", false).at("normalization");
        }
        verdict("python_unhandled_exception", "任务失败，但暂未识别出明确根因", true)
    }

    /// 证书最先（它的报错里也有 SSL 字样）；代理在域名解析前；超时在握手前（握手超时算超时）；断开最后。
    fn network(&self) -> Option<Verdict> {
        const KINDS: [(&[&str], &str, &str); 8] = [
            (TLS_CERTIFICATE_TOKENS, "tls_certificate_untrusted", "无法验证模型或 OCR 服务的 HTTPS 证书"),
            (PROXY_FAILURE_TOKENS, "proxy_failed", "代理连不上或拒绝转发"),
            (DNS_FAILURE_TOKENS, "dns_resolution_failed", "外部服务域名解析失败"),
            (CONNECTION_REFUSED_TOKENS, "connection_refused", "连不上服务：对方地址没有服务在监听"),
            (NETWORK_UNREACHABLE_TOKENS, "network_unreachable", "这台机器现在连不上网络"),
            (TIMEOUT_TOKENS, "upstream_timeout", "外部服务请求超时"),
            (TLS_HANDSHAKE_TOKENS, "tls_handshake_failed", "和服务建立 HTTPS 加密连接失败"),
            (CONNECTION_RESET_TOKENS, "connection_reset", "连接被中途断开"),
        ];
        let (_, code, summary) = KINDS.into_iter().find(|(tokens, ..)| self.has(tokens))?;
        if code != "tls_certificate_untrusted" {
            return Some(verdict(code, summary, true));
        }
        Some(Verdict { suggestion: Some(advice::tls_certificate(&self.lowered)), ..verdict(code, summary, false) })
    }

    /// 模块导入、动态库加载失败，安装包里的文件缺失。
    fn is_runtime_broken(&self) -> bool {
        let tokens =
            ["modulenotfounderror", "no module named", "undefined symbol", "dll load failed", "library not loaded"];
        self.is_any(&["ImportError", "ModuleNotFoundError"])
            || self.has(&tokens)
            || self.missing_paths.iter().any(|path| is_installed_file(path))
    }

    fn is_path_too_long(&self) -> bool {
        let name_too_long = if cfg!(windows) { 38 } else if cfg!(target_os = "linux") { 36 } else { 63 };
        let is_long = |path: &String| {
            let is_windows = regex!(r"^(?:[A-Za-z]:[\\/]|\\\\)").match_(path).is_ok_and(|found| found.is_some());
            is_windows && path.chars().count() >= WINDOWS_LONG_PATH_CHARS
        };
        self.chain.iter().any(|error| error.winerror == Some(206) || error.errno == Some(name_too_long))
            || self.has(&["winerror 206", "file name too long", "filename or extension is too long", "文件名或扩展名太长"])
            || self.missing_paths.iter().any(is_long)
    }

    /// 没有权限、文件被别的程序占着、安全软件拦截。不认裸的 permission denied，上游 403 也会这么写。
    fn is_locally_denied(&self) -> bool {
        self.is_any(&["PermissionError"])
            || self.has(&["permissionerror", "winerror 32", "being used by another process", "另一个程序正在使用此文件"])
    }
}

/// 安装包里的文件：Python 环境的包目录，或者本程序所在的目录。
fn is_installed_file(path: &str) -> bool {
    let normalized = path.replace('\\', "/").to_lowercase();
    if any(&normalized, &["/site-packages/", "/dist-packages/"]) {
        return true;
    }
    let program = std::env::current_exe().ok();
    program.as_deref().and_then(Path::parent).is_some_and(|dir| absolute(Path::new(path)).starts_with(dir))
}

fn missing_paths(chain: &[&ErrorInfo], text: &str) -> Vec<String> {
    let is_missing = |error: &&&ErrorInfo| error.kind == "FileNotFoundError";
    let mut paths: Vec<String> = chain.iter().filter(is_missing).flat_map(|error| error.files.iter().cloned()).collect();
    let pattern = regex!(r#"(?is)no such file or directory:\s*(['"])(.+?)\1"#);
    for found in pattern.finditer(text).map_while(|found| found.ok()) {
        // 报错里的路径是 `repr`：反斜杠写成两个，再过一层 JSON 又翻倍。
        let mut path = found.group(2).unwrap_or_default().to_owned();
        while path.contains(r"\\") {
            path = path.replace(r"\\", r"\");
        }
        paths.push(strip(&path).to_owned());
    }
    paths.retain(|path| !path.is_empty());
    paths
}

/// `text` 是小写的。
fn infer_stage<'a>(text: &str, default_stage: &'a str) -> &'a str {
    let translation = [
        "retainpdf_pipeline.translate",
        "translate_only_pipeline",
        "translate_from_ocr",
        "direct_typst.py",
        "deepseek",
        "placeholderinventoryerror",
        "unexpectedplaceholdererror",
        "translationprotocolerror",
        "protocol/json shell",
    ];
    let render =
        ["render_stage.py", "retainpdf_pipeline.render", "typst compile", "typst error", "render failed", "failed to render"];
    if any(text, &translation) {
        "translation"
    } else if any(text, &render) {
        "render"
    } else if any(text, &["normaliz", "document_schema"]) {
        "normalization"
    } else {
        default_stage
    }
}

fn http_status(error: &ErrorInfo, text: &str) -> Option<i64> {
    let given = error.response.as_ref().and_then(|response| response.status).or(error.status_code);
    let written = || find(regex!(r"\b([45]\d{2})\s+Client Error\b"), text, 1);
    given.or_else(|| retainpdf_py::int(&written()?.into()).ok()?.as_i64())
}

fn provider_code(text: &str) -> String {
    let patterns = [
        regex!(r"(?i)\bcode\s*[=:]\s*([A-Z]\d{3,}|[A-Z]{1,10}-\d{2,}|\d{3,})\b"),
        regex!(r"(?i)\berror[_\s-]*code\s*[=:]\s*([A-Z]\d{3,}|[A-Z]{1,10}-\d{2,}|\d{3,})\b"),
        regex!(r"(?i)\blogId\s*[=:]\s*([A-Za-z0-9_-]{6,})\b"),
    ];
    patterns.into_iter().find_map(|pattern| find(pattern, text, 1)).unwrap_or_default().into()
}

fn provider_stage(lowered: &str) -> &'static str {
    let stages = ["mineru_upload", "mineru_processing", "paddle_processing", "paddle_running", "paddle_submit"];
    stages.into_iter().find(|stage| lowered.contains(stage)).unwrap_or_default()
}

fn upstream_host(text: &str) -> String {
    let host = |marker: &str| {
        let (_, rest) = text.split_once(marker)?;
        let is_host = |char: char| char != '_' && is_word(char) || ".-".contains(char);
        let end = rest.find(|char| !is_host(char)).unwrap_or(rest.len());
        Some(&rest[..end]).filter(|host| !host.is_empty())
    };
    ["host='", "host=\"", "https://", "http://"].into_iter().find_map(host).unwrap_or_default().into()
}

/// 响应体里服务商自己的说法，压成一行、最多 160 字。不取整个响应体，里面可能回显原文。
fn provider_message(chain: &[&ErrorInfo]) -> Option<String> {
    chain.iter().filter_map(|error| error.response.as_ref()).find_map(|response| {
        let body = retainpdf_json::parse(&response.body).ok()?;
        let error = &body["error"];
        let own = if error.as_object().is_some() { &error["message"] } else { error };
        let is_own = own.as_str().is_some_and(|text| !text.is_empty())
            || error.as_object().is_some() && retainpdf_py::truthy(own);
        let message = squeeze(if is_own { own } else { &body["message"] }.as_str()?);
        if message.is_empty() {
            return None;
        }
        Some(shorten(&message, 160, 159, "…"))
    })
}

fn shorten(text: &str, limit: usize, keep: usize, mark: &str) -> String {
    if text.chars().count() <= limit { text.into() } else { strip(prefix(text, keep)).to_owned() + mark }
}

fn raw_excerpt(detail: &str, trace: &str) -> String {
    let text = if strip(detail).is_empty() { filled_lines(trace).last().unwrap_or_default() } else { detail };
    shorten(&squeeze(text), 280, 277, "...")
}

/// 先看错误本身，再看文字：「一个块都没译成」时，文字里带着最常见的那次上游错误。`provider` 只在 OCR 阶段给。
fn upstream(error: &ErrorInfo, text: &str, http_status: Option<i64>, provider: &str) -> Option<Upstream> {
    // 泛称不是服务商编号。
    let provider = if matches!(provider, GENERIC_OCR_PROVIDER | "translation" | "rendering") { "" } else { provider };
    upstream_info(error, provider).or_else(|| {
        let code = response_body_code(text);
        if http_status.is_none() && code.is_empty() {
            return None;
        }
        let url = find(regex!(r"\b[45]\d{2} (?:Client|Server) Error\b[^|]*?\bfor url:\s*(\S+)"), text, 1);
        let vendor = || url.and_then(|url| llm_vendor_for_url(url).ok()).unwrap_or_default();
        let provider = if provider.is_empty() { vendor() } else { provider };
        Some(Upstream { provider: provider.into(), http_status, code })
    })
}
