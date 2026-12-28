//! 对比用：标准输入每行一页 `{"pdf","page","items":[{"id","bbox","action","may_cover"}],"protected":[bbox]}`，每行输出那一页的计划。

use std::io::BufRead;

use retainpdf_json::Value;
use retainpdf_pdf::Document;
use retainpdf_render::cleanup::{plan_page, Action, Item};
use retainpdf_render::rect::Rect;

fn rect(value: &Value) -> Rect {
    let numbers: Vec<f64> = value.as_array().unwrap().iter().map(|n| retainpdf_py::float(n).unwrap()).collect();
    Rect::new(numbers[0], numbers[1], numbers[2], numbers[3])
}

fn main() {
    let mut open: Option<(String, Document)> = None;
    for line in std::io::stdin().lock().lines() {
        let request = retainpdf_json::parse(&line.unwrap()).unwrap();
        let path = request["pdf"].as_str().unwrap().to_string();
        if open.as_ref().map(|(name, _)| name) != Some(&path) {
            open = Some((path.clone(), Document::open(path.as_ref()).unwrap()));
        }
        let document = &open.as_ref().unwrap().1;
        let page = document.page_ids().unwrap()[request["page"].as_i64().unwrap() as usize];
        let items: Vec<Item> = request["items"].as_array().unwrap().iter().map(|item| Item {
            id: item["id"].as_str().unwrap().to_string(),
            bbox: rect(&item["bbox"]),
            action: match item["action"].as_str().unwrap() { "strip_text" => Action::Strip, "protect_source" => Action::Protect, _ => Action::Leave },
            may_cover: item["may_cover"].as_bool().unwrap(),
        }).collect();
        let protected: Vec<Rect> = request["protected"].as_array().unwrap().iter().map(rect).collect();
        let plan = plan_page(document, page, &items, &protected);
        let list = |rects: &[Rect]| rects.iter().map(|r| format!("[{},{},{},{}]", r.x0, r.y0, r.x1, r.y1)).collect::<Vec<_>>().join(",");
        println!("{{\"remove\":[{}],\"keep\":[{}],\"skip\":\"{:?}\",\"cover\":{:?}}}", list(&plan.remove), list(&plan.keep), plan.skip, plan.cover);
    }
}
