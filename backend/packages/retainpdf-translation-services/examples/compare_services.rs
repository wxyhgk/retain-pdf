//! 和 Python 对照用，由 `tools/compare_services.py` 调：标准输入每行 `[函数组, 参数…]`，每行回结果；报错回 `{"error": [类型, 文字]}`。
//! 第一个命令行参数是放临时文件的目录。
use retainpdf_json::{array, object, to_string, Style, Value};
use retainpdf_py::{Error, Py, Result};
use retainpdf_translation_core::terms::glossary_from_values;
use retainpdf_translation_services::validation::{self, Issue, Reviewer};
use std::io::{self, BufRead, Write};
use std::path::Path;

fn result<T: Into<Value>>(value: Result<T>) -> Value {
    value.map_or_else(|Error { kind, message }| object! { "error" => array![kind, message] }, Into::into)
}

fn list(value: &Value) -> Vec<Value> {
    value.as_array().unwrap_or_default().to_vec()
}

fn text(value: &Value) -> &str {
    value.as_str().unwrap_or_default()
}

fn issues(found: Vec<Issue>) -> Value {
    found.iter().map(Issue::to_json).collect()
}

fn review(item: &Value, answer: &Value, glossary: &Value) -> Value {
    let glossary = glossary_from_values(&list(glossary));
    array![
        result(Reviewer::new(&glossary).review(item, answer).map(issues)),
        result(validation::must_translate(item)),
        result(validation::is_keep_origin(answer.field("decision").unwrap_or(&Value::Null))
            .and_then(|keeps| Ok(keeps && validation::should_reject_keep_origin(item, answer)?))),
    ]
}

fn leaks(source: &str, translated: &str) -> Value {
    array![
        result(validation::self_correction_leak(source, translated)),
        result(validation::text_after_self_correction(source, translated)),
        result(validation::looks_like_protocol_shell(translated)),
        result(validation::looks_like_english_prose(translated)),
        result(validation::review_placeholders("x", source, translated).map(issues)),
    ]
}

fn call(_dir: &Path, d: &Value) -> Value {
    let (a, b, c) = (&d[1], &d[2], &d[3]);
    match text(&d[0]) {
        "review" => review(a, b, c),
        "leaks" => leaks(text(a), text(b)),
        name => panic!("没有 {name}"),
    }
}

fn main() -> io::Result<()> {
    let dir = std::env::args().nth(1).expect("要给临时目录");
    let mut out = io::BufWriter::new(io::stdout().lock());
    for line in io::stdin().lock().lines() {
        let request = retainpdf_json::parse(&line?).expect("不是 JSON");
        writeln!(out, "\u{1}{}", to_string(&call(Path::new(&dir), &request), &Style::default()))?;
    }
    out.flush()
}
