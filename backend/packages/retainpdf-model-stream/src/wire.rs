//! 取值的小工具，和 `retainpdf-model-wire` 的协议写法放在一处用。
use retainpdf_py::{self as py, prefix, Py};
use crate::{Error, Result};
use retainpdf_json::Value;
pub use retainpdf_model_wire::*;

/// `str(value)[:300]`
pub fn clip(value: &Value) -> String {
    prefix(&py::str(value), 300).to_owned()
}

/// `int(value or 0)`
pub fn count(value: &Value) -> Result<i64> {
    Ok(py::int_or(value, 0)?.as_i64().unwrap_or(i64::MAX))
}

/// 字符串；别的类型当场报错（Python 版是拼字符串时才报）。
pub fn expect_str(value: &Value) -> Result<&str> {
    value.as_str().ok_or_else(|| {
        Error::new("TypeError", format!("can only concatenate str (not \"{}\") to str", py::type_name(value)))
    })
}

/// 流里的图、工具结果用的 data URL。
pub fn data_url(image: &Value) -> Result<String> {
    Ok(format!("data:{};base64,{}", mime(image)?, image.text("data")?))
}

pub fn mime(image: &Value) -> Result<String> {
    let mime = image.text("mime_type")?;
    Ok(if mime.is_empty() { "image/jpeg".into() } else { mime.into_owned() })
}
