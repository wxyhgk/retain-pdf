//! Python 测试里调到的纯函数，逐条比答案。请求怎么分发和对照 Python 的 `examples/compare_stage_base.rs` 是同一份。
#[path = "../../retainpdf-json/tests/python_cases/mod.rs"]
mod cases;
#[allow(dead_code)]
#[path = "../examples/compare_stage_base.rs"]
mod compare;

#[test]
fn answers_are_the_same_as_in_python() {
    cases::check(include_str!("python_cases.jsonl"), compare::answer);
}
