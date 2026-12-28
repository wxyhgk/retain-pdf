//! 从 Python 的 `backend/toc-agent/tests` 搬来的断言。整个过程两边逐字节对照见 `tools/compare.py`。
use crate::headings::heading_translation;
use crate::titles::{check, tidy};
use crate::*;
use retainpdf_json::parse;
use std::cell::RefCell;
use std::collections::HashMap;

/// 按顺序交回写好的回答，记下收到的消息。
pub(crate) struct Script {
    answers: RefCell<std::vec::IntoIter<py::Result<String>>>,
    pub sent: RefCell<Vec<Value>>,
}

impl Script {
    pub fn new(answers: &[&str]) -> Self {
        let answers: Vec<_> = answers.iter().map(|answer| Ok(answer.to_string())).collect();
        Self { answers: RefCell::new(answers.into_iter()), sent: RefCell::default() }
    }

    pub fn failing_after(answers: &[&str]) -> Self {
        let mut answers: Vec<_> = answers.iter().map(|answer| Ok(answer.to_string())).collect();
        answers.push(Err(py::Error::runtime("upstream 500")));
        Self { answers: RefCell::new(answers.into_iter()), sent: RefCell::default() }
    }

    pub fn chat(&self) -> impl Fn(&Value, &str) -> py::Result<Reply> + '_ {
        |messages, _| {
            self.sent.borrow_mut().push(messages.clone());
            let content = self.answers.borrow_mut().next().expect("没有准备这么多回答")?;
            Ok(Reply { content, usage: object! { "total_tokens" => 7, "cached" => true }.as_object().cloned() })
        }
    }

    /// 第几次请求最后一条消息里的 JSON。
    pub fn asked(&self, index: usize) -> Value {
        let sent = self.sent.borrow();
        let text = sent[index].as_array().unwrap().last().unwrap()["content"].as_str().unwrap();
        parse(&text[text.find(['{', '[']).unwrap()..]).unwrap()
    }
}

fn entry(id: &str, title: &str, number: &str) -> TocEntry {
    TocEntry { id: id.into(), title: title.into(), number: number.into(), level: 1 }
}

fn term(source: &str, target: &str) -> GlossaryTerm {
    GlossaryTerm { source: source.into(), target: target.into() }
}

