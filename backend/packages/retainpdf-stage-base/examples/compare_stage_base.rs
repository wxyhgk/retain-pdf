//! 按名字调这个包的函数，`tests/python_cases.rs` 用它的分发。直接运行时标准输入每行 `[函数, 参数…]`，每行回结果；报错回 `{"error": [类型, 文字]}`。
use retainpdf_json::{array, object, parse, to_string, Style, Value};
use retainpdf_stage_base::error::{ErrorInfo, Response};
use retainpdf_stage_base::events::{Event, EventWriter, Events};
use retainpdf_stage_base::failure::{report_failure, Worker};
use retainpdf_stage_base::io::{save_json, save_json_atomic, Layout};
use retainpdf_stage_base::ocr_stream::read_ocr_stream;
use retainpdf_stage_base::usage::{usage_fields, usage_stage, Call, Ledger};
use retainpdf_stage_base::{secrets, upstream, upstream_wait, Result};
use std::io::{BufRead, Write};
use std::path::Path;
use std::sync::{Arc, Mutex};
use std::time::{Duration, UNIX_EPOCH};

fn error_info(value: &Value) -> ErrorInfo {
    let text = |key: &str| value[key].as_str().unwrap_or_default().to_owned();
    let number = |key: &str| value[key].as_i64();
    let linked = |key: &str| value[key].as_object().map(|_| Box::new(error_info(&value[key])));
    let response = |key: &str| {
        let value = &value[key];
        value.as_object().map(|_| Response {
            status: value["status"].as_i64(),
            url: value["url"].as_str().unwrap_or_default().into(),
            body: value["body"].as_str().unwrap_or_default().into(),
            ..Response::default()
        })
    };
    let files = value["files"].as_array().map_or(&[][..], |files| files);
    ErrorInfo {
        kind: text("kind"),
        message: text("message"),
        trace: text("trace"),
        errno: number("errno").map(|code| code as i32),
        winerror: number("winerror").map(|code| code as i32),
        files: files.iter().filter_map(|file| file.as_str()).map(str::to_owned).collect(),
        failure_code: text("retain_failure_code"),
        failure_stage: text("failure_stage"),
        failure_summary: text("failure_summary"),
        failure_suggestion: text("failure_suggestion"),
        failure_retryable: value["failure_retryable"].as_bool(),
        upstream_provider: text("upstream_provider"),
        upstream_http_status: number("upstream_http_status"),
        upstream_code: text("upstream_code"),
        status_code: number("status_code"),
        provider_code: text("provider_code"),
        response: response("response"),
        last_response: response("last_response"),
        cause: linked("cause"),
        context: linked("context"),
        upstream_error: linked("upstream_error"),
    }
}

/// 一串事件调用；返回写进文件的和发布出去的。
fn events(dir: &Path, provider: &str, calls: &[Value]) -> Result<Value> {
    let published = Arc::new(Mutex::new(Vec::new()));
    let seen = published.clone();
    let sink = move |record: &Value| {
        seen.lock().unwrap().push(Value::from(to_string(record, &Style::utf8(None))));
        Ok(())
    };
    let events = Events::from(EventWriter::new("job-1", dir, provider, sink)?);
    for call in calls {
        let text = |key: &str| call[key].as_str().unwrap_or_default();
        let number = |key: &str| call[key].as_i64();
        let count = |key: &str| number(key).unwrap_or_default();
        let payload = call["payload"].as_object().cloned().unwrap_or_default();
        let event = Event {
            level: text("level"),
            stage: text("stage"),
            substage: text("substage"),
            event_type: text("event_type"),
            message: text("message"),
            stage_detail: text("stage_detail"),
            provider: text("provider"),
            provider_stage: text("provider_stage"),
            progress_current: number("progress_current"),
            progress_total: number("progress_total"),
            retry_count: number("retry_count"),
            elapsed_ms: number("elapsed_ms"),
            payload: payload.clone(),
        };
        match text("call") {
            "emit" => events.emit(event)?,
            "transition" => events.stage_transition(event)?,
            "progress" => events.stage_progress(event)?,
            "page" => events.render_page_progress(count("current"), count("total"), text("message"), payload)?,
            "compile" => events.render_compile_progress(count("current"), count("total"), text("message"), payload)?,
            "prepare" => events.render_prepare_progress(count("current"), count("total"), text("message"), payload)?,
            "reset" => events.reset_render_page_progress(),
            "artifact" => {
                events.artifact_published(text("key"), Path::new(text("path")), text("stage"), text("message"), payload)?;
            }
            "begin" => _ = events.begin_upstream_wait(text("user_stage"), &payload),
            "end" => events.end_upstream_wait(text("user_stage")),
            other => panic!("{other}"),
        }
    }
    let written = std::fs::read_to_string(dir.join("pipeline_events.jsonl")).unwrap_or_default();
    let published = std::mem::take(&mut *published.lock().unwrap());
    Ok(array![written, published])
}

