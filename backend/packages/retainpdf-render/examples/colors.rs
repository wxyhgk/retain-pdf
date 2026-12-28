//! 对比用：`colors <原 pdf>`，标准输入每行 `页号<TAB>x0,y0,x1,y1<TAB>b|t`（b 普通块、t 大标题），每行输出底色和字色。

use std::io::BufRead;

use retainpdf_pdf::Document;
use retainpdf_render::colors::{sample_colors, Sample};
use retainpdf_render::rect::Rect;

fn main() {
    let source = Document::open(std::env::args().nth(1).unwrap().as_ref()).unwrap();
    let ids = source.page_ids().unwrap();
    let mut rows: Vec<(usize, Sample)> = Vec::new();
    for line in std::io::stdin().lock().lines() {
        let line = line.unwrap();
        let [page, bbox, kind] = line.split('\t').collect::<Vec<_>>()[..] else { panic!() };
        let side: Vec<f64> = bbox.split(',').map(|side| side.parse().unwrap()).collect();
        rows.push((page.parse().unwrap(), Sample { bbox: Rect::new(side[0], side[1], side[2], side[3]), background: true, title: kind == "t" }));
    }
    for page in rows.chunk_by(|a, b| a.0 == b.0) {
        let samples: Vec<Sample> = page.iter().map(|(_, sample)| sample.clone()).collect();
        for colors in sample_colors(&source, ids[page[0].0], &samples).unwrap() {
            println!("{:?}\t{:?}", colors.background, colors.text);
        }
    }
}