#[test]
fn titles_are_asked_once_and_reused_for_headings() {
    let entries = [entry("a", "Analyzing the  Audience", "1"), entry("b", "References", ""), entry("c", "references.", "")];
    let headings = [Heading { id: "h1".into(), text: "1 Analyzing the Audience".into() }, Heading { id: "h2".into(), text: "Something else".into() }];
    let script = Script::new(&["```json\n{\"translations\": [{\"k\": 0, \"zh\": \"“分析受众。”\"}, {\"k\": 1, \"zh\": \"参考文献\"}]}\n```"]);
    let out = translate_toc(&entries, &headings, &[], &script.chat());
    assert_eq!(out.status, Status::Translated);
    let fixed = object! { "a" => "1 分析受众", "b" => "参考文献", "c" => "参考文献", "h1" => "1 分析受众" };
    assert_eq!(Value::from(out.fixed_translations.clone()), fixed);
    let keys = ["status", "prompt_version", "fixed_translations", "titles", "rejected", "matched_headings", "requests", "rounds", "usage"];
    assert_eq!(out.to_json().iter().map(|(key, _)| key.to_owned()).collect::<Vec<_>>(), keys);
    assert_eq!(dumps(&out.usage.into()), r#"{"total_tokens": 7}"#);
}

#[test]
fn rejected_titles_go_back_with_the_reason_and_give_up_after_three_rounds() {
    let wrong = r#"{"translations": [{"k": 0, "zh": "7 种方法"}, {"k": 1, "zh": "矢量空间"}]}"#;
    let script = Script::new(&[wrong, "不会", wrong]);
    let entries = [entry("a", "Some Methods", ""), entry("b", "Vector Spaces", "")];
    let out = translate_toc(&entries, &[], &[term("vector", "向量"), term("", "x")], &script.chat());
    assert_eq!((out.status, out.requests), (Status::Partial, 3));
    assert_eq!(Value::from(out.rejected), object! { "Some Methods" => "number_changed", "Vector Spaces" => "glossary_not_used" });
    assert_eq!(script.asked(0)["glossary"], array![object! { "source" => "vector", "target" => "向量" }]);
    let problem = object! { "k" => 0, "title" => "Some Methods", "problem" => "多出了原文里没有的数字（不要写章号、页码）" };
    assert_eq!(script.asked(1)[0], problem);
}

#[test]
fn a_failed_request_keeps_what_was_settled() {
    let entries: Vec<_> = (0..81).map(|index| entry(&format!("b{index}"), &format!("Title {index}"), "")).collect();
    let answers = (0..80).map(|index| format!(r#"{{"k": {index}, "zh": "标题{index}"}}"#)).collect::<Vec<_>>().join(",");
    let script = Script::failing_after(&[&format!(r#"{{"translations": [{answers}]}}"#)]);
    let out = translate_toc(&entries, &[], &[], &script.chat());
    assert_eq!((out.status, out.fixed_translations.len(), &*out.error), (Status::RequestFailed, 80, "RuntimeError: upstream 500"));
    assert_eq!(script.asked(1)["entries"][0]["k"].as_i64(), Some(0), "第二段从 0 数");
    assert_eq!(translate_toc(&[], &[], &[], &script.chat()).status, Status::NoEntries);
}

#[test]
fn symbols_are_translated_with_their_units_and_become_terms() {
    let symbol = |id: &str| SymbolEntry { id: id.into(), description: "wave speed".into(), symbol: "c".into(), unit: "m/s".into() };
    let script = Script::new(&[r#"{"translations": [{"k": 0, "zh": "波速"}]}"#]);
    let out = translate_symbols(&[symbol("a"), symbol("b")], &[], &script.chat());
    assert_eq!(dumps(&script.asked(0)["entries"]), r#"[{"k": 0, "symbol": "c", "description": "wave speed", "unit": "m/s"}]"#);
    assert_eq!(dumps(&out.fixed_translations.clone().into()), r#"{"a": "波速", "b": "波速"}"#);
    assert_eq!(out.to_json().get("terms"), Some(&object! { "wave speed" => "波速" }));
}

#[test]
fn headings_match_with_and_without_their_numbers() {
    let by_key: HashMap<_, _> = [("Operators", "运算符"), ("Schrödinger Equation", "薛定谔方程")].map(|(a, b)| (title_key(a), b.to_owned())).into();
    for (text, expected) in [
        ("OPERATORS.", Some("运算符")), ("2.3 Operators", Some("2.3 运算符")), ("Chapter 1: Operators", Some("第1章 运算符")),
        ("appendix a Operators", Some("附录A 运算符")), ("Schr ̈odinger  equation", Some("薛定谔方程")), ("Chapter 1", None),
    ] {
        assert_eq!(heading_translation(text, &by_key).as_deref(), expected, "{text}");
    }
}

#[test]
fn each_check_catches_its_problem() {
    let code = |source, text| check(source, text, std::iter::empty()).map_or("", |(code, _)| code);
    for (source, text, expected) in [
        ("Hello World", "", "empty"), ("Hello World", "Hello World", "not_translated"), ("Python", "Python", ""),
        ("Part 2 of it", "它的部分", "number_missing"), ("Hi", "一二三四五六七八九十一二三", "too_long"),
    ] {
        assert_eq!(code(source, text), expected);
    }
    assert_eq!(tidy(" 「分析\n受众」 "), "分析 受众");
}

/// 提示词从 Python 抄来，Python 删掉以前两边要一样。
#[test]
fn prompts_are_the_same_as_in_python() {
    let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR"));
    let python = dir.join("../../toc-agent/retainpdf_toc_agent/prompts");
    if !python.exists() {
        return; // 单独拿出来编译，或者 Python 已经删了
    }
    for name in ["toc_translate_system.txt", "symbol_translate_system.txt", "toc_context_system.txt"] {
        assert_eq!(std::fs::read(dir.join("assets").join(name)).unwrap(), std::fs::read(python.join(name)).unwrap(), "{name}");
    }
}
