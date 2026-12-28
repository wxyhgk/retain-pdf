//! 本机从文字层切出来的页：`digital <原文.pdf> <输出.json>`，拿去和识别服务的结果比。
use retainpdf_json::{object, to_string, Value};
fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let document = retainpdf_pdf::Document::open(std::path::Path::new(&args[0])).expect("打不开原文");
    let started = std::time::Instant::now();
    let digital = retainpdf_ocr::digital::Digital::read(&document);
    let total = document.page_ids().expect("没有页").len();
    let pages: Vec<Value> = (0..total).map(|page| digital.page(page).map_or(Value::Null, |(layout, meta, _)| object! { "layout" => layout, "meta" => meta })).collect();
    eprintln!("{}/{total} 页不用识别，{:.1} 秒", digital.count(), started.elapsed().as_secs_f64());
    std::fs::write(&args[1], to_string(&Value::from(pages), &Default::default())).expect("写不了");
}
