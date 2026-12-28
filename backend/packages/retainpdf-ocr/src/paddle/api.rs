//! PaddleOCR 官方异步接口：交文件拿任务号 → 查状态 → 做完下载结果（一行一段的 JSONL）。
use crate::http::{Reach, Request};
use crate::retry::{send, Retry};
use crate::{env_float, env_int, failures, runtime, Error, Job, Result};
use retainpdf_json::{object, Object, Style, Value};
use retainpdf_py::{dict, int_or, lines, prefix, str, strip, truthy, Py};
use retainpdf_stage_base::error::ErrorInfo;
use std::collections::BTreeMap;
use std::collections::hash_map::RandomState;
use std::hash::{BuildHasher, Hasher};
use std::time::Duration;

const BASE_URL: &str = "https://paddleocr.aistudio-app.com";
/// 当日解析页数额度用完（随 HTTP 403）：不是 Token 不对。
const DAILY_QUOTA: i64 = 12001;
/// 解析失败（查任务时随 HTTP 200）。
const TASK_FAILED: i64 = 11003;
/// 排队已满：服务端没收下，退避后重交不会重复计费。
const QUEUE_FULL: i64 = 10010;

/// 交任务时带的 `optionalPayload`。
const STRUCTURE_OPTIONS: &str = concat!(
    r#"{"max_num_input_imgs": 999, "markdownIgnoreLabels": ["header", "header_image", "footer", "#,
    r#""footer_image", "number", "footnote", "aside_text"], "useChartRecognition": false, "#,
    r#""useRegionDetection": true, "useDocOrientationClassify": false, "useDocUnwarping": false, "#,
    r#""useTextlineOrientation": false, "useSealRecognition": true, "useFormulaRecognition": true, "#,
    r#""useTableRecognition": true, "layoutThreshold": 0.5, "layoutNms": true, "layoutUnclipRatio": 1, "#,
    r#""textDetLimitType": "min", "textDetLimitSideLen": 64, "textDetThresh": 0.3, "textDetBoxThresh": 0.6, "#,
    r#""textDetUnclipRatio": 1.5, "textRecScoreThresh": 0, "sealDetLimitType": "min", "#,
    r#""sealDetLimitSideLen": 736, "sealDetThresh": 0.2, "sealDetBoxThresh": 0.6, "sealDetUnclipRatio": 0.5, "#,
    r#""sealRecScoreThresh": 0, "useTableOrientationClassify": true, "useOcrResultsWithTableCells": true, "#,
    r#""useE2eWiredTableRecModel": false, "useE2eWirelessTableRecModel": false, "#,
    r#""useWiredTableCellsTransToHtml": false, "useWirelessTableCellsTransToHtml": false, "#,
    r#""parseLanguage": "default", "visualize": false}"#,
);
const VL_OPTIONS: &str = concat!(
    r#"{"max_num_input_imgs": 999, "mergeLayoutBlocks": false, "markdownIgnoreLabels": ["header", "#,
    r#""header_image", "footer", "footer_image", "number", "footnote", "aside_text"], "#,
    r#""useDocOrientationClassify": false, "useDocUnwarping": false, "useLayoutDetection": true, "#,
    r#""useChartRecognition": false, "useSealRecognition": true, "useOcrForImageBlock": false, "#,
    r#""mergeTables": true, "relevelTitles": true, "layoutShapeMode": "auto", "promptLabel": "ocr", "#,
    r#""repetitionPenalty": 1, "temperature": 0, "topP": 1, "minPixels": 147384, "maxPixels": 2822400, "#,
    r#""layoutNms": true, "restructurePages": true, "visualize": false}"#,
);

pub fn options(model: &str) -> &'static str {
    if model.to_lowercase().contains("pp-structurev3") { STRUCTURE_OPTIONS } else { VL_OPTIONS }
}

