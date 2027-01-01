//! Python 对 JSON 值的看法：真假、`str()`、`float()`、`dict()`、比较……连报错的类型和文字都一样。
//! 坏掉的 OCR 结果在 Python 那边怎么报错，这里就怎么报错；后端按报错文字归类失败原因。
//!
//! 和 Python 不一样的只有这几处：
//! - `lower()` 用 Rust 自带的 Unicode 表，比 Python 3.11 的新；
//! - `repr()` 里没分配的字符原样写（Python 写成 `\uXXXX`）；
//! - `dict([[1, 2]])` 的键不是字符串时，按写成 JSON 以后的样子存。
#![forbid(unsafe_code)]

pub mod difflib;
pub mod hash;
mod quote;
pub mod unicode;
mod unicode_tables;

pub use quote::quote;

use retainpdf_json::{to_string, Object, Style, Value};
use retainpdf_regex::regex;
use std::borrow::Cow;
use std::cmp::Ordering;
use std::fmt;
use std::sync::LazyLock;

pub type Result<T, E = Error> = std::result::Result<T, E>;

/// 一个 Python 异常。`Display` 只写文字，和 `str(exc)` 一样。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Error {
    /// 类名，如 `TypeError`。
    pub kind: &'static str,
    pub message: String,
}

impl fmt::Display for Error {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.write_str(&self.message)
    }
}

impl std::error::Error for Error {}

impl From<retainpdf_regex::Error> for Error {
    fn from(error: retainpdf_regex::Error) -> Self {
        Self::runtime(error.to_string())
    }
}

impl From<retainpdf_json::Error> for Error {
    fn from(error: retainpdf_json::Error) -> Self {
        Self::new("JSONDecodeError", error.to_string())
    }
}

impl From<std::io::Error> for Error {
    fn from(error: std::io::Error) -> Self {
        Self::new(os_error_kind(&error), os_error_text(&error))
    }
}

fn os_error_kind(error: &std::io::Error) -> &'static str {
    use std::io::ErrorKind::*;
    match error.kind() {
        NotFound => "FileNotFoundError",
        PermissionDenied => "PermissionError",
        IsADirectory => "IsADirectoryError",
        AlreadyExists => "FileExistsError",
        NotADirectory => "NotADirectoryError",
        BrokenPipe => "BrokenPipeError",
        _ => "OSError",
    }
}

/// `[Errno 2] No such file or directory`
fn os_error_text(error: &std::io::Error) -> String {
    let text = error.to_string();
    match error.raw_os_error() {
        Some(code) => format!("[Errno {code}] {}", text.split(" (os error").next().unwrap_or_default()),
        None => text,
    }
}

/// `str(Path(…))`：去掉多余的斜杠和 `.`。
pub fn path_text(path: &std::path::Path) -> String {
    let text = path.to_string_lossy();
    let root = match text.len() - text.trim_start_matches('/').len() {
        0 => "",
        2 => "//",
        _ => "/",
    };
    let parts: Vec<&str> = text.split('/').filter(|part| !matches!(*part, "" | ".")).collect();
    match (root, parts.is_empty()) {
        ("", true) => ".".into(),
        _ => format!("{root}{}", parts.join("/")),
    }
}

/// 读一个文本文件；打不开、不是 UTF-8 时的说法和 `open()` 一样。
pub fn read_text(path: &std::path::Path) -> Result<String> {
    let bytes = std::fs::read(path).map_err(|error| Error::os(&error, path))?;
    String::from_utf8(bytes).map_err(|error| decode_error(error.as_bytes(), error.utf8_error()))
}

pub fn read_json(path: &std::path::Path) -> Result<Value> {
    Ok(retainpdf_json::parse(&read_text(path)?)?)
}

/// `UnicodeDecodeError` 的说法。
fn decode_error(bytes: &[u8], error: std::str::Utf8Error) -> Error {
    let start = error.valid_up_to();
    let width = error.error_len().unwrap_or(bytes.len() - start);
    let place = match width {
        1 => format!("byte 0x{:02x} in position {start}", bytes[start]),
        _ => format!("bytes in position {start}-{}", start + width - 1),
    };
    let reason = match (error.error_len(), bytes[start]) {
        (None, _) => "unexpected end of data",
        (_, 0x80..=0xC1 | 0xF5..) => "invalid start byte",
        _ => "invalid continuation byte",
    };
    Error::new("UnicodeDecodeError", format!("'utf-8' codec can't decode {place}: {reason}"))
}

