//! 对照用：`word 任务目录 原文.pdf 译文.pdf 输出目录`，把 Word 的排版规格打到标准输出。
use retainpdf_render::word::{layout, Options};

fn main() {
    let args: Vec<_> = std::env::args_os().skip(1).map(std::path::PathBuf::from).collect();
    let [job_root, source_pdf, translated_pdf, dir] = args.try_into().unwrap();
    let options = Options { job_root, source_pdf, translated_pdf: Some(translated_pdf), dpi: 60, watermark: false };
    println!("{}", retainpdf_json::to_string(&layout(&options, &dir).unwrap(), &retainpdf_json::Style::utf8(None)));
}
