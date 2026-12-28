//! 把服务商的原始结果转成 `document.v1`，和 Python 版逐字节比对用。
//!
//! `normalize 输入.json [文档编号] [服务商] [版本]`：标准输出第一行是文档，第二行是报告。
//! `normalize --serve`：标准输入一行一个 `{"payload", "document_id", "path", "provider", "version"}`，
//! 一行回一个 `{"document", "report"}` 或 `{"error"}`；带 `"op"` 的调别的函数，见 `other`。
use retainpdf_json::{object, parse, parse_bytes, to_string, Style, Value};
use retainpdf_normalize::py::Result;
use retainpdf_normalize::schema::{self, adapt_payload, AdaptOptions};
use std::io::{BufRead, Write};
use std::path::Path;

fn other(op: &str, value: &Value) -> Result<Value> {
    use schema::{canonical_semantics, consumer_reader as reader, defaults, markdown_fallback, reporting, validator};
    Ok(match op {
        "validate" => validator::build_validation_report(value)?,
        "summary" => reporting::build_normalization_summary(value)?,
        "refresh" => reporting::refresh_report_for_final_document(&value["report"], &value["document"])?,
        "defaults" => {
            let mut document = value.clone();
            let report = defaults::apply_document_defaults(&mut document)?;
            object! { "document" => document, "report" => report }
        }
        "markdown" => markdown_fallback::render_document_markdown(value, None)?.into(),
        "semantics" => canonical_semantics::from_normalized_block(value)?.to_value(),
        "flat_semantics" => canonical_semantics::from_flat_item(value)?.to_value(),
        "block_class" => reader::block_class(value)?.into(),
        "bbox" => reader::block_bbox(value)?,
        "raw_type" => reader::raw_block_type(value)?.into(),
        "line_texts" => reader::block_line_texts(value)?.into(),
        "text_flow" => reader::block_text_flow(value)?.into(),
        "asset_ids" => reader::block_asset_ids(value)?.into(),
        "reading_order" => reader::block_reading_order(value)?,
        "kind" => reader::block_kind(value)?.into(),
        "materialize" => {
            let path = |key: &str| Path::new(value[key].as_str().unwrap_or_default());
            let written = markdown_fallback::materialize_document_markdown_fallback(path("json"), path("root"))?;
            written.map_or(Value::Null, |path| path.to_string_lossy().into_owned().into())
        }
        "adapt_path" => {
            let options = AdaptOptions {
                document_id: "d",
                source_json_path: Path::new(value.as_str().unwrap_or_default()),
                provider: "",
                provider_version: "",
                allow_provider_mismatch: false,
            };
            let (document, report) = schema::adapt_path(&options)?;
            object! { "document" => document, "report" => report }
        }
        "validate_path" => validator::validate_saved_document_path(Path::new(value.as_str().unwrap_or_default()))?,
        "load_report" => reporting::load_normalization_report(Path::new(value.as_str().unwrap_or_default()))?,
        _ => Value::Null,
    })
}

fn answer(request: &Value) -> Result<Value> {
    let text = |key: &str| request[key].as_str().unwrap_or_default();
    if !text("op").is_empty() {
        return Ok(object! { "result" => other(text("op"), &request["payload"])? });
    }
    let options = AdaptOptions {
        document_id: text("document_id"),
        source_json_path: Path::new(text("path")),
        provider: text("provider"),
        provider_version: text("version"),
        allow_provider_mismatch: request["mismatch"].as_bool().unwrap_or(false),
    };
    let (document, report) = adapt_payload(&request["payload"], &options)?;
    Ok(object! { "document" => document, "report" => report })
}

fn main() -> std::result::Result<(), Box<dyn std::error::Error>> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut out = std::io::BufWriter::new(std::io::stdout().lock());
    let style = Style::utf8(None);
    if args.first().map(String::as_str) != Some("--serve") {
        let arg = |index: usize| args.get(index).map(String::as_str).unwrap_or_default();
        let payload = parse_bytes(&std::fs::read(arg(0))?)?;
        let options = AdaptOptions {
            document_id: arg(1),
            source_json_path: Path::new(arg(0)),
            provider: arg(2),
            provider_version: arg(3),
            allow_provider_mismatch: false,
        };
        let (document, report) = adapt_payload(&payload, &options)?;
        writeln!(out, "{}\n{}", to_string(&document, &style), to_string(&report, &style))?;
        return Ok(());
    }
    for line in std::io::stdin().lock().lines() {
        let reply = match parse(&line?) {
            Ok(request) => answer(&request),
            Err(error) => Err(error.into()),
        };
        let reply = reply.unwrap_or_else(|error| object! { "error" => format!("{}: {error}", error.kind) });
        writeln!(out, "{}", to_string(&reply, &style))?;
        out.flush()?;
    }
    Ok(())
}
