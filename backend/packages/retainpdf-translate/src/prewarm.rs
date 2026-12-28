//! OCR 期间先认领域：只读原文 PDF 开头两页的文字层，不等 OCR。结果存进各任务共用的缓存，翻译阶段到时直接用。
//!
//! 只是预热：不发事件、不改任务状态；扫描件、没有 Key、出错都只是什么也没做，翻译阶段照常自己问。
use retainpdf_model_client::{infer_domain_context, Client, Connection, Infer, Result, Settings};
use retainpdf_net::Http;
use retainpdf_py::{read_json, repr, str_or_empty, strip};
use retainpdf_stage_base::log;
use retainpdf_stage_base::secrets::resolve_credential_ref;
use retainpdf_stage_base::usage::Ledger;
use retainpdf_translation_workflow::execute::pdf_preview_text;
use std::path::Path;
use std::sync::Arc;

/// 结果写成一行日志。
pub fn prewarm_domain(spec: &Path, http: Arc<dyn Http>) {
    match prewarm(spec, http) {
        Ok(done) => log!("domain-prewarm: {done}"),
        Err(error) => log!("domain-prewarm: failed: {}: {error}", error.kind()),
    }
}

fn prewarm(path: &Path, http: Arc<dyn Http>) -> Result<String> {
    let spec = read_json(path)?;
    if spec["schema_version"].as_str() != Some("domain_prewarm.stage.v1") {
        return Ok(format!("skipped: unknown schema {}", repr(&spec["schema_version"])));
    }
    let text = |key: &str| str_or_empty(&spec["params"][key]).into_owned();
    let source = str_or_empty(&spec["inputs"]["source_pdf"]);
    let source = Path::new(&*source);
    if !source.is_file() {
        return Ok(format!("skipped: source pdf not found: {}", source.display()));
    }
    // 和翻译阶段一样，只有这个模式认领域
    let mode = text("mode");
    if mode != "sci" {
        return Ok(format!("skipped: domain inference off for mode {}", retainpdf_py::str_repr(&mode)));
    }
    let api_key = resolve_credential_ref(&text("credential_ref"))?;
    if api_key.is_empty() {
        return Ok("skipped: no api key".into());
    }
    let (model, base_url, protocol, thinking) = (text("model"), text("base_url"), text("api_protocol"), text("thinking"));
    let client = Client::new(http, Settings::from_env()).with_ledger(Ledger::from_env());
    client.connections.register(Connection { base_url: &base_url, model: &model, protocol: &protocol, thinking: &thinking });
    let how = Infer { api_key, model, base_url, ..Infer::default() };
    let context = infer_domain_context(&Arc::new(client), &pdf_preview_text(source)?, &how)?;
    let domain = context.get("domain").map(str_or_empty).unwrap_or_default();
    let domain = strip(&domain);
    Ok(format!("done: domain={}", if domain.is_empty() { "unknown" } else { domain }))
}
