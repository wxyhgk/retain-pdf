//! 对照用：`xz 文件.xz`，解开写到标准输出。
use std::io::Write;

fn main() {
    let data = std::fs::read(std::env::args_os().nth(1).unwrap()).unwrap();
    std::io::stdout().write_all(&retainpdf_xz::decode(&data).unwrap()).unwrap();
}
