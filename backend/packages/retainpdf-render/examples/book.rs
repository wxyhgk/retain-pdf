//! 对比用：`book <原 pdf> <document.v1.json> <工作目录> <输出 pdf> [模式]`，标准输入每行 `[页号, [译文块…]]`。输出一行诊断。

use std::io::Read;
use std::time::Instant;

use retainpdf_json::{to_string, Style, Value};
use retainpdf_pdf::Document;
use retainpdf_render::{base, book::Book, engine::Engine, page::Page};
use retainpdf_stage_base::events::Events;

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let started = Instant::now();
    let lap = |name: &str| eprintln!("{name} {:.2}", started.elapsed().as_secs_f64());
    let source = Document::open(args[0].as_ref()).unwrap();
    let ocr = retainpdf_json::parse(&std::fs::read_to_string(&args[1]).unwrap()).unwrap();
    let mut input = String::new();
    std::io::stdin().read_to_string(&mut input).unwrap();
    let page = |line: &str| {
        let row = retainpdf_json::parse(line).unwrap();
        Page::new(row[0].as_i64().unwrap() as usize, row[1].as_array().unwrap().to_vec()).unwrap()
    };
    let pages: Vec<Page> = input.lines().map(page).collect();
    lap("read");
    let base = base::build(&source, &pages, &ocr, true).unwrap();
    lap("base");
    let book = Book {
        source: &source,
        base: &base.document,
        pages: &pages,
        ocr: &ocr,
        ocr_path: args[1].as_ref(),
        font: "Source Han Serif SC",
        mode: args.get(4).map_or("typst", String::as_str),
        work_dir: args[2].as_ref(),
        events: &Events::none(),
    };
    match book.render(&Engine::find().unwrap(), "now") {
        Ok(made) => {
            lap("book");
            made.document.save(args[3].as_ref()).unwrap();
            lap("save");
            println!("{}", to_string(&Value::from(made.diagnostics), &Style::utf8(None)));
        }
        Err(why) => {
            eprintln!("{}: {}", why.code, why.message);
            std::process::exit(1);
        }
    }
}