fn run(name: &str, args: &[Value]) -> Result<Value> {
    let text = |at: usize| args[at].as_str().unwrap_or_default();
    Ok(match name {
        "llm_vendor_for_url" => upstream::llm_vendor_for_url(text(0))?.into(),
        "vendor_for_base_url" => upstream_wait::vendor_for_base_url(text(0)).into(),
        "provider_error_code" => upstream::provider_error_code(&args[0]).into(),
        "response_body_code" => upstream::response_body_code(text(0)).into(),
        "error_code_from_body" => upstream_wait::error_code_from_body(text(0)).into(),
        "upstream_info" => upstream::upstream_info(&error_info(&args[0]), text(1)).map(|info| info.to_json()).into(),
        "usage_stage" => usage_stage(text(0)).into(),
        "usage_fields" => usage_fields(&args[0])?.into(),
        "usage_line" => {
            let call = Call { model: text(2), base_url: text(3), protocol: text(4), request_label: text(5) };
            Ledger::new(Path::new(text(0)), "job-1").record(&args[1], &call)?;
            std::fs::read_to_string(text(0)).unwrap_or_default().into()
        }
        "wait_info" => {
            let wait = upstream_wait::Wait {
                provider: text(1),
                http_status: args[2].as_i64().unwrap_or_default(),
                seconds: args[3].as_f64().unwrap_or_default(),
                attempt: args[4].as_i64(),
                max_attempts: args[5].as_i64(),
                code: text(6),
                source: text(7),
            };
            let now = UNIX_EPOCH + Duration::from_micros(args[0].as_i64().unwrap_or_default() as u64);
            wait.info(now)?.into()
        }
        "secret" => secrets::get_secret(text(0), text(1), text(2))?.into(),
        "credential_ref" => secrets::resolve_credential_ref(text(0))?.into(),
        "report_failure" => {
            let worker = Worker { default_stage: text(1), provider: text(2), ocr_vendor: text(3) };
            report_failure(&error_info(&args[0]), &worker).into()
        }
        "events" => events(Path::new(text(0)), text(1), args[2].as_array().map_or(&[][..], |calls| calls))?,
        "save_json" => {
            let (path, layout) = (Path::new(text(0)), args[2].as_i64());
            let layout = match layout {
                Some(-1) => Layout::Compact,
                Some(width) => Layout::Indent(width as usize),
                None => Layout::Line,
            };
            if args[3].as_bool() == Some(true) {
                save_json_atomic(path, &args[1], layout, false)?;
            } else {
                save_json(path, &args[1], layout)?;
            }
            std::fs::read_to_string(path)?.into()
        }
        "read_ocr_stream" => match read_ocr_stream(Path::new(text(0)))? {
            None => Value::Null,
            Some(state) => object! {
                "seq" => state.seq,
                "ready_pages" => state.ready_pages.iter().map(|page| Value::from(*page)).collect::<Vec<_>>(),
                "total_pages" => state.total_pages,
                "done" => state.done,
                "failed" => state.failed,
                "error" => state.error,
                "document" => state.document_path.to_string_lossy().into_owned(),
                "upstream" => state.upstream.map(|upstream| upstream.to_json()),
            },
        },
        other => panic!("{other}"),
    })
}

pub fn answer(call: &Value) -> Value {
    let args = call.as_array().unwrap();
    match run(args[0].as_str().unwrap(), &args[1..]) {
        Ok(value) => object! { "ok" => value },
        Err(error) => object! { "raise" => array![error.kind, error.message] },
    }
}

fn main() {
    let mut out = std::io::BufWriter::new(std::io::stdout().lock());
    for line in std::io::stdin().lock().lines() {
        let call = parse(&line.unwrap()).unwrap();
        writeln!(out, "{}", to_string(&answer(&call), &Style::default())).unwrap();
    }
}
