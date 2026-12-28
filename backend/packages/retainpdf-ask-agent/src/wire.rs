//! 模型请求里只有提问 agent 用的小工具；协议本身在 `retainpdf-model-wire`。
use crate::py::{self, prefix, Py};
use crate::{Error, Result};
use retainpdf_json::Value;
pub use retainpdf_model_wire::*;

/// `str(value)[:300]`
pub(crate) fn clip(value: &Value) -> String {
    prefix(&py::str(value), 300).to_owned()
}

/// `int(value or 0)`
pub(crate) fn count(value: &Value) -> Result<i64> {
    Ok(py::int_or(value, 0)?.as_i64().unwrap_or(i64::MAX))
}

/// 字符串；别的类型当场报错（Python 版是拼字符串时才报）。
pub(crate) fn expect_str(value: &Value) -> Result<&str> {
    value.as_str().ok_or_else(|| {
        Error::new("TypeError", format!("can only concatenate str (not \"{}\") to str", py::type_name(value)))
    })
}

/// 流里的图、工具结果用的 data URL。
pub(crate) fn data_url(image: &Value) -> Result<String> {
    Ok(format!("data:{};base64,{}", mime(image)?, image.text("data")?))
}

pub(crate) fn mime(image: &Value) -> Result<String> {
    let mime = image.text("mime_type")?;
    Ok(if mime.is_empty() { "image/jpeg".into() } else { mime.into_owned() })
}