/// （业务码，说明，追踪号）。异步接口写 code/msg/traceId，同步接口和旧写法是 errorCode/errorMsg/logId；没有业务码是 0。
fn error_fields(payload: &Value) -> (i64, String, String) {
    let codes = ["errorCode", "code"].into_iter().filter_map(|key| int_or(&payload[key], 0).ok()?.as_i64());
    let first = |keys: &[&str]| {
        let found = keys.iter().map(|key| &payload[*key]).find(|value| truthy(value));
        found.map(|value| strip(&str(value)).to_owned()).unwrap_or_default()
    };
    let message = first(&["errorMsg", "msg", "message"]);
    let code = codes.into_iter().find(|code| *code != 0).unwrap_or(0);
    (code, prefix(&message, 200).into(), first(&["logId", "traceId"]))
}

fn rejected(summary: &str, payload: &Value) -> ErrorInfo {
    let (code, message, trace) = error_fields(payload);
    let text = format!("{summary} code={code} msg={message} logId={trace}");
    let provider_code = code.to_string();
    if code == DAILY_QUOTA {
        return ErrorInfo {
            provider_code,
            failure_summary: "PaddleOCR 今日解析页数额度已用完（12001）".into(),
            failure_suggestion: "PaddleOCR 每个账号每天有解析页数额度，次日恢复：明天再试，或换一个 Token、换用其他 OCR。".into(),
            ..ErrorInfo::new("PaddleQuotaExhausted", format!("PaddleOCR 今日解析页数额度已用完：{text}"))
        };
    }
    let mut error = ErrorInfo { provider_code, ..ErrorInfo::new("PaddleRequestRejected", text) };
    failures::paddle_code(&mut error, code, &message);
    error
}

/// 解析这份文件失败；`message` 是服务商的原话。
pub fn task_failed(text: String, message: &str, code: &Value) -> Error {
    let mut error = ErrorInfo::new("PaddleTaskFailed", text);
    let code = if truthy(code) { strip(&str(code)).to_owned() } else { String::new() };
    let message = if message.is_empty() { "unknown error" } else { message };
    failures::task_failed(&mut error, "paddle", message, if code == "0" { "" } else { &code });
    if !code.is_empty() {
        error.tag("paddle", None, &code);
    }
    error.into()
}

/// 用户配置的服务地址，没配用官方的。
pub fn base_url<'a>(job: &'a Job) -> &'a str {
    let own = strip(&job.spec.paddle_api_url);
    if own.is_empty() { BASE_URL } else { own }
}

fn attempts() -> i64 {
    env_int("RETAIN_PADDLE_RETRY_ATTEMPTS", 3).max(1)
}

fn backoff() -> f64 {
    retainpdf_py::max(0.1, env_float("RETAIN_PADDLE_RETRY_BACKOFF_SECONDS", 0.5))
}

fn request(job: &Job, request: &Request) -> Result<crate::http::Reply> {
    let retry =
        Retry { attempts: attempts(), backoff: backoff(), label: "Paddle OCR", provider: "paddle", gives_up: |_| false };
    send(job, request, &retry).map_err(|error| {
        let status = error.status_code;
        match &*error.kind {
            "RetainRateLimitError" => {
                let message = error.message.clone();
                ErrorInfo { cause: Some(error), ..ErrorInfo::new("PaddleRateLimitError", message) }.into()
            }
            "RetainNetworkError" => {
                let mut failed = ErrorInfo {
                    status_code: status,
                    last_response: error.last_response.clone(),
                    ..ErrorInfo::new("PaddleNetworkError", error.message.clone())
                };
                if let Some(status) = status.filter(|status| *status >= 500) {
                    failures::server_error(&mut failed, "paddle", status);
                }
                failed.cause = Some(error);
                failed.into()
            }
            "HTTPError" => {
                let Some(response) = &error.response else { return error };
                let payload = retainpdf_json::parse(&response.body).unwrap_or_default();
                if error_fields(&payload).0 == 0 {
                    return error;
                }
                let status_code = response.status;
                ErrorInfo { status_code, response: Some(response.clone()), ..rejected(&error.message, &payload) }.into()
            }
            _ => error,
        }
    })
}

/// HTTP 200 但包里写着出错的，按业务码报错。
fn check(payload: Value, stage: &str) -> Result<Value> {
    if error_fields(&payload).0 == 0 {
        return Ok(payload);
    }
    let mut error = rejected(&format!("Paddle {stage} failed:"), &payload);
    let code = error.provider_code.clone();
    error.tag("paddle", None, &code);
    Err(error.into())
}

