//! 对比用：标准输入每行一块译文（JSON），每行输出 `{"text": 给引擎的文字, "keep_lines": …}`。

use std::io::BufRead;

use retainpdf_json::{object, to_string, Style};
use retainpdf_render::{engine_text::engine_text, item_text::item_text};

fn main() {
    for line in std::io::stdin().lock().lines() {
        let item = retainpdf_json::parse(&line.unwrap()).unwrap();
        let found = item_text(&item).unwrap();
        let text = engine_text(&found.text, found.keep_lines).unwrap();
        println!("{}", to_string(&object! { "text" => text, "keep_lines" => found.keep_lines }, &Style::default()));
    }
}
