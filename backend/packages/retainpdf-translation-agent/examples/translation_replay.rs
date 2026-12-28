//! 和 Python 对照用（`tools/compare.py` 调它）：标准输入每行一个用例文件，模型的回答照用例里录好的给，结果写到用例旁边的 `.out`。
use retainpdf_json::{array, object, parse, to_string, Object, Style, Value};
use retainpdf_py::{self as py, hash::sha256_hex, Py};
use retainpdf_translation_agent::*;
use std::sync::Mutex;

fn text(value: &Value, key: &str) -> String {
    value[key].as_str().unwrap_or("").to_owned()
}

fn object_of(value: &Value) -> Object {
    value.as_object().cloned().unwrap_or_default()
}

fn block(value: &Value) -> BlockInput {
    let group = value["group"].as_object().map(|group| Group {
        id: group.get("id").and_then(Value::as_str).unwrap_or("").into(),
        index: group.get("index").and_then(Value::as_i64).unwrap_or(0),
        of: group.get("of").and_then(Value::as_i64).unwrap_or(0),
    });
    BlockInput {
        id: text(value, "id"),
        class: text(value, "cls"),
        text: text(value, "text"),
        translate: value["translate"].as_bool() == Some(true),
        place: text(value, "where"),
        class_label: text(value, "class_label"),
        source_lang: text(value, "source_lang"),
        group,
        relations: object_of(&value["relations"]),
        attributes: object_of(&value["attributes"]),
        fixed_translation: value["fixed_translation"].as_str().map(str::to_owned),
        members: Vec::new(),
        formula_before: text(value, "formula_before"),
    }
}

fn page(value: &Value) -> PageInput {
    let path = value["section_path"].as_array().unwrap_or(&[]);
    PageInput {
        label: text(value, "page_label"),
        blocks: value["blocks"].as_array().unwrap_or(&[]).iter().map(block).collect(),
        section_path: path.iter().map(|name| py::str(name).into_owned()).collect(),
        document: object_of(&value["document"]),
        chapter: text(value, "chapter"),
        context: Object::new(),
    }
}

fn reply(case: &Value, sent: &Mutex<Vec<Value>>, body: &Value) -> Result<Value> {
    let key = sha256_hex(to_string(body, &Style { sort_keys: true, ..Style::utf8(None) }).as_bytes())[..24].to_owned();
    if let Ok(mut sent) = sent.lock() {
        sent.push(sha256_hex(to_string(body, &Style::utf8(None)).as_bytes()).into());
    }
    let known = &case["replies"][&*key];
    let stops = [
        Stop::QuotaExhausted, Stop::AuthFailed, Stop::RateLimited, Stop::NetworkFailed, Stop::ModelUnavailable, Stop::RegionUnsupported,
    ];
    if let Some(stop) = known["stop"].as_str() {
        let stop = stops.into_iter().find(|known| known.reason() == stop).expect("停下的原因");
        return Err(Error::Stop(stop, text(known, "message")));
    }
    if let Some(status) = known["rejected"].as_i64() {
        return Err(Error::Rejected { message: text(known, "message"), status: status as u16, is_content: false });
    }
    match known.get("response") {
        Some(response) => Ok(response.clone()),
        None => Err(py::Error::runtime(format!("Python 没有发过这个请求：{}", to_string(body, &Style::utf8(Some(1))))).into()),
    }
}

fn run(case: &Value) -> Value {
    let sent = Mutex::new(Vec::new());
    let some = |key: &str| Some(text(case, key)).filter(|text| !text.is_empty());
    let mut agent = Agent::new(Options {
        model: text(case, "model"),
        reviewer_model: some("reviewer"),
        send: Box::new(|body| reply(case, &sent, body)),
        cache_dir: some("cache_dir").map(Into::into),
        effort: some("effort"),
        instructions: text(case, "instructions"),
    });
    let mut pages_done = Vec::new();
    let document = DocumentRun {
        state_dir: text(case, "state_dir").into(),
        glossary: glossary_from_entries(case["glossary"].as_array().unwrap_or(&[]), &text(case, "book_note")),
        structure: if case["structure"].as_str() == Some("section") { Structure::Section } else { Structure::Page },
    };
    let pages = case["pages"].as_array().unwrap_or(&[]).iter().map(page).collect();
    let outcome = document.run(&mut agent, pages, &mut |done| {
        let blocks: Value = done.results.iter().map(BlockResult::to_json).collect();
        pages_done.push(array![done.index, &*done.page.label, blocks, done.calls.len(), done.usage.requests]);
        Ok(())
    });
    let outcome = match outcome {
        Err(error) => object! { "error" => error.kind(), "message" => error.to_string() },
        Ok(outcome) => object! {
            "stop" => outcome.stopped.as_ref().map_or("", |(stop, _)| stop.reason()),
            "message" => outcome.stopped.as_ref().map_or("", |(_, message)| message),
            "glossary" => outcome.glossary.to_json(),
            "pages_done" => outcome.pages_done,
            "pages_total" => outcome.pages_total,
        },
    };
    let Usage { requests, cached, input_tokens, output_tokens, .. } = agent.usage;
    let usage = array![requests, cached, input_tokens, output_tokens];
    drop(agent);
    object! { "outcome" => outcome, "pages" => pages_done, "usage" => usage, "sent" => sent.into_inner().unwrap_or_default() }
}

fn main() {
    for line in std::io::stdin().lines() {
        let path = line.expect("用例的路径");
        let mut case = parse(&std::fs::read_to_string(&path).expect("用例")).expect("用例是 JSON");
        let result = run(case.object_mut().map(|case| Value::from(std::mem::take(case))).as_ref().expect("用例是对象"));
        std::fs::write(format!("{path}.out"), to_string(&result, &Style::utf8(None))).expect("写结果");
        println!("{path}");
    }
}
