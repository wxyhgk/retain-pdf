//! 跑一遍归一化阶段，给对比脚本用：`stage <normalize.spec.json>`。
use retainpdf_normalize::{passes::ocr_model::no_model, stage};

fn main() {
    let path = std::env::args().nth(1).expect("normalize.spec.json");
    let done = stage::Spec::load(path.as_ref()).and_then(|spec| stage::run(&spec, &no_model, &|line| println!("{line}")));
    if let Err(error) = done {
        eprintln!("{error}");
        std::process::exit(1);
    }
}