impl Error {
    pub fn new(kind: &'static str, message: impl Into<String>) -> Self {
        Self { kind, message: message.into() }
    }

    /// 带文件名的 `OSError`：`[Errno 2] No such file or directory: 'a.json'`
    pub fn os(error: &std::io::Error, path: &std::path::Path) -> Self {
        Self::new(os_error_kind(error), format!("{}: {}", os_error_text(error), str_repr(&path_text(path))))
    }

    pub fn runtime(message: impl Into<String>) -> Self {
        Self::new("RuntimeError", message)
    }

    pub fn value(message: impl Into<String>) -> Self {
        Self::new("ValueError", message)
    }

    pub fn type_error(message: impl Into<String>) -> Self {
        Self::new("TypeError", message)
    }

    pub fn attribute(message: impl Into<String>) -> Self {
        Self::new("AttributeError", message)
    }

    pub fn overflow(message: impl Into<String>) -> Self {
        Self::new("OverflowError", message)
    }

    /// `x[key]` 没有这个键；文字就是键的 `repr`。
    pub fn key(message: impl Into<String>) -> Self {
        Self::new("KeyError", message)
    }

    /// 文档没过校验。
    pub fn schema(message: impl Into<String>) -> Self {
        Self::new("DocumentSchemaValidationError", message)
    }

    /// `except (TypeError, ValueError)` 接得住的。
    pub fn is_type_or_value(&self) -> bool {
        matches!(self.kind, "TypeError" | "ValueError" | "DocumentSchemaValidationError")
    }
}

static NULL: Value = Value::Null;
static EMPTY: LazyLock<Value> = LazyLock::new(|| Object::new().into());

// ── 取值 ────────────────────────────────────────────────────────────────────

/// `dict.get` 一类的写法；不是 dict 就报 `AttributeError`。
pub trait Py {
    /// `x.get(key)`，没有这个键是 `None`（和值是 null 分得开）。
    fn find(&self, key: &str) -> Result<Option<&Value>>;
    /// `x.get(key)`，没有这个键也是 null。
    fn field(&self, key: &str) -> Result<&Value>;
    /// `str(x.get(key, "") or "")`
    fn text(&self, key: &str) -> Result<Cow<'_, str>>;
    /// `str(x.get(key, "") or "").strip()`
    fn trimmed(&self, key: &str) -> Result<String>;
    /// `str(x.get(key, "") or "").strip().lower()`
    fn label(&self, key: &str) -> Result<String>;
    /// `x.get(key, {}) or {}`
    fn child(&self, key: &str) -> Result<&Value>;
    /// 遍历 `x.get(key, []) or []`
    fn children(&self, key: &str) -> Result<Cow<'_, [Value]>>;
    /// `x.setdefault(...)`、`x[key] = ...` 之前用：不是 dict 就报错。
    fn object_mut(&mut self) -> Result<&mut Object>;
    /// `x[key] = value`
    fn set(&mut self, key: &str, value: impl Into<Value>) -> Result<()>;
}

impl Py for Value {
    fn find(&self, key: &str) -> Result<Option<&Value>> {
        match self {
            Value::Object(object) => Ok(object.get(key)),
            other => Err(Error::attribute(format!("'{}' object has no attribute 'get'", type_name(other)))),
        }
    }

    fn field(&self, key: &str) -> Result<&Value> {
        Ok(self.find(key)?.unwrap_or(&NULL))
    }

