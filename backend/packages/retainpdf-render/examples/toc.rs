//! 对比用：`toc <原 pdf> <document.v1.json> <字体> <输出 pdf>`，标准输入每行 `[页号, [译文块…]]`。直接在原件上换目录，输出诊断。

use std::collections::BTreeMap;
use std::io::Read;

use retainpdf_json::{to_string, Style, Value};
use retainpdf_pdf::Document;
use retainpdf_render::toc_replace;

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut document = Document::open(args[0].as_ref()).unwrap();
    let ocr = retainpdf_json::parse(&std::fs::read_to_string(&args[1]).unwrap()).unwrap();
    let mut input = String::new();
    std::io::stdin().read_to_string(&mut input).unwrap();
    let page = |line: &str| {
        let row = retainpdf_json::parse(line).unwrap();
        (row[0].as_i64().unwrap() as usize, row[1].as_array().unwrap().to_vec())
    };
    let mut pages: BTreeMap<usize, Vec<Value>> = input.lines().map(page).collect();
    let positions = pages.keys().map(|index| (*index, *index)).collect();
    let plan = toc_replace::plan(&mut pages, &document, &ocr, Some(args[2].as_ref())).unwrap();
    let (diagnostics, _) = plan.apply(&mut document, &positions).unwrap();
    document.save(args[3].as_ref()).unwrap();
    println!("{}", to_string(&Value::from(diagnostics), &Style::utf8(None)));
}
