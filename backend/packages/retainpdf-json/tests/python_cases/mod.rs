//! 照 Python 测试录下来的用例（各包 `tests/python_cases.jsonl`，一行一条：`[Python 测试名, 请求, 答案]`），逐条比答案。
//! 各包的 `tests/python_cases.rs` 用它。Python 版 2026-12-29 删了，不再重录；有意改行为时用 `UPDATE_CASES=1` 重写答案，
//! 看 diff 只该有预期的改动。
use retainpdf_json::{parse, to_string, Style, Value};

/// 一次把错的都列出来，一条一段：哪个 Python 测试、请求、从哪里开始不一样。
pub fn check(cases: &str, answer: impl Fn(&Value) -> Value) {
    let show = |value: &Value| to_string(value, &Style::utf8(None));
    let around = |text: &str, at: usize| text.chars().skip(at.saturating_sub(40)).take(160).collect::<String>();
    let is_update = std::env::var_os("UPDATE_CASES").is_some();
    let mut wrong = Vec::new();
    let mut updated = String::new();
    for line in cases.lines() {
        let case = parse(line).expect("用例是 JSON");
        let (found, expected) = (show(&answer(&case[1])), show(&case[2]));
        if is_update {
            let line = if found == expected { line.to_owned() } else { format!("[{}, {}, {found}]", show(&case[0]), show(&case[1])) };
            updated.extend([line.as_str(), "\n"]);
        } else if found != expected {
            let at = found.chars().zip(expected.chars()).take_while(|(a, b)| a == b).count();
            let request: String = show(&case[1]).chars().take(300).collect();
            wrong.push(format!("{}\n  请求 {request}\n  应是 …{}\n  得到 …{}", show(&case[0]), around(&expected, at), around(&found, at)));
        }
    }
    if is_update {
        std::fs::write(concat!(env!("CARGO_MANIFEST_DIR"), "/tests/python_cases.jsonl"), updated).unwrap();
    }
    assert!(wrong.is_empty(), "{} 条不对：\n{}", wrong.len(), wrong[..wrong.len().min(10)].join("\n"));
}