    fn text(&self, key: &str) -> Result<Cow<'_, str>> {
        self.field(key).map(str_or_empty)
    }

    fn trimmed(&self, key: &str) -> Result<String> {
        Ok(strip(&self.text(key)?).to_owned())
    }

    fn label(&self, key: &str) -> Result<String> {
        Ok(strip(&self.text(key)?).to_lowercase())
    }

    fn child(&self, key: &str) -> Result<&Value> {
        self.field(key).map(or_empty)
    }

    fn children(&self, key: &str) -> Result<Cow<'_, [Value]>> {
        items_or_empty(self.field(key)?)
    }

    fn object_mut(&mut self) -> Result<&mut Object> {
        let message = match self {
            Value::Object(object) => return Ok(object),
            Value::Array(_) => "list indices must be integers or slices, not str".into(),
            other => format!("'{}' object does not support item assignment", type_name(other)),
        };
        Err(Error::type_error(message))
    }

    fn set(&mut self, key: &str, value: impl Into<Value>) -> Result<()> {
        self.object_mut()?.insert(key, value);
        Ok(())
    }
}

/// `x or {}`
pub fn or_empty(value: &Value) -> &Value {
    if truthy(value) {
        value
    } else {
        &EMPTY
    }
}

/// `type(x).__name__`
pub fn type_name(value: &Value) -> &'static str {
    match value {
        Value::Null => "NoneType",
        Value::Bool(_) => "bool",
        Value::Int(_) | Value::BigInt(_) => "int",
        Value::Float(_) => "float",
        Value::String(_) => "str",
        Value::Array(_) => "list",
        Value::Object(_) => "dict",
    }
}

/// `bool(x)`
pub fn truthy(value: &Value) -> bool {
    match value {
        Value::Null => false,
        Value::Bool(value) => *value,
        Value::Int(value) => *value != 0,
        Value::BigInt(_) => true,
        Value::Float(value) => *value != 0.0,
        Value::String(text) => !text.is_empty(),
        Value::Array(items) => !items.is_empty(),
        Value::Object(object) => !object.is_empty(),
    }
}

/// `isinstance(x, int)`：True、False 也算。
pub fn is_int(value: &Value) -> bool {
    matches!(value, Value::Int(_) | Value::BigInt(_) | Value::Bool(_))
}

/// `isinstance(x, (int, float))`：True、False 也算。
pub fn is_number(value: &Value) -> bool {
    is_int(value) || matches!(value, Value::Float(_))
}

/// `len(x)`
pub fn len(value: &Value) -> Result<usize> {
    match value {
        Value::String(text) => Ok(text.chars().count()),
        Value::Array(items) => Ok(items.len()),
        Value::Object(object) => Ok(object.len()),
        other => Err(Error::type_error(format!("object of type '{}' has no len()", type_name(other)))),
    }
}

/// `len(x or [])`
pub fn len_or_zero(value: &Value) -> Result<usize> {
    if truthy(value) {
        len(value)
    } else {
        Ok(0)
    }
}

/// `for item in x`：字符串给出每个字，dict 给出每个键。
pub fn items(value: &Value) -> Result<Cow<'_, [Value]>> {
    match value {
        Value::Array(items) => Ok(Cow::Borrowed(items)),
        Value::String(text) => Ok(text.chars().map(|char| Value::from(char.to_string())).collect::<Vec<_>>().into()),
        Value::Object(object) => Ok(object.iter().map(|(key, _)| Value::from(key)).collect::<Vec<_>>().into()),
        other => Err(Error::type_error(format!("'{}' object is not iterable", type_name(other)))),
    }
}

/// `for item in x or []`
pub fn items_or_empty(value: &Value) -> Result<Cow<'_, [Value]>> {
    if truthy(value) {
        items(value)
    } else {
        Ok(Cow::Borrowed(&[]))
    }
}

/// `list(x or [])`
pub fn list(value: &Value) -> Result<Vec<Value>> {
    items_or_empty(value).map(Cow::into_owned)
}

