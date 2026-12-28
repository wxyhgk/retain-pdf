//! 对照用：`pdf copy|side|mark|merge 参数… 输出`。merge 的计划：每页一行，`-` 或者 `页号<TAB>文件`。
use retainpdf_pdf::{merge_pages, side_by_side, watermark, Document, PageSource, Picturing, StripAreas};
use std::path::Path;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let path = |i: usize| Path::new(&args[i]);
    match args[0].as_str() {
        "copy" => Document::open(path(1))?.save(path(2))?,
        "side" => side_by_side(path(1), path(2), path(3))?,
        // text 文件 页号,页号…：每个字一行
        "text" => {
            let document = Document::open(path(1))?;
            let pages = document.page_ids()?;
            for index in args[2].split(',').map(|index| index.parse::<usize>().unwrap()) {
                for (b, block) in document.text_page(pages[index])?.blocks.iter().enumerate() {
                    for (l, line) in block.lines.iter().enumerate() {
                        for span in &line.spans {
                            for ch in &span.chars {
                                let [x0, y0, x1, y1] = ch.bbox;
                                let (x, y) = ch.origin;
                                println!("{index}\t{b}\t{l}\t{}\t{}\t{}\t{x}\t{y}\t{x0}\t{y0}\t{x1}\t{y1}\t{}\t{}", span.font.name, span.size, ch.c as u32, u8::from(ch.invisible), ch.code);
                            }
                        }
                    }
                }
            }
        }
        // plain 文件：每页的文字
        "plain" => {
            let document = Document::open(path(1))?;
            for page in document.page_ids()? {
                print!("{}\u{c}", document.text_page(page)?.text());
            }
        }
        // clip 文件 页号 x0,y0,x1,y1：每段一行；runs 文件 页号：每段一行
        "clip" => {
            let document = Document::open(path(1))?;
            let clip: Vec<f64> = args[3].split(',').map(|side| side.parse().unwrap()).collect();
            let page = document.text_in(document.page_ids()?[args[2].parse::<usize>()?], clip.try_into().ok())?;
            for (b, block) in page.blocks.iter().enumerate() {
                for (l, line) in block.lines.iter().enumerate() {
                    for span in &line.spans {
                        let style = span.font.style;
                        println!("{b}\t{l}\t{}\t{}\t{}", u8::from(style.bold) * 16 + u8::from(style.italic) * 2 + u8::from(style.fixed_pitch) * 8, span.font.name, span.text());
                    }
                }
            }
        }
        "runs" => {
            let document = Document::open(path(1))?;
            for run in document.text_runs(document.page_ids()?[args[2].parse::<usize>()?])? {
                println!("{}\t{}\t{:?}\t{}", run.mode, run.opacity, run.bbox, run.text.escape_debug());
            }
        }
        // shapes 文件 页号,页号…
        "shapes" => {
            let document = Document::open(path(1))?;
            let pages = document.page_ids()?;
            for index in args[2].split(',').map(|index| index.parse::<usize>().unwrap()) {
                for shape in document.shapes(pages[index])? {
                    println!("{index}\t{:?}\t{:?}", shape.kind, shape.bbox);
                }
            }
        }
        // overlay 底稿 叠加层 底稿页号,… 输出
        "overlay" => {
            let mut document = Document::open(path(1))?;
            let pages: Vec<usize> = args[3].split(',').map(|index| index.parse().unwrap()).collect();
            retainpdf_pdf::overlay(&mut document, &Document::open(path(2))?, &pages)?;
            document.save(path(4))?;
        }
        // pick 文件 页号,… 输出：抽页，书签跟着
        "pick" => {
            let source = Document::open(path(1))?;
            let pages: Vec<usize> = args[2].split(',').map(|index| index.parse().unwrap()).collect();
            let mut picked = source.select_pages(&pages)?;
            println!("{}", picked.copy_outline(&source, &pages)?);
            picked.save(path(3))?;
        }
        // draw 文件 页号 每点几个像素 输出.png
        "draw" => {
            let document = Document::open(path(1))?;
            let page = document.page_ids()?[args[2].parse::<usize>()?];
            let image = document.picture(page, &Picturing { scale: args[3].parse()?, ..Picturing::default() })?;
            std::fs::write(path(4), retainpdf_image::png::encode(&image))?;
        }
        // strip 文件 计划 输出：计划每行 `页号<TAB>r|k<TAB>x0,y0,x1,y1`（删 / 留，PDF 坐标）
        "strip" => {
            let mut document = Document::open(path(1))?;
            let pages = document.page_ids()?;
            let mut plan = std::collections::BTreeMap::new();
            for line in std::fs::read_to_string(path(2))?.lines() {
                let parts: Vec<_> = line.split('\t').collect();
                let rect: Vec<f64> = parts[2].split(',').map(|side| side.parse().unwrap()).collect();
                let areas = plan.entry(parts[0].parse::<usize>()?).or_insert(StripAreas { remove: vec![], keep: vec![] });
                if parts[1] == "r" { &mut areas.remove } else { &mut areas.keep }.push(rect.try_into().unwrap());
            }
            for (page, areas) in plan {
                let done = document.strip_text(pages[page], &areas, true);
                println!("{page}\t{}\t{}", done.removed, done.forms);
            }
            document.save(path(3))?;
        }
        "mark" => println!("{}", watermark(path(1), &std::fs::read(path(2))?, path(3))?),
        _ => {
            let plan: Vec<_> = std::fs::read_to_string(path(2))?
                .lines()
                .map(|line| line.split_once('\t').map(|(index, pdf)| PageSource { pdf: pdf.into(), index: index.parse().unwrap() }))
                .collect();
            merge_pages(path(1), &plan, path(3))?;
        }
    }
    Ok(())
}
