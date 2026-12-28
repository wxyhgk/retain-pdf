//! 智谱 GLM-OCR 的接口：`POST /paas/v4/layout_parsing`，交一份 PDF（最多 100 页、50 MB），等它做完直接返回整份结果。
//!
//! 429 先看响应体里的业务码：余额、套餐、用量上限这类（见 [`exhausted`]）第一次就停；
//! `1302` 请求太频繁、`1305` 服务繁忙和没有业务码的照旧退避重试。
use crate::http::{Reach, Reply, Request};
use crate::retry::{send, Retry};
use crate::{encode::base64, env, env_int, failures, runtime, Error, Job, Result};
use retainpdf_json::Value;
use retainpdf_py::{prefix, str, str_or_empty, strip};
use retainpdf_stage_base::error::{ErrorInfo, Response};
use retainpdf_stage_base::upstream::provider_error_code;
use std::time::Duration;

pub const MODEL: &str = "glm-ocr";
pub const API_URL: &str = "https://open.bigmodel.cn/api/paas/v4/layout_parsing";
/// 智谱按分钟限流，默认的 0.5 秒起步会把几次重试在几秒里用完。
const ATTEMPTS: i64 = 5;
const BACKOFF: f64 = 15.0;

/// 充值、续费、等额度恢复以前重试都没用的业务码（<https://docs.z.ai/api-reference/api-code>）。
fn exhausted(code: &str) -> Option<&'static str> {
    Some(match code {
        "1113" => "GLM-OCR 调用额度不足，请检查当前智谱 API Key 对应账号的余额或资源包",
        "1308" | "1310" | "1316" | "1317" | "1318" | "1319" | "1320" | "1321" => {
            "GLM-OCR 调用已达到当前时段的用量上限，请到服务端说明的重置时间后再试，或检查当前智谱 API Key 对应账号的余额或套餐"
        }
        "1309" => "GLM-OCR 所用的智谱套餐已过期，请续费或换用有余额的智谱 API Key",
        "1311" => "当前智谱 API Key 的套餐不包含 GLM-OCR，请换用能调用 GLM-OCR 的智谱 API Key",
        "1313" => "当前智谱账号因违反合理使用规则被限制调用，需联系智谱恢复后再试",
        "1314" => "GLM-OCR 所用的智谱企业套餐已过期，请联系企业管理员",
        "1315" => "当前智谱 API Key 只能用于企业编程套餐，请换用能调用 GLM-OCR 的智谱 API Key",
        _ => return None,
    })
}

/// 一直 5xx：可能是这份文件里某一页让它出错，拆开再发也许能过。超时、连不上不算。
pub fn is_server_error(error: &ErrorInfo) -> bool {
    error.kind == "GlmOcrServerError"
}

pub fn url() -> String {
    match env("RETAIN_GLM_OCR_API_URL") {
        url if url.is_empty() => API_URL.into(),
        url => url,
    }
}

/// 10 页一片约 12 秒（2026-10-31 实测），给到 3 分钟。
fn timeout(pages: usize) -> Duration {
    let configured = u64::try_from(env_int("RETAIN_GLM_OCR_TIMEOUT_SECONDS", 0)).unwrap_or(0);
    Duration::from_secs(if configured > 0 { configured } else { 60 + 12 * pages as u64 })
}

fn body(response: Option<&Response>) -> Value {
    response.and_then(|response| retainpdf_json::parse(&response.body).ok()).unwrap_or_default()
}

/// 给用户看的业务码和原话。
fn detail(body: &Value) -> String {
    let error = &body["error"];
    if error.as_object().is_none() {
        return String::new();
    }
    let text = |key: &str| error.get(key).map(str).unwrap_or_default();
    format!("code={} message={}", text("code"), prefix(&text("message"), 200))
}

fn suffix(status: i64, body: &Value) -> String {
    let detail = detail(body);
    let comma = if detail.is_empty() { "" } else { "，" };
    format!("（HTTP {status}{comma}{detail}）")
}