/// `dict(x or {})`
pub fn dict(value: &Value) -> Result<Object> {
    if let Value::Object(object) = value {
        return Ok((**object).clone());
    }
    let mut out = Object::new();
    for (index, pair) in items_or_empty(value)?.iter().enumerate() {
        let pair = items(pair).map_err(|_| {
            Error::type_error(format!("cannot convert dictionary update sequence element #{index} to a sequence"))
        })?;
        let [key, value] = &*pair else {
            return Err(Error::value(format!(
                "dictionary update sequence element #{index} has length {}; 2 is required",
                pair.len()
            )));
        };
        let key = match key {
            Value::String(text) => text.to_string(),
            Value::Array(_) | Value::Object(_) => return Err(unhashable(key)),
            scalar => to_string(scalar, &Style::default()),
        };
        out.insert(key, value.clone());
    }
    Ok(out)
}

/// `x[index] if index < len(x) else None`
pub fn item(value: &Value, index: usize) -> Result<Value> {
    if index >= len(value)? {
        return Ok(Value::Null);
    }
    match value {
        Value::Object(_) => Err(Error::key(index.to_string())),
        other => Ok(items(other)?[index].clone()),
    }
}

/// `{**a, **x}` 里的 x。
pub fn mapping(value: &Value) -> Result<&Object> {
    value.as_object().ok_or_else(|| Error::type_error(format!("'{}' object is not a mapping", type_name(value))))
}

pub fn unhashable(value: &Value) -> Error {
    Error::type_error(format!("unhashable type: '{}'", type_name(value)))
}

// ── 转换 ────────────────────────────────────────────────────────────────────

/// `str(x)`
pub fn str(value: &Value) -> Cow<'_, str> {
    match value {
        Value::String(text) => Cow::Borrowed(text),
        other => Cow::Owned(repr(other)),
    }
}

/// `str(x or "")`
pub fn str_or_empty(value: &Value) -> Cow<'_, str> {
    if truthy(value) {
        str(value)
    } else {
        Cow::Borrowed("")
    }
}

/// `repr(x)`
pub fn repr(value: &Value) -> String {
    let mut out = String::new();
    write_repr(&mut out, value);
    out
}

fn write_repr(out: &mut String, value: &Value) {
    match value {
        Value::Null => out.push_str("None"),
        Value::Bool(true) => out.push_str("True"),
        Value::Bool(false) => out.push_str("False"),
        Value::Float(value) => out.push_str(&float_repr(*value)),
        Value::Int(_) | Value::BigInt(_) => out.push_str(&to_string(value, &Style::default())),
        Value::String(text) => write_str_repr(out, text),
        Value::Array(items) => {
            out.push('[');
            for (index, item) in items.iter().enumerate() {
                if index > 0 {
                    out.push_str(", ");
                }
                write_repr(out, item);
            }
            out.push(']');
        }
        Value::Object(object) => {
            out.push('{');
            for (index, (key, item)) in object.iter().enumerate() {
                if index > 0 {
                    out.push_str(", ");
                }
                write_str_repr(out, key);
                out.push_str(": ");
                write_repr(out, item);
            }
            out.push('}');
        }
    }
}

/// `repr(1.5)`
pub fn float_repr(value: f64) -> String {
    if value.is_nan() {
        "nan".into()
    } else if value.is_infinite() {
        if value > 0.0 { "inf" } else { "-inf" }.into()
    } else {
        to_string(&Value::Float(value), &Style::default())
    }
}

/// `repr("…")`
pub fn str_repr(text: &str) -> String {
    let mut out = String::with_capacity(text.len() + 2);
    write_str_repr(&mut out, text);
    out
}

fn write_str_repr(out: &mut String, text: &str) {
    let quote = if text.contains('\'') && !text.contains('"') { '"' } else { '\'' };
    out.push(quote);
    for char in text.chars() {
        let code = u32::from(char);
        match char {
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            _ if char == quote => {
                out.push('\\');
                out.push(char);
            }
            // JSON 包把落单的代理存在这一段。
            '\u{10F800}'..='\u{10FFFF}' => out.push_str(&format!("\\u{:04x}", code - 0x10_F800 + 0xD800)),
            _ if printable(char) => out.push(char),
            _ if code < 0x100 => out.push_str(&format!("\\x{code:02x}")),
            _ if code < 0x1_0000 => out.push_str(&format!("\\u{code:04x}")),
            _ => out.push_str(&format!("\\U{code:08x}")),
        }
    }
    out.push(quote);
}

