//! OCR 服务商的业务码 → 任务失败码、给用户看的话。
//!
//! 后端自己发 OCR 请求的那条路（`retainpdf-core` 的 `job_failure_ocr_provider.rs`）按诊断给同样的失败码，两边一起改。
//! 码表来源：`retainpdf-providers/error-codes/ocr/paddle.json`。
use retainpdf_py::{prefix, strip};
use retainpdf_stage_base::error::ErrorInfo;

const FILE: &str = "OCR 服务商拒收了这份文件，原样重试没用：换一个文件，或把 PDF 压缩、拆分（指定页码范围）后再上传";
const BAD_REQUEST: &str = "OCR 服务商拒绝了这次请求的参数，原样重试没用；请升级到最新版，仍出现请反馈问题";
const PROVIDER_FAILED: &str = "OCR 服务商这次没处理成功，稍后重试；反复出现可以换用其他 OCR";
const BUSY: &str = "OCR 服务商当前排队已满或限流，稍后再试";
const PARSE_FAILED: &str = "可以重试一次；仍失败请换用其他 OCR，或检查 PDF 是否损坏";

fn label(provider: &str) -> &str {
    match provider {
        "paddle" => "PaddleOCR",
        "glm_ocr" => "GLM-OCR",
        other => other,
    }
}

fn summary(provider: &str, what: &str, code: &str, message: &str) -> String {
    let code = if code.is_empty() { String::new() } else { format!("（{code}）") };
    let message = match strip(message) {
        "" => String::new(),
        message => format!("：{}", prefix(message, 120)),
    };
    format!("{} {what}{code}{message}", label(provider))
}

fn declare(error: &mut ErrorInfo, code: &str, summary: String, suggestion: &str, is_retryable: bool) {
    error.failure_code = code.into();
    error.failure_summary = summary;
    error.failure_suggestion = suggestion.into();
    error.failure_retryable = Some(is_retryable);
}

/// PaddleOCR 官方异步接口的业务码；码表里没有的不写，照状态码归类。
pub fn paddle_code(error: &mut ErrorInfo, code: i64, message: &str) {
    let file = |what: &str| ("ocr_file_rejected", format!("拒收了这份文件：{what}"), FILE, false);
    let request = |what: &str, suggestion| ("upstream_bad_request", what.to_owned(), suggestion, false);
    let failed = |what: &str, suggestion| ("ocr_provider_failed", what.to_owned(), suggestion, true);
    let (failure, what, suggestion, is_retryable) = match code {
        10001 => file("文件是空的"),
        10002 => request("无法识别提交的文件地址", BAD_REQUEST),
        10003 => file("文件太大"),
        10004 => file("格式不支持"),
        10005 => file("读不出文件内容（可能已损坏）"),
        10006 => file("页数超过上限"),
        10007..=10009 => request("拒绝了请求参数", BAD_REQUEST),
        10010 | 12002 => ("upstream_rate_limited", "排队已满或请求太快".to_owned(), BUSY, true),
        11001 => request("找不到这个 OCR 任务", "OCR 任务号无效或已被删除：重新提交任务"),
        11002 => failed("任务已过期", "OCR 任务已过期：重新提交即可（重试会从头开始）"),
        11003 => failed("解析这份文件失败", PARSE_FAILED),
        _ => return,
    };
    declare(error, failure, summary("paddle", &what, &code.to_string(), message), suggestion, is_retryable);
}

/// 服务商解析这份文件失败；`code` 空的是没给。
pub fn task_failed(error: &mut ErrorInfo, provider: &str, message: &str, code: &str) {
    let summary = summary(provider, "解析这份文件失败", code, message);
    declare(error, "ocr_provider_failed", summary, PARSE_FAILED, true);
}

/// 重试用完服务端还回 5xx。
pub fn server_error(error: &mut ErrorInfo, provider: &str, status: i64) {
    let summary = format!("{} 服务暂时出错（HTTP {status}），稍后再试", label(provider));
    declare(error, "ocr_provider_failed", summary, PROVIDER_FAILED, true);
}

/// GLM-OCR 不重试的 4xx：401、403 是 Key 的问题，400 是参数或内容的问题；别的状态不写。
pub fn glm_rejection(error: &mut ErrorInfo, status: i64, code: &str, message: &str) {
    let summary = |what: &str| summary("glm_ocr", what, code, message);
    match (status, code) {
        (401 | 403, _) => {
            let hint = match code {
                "1000" => "检查智谱 API Key 是否填对、是否已被删除或停用",
                "1001" => "没有填写智谱 API Key：在设置里补上",
                "1003" => "智谱鉴权 Token 已过期：重新生成 API Key",
                "1005" => "智谱账号要求二次认证：先登录智谱控制台完成二次认证",
                "1220" => "当前智谱 API Key 无权调用 GLM-OCR：换用有权限的 Key",
                _ => "检查智谱 API Key 是否有效、有没有调用 GLM-OCR 的权限",
            };
            declare(error, "auth_failed", summary("鉴权失败"), hint, false);
        }
        (400, "1301") => {
            let hint = "智谱的内容安全审核认为文件里有敏感内容、拒绝处理：换用其他 OCR，或去掉相关页后再试";
            declare(error, "upstream_bad_request", summary("内容审核拦截了这份文件"), hint, false);
        }
        (400, _) => declare(error, "upstream_bad_request", summary("拒绝了请求"), BAD_REQUEST, false),
        _ => {}
    }
}
