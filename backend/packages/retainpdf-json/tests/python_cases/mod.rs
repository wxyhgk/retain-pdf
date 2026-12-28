//! 照 Python 测试录下来的用例（各包 `tests/python_cases.jsonl`，一行一条：`[Python 测试名, 请求, 答案]`），逐条比答案。
//! 各包的 `tests/python_cases.rs` 用它。用例由 `retainpdf-translation-core/tools/record_test_cases.py` 录；
//! 有意改行为时直接改那一行的答案。
use retainpdf_json::{parse, to_string, Style, Value};

/// 一次把错的都列出来，一条一段：哪个 Python 测试、请求、从哪里开始不一样。
pub fn check(cases: &str, answer: impl Fn(&Value) -> Value) {
    let show = |value: &Value| to_string(value, &Style::utf8(None));
    let around = |text: &str, at: usize| text.chars().skip(at.saturating_sub(40)).take(160).collect::<String>();
    let mut wrong = Vec::new();
    for line in cases.lines() {
        let case = parse(line).expect("用例是 JSON");
        let (found, expected) = (show(&answer(&case[1])), show(&case[2]));
        if found != expected {
            let at = found.chars().zip(expected.chars()).take_while(|(a, b)| a == b).count();
            let request: String = show(&case[1]).chars().take(300).collect();
            wrong.push(format!("{}\n  请求 {request}\n  应是 …{}\n  得到 …{}", show(&case[0]), around(&expected, at), around(&found, at)));
        }
    }
    assert!(wrong.is_empty(), "{} 条不对：\n{}", wrong.len(), wrong[..wrong.len().min(10)].join("\n"));
}
