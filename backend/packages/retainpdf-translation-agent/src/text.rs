//! 按字数（不是字节）算的几样，和 Python 的切片一样。
use retainpdf_json::Value;
use retainpdf_py as py;
use std::borrow::Cow;

pub fn length(text: &str) -> usize {
    text.chars().count()
}

/// `text[-count:]`
pub fn last(text: &str, count: usize) -> &str {
    count.checked_sub(1).map_or("", |back| text.char_indices().nth_back(back).map_or(text, |(at, _)| &text[at..]))
}

pub fn lstrip(text: &str) -> &str {
    text.trim_start_matches(py::is_space)
}

pub fn rstrip(text: &str) -> &str {
    text.trim_end_matches(py::is_space)
}

/// 有大小写的字全是小写，至少有一个。
pub fn is_lower(text: &str) -> bool {
    text.chars().any(char::is_lowercase) && !text.chars().any(char::is_uppercase)
}

pub fn is_upper(text: &str) -> bool {
    text.chars().any(char::is_uppercase) && !text.chars().any(char::is_lowercase)
}

/// `int(…)`，正则 `\d+` 配上的；大得装不下时取最大的数。
pub fn number(digits: &str) -> usize {
    let add = |value: usize, char| value.checked_mul(10)?.checked_add(py::digit(char)?.into());
    digits.chars().try_fold(0, add).unwrap_or(usize::MAX)
}

/// 文字列表写成 Python 的 `['a', 'b']`，给人看的说明里用。
pub fn listed<T: AsRef<str>>(items: &[T]) -> String {
    py::repr(&items.iter().map(|item| item.as_ref()).collect())
}

/// `str(item.get(key, ""))`
pub fn cell<'a>(item: &'a Value, key: &str) -> Cow<'a, str> {
    item.get(key).map_or(Cow::Borrowed(""), py::str)
}

/// `str(item.get(key) or "")`
pub fn filled<'a>(item: &'a Value, key: &str) -> Cow<'a, str> {
    py::str_or_empty(&item[key])
}
