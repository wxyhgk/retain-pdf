//! 对比用：`links <译文 pdf> <原 pdf> <输出>`，标准输入每行一块 `{"page","id","bbox","group","translated"}`；两份页数一样。

use std::collections::BTreeMap;
use std::io::BufRead;

use retainpdf_pdf::Document;
use retainpdf_render::links::{relocate, Block};
use retainpdf_render::rect::Rect;

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mut output = Document::open(args[1].as_ref()).unwrap();
    let source = Document::open(args[2].as_ref()).unwrap();
    let blocks: Vec<Block> = std::io::stdin().lock().lines().map(|line| {
        let block = retainpdf_json::parse(&line.unwrap()).unwrap();
        let side = |index: usize| retainpdf_py::float(&block["bbox"].as_array().unwrap()[index]).unwrap();
        Block {
            page: block["page"].as_i64().unwrap() as usize,
            id: block["id"].as_str().unwrap().into(),
            bbox: Rect::new(side(0), side(1), side(2), side(3)),
            group: block["group"].as_str().unwrap().into(),
            translated: block["translated"].as_bool().unwrap(),
        }
    }).collect();
    let positions: BTreeMap<usize, usize> = blocks.iter().map(|block| (block.page, block.page)).collect();
    let result = relocate(&mut output, &source, &blocks, &positions).unwrap();
    output.save(args[3].as_ref()).unwrap();
    println!("{} {} {}", result.moved, result.unchanged, result.unresolved.len());
    for one in result.unresolved {
        eprintln!("{} {} {:?} {:?}", one.page + 1, one.id, one.anchor, one.destination);
    }
}
