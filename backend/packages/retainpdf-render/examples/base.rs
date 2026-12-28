//! 对比用：`base <原 pdf> <document.v1.json> <输出 pdf>`，标准输入每行 `[页号, [译文块…]]`。写出底稿，再输出一行各页怎么处理的。

use std::io::Read;

use retainpdf_json::{object, to_string, Style, Value};
use retainpdf_pdf::Document;
use retainpdf_render::{base, page::Page};

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let source = Document::open(args[0].as_ref()).unwrap();
    let ocr = retainpdf_json::parse(&std::fs::read_to_string(&args[1]).unwrap()).unwrap();
    let mut input = String::new();
    std::io::stdin().read_to_string(&mut input).unwrap();
    let page = |line: &str| {
        let row = retainpdf_json::parse(line).unwrap();
        Page::new(row[0].as_i64().unwrap() as usize, row[1].as_array().unwrap().to_vec()).unwrap()
    };
    let pages: Vec<Page> = input.lines().map(page).collect();
    let base = base::build(&source, &pages, &ocr, true).unwrap();
    if base.is_changed {
        base.document.save(args[2].as_ref()).unwrap();
    }
    let numbers = |pages: &mut dyn Iterator<Item = usize>| -> Value { pages.map(|page| Value::Int(page as i64)).collect() };
    let skipped: Value = base.skipped.iter().map(|(page, why)| Value::from(format!("{page} {why:?}"))).collect();
    let kinds: Value = base.kinds.iter().map(|(page, kind)| Value::from(format!("{page} {}", kind.name()))).collect();
    let out = object! {
        "changed" => base.is_changed,
        "stripped" => numbers(&mut base.stripped.iter().copied()),
        "skipped" => skipped,
        "kinds" => kinds,
        "uncovered" => base.uncovered.iter().map(|id| Value::from(id.clone())).collect::<Value>(),
    };
    println!("{}", to_string(&out, &Style::default()));
}
