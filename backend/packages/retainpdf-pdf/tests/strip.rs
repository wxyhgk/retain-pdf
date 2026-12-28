//! 删掉区域里的字：删对、留对、后面的字不错位。
use retainpdf_pdf::{Dict, Document, Object, Ref, Stream, StripAreas, Stripped};

fn stream(dict: Dict, content: &str) -> Object {
    Object::Stream(Stream { dict, data: content.as_bytes().to_vec().into() })
}

/// 一页，内容是 `content`；`forms` 是它能用的表单（名字、内容）。
fn page(content: &str, forms: &[(&str, &str)]) -> (Document, Ref) {
    let mut document = Document::parse(
        b"%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
          3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]>>endobj\ntrailer<</Root 1 0 R>>"
            .to_vec(),
    )
    .unwrap();
    let page = document.page_ids().unwrap()[0];
    let mut xobjects = Dict::new();
    for (name, content) in forms {
        let form = document.add(stream(Dict::new().with("Subtype", Object::name("Form")), content));
        xobjects.set(name, Object::Ref(form));
    }
    let content = document.add(stream(Dict::new(), content));
    let dict = document.get_mut(page).unwrap().as_dict_mut().unwrap();
    dict.set("Contents", Object::Ref(content));
    dict.set("Resources", Object::Dict(Dict::new().with("XObject", Object::Dict(xobjects))));
    (document, page)
}

fn content(document: &Document, owner: &Object) -> String {
    let stream = document.resolve(owner).as_stream().unwrap();
    String::from_utf8(document.decode(stream).unwrap().data.to_vec()).unwrap()
}

fn page_content(document: &Document, page: Ref) -> String {
    content(document, document.get(page).as_dict().unwrap().get("Contents").unwrap())
}

fn areas(remove: &[[f64; 4]], keep: &[[f64; 4]]) -> StripAreas {
    StripAreas { remove: remove.to_vec(), keep: keep.to_vec() }
}

const TOP: [f64; 4] = [0.0, 90.0, 200.0, 120.0];

#[test]
fn removes_only_text_inside() {
    let (mut document, page) = page("BT /F1 10 Tf 1.500 0 0 1 10 100 Tm (in) Tj 0 -50 Td [(o) -20 (ut)] TJ ET", &[]);
    assert_eq!(document.strip_text(page, &areas(&[TOP], &[]), true), Stripped { removed: 1, forms: 0 });
    // 留下的操作连数字的写法都不变
    assert_eq!(page_content(&document, page), "BT\n/F1 10 Tf\n1.500 0 0 1 10 100 Tm\n0 -50 Td\n[(o) -20 (ut)] TJ\nET\n");
}

#[test]
fn keep_wins_over_remove() {
    let source = "BT /F1 10 Tf 10 100 Td (formula) Tj ET";
    let (mut document, page) = page(source, &[]);
    assert_eq!(document.strip_text(page, &areas(&[TOP], &[[5.0, 95.0, 60.0, 115.0]]), true), Stripped::default());
    assert_eq!(page_content(&document, page), source);
}

#[test]
fn quote_operators_still_move_to_the_next_line() {
    let (mut document, page) = page("BT /F1 10 Tf 50 TL 10 150 Td (a) ' 2 1 (b) \" (c) ' ET", &[]);
    assert_eq!(document.strip_text(page, &areas(&[[0.0, 40.0, 99.0, 120.0]], &[]), true).removed, 2);
    assert_eq!(page_content(&document, page), "BT\n/F1 10 Tf\n50 TL\n10 150 Td\nT*\n2 Tw 1 Tc\nT*\n(c) '\nET\n");
}

#[test]
fn small_filled_paths_are_glyphs_but_clipping_stays() {
    let source = "10 100 5 5 re f 10 100 150 1 re S 10 100 6 6 re W f 0 0 400 400 re f";
    let (mut document, page) = page(source, &[]);
    assert_eq!(document.strip_text(page, &areas(&[TOP], &[]), true).removed, 2);
    assert_eq!(page_content(&document, page), "10 100 150 1 re\nS\n10 100 6 6 re\nW\nn\n0 0 400 400 re\nf\n");
}

#[test]
fn forms_are_copied_not_changed() {
    let form = "BT /F1 10 Tf 10 100 Td (in form) Tj ET";
    let (mut document, page) = page("/Fm Do q 1 0 0 1 0 -80 cm /Fm Do Q", &[("Fm", form), ("Fm_sc1", "")]);
    assert_eq!(document.strip_text(page, &areas(&[TOP], &[]), true), Stripped { removed: 1, forms: 1 });
    assert_eq!(page_content(&document, page), "/Fm_sc2 Do\nq\n1 0 0 1 0 -80 cm\n/Fm Do\nQ\n");
    let resources = document.inherited(page, "Resources").as_dict().unwrap();
    let xobjects = document.lookup(resources, "XObject").as_dict().unwrap();
    assert_eq!(content(&document, xobjects.get("Fm").unwrap()), form);
    assert_eq!(content(&document, xobjects.get("Fm_sc2").unwrap()), "BT\n/F1 10 Tf\n10 100 Td\nET\n");
    assert!(document.has_forms(page));
}

#[test]
fn form_inside_itself_ends() {
    let (mut document, page) = page("/A Do", &[("A", "BT /F1 10 Tf 10 100 Td (x) Tj ET /A Do")]);
    let form = document.inherited(page, "Resources").as_dict().unwrap().clone();
    let Some(Object::Ref(id)) = document.lookup(&form, "XObject").as_dict().unwrap().get("A").cloned() else { panic!() };
    if let Some(Object::Stream(stream)) = document.get_mut(id) {
        stream.dict.set("Resources", Object::Dict(form));
    }
    assert_eq!(document.strip_text(page, &areas(&[TOP], &[]), true), Stripped { removed: 1, forms: 1 });
}

#[test]
fn images_without_a_size_become_empty_forms() {
    let mut document = Document::parse(
        b"%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
          3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 9 9]>>endobj\n\
          4 0 obj<</Subtype/Image/Width 1/Height 1/Length 1>>stream\nx\nendstream endobj\n\
          5 0 obj<</Subtype/Image/Width 0/Height 1/Length 1>>stream\nx\nendstream endobj\ntrailer<</Root 1 0 R>>"
            .to_vec(),
    )
    .unwrap();
    assert_eq!(document.replace_broken_images(), 1);
    let subtype = |id| document.get(id).as_dict().unwrap().get("Subtype").and_then(|name| name.as_name()).unwrap().to_vec();
    assert_eq!((subtype(4), subtype(5)), (b"Image".to_vec(), b"Form".to_vec()));
}