/// `str.isprintable`，没分配的字符当成能打印。
fn printable(char: char) -> bool {
    if char == ' ' || ('!'..='~').contains(&char) {
        return true;
    }
    !(char.is_control()
        || char.is_whitespace()
        || matches!(char,
            '\u{ad}' | '\u{600}'..='\u{605}' | '\u{61c}' | '\u{6dd}' | '\u{70f}' | '\u{890}'..='\u{891}' | '\u{8e2}'
            | '\u{180e}' | '\u{200b}'..='\u{200f}' | '\u{202a}'..='\u{202e}' | '\u{2060}'..='\u{206f}'
            | '\u{e000}'..='\u{f8ff}' | '\u{feff}' | '\u{fff0}'..='\u{fffb}' | '\u{fffe}'..='\u{ffff}'
            | '\u{110bd}' | '\u{110cd}' | '\u{13430}'..='\u{13438}' | '\u{1bca0}'..='\u{1bca3}'
            | '\u{1d173}'..='\u{1d17a}' | '\u{e0000}'..='\u{e00ff}' | '\u{e01f0}'..='\u{10ffff}'))
}

/// `float(x)`
pub fn float(value: &Value) -> Result<f64> {
    match value {
        Value::Bool(value) => Ok(f64::from(u8::from(*value))),
        Value::Int(value) => Ok(*value as f64),
        Value::Float(value) => Ok(*value),
        Value::BigInt(digits) => digits
            .parse()
            .ok()
            .filter(|value: &f64| value.is_finite())
            .ok_or_else(|| Error::overflow("int too large to convert to float")),
        Value::String(text) => parse_float(text)
            .ok_or_else(|| Error::value(format!("could not convert string to float: {}", str_repr(text)))),
        other => Err(Error::type_error(format!(
            "float() argument must be a string or a real number, not '{}'",
            type_name(other)
        ))),
    }
}

/// `float(x or 0)`
pub fn float_or_zero(value: &Value) -> Result<f64> {
    if truthy(value) {
        float(value)
    } else {
        Ok(0.0)
    }
}

/// 去掉两头空白，各国数字换成 0-9，数字之间的下划线去掉；下划线放错地方是 `None`。
fn plain_number(text: &str) -> Option<String> {
    let mut out = String::with_capacity(text.len());
    let mut chars = strip(text).chars().map(|char| digit(char).map_or(char, |value| char::from(b'0' + value))).peekable();
    let mut after_digit = false;
    while let Some(char) = chars.next() {
        if char == '_' {
            if !after_digit || !chars.peek().is_some_and(char::is_ascii_digit) {
                return None;
            }
        } else {
            out.push(char);
        }
        after_digit = char.is_ascii_digit();
    }
    Some(out)
}

fn parse_float(text: &str) -> Option<f64> {
    plain_number(text)?.parse().ok()
}

/// `int(x)`，结果总是 `Int` 或 `BigInt`。
pub fn int(value: &Value) -> Result<Value> {
    match value {
        Value::Bool(value) => Ok(Value::Int(i64::from(*value))),
        Value::Int(_) | Value::BigInt(_) => Ok(value.clone()),
        Value::Float(value) if value.is_nan() => Err(Error::value("cannot convert float NaN to integer")),
        Value::Float(value) if value.is_infinite() => Err(Error::overflow("cannot convert float infinity to integer")),
        Value::Float(value) => Ok(integer(&format!("{:.0}", value.trunc()))),
        Value::String(text) => {
            let plain = plain_number(text).filter(|plain| {
                let digits = plain.strip_prefix(['+', '-']).unwrap_or(plain);
                !digits.is_empty() && digits.bytes().all(|byte| byte.is_ascii_digit())
            });
            plain
                .map(|plain| integer(&plain))
                // CPython 只写 `repr` 的前 200 个字。
                .ok_or_else(|| Error::value(format!("invalid literal for int() with base 10: {}", prefix(&str_repr(text), 200))))
        }
        other => Err(Error::type_error(format!(
            "int() argument must be a string, a bytes-like object or a real number, not '{}'",
            type_name(other)
        ))),
    }
}

