//! 对比用：`book <原 pdf> <document.v1.json> <工作目录> <输出 pdf> [模式] [译文目录]`，标准输入每行 `[页号, [译文块…]]`。输出一行诊断。

use std::io::Read;
use std::time::Instant;

use retainpdf_json::{to_string, Style, Value};
use retainpdf_pdf::Document;
use retainpdf_render::{base, book::Book, engine::Engine, page::Page, reader_layout, tables, toc_replace};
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
        (row[0].as_i64().unwrap() as usize, row[1].as_array().unwrap().to_vec())
    };
    let mut pages: std::collections::BTreeMap<_, _> = input.lines().map(page).collect();
    let engine = Engine::find().unwrap();
    let toc = toc_replace::plan(&mut pages, &source, &ocr, engine.body_font().as_deref()).unwrap();
    pages.values_mut().for_each(|items| toc_replace::hold_page_labels(items));
    lap("toc");
    let pages: Vec<Page> = pages.into_iter().map(|(index, items)| Page::new(index, items).unwrap()).collect();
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
    match book.render(&engine, "now") {
        Ok(mut made) => {
            lap("book");
            let (summary, placements) = toc.apply(&mut made.document, &made.positions).unwrap();
            made.diagnostics.insert("toc_replace", summary);
            let mut placed = None;
            if let Some(text) = args.get(5).and_then(|dir| std::fs::read_to_string(format!("{dir}/tables.v1.json")).ok()) {
                let known = retainpdf_json::parse(&text).unwrap();
                let size = made.diagnostics.get("rpr_fit_body_font").and_then(|font| font["shared"].as_f64());
                let out = tables::apply(&mut made.document, &tables::translated(&known), &made.positions, size, &engine, args[2].as_ref()).unwrap();
                made.diagnostics.insert("table_overlay", out.summary.clone());
                placed = Some(out);
                lap("tables");
            }
            let input = reader_layout::Input {
                layout: &made.run.layout,
                engine_version: "v",
                engine_commit: "c",
                original: &source,
                base: base.is_changed.then_some(&base.document),
                restored: &made.restored,
                tables: placed.as_ref(),
                toc: &placements,
            };
            let kept = reader_layout::save(args[3].as_ref(), &input, &engine);
            made.diagnostics.insert("reader_layout", kept.unwrap());
            lap("reader");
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
