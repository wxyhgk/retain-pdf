//! Python 测试里调到的纯函数，逐条比答案。请求怎么分发和对照 Python 的 `examples/compare_services.rs` 是同一份。
#![cfg(unix)]
#[path = "../../retainpdf-json/tests/python_cases/mod.rs"]
mod cases;
#[allow(dead_code)]
#[path = "../examples/compare_services.rs"]
mod compare;

use retainpdf_json::{parse, to_string, Style};

#[test]
fn answers_are_the_same_as_in_python() {
    let dir = std::env::temp_dir().join(format!("retainpdf-cases-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    cases::check(include_str!("python_cases.jsonl"), |request| {
        // 答案里的临时目录在用例里写成 `@`。
        let answer = to_string(&compare::call(&dir, request), &Style::utf8(None));
        parse(&answer.replace(dir.to_str().unwrap(), "@")).unwrap()
    });
    std::fs::remove_dir_all(dir).unwrap();
}