/// `int(x or fallback)`
pub fn int_or(value: &Value, fallback: i64) -> Result<Value> {
    if truthy(value) {
        int(value)
    } else {
        Ok(Value::Int(fallback))
    }
}

/// 一串十进制数字（可带正负号）变成整数。
fn integer(text: &str) -> Value {
    if let Ok(value) = text.parse() {
        return Value::Int(value);
    }
    let digits = text.trim_start_matches(['+', '-']).trim_start_matches('0');
    let sign = if text.starts_with('-') { "-" } else { "" };
    Value::BigInt(format!("{sign}{digits}").into())
}

/// `max(a, b)`：b 更大才换，所以有 NaN 时留前一个。
pub fn max(a: f64, b: f64) -> f64 {
    if b > a {
        b
    } else {
        a
    }
}

/// `min(a, b)`
pub fn min(a: f64, b: f64) -> f64 {
    if b < a {
        b
    } else {
        a
    }
}

/// `round(x, digits)`：按这个 double 的精确值四舍六入、正好一半取偶。
pub fn round(value: f64, digits: usize) -> f64 {
    if value.is_finite() {
        format!("{value:.digits$}").parse().unwrap_or(value)
    } else {
        value
    }
}

/// `f"{x:g}"`：六位有效数字，去掉末尾的 0；很大、很小的用科学记数法。
pub fn general(value: f64) -> String {
    let scientific = format!("{value:.5e}");
    let trim = |text: &str| if text.contains('.') { text.trim_end_matches('0').trim_end_matches('.').to_owned() } else { text.to_owned() };
    match scientific.split_once('e').and_then(|(digits, power)| Some((digits, power.parse::<i32>().ok()?))) {
        Some((_, power @ -4..=5)) => trim(&format!("{value:.*}", (5 - power) as usize)),
        Some((digits, power)) => format!("{}e{}{:02}", trim(digits), if power < 0 { '-' } else { '+' }, power.abs()),
        None => float_repr(value),
    }
}

// ── 比较 ────────────────────────────────────────────────────────────────────

fn compare_numbers(a: &Value, b: &Value) -> Option<Ordering> {
    let whole = |value: &Value| match value {
        Value::Bool(value) => Some(i64::from(*value)),
        Value::Int(value) => Some(*value),
        _ => None,
    };
    if let (Some(a), Some(b)) = (whole(a), whole(b)) {
        return Some(a.cmp(&b));
    }
    if let (Value::Float(a), Value::Float(b)) = (a, b) {
        return a.partial_cmp(b);
    }
    // 有一边是小数或特别大的整数：都换成精确的十进制整数部分再比。
    let split = |value: &Value| -> Option<(Value, f64)> {
        match value {
            Value::Float(value) if value.is_finite() => Some((integer(&format!("{:.0}", value.trunc())), value.fract())),
            Value::Float(_) => None,
            other => int(other).ok().map(|value| (value, 0.0)),
        }
    };
    match (split(a), split(b)) {
        (Some((a, a_rest)), Some((b, b_rest))) => {
            Some(compare_integers(&a, &b).then(a_rest.partial_cmp(&b_rest)?))
        }
        (Some(_), None) => 0.0.partial_cmp(&b.as_f64()?),
        (None, _) => a.as_f64()?.partial_cmp(&0.0),
    }
}

fn compare_integers(a: &Value, b: &Value) -> Ordering {
    if let (Value::Int(a), Value::Int(b)) = (a, b) {
        return a.cmp(b);
    }
    let parts = |value: &Value| {
        let text = to_string(value, &Style::default());
        let digits = text.trim_start_matches('-').to_owned();
        (text.starts_with('-'), digits)
    };
    let ((a_minus, a), (b_minus, b)) = (parts(a), parts(b));
    let size = a.len().cmp(&b.len()).then_with(|| a.cmp(&b));
    match (a_minus, b_minus) {
        (false, false) => size,
        (true, true) => size.reverse(),
        (true, false) => Ordering::Less,
        (false, true) => Ordering::Greater,
    }
}

