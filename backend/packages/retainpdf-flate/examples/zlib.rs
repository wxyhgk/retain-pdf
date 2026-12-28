//! `zlib d|i < 输入 > 输出`：和别的实现对照用。
use std::io::{Read, Write};
fn main() {
    let mut input = Vec::new();
    std::io::stdin().read_to_end(&mut input).unwrap();
    let output = match std::env::args().nth(1).as_deref() {
        Some("d") => retainpdf_flate::deflate(&input),
        _ => {
            let (data, complete) = retainpdf_flate::inflate(&input);
            assert!(complete);
            data
        }
    };
    std::io::stdout().write_all(&output).unwrap();
}