fn headers(job: &Job) -> Vec<(&'static str, String)> {
    vec![("Authorization", format!("bearer {}", job.credential)), ("Accept", "application/json".into())]
}

fn jobs_url(job: &Job) -> String {
    format!("{}/api/v2/ocr/jobs", base_url(job).trim_end_matches('/'))
}

/// 交一份 PDF，返回任务号。
pub fn submit(job: &Job, model: &str, name: &str, pdf: &[u8]) -> Result<String> {
    let seed = RandomState::new();
    let boundary = format!("{:016x}{:016x}", seed.build_hasher().finish(), RandomState::new().build_hasher().finish());
    let mut body = Vec::with_capacity(pdf.len() + 4096);
    for (field, value) in [("model", model), ("optionalPayload", options(model))] {
        let part = format!("--{boundary}\r\nContent-Disposition: form-data; name=\"{field}\"\r\n\r\n{value}\r\n");
        body.extend(part.bytes());
    }
    let part = format!("--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{name}\"\r\n\r\n");
    body.extend(part.bytes());
    body.extend_from_slice(pdf);
    body.extend(format!("\r\n--{boundary}--\r\n").bytes());
    let mut headers = headers(job);
    headers.push(("Content-Type", format!("multipart/form-data; boundary={boundary}")));
    let url = &jobs_url(job);
    let (timeout, reach) = (Duration::from_secs(120), Reach::Anywhere);
    let post = Request { method: "POST", url, headers: &headers, body: &body, timeout, reach };
    let mut attempt = 1;
    loop {
        let envelope = match check(request(job, &post)?.json()?, "submit") {
            Err(error) if error.provider_code == QUEUE_FULL.to_string() && attempt < attempts() => {
                let wait = backoff() * 20.0 * attempt as f64;
                let attempts = attempts();
                job.log.say(&format!("Paddle OCR submit queue full, retry {attempt}/{attempts}; sleep={wait:.1}s"));
                job.clock.sleep(Duration::try_from_secs_f64(wait).unwrap_or(Duration::MAX));
                attempt += 1;
                continue;
            }
            envelope => envelope?,
        };
        let id = envelope.child("data")?.trimmed("jobId")?;
        return if id.is_empty() { Err(runtime("Paddle submit returned empty jobId")) } else { Ok(id) };
    }
}

/// 任务状态。解析失败不当请求被拒：`state` 写成 `failed`，原因在 `errorMsg`。
pub fn query(job: &Job, id: &str) -> Result<Value> {
    let get = Request {
        method: "GET",
        url: &format!("{}/{id}", jobs_url(job)),
        headers: &headers(job),
        body: &[],
        timeout: Duration::from_secs(120),
        reach: Reach::Anywhere,
    };
    let payload = request(job, &get)?.json()?;
    let (code, message, _) = error_fields(&payload);
    if code != TASK_FAILED {
        return Ok(dict(check(payload, "poll")?.field("data")?)?.into());
    }
    let mut data = dict(&payload["data"])?;
    let own = data.get("errorMsg").filter(|own| truthy(own)).map(|own| strip(&str(own)).to_owned());
    data.insert("state", "failed");
    data.insert("errorMsg", own.unwrap_or(message));
    data.insert("errorCode", code);
    Ok(data.into())
}

