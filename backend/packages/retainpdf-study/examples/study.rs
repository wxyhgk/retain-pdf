//! 对照用：`study <来源译文目录> <新目录> <难度>`，和 Python 版生成的目录逐字节比。
fn main() {
    let args: Vec<_> = std::env::args().skip(1).collect();
    let options = retainpdf_study::Options { level: args[2].clone(), general: true, terms: true };
    if let Err(error) = retainpdf_study::build(args[0].as_ref(), args[1].as_ref(), &options) {
        println!("{}: {}", error.kind, error.message);
        std::process::exit(1);
    }
}
