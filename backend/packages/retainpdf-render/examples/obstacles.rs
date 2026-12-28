//! 对比用：`obstacles <原 pdf> <document.v1.json>`，输出 `{"<页号>": {...}}`。

use retainpdf_json::{Object, Value};
use retainpdf_pdf::Document;
use retainpdf_render::obstacles::{scan, PageBlocks};

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let source = Document::open(args[1].as_ref()).unwrap();
    let ids = source.page_ids().unwrap();
    let document = retainpdf_json::parse(&std::fs::read_to_string(&args[2]).unwrap()).unwrap();
    let mut out = Object::new();
    for page in document["pages"].as_array().unwrap() {
        let index = page["page_index"].as_i64().unwrap() as usize;
        if let Some(id) = ids.get(index) {
            out.insert(index.to_string(), scan(&source, *id, &PageBlocks::of(page)).unwrap());
        }
    }
    println!("{}", retainpdf_json::to_string(&Value::from(out), &Default::default()));
}
