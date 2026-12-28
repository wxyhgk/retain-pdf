//! 任务失败、按规则归不了类时，让模型照着日志猜一猜原因。猜的只给人看，不改已有的归类。
use retainpdf_json::{array, object, parse, to_string, Style, Value};
use retainpdf_model_client::structured::extract_json_text;
use retainpdf_model_client::{Call, Client, Result, Settings, DEFAULT_BASE_URL, DEFAULT_MODEL};
use retainpdf_model_wire::openai_base;
use retainpdf_net::Http;
use retainpdf_py::{items_or_empty, read_json, str_or_empty, strip};
use retainpdf_stage_base::usage::Ledger;
use std::path::Path;
use std::sync::Arc;

const PROMPT: &str = "你在诊断一个失败的 PDF OCR / 翻译 / 渲染任务。
只依据给出的证据。不要编造日志或臆测隐藏原因。
只返回 JSON，键为：summary、root_cause、suggestion、confidence、observed_signals。
confidence 必须是 low、medium、high 之一。
observed_signals 是一个简短数组，每项是一条凝练的证据字符串。
不要推翻已有的失败分类；这只是辅助诊断。";

/// `context` 是后端写的失败现场。没有 Key 时不问，返回 `skipped`。
pub fn diagnose_failure(context: &Path, model: &str, base_url: &str, http: Arc<dyn Http>) -> Result<Value> {
    let or = |text, fallback| Some(strip(text)).filter(|text| !text.is_empty()).unwrap_or(fallback);
    let (model, base_url) = (or(model, DEFAULT_MODEL), or(base_url, DEFAULT_BASE_URL));
    let context = to_string(&read_json(context)?, &Style::utf8(None));
    let client = Client::new(http, Settings::from_env()).with_ledger(Ledger::from_env());
    // 只认 DEEPSEEK_API_KEY，后端给的是 RETAIN_TRANSLATION_API_KEY：拿不到 Key，实际没启用（Python 版一直这样）。
    // 接上以后每次认不出原因的失败都会花用户的钱，要用户同意才改。
    let api_key = client.api_key("", "", openai_base(base_url) == DEFAULT_BASE_URL)?;
    if api_key.is_empty() {
        return Ok(object! { "status" => "skipped", "reason" => "missing_api_key" });
    }
    let messages = array![
        object! { "role" => "system", "content" => PROMPT },
        object! { "role" => "user", "content" => context },
    ];
    let answer = client.request(&Call {
        messages: messages.as_array().unwrap_or_default(),
        api_key: &api_key,
        model,
        base_url,
        temperature: 0.1,
        format: Some(&object! { "type" => "json_object" }),
        timeout_s: 45,
        label: "failure-ai-diagnosis",
        ..Call::default()
    })?;
    let answer = parse(&extract_json_text(&answer)?).map_err(retainpdf_py::Error::from)?;
    let text = |key: &str| strip(&str_or_empty(&answer[key])).to_owned();
    let signals = items_or_empty(&answer["observed_signals"])?;
    let signals = signals.iter().map(|signal| strip(&str_or_empty(signal)).to_owned()).filter(|signal| !signal.is_empty());
    Ok(object! {
        "status" => "ok",
        "summary" => text("summary"),
        "root_cause" => text("root_cause"),
        "suggestion" => text("suggestion"),
        "confidence" => text("confidence").to_lowercase(),
        "observed_signals" => signals.collect::<Value>(),
    })
}