/// 请求层的错换成说得清原因的。
fn explain(error: Error) -> Error {
    let made = |kind: &str, message: String, status_code: Option<i64>, provider_code: &str| ErrorInfo {
        status_code,
        provider_code: provider_code.into(),
        ..ErrorInfo::new(kind, message)
    };
    match &*error.kind {
        "HTTPError" => {
            let body = body(error.response.as_ref());
            let status = error.response.as_ref().and_then(|response| response.status).unwrap_or(0);
            let code = provider_error_code(&body);
            if let Some(reason) = exhausted(&code) {
                return made("GlmOcrQuotaExhausted", format!("{reason}{}", suffix(status, &body)), Some(status), &code).into();
            }
            let message = format!("GLM-OCR 请求被拒绝 status={status} {}", detail(&body));
            let mut rejected = made("GlmOcrRequestRejected", strip(&message).into(), Some(status), &code);
            let source = if body["error"].as_object().is_some() { &body["error"] } else { &body };
            failures::glm_rejection(&mut rejected, status, &code, prefix(strip(&str_or_empty(&source["message"])), 200));
            rejected.tag("glm_ocr", Some(status), &code);
            // 没写明的状态码（413 这类），归类时从响应体里找服务商的话；它的文字不进错误经过
            rejected.trace = format!("{}: {}", rejected.kind, rejected.message);
            rejected.context = Some(error);
            rejected.into()
        }
        "RetainNetworkError" | "RetainRateLimitError" => {
            let body = body(error.last_response.as_ref());
            let code = provider_error_code(&body);
            let status = error.status_code;
            let suffix = status.map_or_else(String::new, |status| suffix(status, &body));
            if status == Some(429) {
                let message = format!("GLM-OCR 请求被限流，退避重试后仍失败{suffix}：{}", error.message);
                return made("GlmOcrRateLimited", message, status, &code).into();
            }
            let kind = if status >= Some(500) { "GlmOcrServerError" } else { "RuntimeError" };
            let mut failed = made(kind, format!("GLM-OCR 请求失败{suffix}：{}", error.message), None, "");
            failed.tag("glm_ocr", status, &code);
            failed.into()
        }
        _ => error,
    }
}

/// 交一份 `pages` 页的 PDF，返回原始结果。
pub fn parse(job: &Job, pdf: &[u8], pages: usize) -> Result<Value> {
    if job.credential.is_empty() {
        return Err(ErrorInfo::new("GlmOcrRequestRejected", "GLM-OCR 缺少 API key（智谱 bigmodel 的 key）").into());
    }
    let gives_up = |reply: &Reply| exhausted(&provider_error_code(&reply.json().unwrap_or_default())).is_some();
    let body = format!(r#"{{"model": "{MODEL}", "file": "data:application/pdf;base64,{}"}}"#, base64(pdf));
    let request = Request {
        method: "POST",
        url: &url(),
        headers: &[("Authorization", format!("Bearer {}", job.credential)), ("Content-Type", "application/json".into())],
        body: body.as_bytes(),
        timeout: timeout(pages),
        reach: Reach::Anywhere,
    };
    let retry = Retry { attempts: ATTEMPTS, backoff: BACKOFF, label: "GLM-OCR", provider: "glm_ocr", gives_up };
    let reply = send(job, &request, &retry).map_err(explain)?;
    let Ok(payload) = reply.json() else {
        return Err(runtime(format!("GLM-OCR 返回的不是 JSON（status={}）", reply.status)));
    };
    if payload["layout_details"].as_array().is_none() {
        let detail = match detail(&payload) {
            detail if detail.is_empty() => format!("status={}", reply.status),
            detail => detail,
        };
        return Err(runtime(format!("GLM-OCR 返回里没有 layout_details（{detail}）")));
    }
    Ok(payload)
}
