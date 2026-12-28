//! 几个加工步骤共用的小工具：遍历着改、框。
use crate::py::{self, Error, Py, Result};
use retainpdf_json::{Object, Value};

/// `for item in x.get(key) or []`，准备改里面的东西。遍历到的不是 dict 时 Python 接着调 `.get` 就报错，这里直接报那个错。
pub fn children_mut<'a>(value: &'a mut Value, key: &str) -> Result<&'a mut [Value]> {
    if let odd @ (Value::String(_) | Value::Object(_)) = value.field(key)? {
        if py::truthy(odd) {
            return Err(Error::attribute("'str' object has no attribute 'get'"));
        }
    }
    loose_children_mut(value, key)
}

/// 同上，用在「不是 dict 就跳过」的循环里：字符串、dict 遍历出来都是字符串，等于没有。
pub fn loose_children_mut<'a>(value: &'a mut Value, key: &str) -> Result<&'a mut [Value]> {
    let found = value.field(key)?;
    match found {
        Value::Array(_) | Value::String(_) | Value::Object(_) => {}
        other if !py::truthy(other) => {}
        other => return Err(Error::type_error(format!("'{}' object is not iterable", py::type_name(other)))),
    }
    Ok(match value.get_mut(key) {
        Some(Value::Array(items)) => items,
        _ => &mut [],
    })
}

/// `value.setdefault(key, {})`，后面紧跟着往里写：里面不是 dict 就报错。
pub fn child_object<'a>(value: &'a mut Value, key: &str) -> Result<&'a mut Object> {
    if value.find(key)?.is_none() {
        value.object_mut()?.insert(key, Object::new());
    }
    let Some(child) = value.get_mut(key) else { return Err(Error::type_error("not a dict")) };
    child.object_mut()
}

/// 同上，后面紧跟着调的是 `.get()`、`.setdefault()` 这样的方法 `method`：报错的类型不一样。
pub fn child_dict<'a>(value: &'a mut Value, key: &str, method: &str) -> Result<&'a mut Value> {
    if value.find(key)?.is_none() {
        value.object_mut()?.insert(key, Object::new());
    }
    match value.get_mut(key) {
        Some(child @ Value::Object(_)) => Ok(child),
        other => {
            let name = py::type_name(other.as_deref().unwrap_or(&Value::Null));
            Err(Error::attribute(format!("'{name}' object has no attribute '{method}'")))
        }
    }
}

/// `value.get(key) == text`
pub fn is(value: &Value, key: &str, text: &str) -> Result<bool> {
    Ok(value.field(key)?.as_str() == Some(text))
}

/// `x in {"a", "b"}`：列表、dict 不能放进集合，要报错。
pub fn in_set(value: &Value, set: &[&str]) -> Result<bool> {
    match value {
        Value::Array(_) | Value::Object(_) => Err(py::unhashable(value)),
        other => Ok(other.as_str().is_some_and(|text| set.contains(&text))),
    }
}

/// `len(text)`
pub fn width(text: &str) -> usize {
    text.chars().count()
}

/// `counts = value.setdefault(key, {}); counts[name] = int(counts.get(name, 0)) + by`
pub fn count(value: &mut Value, key: &str, name: &str, by: i64) -> Result<()> {
    add(child_dict(value, key, "get")?.object_mut()?, name, by)
}

/// `counts[key] = int(counts.get(key, 0)) + by`
pub fn add(counts: &mut Object, key: &str, by: i64) -> Result<()> {
    let old = py::int(counts.get(key).unwrap_or(&Value::Int(0)))?;
    counts.insert(key, shift(&old, by));
    Ok(())
}

/// 整数加一个小数目；超出 i64 的按十进制算。
pub fn shift(value: &Value, by: i64) -> Value {
    let number = match value {
        Value::Int(value) => i128::from(*value),
        Value::BigInt(digits) => match digits.parse::<i128>() {
            Ok(value) => value,
            Err(_) => return value.clone(),
        },
        _ => 0,
    };
    let sum = number + i128::from(by);
    i64::try_from(sum).map_or_else(|_| Value::BigInt(sum.to_string().into()), Value::Int)
}

// ── 框 ──────────────────────────────────────────────────────────────────────

/// 左、上、右、下。
pub type Bbox = [f64; 4];

/// Python 的 `min(a, b)`：一样大（0.0 和 -0.0）、有 NaN 时给前一个。
pub fn min(a: f64, b: f64) -> f64 {
    if b < a {
        b
    } else {
        a
    }
}

/// Python 的 `max(a, b)`
pub fn max(a: f64, b: f64) -> f64 {
    if b > a {
        b
    } else {
        a
    }
}

/// `min(...)`，一个都没有是 `None`。
pub fn lowest(values: impl IntoIterator<Item = f64>) -> Option<f64> {
    values.into_iter().reduce(min)
}