/// 把一行的 `dataInfo` 并进来。有的模型每行只给这几页的 `pages`，有的每行都重复给全的，所以按页数判断是接上还是换掉。
fn merge_data_info(current: &mut Object, incoming: &Object, line_pages: usize, total_pages: usize) -> Result<()> {
    let advertised = [current.get("numPages"), incoming.get("numPages")].into_iter().flatten().filter_map(Value::as_f64);
    let expected = advertised.filter(|count| *count >= 0.0).fold(0, |most, count| most.max(count as usize));
    for (key, value) in incoming.iter().filter(|(key, _)| *key != "pages") {
        let is_blank = |old: &Value| {
            old.is_null() || matches!(old, Value::String(_) | Value::Array(_) | Value::Object(_)) && !truthy(old)
        };
        if current.get(key).is_none_or(is_blank) {
            current.insert(key, value.clone());
        }
    }
    let Some(new) = incoming.get("pages").and_then(Value::as_array) else { return Ok(()) };
    let mut pages = current.get("pages").and_then(Value::as_array).unwrap_or_default().to_vec();
    if expected > 0 {
        current.insert("numPages", expected);
    }
    let starts_with_ours = || new.iter().zip(&pages).all(|(new, old)| retainpdf_py::eq(new, old));
    if pages.is_empty() || total_pages > 0 && new.len() == total_pages {
        pages = new.to_vec();
    } else if line_pages > 0 && new.len() == line_pages {
        pages.extend_from_slice(new);
    } else if expected > 0 && new.len() >= expected {
        pages = new[..expected].to_vec();
    } else if new.len() > pages.len() && starts_with_ours() {
        pages = new.to_vec();
    } else if expected == 0 || pages.len() < expected {
        let left = if expected > 0 { expected - pages.len() } else { new.len() };
        pages.extend_from_slice(&new[..left.min(new.len())]);
    }
    if expected > 0 {
        pages.truncate(expected);
    }
    current.insert("pages", pages);
    Ok(())
}

/// 下载结果，几行并成一份；不认识的字段也留着，以后要用不必再识别一次。
pub fn download(job: &Job, url: &str) -> Result<Value> {
    let timeout = Duration::from_secs(300);
    let get = Request { method: "GET", url, headers: &[], body: &[], timeout, reach: Reach::Anywhere };
    let text = request(job, &get)?.text();
    let (mut layouts, mut info) = (Vec::new(), Object::new());
    let (mut result_extras, mut envelope_extras, mut records) = (Vec::new(), Vec::new(), Vec::new());
    for line in lines(&text).map(strip).filter(|line| !line.is_empty()) {
        let payload = retainpdf_json::parse(line).map_err(retainpdf_py::Error::from)?;
        let result = dict(payload.field("result")?)?;
        let without = |object: &Object, keys: &[&str]| -> Value {
            object.iter().filter(|(key, _)| !keys.contains(key)).map(|(key, value)| (key, value.clone())).collect::<Object>().into()
        };
        envelope_extras.push(without(payload.as_object().unwrap_or(&Object::new()), &["result"]));
        result_extras.push(without(&result, &["layoutParsingResults", "dataInfo"]));
        let items = result.get("layoutParsingResults").and_then(Value::as_array).unwrap_or_default();
        layouts.extend_from_slice(items);
        if let Some(incoming) = result.get("dataInfo").and_then(Value::as_object) {
            merge_data_info(&mut info, incoming, items.len(), layouts.len())?;
            records.push(Value::from(incoming.clone()));
        }
    }
    let info_pages = info.get("pages").and_then(Value::as_array).map_or(0, <[_]>::len);
    if !layouts.is_empty() && info_pages == layouts.len() {
        info.insert("numPages", layouts.len());
    }
    let mut seen: BTreeMap<&str, Vec<String>> = BTreeMap::new();
    for (key, value) in records.iter().filter_map(Value::as_object).flat_map(Object::iter).filter(|(key, _)| *key != "pages") {
        let text = retainpdf_json::to_string(value, &Style { sort_keys: true, ..Style::utf8(None) });
        let texts = seen.entry(key).or_default();
        if !texts.contains(&text) {
            texts.push(text);
        }
    }
    let conflicts: Vec<_> = seen.iter().filter(|(_, texts)| texts.len() > 1).map(|(key, _)| Value::from(*key)).collect();
    let meta = object! {
        "source" => "paddle_jsonl",
        "lineCount" => envelope_extras.len(),
        "layoutPageCount" => layouts.len(),
        "dataInfoLineCount" => records.len(),
        "dataInfoPageCount" => info_pages,
        "dataInfoComplete" => info_pages == layouts.len(),
        "dataInfoConflictKeys" => conflicts,
    };
    Ok(object! {
        "layoutParsingResults" => layouts,
        "dataInfo" => info,
        "providerResultExtras" => result_extras,
        "providerEnvelopeExtras" => envelope_extras,
        "providerDataInfoRecords" => records,
        "_meta" => meta,
    })
}
