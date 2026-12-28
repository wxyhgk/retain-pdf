//! 目录、表格 agent 问模型：走翻译共用的请求层，同一套重试、协议、执行器和用量台账。
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_model_client::{check_credential, Call, Client, Error, Result};
use retainpdf_py::hash::sha256_hex;
use retainpdf_py as py;
use retainpdf_translation_core::artifacts::{RunDiagnostics, RunSettings};
use retainpdf_translation_workflow::engine::Endpoint;
use std::cell::RefCell;

pub struct Chat<'a> {
    client: &'a Client,
    endpoint: &'a Endpoint,
    /// 用途 → 请求的标签；记在用量台账的哪一项也看它。
    label: fn(&str) -> &'static str,
    /// Key 被拒过记在这，后面的不再去撞。
    diagnostics: RunDiagnostics,
    /// agent 的错误只有类名和说明，原来的（带状态码、响应）存在这里，见 [`Chat::restore`]。
    original: RefCell<Option<Error>>,
}

impl<'a> Chat<'a> {
    pub fn new(client: &'a Client, endpoint: &'a Endpoint, family: &str, label: fn(&str) -> &'static str) -> Self {
        let settings = RunSettings {
            provider_family: family.into(),
            model: endpoint.model.clone(),
            base_url: endpoint.base_url.clone(),
            workers: 1,
            batch_size: 0,
            classify_batch_size: 0,
        };
        Self { client, endpoint, label, diagnostics: RunDiagnostics::new(settings, None), original: RefCell::default() }
    }

    /// 返回回答和这一次的用量（服务商没给就是 `None`）。
    pub fn ask(&self, messages: &Value, purpose: &str) -> py::Result<(String, Option<Object>)> {
        self.send(messages, purpose).map_err(|error| {
            let shown = py::Error::runtime(error.to_string());
            self.original.replace(Some(error));
            shown
        })
    }

    fn send(&self, messages: &Value, purpose: &str) -> Result<(String, Option<Object>)> {
        let Endpoint { model, base_url, api_key } = self.endpoint;
        check_credential(&self.diagnostics, base_url, api_key, model)?;
        let style = Style { sort_keys: true, ..Style::utf8(None) };
        let digest = sha256_hex(to_string(&array![purpose, messages.clone()], &style).as_bytes());
        let format = object! { "type" => "json_object" };
        let before = self.usage();
        let content = self.client.scoped(purpose, array![digest], |unit| {
            self.client.request(&Call {
                messages: messages.as_array().unwrap_or_default(),
                api_key,
                model,
                base_url,
                temperature: 0.0,
                format: Some(&format),
                timeout_s: 180,
                label: (self.label)(purpose),
                max_attempts: Some(2),
                diagnostics: Some(&self.diagnostics),
                unit,
                ..Call::default()
            })
        })?;
        let count = |usage: &Object, key: &str| usage.get(key).and_then(Value::as_i64).unwrap_or(0);
        let after = self.usage();
        let used: Object = after
            .iter()
            .filter(|(_, value)| value.as_i64().is_some())
            .map(|(key, _)| (key, count(&after, key) - count(&before, key)))
            .collect();
        Ok((content, (count(&used, "total_tokens") != 0).then_some(used)))
    }

    fn usage(&self) -> Object {
        self.diagnostics.build_summary().get("token_usage").and_then(Value::as_object).cloned().unwrap_or_default()
    }

    /// agent 抛出来的错误换回原来的。
    pub fn restore(&self, error: py::Error) -> Error {
        match self.original.take() {
            Some(original) if original.to_string() == error.message => original,
            _ => error.into(),
        }
    }

    /// 最近一次没问成的原因，`类名: 说明`。
    pub fn last_failure(&self) -> Option<String> {
        self.original.borrow().as_ref().map(|error| format!("{}: {error}", error.kind()))
    }
}
