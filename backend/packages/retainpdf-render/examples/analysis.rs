//! 对比用：`analysis <pdf>…`，每页一行：种类、盖住多少、有没有看得见 / 看不见的字、几条路径。

use retainpdf_pdf::Document;

fn main() {
    for path in std::env::args().skip(1) {
        let document = Document::open(path.as_ref()).unwrap();
        for (index, page) in document.page_ids().unwrap().into_iter().enumerate() {
            let page = retainpdf_render::analysis::analyze(&document, page);
            println!("{index} {} {:.6} {} {} {}", page.kind.name(), page.coverage, page.visible_text, page.hidden_text, page.drawings);
        }
    }
}
