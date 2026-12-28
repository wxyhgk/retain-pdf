//! 对比用：`payload <原 pdf>`，标准输入每行 `[页号, [译文块…]]`，输出一行引擎输入。

use std::io::Read;

use retainpdf_json::{object, to_string, Style, Value};
use retainpdf_pdf::Document;
use retainpdf_render::page::Page;

fn main() {
    let source = Document::open(std::env::args().nth(1).unwrap().as_ref()).unwrap();
    let mut input = String::new();
    std::io::stdin().read_to_string(&mut input).unwrap();
    let page = |line: &str| {
        let row = retainpdf_json::parse(line).unwrap();
        Page::new(row[0].as_i64().unwrap() as usize, row[1].as_array().unwrap().to_vec()).unwrap()
    };
    let pages: Vec<Page> = input.lines().map(page).collect();
    let made = retainpdf_render::payload::payload(&source, &pages).unwrap();
    let translations: Value = made.translations.into_iter().map(Value::from).collect();
    println!("{}", to_string(&object! { "translations" => translations, "profile" => made.profile }, &Style::default()));
}