/// `a == b`：`1 == 1.0 == True`，列表、dict 里面也一样。
pub fn eq(a: &Value, b: &Value) -> bool {
    match (a, b) {
        (Value::Null, Value::Null) => true,
        (Value::String(a), Value::String(b)) => a == b,
        (Value::Array(a), Value::Array(b)) => a.len() == b.len() && a.iter().zip(b).all(|(a, b)| eq(a, b)),
        (Value::Object(a), Value::Object(b)) => {
            a.len() == b.len() && a.iter().all(|(key, a)| b.get(key).is_some_and(|b| eq(a, b)))
        }
        _ => is_number(a) && is_number(b) && compare_numbers(a, b) == Some(Ordering::Equal),
    }
}

/// `a < b`
pub fn less(a: &Value, b: &Value) -> Result<bool> {
    ordered(a, b, "<", Ordering::Less)
}

/// `a > b`
pub fn greater(a: &Value, b: &Value) -> Result<bool> {
    ordered(a, b, ">", Ordering::Greater)
}

fn ordered(a: &Value, b: &Value, sign: &str, wanted: Ordering) -> Result<bool> {
    match (a, b) {
        (Value::String(a), Value::String(b)) => Ok(a.cmp(b) == wanted),
        (Value::Array(a), Value::Array(b)) => match a.iter().zip(b).find(|(a, b)| !eq(a, b)) {
            Some((a, b)) => ordered(a, b, sign, wanted),
            None => Ok(a.len().cmp(&b.len()) == wanted),
        },
        _ if is_number(a) && is_number(b) => Ok(compare_numbers(a, b) == Some(wanted)),
        _ => Err(Error::type_error(format!(
            "'{sign}' not supported between instances of '{}' and '{}'",
            type_name(a),
            type_name(b)
        ))),
    }
}

/// `list.sort`，比较可能报错。比较的先后照 CPython 来，所以类型混着时报的是同一对。
pub fn sort<T: Clone>(items: &mut [T], mut less: impl FnMut(&T, &T) -> Result<bool>) -> Result<()> {
    let mut min_run = items.len();
    let mut odd = 0;
    while min_run >= 64 {
        odd |= min_run & 1;
        min_run >>= 1;
    }
    min_run += odd;
    let mut start = 0;
    while start < items.len() {
        let end = start + first_run(&mut items[start..], &mut less)?;
        let wanted = items.len().min(start + min_run).max(end);
        for at in end..wanted {
            let (mut low, mut high) = (start, at);
            while low < high {
                let middle = (low + high) / 2;
                if less(&items[at], &items[middle])? {
                    high = middle;
                } else {
                    low = middle + 1;
                }
            }
            items[low..=at].rotate_right(1);
        }
        merge(items, start, wanted, &mut less)?;
        start = wanted;
    }
    Ok(())
}

/// 开头已经排好的一段有多长；倒着排的翻过来。
fn first_run<T>(items: &mut [T], less: &mut impl FnMut(&T, &T) -> Result<bool>) -> Result<usize> {
    if items.len() < 2 {
        return Ok(items.len());
    }
    let falling = less(&items[1], &items[0])?;
    let mut end = 2;
    while end < items.len() && less(&items[end], &items[end - 1])? == falling {
        end += 1;
    }
    if falling {
        items[..end].reverse();
    }
    Ok(end)
}

/// `[..middle]` 和 `[middle..end]` 各自有序，合成一段。
fn merge<T: Clone>(
    items: &mut [T], middle: usize, end: usize, less: &mut impl FnMut(&T, &T) -> Result<bool>,
) -> Result<()> {
    if middle == 0 || !less(&items[middle], &items[middle - 1])? {
        return Ok(());
    }
    let (left, right) = (items[..middle].to_vec(), items[middle..end].to_vec());
    let (mut i, mut j) = (0, 0);
    for slot in &mut items[..end] {
        let from_right = i == left.len() || (j < right.len() && less(&right[j], &left[i])?);
        *slot = if from_right { right[j].clone() } else { left[i].clone() };
        if from_right {
            j += 1;
        } else {
            i += 1;
        }
    }
    Ok(())
}

