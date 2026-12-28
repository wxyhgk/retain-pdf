//! 给 `tools/compare.py` 用：标准输入一行一个用例，照录音回答请求，标准输出一行一个结果。
use retainpdf_json::{array, object, parse, to_string, Style, Value};
use retainpdf_py as py;
use retainpdf_toc_agent::context::{heading_keys, page_signals, resolve_page, PageDraft, PageOutcome};
use retainpdf_toc_agent::{title_key, translate_symbols, translate_toc, GlossaryTerm, Heading, Reply, SymbolEntry, TocEntry};
use std::cell::RefCell;

fn text(item: &Value, key: &str) -> String {
    item[key].as_str().unwrap_or_default().to_owned()
}

fn list<T>(case: &Value, key: &str, read: impl Fn(&Value) -> T) -> Vec<T> {
    case[key].as_array().unwrap_or_default().iter().map(read).collect()
}

fn run(case: &Value) -> Value {
    let sent = RefCell::new(Vec::<String>::new());
    let chat = |messages: &Value, purpose: &str| {
        let body = to_string(&array![purpose, messages.clone()], &Style::utf8(None));
        let key = py::hash::sha256_hex(body.as_bytes());
        sent.borrow_mut().push(key.clone());
        let reply = &case["replies"][&*key];
        if let Some(message) = reply["error"].as_str() {
            return Err(py::Error::runtime(message));
        }
        let content = reply["content"].as_str().ok_or_else(|| {
            eprintln!("{body}");
            py::Error::new("LookupError", "Python 没有发过这个请求")
        })?;
        Ok(Reply { content: content.to_owned(), usage: reply["usage"].as_object().cloned() })
    };
    let glossary = list(case, "glossary", |term| GlossaryTerm { source: text(term, "source"), target: text(term, "target") });
    let level = |item: &Value| item["level"].as_i64().unwrap_or_default();
    let result: Value = match case["kind"].as_str() {
        Some("toc") => {
            let entries =
                list(case, "entries", |item| TocEntry { id: text(item, "id"), title: text(item, "title"), number: text(item, "number"), level: level(item) });
            let headings = list(case, "headings", |item| Heading { id: text(item, "id"), text: text(item, "text") });
            translate_toc(&entries, &headings, &glossary, &chat).to_json().into()
        }
        Some("symbols") => {
            let entries = list(case, "entries", |item| SymbolEntry {
                id: text(item, "id"), description: text(item, "description"), symbol: text(item, "symbol"), unit: text(item, "unit"),
            });
            translate_symbols(&entries, &glossary, &chat).to_json().into()
        }
        _ => {
            let draft = PageDraft::from_json(&case["draft"]).unwrap();
            let headings = heading_keys(&list(case, "headings", |item| text(item, "text")));
            let rejected = list(case, "rejected", |title| title_key(title.as_str().unwrap())).into_iter().collect();
            let image = Some(case["image"].clone()).filter(|image| !image.is_null());
            let is_asked = case["ask"].as_bool() == Some(true);
            let outcome = resolve_page(&draft, page_signals(&draft, &headings, &rejected), is_asked.then_some(&chat), image);
            let again = PageOutcome::from_json(&outcome.to_json().into()).unwrap();
            array![outcome.to_json(), again.to_json(), headings.into_iter().collect::<Value>()]
        }
    };
    object! { "result" => result, "sent" => sent.into_inner() }
}

fn main() {
    for line in std::io::stdin().lines() {
        println!("{}", to_string(&run(&parse(&line.unwrap()).unwrap()), &Style::utf8(None)));
    }
}
