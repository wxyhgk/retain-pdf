//! 给 `tools/compare.py` 用：标准输入一行一个用例，照录音回答请求，标准输出一行一个结果。
//! 按新结构重建表格要读 PDF，也照录音回答。
use retainpdf_json::{array, object, parse, to_string, Style, Value};
use retainpdf_py as py;
use retainpdf_table_agent::*;
use std::cell::RefCell;

fn hash(value: &Value) -> (String, String) {
    let body = to_string(value, &Style::utf8(None));
    (py::hash::sha256_hex(body.as_bytes()), body)
}

/// 查录音；Python 没做过的写到标准错误。
fn recorded<'c>(records: &'c Value, request: &Value) -> py::Result<&'c Value> {
    let (key, body) = hash(request);
    let found = records.get(&key).ok_or_else(|| {
        eprintln!("{body}");
        py::Error::new("LookupError", "Python 没有发过这个请求")
    })?;
    match found["error"].as_array() {
        Some([kind, _]) if kind.as_str() == Some("ValueError") => Err(py::Error::value("x")),
        Some([kind, _]) if kind.as_str() == Some("KeyError") => Err(py::Error::key("'x'")),
        Some([_, message]) => Err(py::Error::runtime(py::str(message))),
        _ => Ok(&found["ok"]),
    }
}

fn run(case: &Value, sent: &RefCell<Vec<String>>) -> py::Result<Value> {
    let text = |value: &Value| value.as_str().unwrap_or_default().to_owned();
    let mut memory = TermMemory::default();
    for (key, origin) in [("glossary", Origin::Glossary), ("body", Origin::Body)] {
        for term in case[key].as_array().unwrap_or_default() {
            memory.add(&text(&term[0]), &text(&term[1]), origin);
        }
    }
    let chat = |messages: &Value, purpose: &str| {
        let request = array![purpose, messages.clone()];
        sent.borrow_mut().push(hash(&request).0);
        Ok(text(recorded(&case["replies"], &request)?))
    };
    let mut out = Vec::new();
    for table in case["tables"].as_array().unwrap_or_default() {
        let rebuild = |draft: &Value| recorded(&table["rebuilds"], draft).cloned();
        let screenshot = || Some(table["image"].clone()).filter(|image| !image.is_null());
        let lines = table["lines"].as_array().unwrap_or_default().iter().map(text).collect();
        let source = StructureSource { lines, draft: table["draft"].clone(), rebuild: &rebuild, screenshot: &screenshot };
        let context = TableContext { caption: text(&table["caption"]), footnotes: text(&table["footnotes"]) };
        let mut model = table["model"].clone();
        let mut key = structure_fingerprint(&source);
        let one = (|| {
            key = cache_key(&model, &context, "haiku@http://x", needs_structure_fix(&model).then_some(&*key))?;
            let fixed = fix_structure(&model, &source, &context.caption, &context.footnotes, &chat)?;
            if let Some(better) = &fixed.model {
                model = better.clone();
            }
            let mut result = translate_table(&model, &context, &mut memory, &chat)?;
            result.structure = Some(fixed.to_json());
            result.cache_key = key.clone();
            for (_, source, text) in result.translations() {
                memory.add(source, text, Origin::Table);
            }
            let again = TableResult::from_json(&result.to_json().into())?;
            Ok::<Value, py::Error>(array![again.to_json(), model.clone(), translated_table_html(&model, &again)?])
        })();
        out.push(one.unwrap_or_else(|error| object! { "error" => array![error.kind, error.message] }));
    }
    Ok(Value::Array(out))
}

fn main() {
    for line in std::io::stdin().lines() {
        let sent = RefCell::default();
        let result = run(&parse(&line.unwrap()).unwrap(), &sent).unwrap();
        println!("{}", to_string(&object! { "result" => result, "sent" => sent.into_inner() }, &Style::utf8(None)));
    }
}