// ── 字符串 ──────────────────────────────────────────────────────────────────

/// `str.isspace`，比 Unicode 的 White_Space 多四个分隔控制符。
pub fn is_space(char: char) -> bool {
    char.is_whitespace() || matches!(char, '\x1c'..='\x1f')
}

/// `text.strip()`
pub fn strip(text: &str) -> &str {
    text.trim_matches(is_space)
}

/// `text.split()`
pub fn words(text: &str) -> impl Iterator<Item = &str> {
    text.split(is_space).filter(|word| !word.is_empty())
}

/// `" ".join(text.split())`
pub fn squeeze(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for word in words(text) {
        if !out.is_empty() {
            out.push(' ');
        }
        out.push_str(word);
    }
    out
}

/// `text.splitlines()`
pub fn lines(text: &str) -> impl Iterator<Item = &str> {
    let mut rest = text;
    std::iter::from_fn(move || {
        if rest.is_empty() {
            return None;
        }
        let is_break = |char| matches!(char, '\n'..='\r' | '\x1c'..='\x1e' | '\u{85}' | '\u{2028}' | '\u{2029}');
        let Some((at, char)) = rest.char_indices().find(|(_, char)| is_break(*char)) else {
            return Some(std::mem::take(&mut rest));
        };
        let line = &rest[..at];
        let width = if rest[at..].starts_with("\r\n") { 2 } else { char.len_utf8() };
        rest = &rest[at + width..];
        Some(line)
    })
}

/// `[line.strip() for line in text.splitlines() if line.strip()]`
pub fn filled_lines(text: &str) -> impl Iterator<Item = &str> {
    lines(text).map(strip).filter(|line| !line.is_empty())
}

/// `text[:count]`，按字数。
pub fn prefix(text: &str, count: usize) -> &str {
    text.char_indices().nth(count).map_or(text, |(at, _)| &text[..at])
}

/// 十进制数字（Unicode 的 Nd）是几。
pub fn digit(char: char) -> Option<u8> {
    if char.is_ascii() {
        return char.to_digit(10).map(|value| value as u8);
    }
    let is_digit = |code: u32| {
        char::from_u32(code).is_some_and(|char| {
            char.is_numeric() && regex!(r"\d").match_(char.encode_utf8(&mut [0; 4])).is_ok_and(|found| found.is_some())
        })
    };
    let code = u32::from(char);
    // 每种文字的 0 到 9 都连着排，往回数到头就是 0。
    is_digit(code).then(|| ((1..50).take_while(|back| is_digit(code - back)).count() % 10) as u8)
}

/// `text.isdigit()`：比 Nd 多上标、带圈这类数字。
pub fn is_digits(text: &str) -> bool {
    !text.is_empty()
        && text.chars().all(|char| {
            digit(char).is_some()
                || matches!(char,
                    '²' | '³' | '¹' | '\u{1369}'..='\u{1371}' | '\u{19da}' | '\u{2070}' | '\u{2074}'..='\u{2079}'
                    | '\u{2080}'..='\u{2089}' | '\u{2460}'..='\u{2468}' | '\u{2474}'..='\u{247c}'
                    | '\u{2488}'..='\u{2490}' | '\u{24ea}' | '\u{24f5}'..='\u{24fd}' | '\u{24ff}'
                    | '\u{2776}'..='\u{277e}' | '\u{2780}'..='\u{2788}' | '\u{278a}'..='\u{2792}'
                    | '\u{10a40}'..='\u{10a43}' | '\u{10e60}'..='\u{10e68}' | '\u{11052}'..='\u{1105a}'
                    | '\u{1f100}'..='\u{1f10a}')
        })
}

#[cfg(test)]
mod tests {
    #[test]
    fn general_is_like_python() {
        let cases = [(0.0, "0"), (20.0, "20"), (595.276, "595.276"), (1.0 / 3.0, "0.333333"), (0.0001, "0.0001"), (0.00001234567, "1.23457e-05"), (999999.5, "1e+06"), (123456.7, "123457"), (-2.50, "-2.5")];
        for (value, text) in cases {
            assert_eq!(super::general(value), text);
        }
    }
}
