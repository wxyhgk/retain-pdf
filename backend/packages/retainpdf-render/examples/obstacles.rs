//! 对比用：`obstacles <原 pdf> <document.v1.json>`，输出 `{"<页号>": {...}}`。

use retainpdf_json::{Object, Value};
use retainpdf_pdf::Document;
use retainpdf_render::obstacles::{scan, PageBlocks};
use retainpdf_render::rect::Rect;

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let source = Document::open(args[1].as_ref()).unwrap();
    let ids = source.page_ids().unwrap();
    let document = retainpdf_json::parse(&std::fs::read_to_string(&args[2]).unwrap()).unwrap();
    let mut out = Object::new();
    for page in document["pages"].as_array().unwrap() {
        let index = page["page_index"].as_i64().unwrap() as usize;
        let mut blocks = PageBlocks::default();
        for block in page["blocks"].as_array().unwrap() {
            let side: Vec<f64> = block["bbox"].as_array().unwrap().iter().map(|side| retainpdf_py::float(side).unwrap()).collect();
            let [x0, y0, x1, y1] = side[..] else { continue };
            let list = if block["type"].as_str() == Some("text") { &mut blocks.texts } else { &mut blocks.obstacles };
            list.push(Rect::new(x0, y0, x1, y1));
        }
        if let Some(id) = ids.get(index) {
            out.insert(index.to_string(), scan(&source, *id, &blocks).unwrap());
        }
    }
    println!("{}", retainpdf_json::to_string(&Value::from(out), &Default::default()));
}
