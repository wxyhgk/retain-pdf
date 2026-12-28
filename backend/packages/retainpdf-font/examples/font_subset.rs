//! 对照用的小程序：切子集写到文件，打印新旧字形号的对照。
//! `font_subset <字体> <第几个> <文字文件> <输出> [layout] [hints] [keep_ids] [names] [woff2|cff]`
use retainpdf_font::{Font, Format, SubsetOptions};

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let has = |name: &str| args[5..].iter().any(|a| a == name);
    let font = Font::parse(std::fs::read(&args[1]).expect("读不了"), args[2].parse().expect("第几个")).expect("坏字体");
    let chars: Vec<char> = std::fs::read_to_string(&args[3]).expect("读不了文字").chars().collect();
    let format = if has("woff2") { Format::Woff2 } else if has("cff") { Format::Cff } else { Format::Sfnt };
    let options =
        SubsetOptions { format, layout: has("layout"), hints: has("hints"), keep_ids: has("keep_ids"), names: has("names") };
    let start = std::time::Instant::now();
    let subset = font.subset(&[], &chars, &options).expect("切不了");
    std::fs::write(&args[4], &subset.data).expect("写不了");
    let glyphs: Vec<i32> = subset.glyphs.iter().map(|g| g.map_or(-1, i32::from)).collect();
    println!("{}\n{glyphs:?}", start.elapsed().as_secs_f64() * 1000.0);
}
