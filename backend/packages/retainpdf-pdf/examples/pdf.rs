//! 对照用：`pdf copy|side|mark|merge 参数… 输出`。merge 的计划：每页一行，`-` 或者 `页号<TAB>文件`。
use retainpdf_pdf::{merge_pages, side_by_side, watermark, Document, PageSource};
use std::path::Path;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let path = |i: usize| Path::new(&args[i]);
    match args[0].as_str() {
        "copy" => Document::open(path(1))?.save(path(2))?,
        "side" => side_by_side(path(1), path(2), path(3))?,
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
