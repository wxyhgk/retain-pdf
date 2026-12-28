//! OCR 服务商清单 `backend/config/ocr_providers.json`：有哪几家命令型的、选项的默认值、Paddle 的模型别名。
use crate::Result;
use retainpdf_json::{Object, Value};
use retainpdf_py::{dict, or_empty, read_json, str_or_empty, strip, Error};
use std::path::PathBuf;

pub const CONFIG_ENV: &str = "RETAIN_OCR_PROVIDER_CONFIG";
const EMBEDDED: &str = include_str!("../../../config/ocr_providers.json");

pub struct Providers {
    config: Value,
    /// 报错时说是哪份文件。
    source: String,
}

fn text(value: &Value) -> String {
    strip(&str_or_empty(value)).to_owned()
}

impl Providers {
    /// 环境变量指的那份；没指就用编译时带进来的。
    pub fn load() -> Self {
        let path = crate::env(CONFIG_ENV);
        if path.is_empty() {
            return Self::new(retainpdf_json::parse(EMBEDDED).unwrap_or_default(), "ocr_providers.json");
        }
        let path = retainpdf_stage_base::paths::resolve(&PathBuf::from(path));
        Self::new(read_json(&path).unwrap_or_default(), &path.display().to_string())
    }

    pub fn new(config: Value, source: &str) -> Self {
        Self { config, source: source.into() }
    }

    /// 名字小写的一家；没有这家是空的。清单读不到就报错，不能当成「没有配置」。
    pub fn definition(&self, provider: &str) -> Result<Value> {
        let providers = self.config["providers"].as_object().filter(|providers| !providers.is_empty());
        let Some(providers) = providers else {
            let message = format!(
                "OCR 服务商清单读不到或没有 providers：{}。用环境变量 {CONFIG_ENV} 指向 backend/config/ocr_providers.json\
                 （rust_api 拉起 worker 时会自动设置）。",
                self.source
            );
            return Err(Error::new("OcrProviderConfigError", message).into());
        };
        let is_wanted = |(key, value): &(&str, &Value)| {
            strip(key).to_lowercase() == strip(provider).to_lowercase() && value.as_object().is_some()
        };
        Ok(providers.iter().rfind(is_wanted).map(|(_, value)| value.clone()).unwrap_or_default())
    }

    fn option(&self, provider: &str, name: &str) -> Result<Value> {
        let definition = self.definition(provider)?;
        let options = definition["options"].as_object();
        let found = options.and_then(|options| options.iter().rfind(|(key, spec)| strip(key) == name && spec.as_object().is_some()));
        Ok(found.map(|(_, spec)| spec.clone()).unwrap_or_default())
    }

    /// 选项的默认值，没有是空串。
    pub fn option_default(&self, provider: &str, name: &str) -> Result<String> {
        Ok(text(&self.option(provider, name)?["default"]))
    }

    /// 只能服务器定的选项：要执行的命令、原始结果交给哪个转换器，永远不认任务请求里写的；
    /// 别的看配置里的 `client_settable`，没写就看有没有对应的环境变量。
    fn is_server_owned(&self, provider: &str, name: &str) -> Result<bool> {
        if matches!(strip(name), "command" | "raw_provider") {
            return Ok(true);
        }
        let spec = self.option(provider, strip(name))?;
        Ok(match spec["client_settable"].as_bool() {
            Some(is_settable) => !is_settable,
            None => !text(&spec["env"]).is_empty(),
        })
    }

    /// 任务请求里的选项，去掉只能服务器定的。
    pub fn client_options(&self, provider: &str, options: &Object) -> Result<Object> {
        let mut out = Object::new();
        for (key, value) in options.iter() {
            if !self.is_server_owned(provider, key)? {
                out.insert(key, value.clone());
            }
        }
        Ok(out)
    }

    pub fn paddle_default_model(&self) -> String {
        let configured = crate::env("RETAIN_PADDLE_DEFAULT_MODEL");
        if !configured.is_empty() {
            return configured;
        }
        let paddle = &self.config["paddle"];
        let model = match paddle.get("default_model") {
            Some(model) => str_or_empty(model).into_owned(),
            None => text(&self.config["providers"]["paddle"]["options"]["paddle_model"]["default"]),
        };
        strip(if model.is_empty() { "PaddleOCR-VL-1.6" } else { &model }).to_owned()
    }

    /// 别名换成正式的模型名；没写用默认的。
    pub fn paddle_model(&self, model: &str) -> Result<String> {
        let model = strip(model);
        if model.is_empty() {
            return Ok(self.paddle_default_model());
        }
        let mut aliases = dict(or_empty(&self.config["paddle"]["model_aliases"]))?;
        for (key, value) in dict(or_empty(&self.option("paddle", "paddle_model")?["aliases"]))? {
            aliases.insert(key, value);
        }
        let wanted = model.to_lowercase();
        let found = aliases.iter().rfind(|(key, name)| strip(key).to_lowercase() == wanted && !text(name).is_empty());
        Ok(found.map_or_else(|| model.to_owned(), |(_, name)| text(name)))
    }
}