pub fn highest(values: impl IntoIterator<Item = f64>) -> Option<f64> {
    values.into_iter().reduce(max)
}

/// 把几个框都包住的框。
pub fn union(boxes: impl IntoIterator<Item = Bbox>) -> Option<Bbox> {
    boxes.into_iter().reduce(|a, b| [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])])
}

pub fn overlap_area(a: &Bbox, b: &Bbox) -> f64 {
    let width = min(a[2], b[2]) - max(a[0], b[0]);
    let height = min(a[3], b[3]) - max(a[1], b[1]);
    if width > 0.0 && height > 0.0 {
        width * height
    } else {
        0.0
    }
}

/// `[float(v) for v in x]`，不管几个。
pub fn floats(value: &Value) -> Result<Vec<f64>> {
    py::items(value)?.iter().map(py::float).collect()
}

/// 正好四个数的列表；不是列表、个数不对、里面不是数都是 `None`。
pub fn bbox(value: &Value) -> Result<Option<Bbox>> {
    let Some([a, b, c, d]) = value.as_array() else { return Ok(None) };
    let mut out = [0.0; 4];
    for (slot, item) in out.iter_mut().zip([a, b, c, d]) {
        match py::float(item) {
            Ok(number) => *slot = number,
            Err(error) if error.is_type_or_value() => return Ok(None),
            Err(error) => return Err(error),
        }
    }
    Ok(Some(out))
}

/// `[round(v, digits) for v in box]`
pub fn rounded(bbox: &Bbox, digits: usize) -> Bbox {
    bbox.map(|value| py::round(value, digits))
}

pub fn value(bbox: &Bbox) -> Value {
    bbox.iter().copied().collect()
}

/// 按几个小数从小到大排，一样的保持原来的先后；有 NaN 也不会出错。
pub fn sort_by_floats<T, const N: usize>(items: Vec<T>, key: impl Fn(&T) -> [f64; N]) -> Vec<T> {
    let mut order: Vec<([f64; N], usize)> = items.iter().enumerate().map(|(index, item)| (key(item), index)).collect();
    // 比小数不会失败。
    let _ = py::sort(&mut order, |(a, _), (b, _)| Ok(a.iter().zip(b).find(|(a, b)| a != b).is_some_and(|(a, b)| a < b)));
    let mut items: Vec<Option<T>> = items.into_iter().map(Some).collect();
    order.into_iter().filter_map(|(_, index)| items[index].take()).collect()
}

/// `sorted(values)[len(values) // 2]`，一个都没有是 0。
pub fn middle(values: impl IntoIterator<Item = f64>) -> f64 {
    let values = sort_by_floats(values.into_iter().collect(), |value| [*value]);
    values.get(values.len() / 2).copied().unwrap_or(0.0)
}

/// `x[key]`，没有就报 `KeyError`；不是 dict 的不能这么取。
pub fn item<'a>(value: &'a Value, key: &str) -> Result<&'a Value> {
    match value {
        Value::Object(object) => object.get(key).ok_or_else(|| Error::key(format!("'{key}'"))),
        other => Err(Error::type_error(format!("'{}' object is not subscriptable", py::type_name(other)))),
    }
}

/// `a, b, c, d = value`：个数不对就报错，里面是什么不管。
pub fn unpack(value: &Value) -> Result<[Value; 4]> {
    py::items(value)?.into_owned().try_into().map_err(|items: Vec<Value>| match items.len() {
        len @ ..4 => Error::value(format!("not enough values to unpack (expected 4, got {len})")),
        _ => Error::value("too many values to unpack (expected 4)"),
    })
}

/// 只拿来比大小的数：大得放不进小数的整数当无穷大，不是数就报错。
pub fn comparable(value: &Value) -> Result<f64> {
    match value {
        Value::BigInt(digits) => Ok(digits.parse().unwrap_or(f64::INFINITY)),
        value if py::is_number(value) => py::float(value),
        other => Err(Error::type_error(format!("must be real number, not {}", py::type_name(other)))),
    }
}

/// 当四个数拆开用的框（`x0, y0, x1, y1 = value`）：个数、类型不对就报错。
pub fn four(value: &Value) -> Result<Bbox> {
    let mut out = [0.0; 4];
    for (slot, item) in out.iter_mut().zip(&unpack(value)?) {
        comparable(item)?;
        *slot = py::float(item)?;
    }
    Ok(out)
}

/// `x.get(key) or [0, 0, 0, 0]`
pub fn four_or_zero(value: &Value, key: &str) -> Result<Bbox> {
    let found = value.field(key)?;
    if py::truthy(found) {
        four(found)
    } else {
        Ok([0.0; 4])
    }
}

/// `str(x.get(key) or "").lower()`
pub fn lower(value: &Value, key: &str) -> Result<String> {
    Ok(value.text(key)?.to_lowercase())
}
