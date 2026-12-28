//! 对照用的小程序：`brotli c|d <输入> <输出>`，压缩或解压。
use retainpdf_font::brotli::{compress, decompress};

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let data = std::fs::read(&args[2]).expect("读不了");
    let start = std::time::Instant::now();
    let out = if args[1] == "c" { compress(&data) } else { decompress(&data, 1 << 30).expect("解不开") };
    println!("{} {} {:.1}ms", data.len(), out.len(), start.elapsed().as_secs_f64() * 1000.0);
    std::fs::write(&args[3], out).expect("写不了");
}
