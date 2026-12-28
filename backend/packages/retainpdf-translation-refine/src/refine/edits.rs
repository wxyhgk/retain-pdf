//! 定点修改：模型只给「换掉这段」「在这段后面插一段」，由程序照做。
//!
//! 要找的片段必须正好出现一次，不能碰占位符和公式，新写的文字里也不能有占位符。有一条不行整块都不改。
use retainpdf_json::{object, Value};
use retainpdf_py::{str, type_name, Error, Py, Result};
use retainpdf_translation_core::placeholders::placeholder;
use retainpdf_translation_services::qa::inline_math;
use std::ops::Range;

const MAX_EDITS: usize = 6;
const MAX_CHARS: usize = 2000;

pub enum Refused {
    /// 为什么不行，细节。
    Edit(&'static str, String),
    Failed(Error),
}

impl<E: Into<Error>> From<E> for Refused {
    fn from(error: E) -> Self {
        Self::Failed(error.into())
    }
}

struct Edit {
    is_insert: bool,
    /// 要换掉的，或者要接在它后面的。
    find: String,
    text: String,
}

/// 改好的译文，和照做了的几条（写进报告的样子）。
pub fn apply(text: &str, raw: &[Value]) -> std::result::Result<(String, Vec<Value>), Refused> {
    if raw.len() > MAX_EDITS {
        return Err(Refused::Edit("too_many_edits", format!("{} edits > {MAX_EDITS}", raw.len())));
    }
    let edits = raw.iter().map(read).collect::<std::result::Result<Vec<_>, _>>()?;
    let mut text = text.to_owned();
    for edit in &edits {
        text = apply_one(&text, edit)?;
    }
    let shown = edits.into_iter().map(|edit| match edit.is_insert {
        true => object! { "op" => "insert_after", "anchor" => edit.find, "text" => edit.text },
        false => object! { "op" => "replace", "find" => edit.find, "replace" => edit.text },
    });
    Ok((text, shown.collect()))
}

fn read(raw: &Value) -> std::result::Result<Edit, Refused> {
    let invalid = |detail: &str| Refused::Edit("invalid_edit", detail.into());
    if type_name(raw) != "dict" {
        return Err(invalid("edit is not an object"));
    }
    let edit = match raw.trimmed("op")?.as_str() {
        "replace" => {
            let text = raw.field("replace")?;
            let text = if text.is_null() { String::new() } else { str(text).into_owned() };
            Edit { is_insert: false, find: raw.text("find")?.into_owned(), text }
        }
        "insert_after" => Edit { is_insert: true, find: raw.text("anchor")?.into_owned(), text: raw.text("text")?.into_owned() },
        op => return Err(invalid(&format!("unknown op: {}", if op.is_empty() { "<empty>" } else { op }))),
    };
    if edit.is_insert && (edit.find.is_empty() || edit.text.is_empty()) {
        return Err(invalid("insert_after needs anchor and text"));
    }
    if edit.find.is_empty() {
        return Err(invalid("replace.find is empty"));
    }
    if edit.find.chars().count() > MAX_CHARS || edit.text.chars().count() > MAX_CHARS {
        return Err(invalid("edit text too long"));
    }
    Ok(edit)
}

fn apply_one(text: &str, edit: &Edit) -> std::result::Result<String, Refused> {
    if placeholder().search(&edit.text)?.is_some() {
        return Err(Refused::Edit("introduces_placeholder", "edit text contains a placeholder token".into()));
    }
    let label = if edit.is_insert { "anchor" } else { "find" };
    let start = match text.matches(edit.find.as_str()).count() {
        0 => return Err(Refused::Edit("find_not_found", format!("{label} not found in current translation"))),
        1 => text.find(&edit.find).unwrap_or_default(),
        count => return Err(Refused::Edit("find_not_unique", format!("{label} occurs {count} times in current translation"))),
    };
    let end = start + edit.find.len();
    let is_blocked = |span: &Range<usize>| start < span.end && span.start < end || edit.is_insert && span.start < end && end < span.end;
    if protected_spans(text)?.iter().any(is_blocked) {
        return Err(Refused::Edit("crosses_protected_token", format!("{label} overlaps a placeholder or formula token")));
    }
    let kept = if edit.is_insert { end } else { start };
    Ok(format!("{}{}{}", &text[..kept], edit.text, &text[end..]))
}

fn protected_spans(text: &str) -> Result<Vec<Range<usize>>> {
    let found = placeholder().finditer(text).chain(inline_math().finditer(text));
    found.map(|found| Ok(found?.span())).collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use retainpdf_json::array;

    fn run(text: &str, edits: Value) -> std::result::Result<String, &'static str> {
        match apply(text, edits.as_array().unwrap()) {
            Ok((text, _)) => Ok(text),
            Err(Refused::Edit(reason, _)) => Err(reason),
            Err(Refused::Failed(error)) => panic!("{error}"),
        }
    }

    #[test]
    fn edits_apply_in_order_and_never_touch_formulas() {
        let replace = |find: &str, text: &str| object! { "op" => "replace", "find" => find, "replace" => text };
        let insert = |anchor: &str, text: &str| object! { "op" => "insert_after", "anchor" => anchor, "text" => text };
        let text = "质量 $m$ 的球，见 <f1-abc/> 式。球";
        assert_eq!(run(text, array![replace("质量", "电荷"), insert("电荷", "量")]).unwrap(), "电荷量 $m$ 的球，见 <f1-abc/> 式。球");
        assert_eq!(run(text, array![replace("球", "棒")]), Err("find_not_unique"));
        assert_eq!(run(text, array![replace("棒", "球")]), Err("find_not_found"));
        assert_eq!(run(text, array![replace("$m$ 的", "它")]), Err("crosses_protected_token"));
        assert_eq!(run(text, array![insert("质量 $", "x")]), Err("crosses_protected_token"));
        assert_eq!(run(text, array![replace("质量", "@@P1@@")]), Err("introduces_placeholder"));
        assert_eq!(run(text, array![insert("质量", "")]), Err("invalid_edit"));
        assert_eq!(run(text, Value::Array(vec![replace("质量", "量"); 7])), Err("too_many_edits"));
    }
}
