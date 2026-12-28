//! Python 测试里调到的纯函数，逐条比答案。请求怎么分发和对照 Python 的 `examples/model_client.rs` 是同一份。
#[path = "../../retainpdf-json/tests/python_cases/mod.rs"]
mod cases;
#[allow(dead_code)]
#[path = "../examples/model_client.rs"]
mod compare;

#[test]
fn answers_are_the_same_as_in_python() {
    // 用例只有解析回答这一种，`text` 后面是回答和块的编号。
    cases::check(include_str!("python_cases.jsonl"), |request| {
        let item_id = request[2].as_str().unwrap_or_default();
        compare::run_text(&retainpdf_json::object! { "text" => request[1].clone(), "item_id" => item_id })
    });
}
