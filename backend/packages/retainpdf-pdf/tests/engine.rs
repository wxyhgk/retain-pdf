//! 用引擎自己造 PDF、处理、再读回来看。和 PyMuPDF 的对照在开发时用 `examples/pdf.rs` 跑过。

use std::path::{Path, PathBuf};

use retainpdf_pdf::{merge_pages, overlay, side_by_side, watermark, Dict, Document, Object, PageSource, Ref, Stream};

struct Dir(PathBuf);

impl Dir {
    fn new(name: &str) -> Self {
        let path = std::env::temp_dir().join(format!("retainpdf-pdf-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&path);
        std::fs::create_dir(&path).unwrap();
        Self(path)
    }

    fn file(&self, name: &str) -> PathBuf {
        self.0.join(name)
    }
}

impl Drop for Dir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

fn stream(dict: Dict, data: &[u8]) -> Object {
    Object::Stream(Stream { dict, data: data.to_vec().into() })
}

fn root_mut(document: &mut Document) -> &mut Dict {
    let Some(Object::Ref(root)) = document.trailer.get("Root").cloned() else { panic!() };
    document.get_mut(root).unwrap().as_dict_mut().unwrap()
}

fn page_mut(document: &mut Document, page: Ref) -> &mut Dict {
    document.get_mut(page).unwrap().as_dict_mut().unwrap()
}

/// 每页一段内容；`image` 给了就每页都画同一张图。
fn book(texts: &[&str], image: Option<&[u8]>) -> Document {
    let mut document = Document::new();
    let Some(Object::Ref(tree)) = root_mut(&mut document).get("Pages").cloned() else { panic!() };
    let mut resources = Dict::new();
    if let Some(image) = image {
        let dict = Dict::new().with("Subtype", Object::name("Image")).with("Width", Object::Int(64));
        let image = document.add(stream(dict, image));
        resources.set("XObject", Object::Dict(Dict::new().with("Im", Object::Ref(image))));
    }
    let mut kids = Vec::new();
    for text in texts {
        let content = document.add(stream(Dict::new(), text.as_bytes()));
        let page = Dict::new()
            .with("Type", Object::name("Page"))
            .with("Parent", Object::Ref(tree))
            .with("MediaBox", Object::numbers(&[0.0, 0.0, 595.0, 842.0]))
            .with("Resources", Object::Dict(resources.clone()))
            .with("Contents", Object::Ref(content));
        kids.push(Object::Ref(document.add(Object::Dict(page))));
    }
    let tree = document.get_mut(tree).unwrap().as_dict_mut().unwrap();
    tree.set("Count", Object::Int(kids.len() as i64));
    tree.set("Kids", Object::Array(kids));
    document
}

fn texts(document: &Document) -> Vec<String> {
    let pages = document.page_ids().unwrap();
    pages
        .iter()
        .map(|page| {
            let contents = document.get(*page).as_dict().unwrap().get("Contents").unwrap();
            let items = match document.resolve(contents) {
                Object::Array(items) => items.clone(),
                _ => vec![contents.clone()],
            };
            let data: Vec<u8> = items
                .iter()
                .flat_map(|item| match document.resolve(item) {
                    Object::Stream(stream) => document.decode(stream).unwrap().data,
                    other => panic!("{other:?}"),
                })
                .collect();
            String::from_utf8(data).unwrap()
        })
        .collect()
}

fn from(pdf: &Path, index: usize) -> Option<PageSource> {
    Some(PageSource { pdf: pdf.into(), index })
}

#[test]
fn saving_and_reading_back_keeps_every_kind_of_value() {
    let mut document = book(&["one", "two"], None);
    let values = vec![
        Object::Null,
        Object::Bool(true),
        Object::Int(-7),
        Object::Real(0.00001),
        Object::Real(-0.5),
        Object::Real(12345678.25),
        Object::String(b"a(b)\\c\r\n\x00\xff".to_vec()),
        Object::Name(b"A B#/\xe4".to_vec()),
        Object::Array(vec![Object::Array(vec![]), Object::Dict(Dict::new())]),
    ];
    root_mut(&mut document).set("Test", Object::Array(values.clone()));
    let bytes = document.to_bytes();
    let read = Document::parse(bytes.clone()).unwrap();
    assert_eq!(format!("{:?}", read.root().unwrap().get("Test").unwrap()), format!("{:?}", Object::Array(values)));
    assert_eq!(texts(&read), ["one", "two"]);
    assert_eq!(read.to_bytes(), Document::parse(read.to_bytes()).unwrap().to_bytes(), "写出来的应当稳定");
}

/// 老式文件：明文的交叉引用表、增量更新、间接写的流长度。
const CLASSIC: &str = "%PDF-1.3\n1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n2 0 obj\n<</Type/Pages/Kids[3 0 R]/Count 1/MediaBox[0 0 300 400]/Rotate 90>>\nendobj\n3 0 obj\n<</Type/Page/Parent 2 0 R/Contents 4 0 R>>\nendobj\n4 0 obj\n<</Length 5 0 R>>\nstream\n(endstream) Tj\nendstream\nendobj\n5 0 obj\n14\nendobj\n";

fn classic(offsets_shift: usize) -> Vec<u8> {
    let mut bytes = CLASSIC.as_bytes().to_vec();
    let start = bytes.len();
    bytes.extend(b"xref\n0 6\n0000000000 65535 f \n");
    for id in 1..=5 {
        let at = CLASSIC.find(&format!("\n{id} 0 obj")).unwrap() + 1 + offsets_shift;
        bytes.extend(format!("{at:010} 00000 n \n").bytes());
    }
    bytes.extend(format!("trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n{start}\n%%EOF\n").bytes());
    bytes
}

#[test]
fn classic_and_damaged_files_open() {
    let whole = classic(0);
    let without_table = CLASSIC.as_bytes().to_vec();
    let junk_before = [b"HTTP/1.1 200 OK\r\n\r\n", &whole[..]].concat();
    for bytes in [whole, classic(3), without_table, junk_before] {
        let document = Document::parse(bytes).unwrap();
        let page = document.page_ids().unwrap()[0];
        assert_eq!(document.visible_box(page), [0.0, 0.0, 300.0, 400.0], "继承来的页面框");
        assert_eq!(document.rotation(page), 90);
        assert!(texts(&document)[0].starts_with("("));
    }
    assert_eq!(texts(&Document::parse(classic(0)).unwrap()), ["(endstream) Tj"], "数据里有 endstream，按长度读");
    assert!(Document::parse(b"hello".to_vec()).is_err());
    assert!(Document::parse(Vec::new()).is_err());
}

#[test]
fn encrypted_files_open_with_an_empty_password_only() {
    for file in [&include_bytes!("fixtures/rc4-128.pdf")[..], include_bytes!("fixtures/aes-128.pdf"), include_bytes!("fixtures/aes-256.pdf")] {
        let document = Document::parse(file.to_vec()).unwrap();
        assert_eq!(texts(&document), ["(secret page) Tj"]);
        let info = document.lookup(&document.trailer, "Info").as_dict().unwrap();
        assert!(matches!(info.get("Title"), Some(Object::String(title)) if title == b"secret title"));
    }
    let error = Document::parse(include_bytes!("fixtures/password.pdf").to_vec()).map(|_| ()).unwrap_err();
    assert_eq!(error.0, "PDF is password protected");
}

#[test]
fn damaged_bytes_never_panic() {
    let dir = Dir::new("damage");
    let sources = [classic(0), book(&["one", "two"], Some(&[7; 300])).to_bytes(), include_bytes!("fixtures/aes-256.pdf").to_vec()];
    // 平时跑一小轮；改了解析用 `RETAINPDF_FUZZ_ROUNDS=20000 cargo test --release` 多跑
    let rounds = std::env::var("RETAINPDF_FUZZ_ROUNDS").ok().and_then(|v| v.parse().ok()).unwrap_or(150);
    let mut seed = 11u32;
    let mut random = |below: usize| {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        (seed >> 8) as usize % below
    };
    for (source, rounds) in sources.into_iter().zip([rounds, rounds, rounds / 10]) {
        // 加密的那份每次打开要做几百轮哈希，少跑一些
        for _ in 0..rounds {
            let mut bytes = source.clone();
            for _ in 0..1 + random(6) {
                let at = random(bytes.len());
                bytes[at] = b"<>[]()/%0123456789 R\n\x00\xff"[random(23)];
            }
            if let Ok(document) = Document::parse(bytes) {
                document.to_bytes();
                if document.page_ids().is_ok_and(|pages| !pages.is_empty()) {
                    let path = dir.file("in.pdf");
                    document.save(&path).unwrap();
                    let _ = side_by_side(&path, &path, &dir.file("out.pdf"));
                }
            }
        }
    }
    // 自己套自己、套得很深的结构
    let deep = format!("%PDF-1.4\n1 0 obj\n{}\nendobj\ntrailer<</Root 1 0 R>>", "[".repeat(100_000));
    assert!(Document::parse(deep.into_bytes()).is_err());
    let looped = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Kids[2 0 R 3 0 R]/Parent 2 0 R>>endobj 3 0 obj<</Type/Page/Parent 2 0 R>>endobj trailer<</Root 1 0 R>>";
    assert_eq!(Document::parse(looped.into()).unwrap().page_ids().unwrap(), [3]);
}

#[test]
fn merging_takes_pages_from_the_plan_and_keeps_links_and_bookmarks() {
    let dir = Dir::new("merge");
    let mut source = book(&["SRC 1", "SRC 2", "SRC 3", "SRC 4"], None);
    let pages = source.page_ids().unwrap();
    // 命名目标、页标签挂在目录上，指着页对象；书签同理
    root_mut(&mut source).set("Dest", Object::Array(vec![Object::Ref(pages[3]), Object::name("Fit")]));
    root_mut(&mut source).set("StructTreeRoot", Object::Dict(Dict::new()));
    page_mut(&mut source, pages[0]).set("StructParents", Object::Int(0));
    page_mut(&mut source, pages[0]).set("Annots", Object::Array(vec![Object::Dict(Dict::new().with("Dest", Object::Ref(pages[3])))]));
    source.save(&dir.file("source.pdf")).unwrap();
    book(&["ZH 1", "ZH 4"], None).save(&dir.file("a.pdf")).unwrap();
    book(&["ZH 3"], None).save(&dir.file("b.pdf")).unwrap();
    let plan = [from(&dir.file("a.pdf"), 0), None, from(&dir.file("b.pdf"), 0), from(&dir.file("a.pdf"), 1)];
    merge_pages(&dir.file("source.pdf"), &plan, &dir.file("out.pdf")).unwrap();

    let out = Document::open(&dir.file("out.pdf")).unwrap();
    assert_eq!(texts(&out), ["ZH 1", "SRC 2", "ZH 3", "ZH 4"]);
    let pages = out.page_ids().unwrap();
    let target = |value: &Object| match value {
        Object::Ref(id) => pages.iter().position(|page| page == id),
        _ => None,
    };
    let root = out.root().unwrap();
    assert_eq!(target(&root.get("Dest").unwrap().as_array().unwrap()[0]), Some(3), "目标不再指向第 4 页");
    let first = out.get(pages[0]).as_dict().unwrap();
    assert_eq!(target(out.lookup(first, "Annots").as_array().unwrap()[0].as_dict().unwrap().get("Dest").unwrap()), Some(3));
    assert!(!root.contains("StructTreeRoot") && !first.contains("StructParents"), "过期的结构树要删掉");
}

#[test]
fn merging_refuses_a_plan_that_does_not_fit() {
    let dir = Dir::new("refuse");
    let source = dir.file("source.pdf");
    book(&["SRC 1", "SRC 2"], None).save(&source).unwrap();
    let mut letter = book(&["ZH"], None);
    let page = letter.page_ids().unwrap()[0];
    page_mut(&mut letter, page).set("MediaBox", Object::numbers(&[0.0, 0.0, 612.0, 792.0]));
    letter.save(&dir.file("letter.pdf")).unwrap();
    let mut rotated = book(&["ZH"], None);
    page_mut(&mut rotated, page).set("Rotate", Object::Int(90));
    rotated.save(&dir.file("rotated.pdf")).unwrap();
    let error = |plan: &[Option<PageSource>]| merge_pages(&source, plan, &dir.file("out.pdf")).unwrap_err().0;
    assert_eq!(error(&[None]), "plan has 1 pages but source pdf has 2; refusing to stitch");
    assert!(error(&[from(&dir.file("letter.pdf"), 1), None]).contains("index 1 is out of range"));
    assert!(error(&[from(&dir.file("letter.pdf"), 0), None]).contains("MediaBox differs"));
    assert!(error(&[None, from(&dir.file("rotated.pdf"), 0)]).contains("Rotate differs"));
    assert!(!dir.file("out.pdf").exists());
}

#[test]
fn the_same_image_from_several_files_is_stored_once() {
    let dir = Dir::new("dedupe");
    let image: Vec<u8> = (0..20_000u32).map(|i| (i.wrapping_mul(2_654_435_761) >> 13) as u8).collect();
    let names = ["source.pdf", "a.pdf", "b.pdf"];
    for name in names {
        book(&["1", "2", "3"], Some(&image)).save(&dir.file(name)).unwrap();
    }
    let plan = [None, from(&dir.file("a.pdf"), 1), from(&dir.file("b.pdf"), 2)];
    merge_pages(&dir.file("source.pdf"), &plan, &dir.file("out.pdf")).unwrap();
    let size = std::fs::metadata(dir.file("out.pdf")).unwrap().len();
    assert!(size < 22_000, "同一张图存了不止一份：{size}");
}

/// 内容里最后一个 `… cm /<名字> Do` 的六个数。
fn placement(content: &str, name: &str) -> [f64; 6] {
    let before = &content[..content.find(&format!(" cm /{name} Do")).unwrap()];
    let numbers: Vec<f64> = before.rsplit(' ').take(6).map(|v| v.parse().unwrap()).collect();
    std::array::from_fn(|i| numbers[5 - i])
}

fn apply([a, b, c, d, e, f]: [f64; 6], (x, y): (f64, f64)) -> (f64, f64) {
    ((a * x + c * y + e).round(), (b * x + d * y + f).round())
}

#[test]
fn side_by_side_puts_each_page_upright_in_its_half() {
    let dir = Dir::new("side");
    let mut source = book(&["SRC 1", "SRC 2"], None);
    let page = source.page_ids().unwrap()[0];
    page_mut(&mut source, page).set("MediaBox", Object::numbers(&[10.0, 20.0, 210.0, 320.0]));
    page_mut(&mut source, page).set("Rotate", Object::Int(90));
    source.save(&dir.file("s.pdf")).unwrap();
    book(&["ZH 1"], None).save(&dir.file("t.pdf")).unwrap();
    side_by_side(&dir.file("s.pdf"), &dir.file("t.pdf"), &dir.file("out.pdf")).unwrap();

    let out = Document::open(&dir.file("out.pdf")).unwrap();
    let pages = out.page_ids().unwrap();
    assert_eq!(out.visible_box(pages[0]), [0.0, 0.0, 300.0 + 595.0, 842.0]);
    assert_eq!(out.visible_box(pages[1]), [0.0, 0.0, 595.0 * 2.0, 842.0], "译文没有第 2 页，右边留空");
    let content = &texts(&out)[0];
    // 顺时针转 90 度：原来的左下角到了左上，上下居中
    let left = placement(content, "L");
    assert_eq!(apply(left, (10.0, 20.0)), (0.0, 521.0));
    assert_eq!(apply(left, (210.0, 320.0)), (300.0, 321.0));
    assert_eq!(apply(placement(content, "R"), (0.0, 0.0)), (300.0, 0.0));
}

#[test]
fn the_watermark_is_upright_in_the_visible_corner_and_stored_once() {
    let dir = Dir::new("mark");
    let mut stamp = book(&["stamp"], None);
    let page = stamp.page_ids().unwrap()[0];
    page_mut(&mut stamp, page).set("MediaBox", Object::numbers(&[0.0, 0.0, 60.0, 12.0]));
    let stamp = stamp.to_bytes();
    for (rotate, low, high) in [
        (0, (532.0, 9.0), (583.0, 19.0)),
        (90, (586.0, 779.0), (576.0, 830.0)),
        (180, (63.0, 833.0), (12.0, 823.0)),
        (270, (9.0, 63.0), (19.0, 12.0)),
    ] {
        // 第一页留了一个没配对的 q 和一个变换：水印不能跟着跑
        let mut source = book(&["q 2 0 0 2 0 0 cm (q) Tj BI /W 1 ID q q EI ", "x", "x"], None);
        for page in source.page_ids().unwrap() {
            page_mut(&mut source, page).set("Rotate", Object::Int(rotate));
        }
        source.save(&dir.file("in.pdf")).unwrap();
        assert_eq!(watermark(&dir.file("in.pdf"), &stamp, &dir.file("out.pdf")).unwrap(), 3);
        let out = Document::open(&dir.file("out.pdf")).unwrap();
        let content = texts(&out);
        assert!(content[0].starts_with("qq 2 0 0 2") && content[0].contains("\nQ Q q "), "{}", content[0]);
        assert!(content[1].contains("\nQ q "), "{}", content[1]);
        let place = placement(&content[1], "RpMark");
        assert_eq!((apply(place, (0.0, 0.0)), apply(place, (60.0, 12.0))), (low, high), "转 {rotate} 度");
        let forms: std::collections::HashSet<String> = out
            .page_ids()
            .unwrap()
            .iter()
            .map(|page| {
                let forms = out.lookup(out.inherited(*page, "Resources").as_dict().unwrap(), "XObject");
                format!("{:?}", forms.as_dict().unwrap().get("RpMark").unwrap())
            })
            .collect();
        assert_eq!(forms.len(), 1, "每页引用同一个水印");
    }
}

#[test]
fn a_page_used_twice_can_be_replaced_once() {
    let dir = Dir::new("twice");
    let mut source = book(&["SRC"], None);
    let page = source.page_ids().unwrap()[0];
    let Some(Object::Ref(tree)) = source.root().unwrap().get("Pages").cloned() else { panic!() };
    page_mut(&mut source, tree).set("Kids", Object::Array(vec![Object::Ref(page), Object::Ref(page)]));
    source.save(&dir.file("s.pdf")).unwrap();
    book(&["ZH"], None).save(&dir.file("a.pdf")).unwrap();
    merge_pages(&dir.file("s.pdf"), &[None, from(&dir.file("a.pdf"), 0)], &dir.file("out.pdf")).unwrap();
    assert_eq!(texts(&Document::open(&dir.file("out.pdf")).unwrap()), ["SRC", "ZH"]);
}

#[test]
fn an_overlay_is_centred_and_upright_on_the_page_it_belongs_to() {
    let mut base = book(&["q one", "two", "three"], None);
    let pages = base.page_ids().unwrap();
    page_mut(&mut base, pages[2]).set("Rotate", Object::Int(90));
    let mut over = book(&["OVER 1", "OVER 3"], None);
    let sheet = over.page_ids().unwrap()[1];
    page_mut(&mut over, sheet).set("MediaBox", Object::numbers(&[0.0, 0.0, 842.0, 595.0]));
    overlay(&mut base, &over, &[0, 2]).unwrap();
    let content = texts(&base);
    assert_eq!(content[1], "two");
    // 原来漏关的 `q` 补上，叠加层不受它影响
    assert!(content[0].contains("q one") && content[0].contains("Q Q q "), "{}", content[0]);
    assert_eq!(apply(placement(&content[0], "RpMark"), (0.0, 0.0)), (0.0, 0.0));
    // 顺时针转 90 度的页：看到的左下角是页面的右下角
    assert_eq!(apply(placement(&content[2], "RpMark"), (0.0, 0.0)), (595.0, 0.0));
    assert!(overlay(&mut base, &over, &[0]).is_err());
    assert!(overlay(&mut base, &over, &[0, 9]).is_err());
}

#[test]
fn picked_pages_keep_links_between_them_and_their_bookmarks() {
    let mut source = book(&["one", "two", "three"], None);
    let pages = source.page_ids().unwrap();
    let link = |to: Ref| Object::Dict(Dict::new().with("Subtype", Object::name("Link")).with("Dest", Object::Array(vec![Object::Ref(to)])));
    let links = Object::Array(vec![link(pages[0]), link(pages[1])]);
    page_mut(&mut source, pages[2]).set("Annots", links);
    // 第 1 章指向没抽的第 2 页，下面一节指向第 3 页；第 2 章按名字指向第 1 页
    let title = |text: &str| Object::String(text.as_bytes().to_vec().into());
    let section = source.add(Object::Dict(Dict::new().with("Title", title("1.1")).with("Dest", Object::Array(vec![Object::Ref(pages[2])]))));
    let second = source.add(Object::Dict(Dict::new().with("Title", title("2")).with("Dest", title("start"))));
    let gone = source.add(Object::Dict(Dict::new().with("Title", title("gone")).with("Dest", Object::Array(vec![Object::Ref(pages[1])])).with("Next", Object::Ref(second))));
    let first = Dict::new().with("Title", title("1")).with("Dest", Object::Array(vec![Object::Ref(pages[1])]));
    let first = source.add(Object::Dict(first.with("First", Object::Ref(section)).with("Next", Object::Ref(gone))));
    let names = Dict::new().with("Names", Object::Array(vec![title("start"), Object::Array(vec![Object::Ref(pages[0])])]));
    let root = root_mut(&mut source);
    root.set("Outlines", Object::Dict(Dict::new().with("First", Object::Ref(first))));
    root.set("Names", Object::Dict(Dict::new().with("Dests", Object::Dict(names))));

    let mut picked = source.select_pages(&[2, 0]).unwrap();
    assert_eq!(texts(&picked), ["three", "one"]);
    let pages = picked.page_ids().unwrap();
    let dict = |document: &Document, id: Ref| document.get(id).as_dict().unwrap().clone();
    let target = |link: &Object| link.as_dict().unwrap().get("Dest").unwrap().as_array().unwrap()[0].clone();
    let id_of = |object: Object| if let Object::Ref(id) = object { Some(id) } else { None };
    let words = |object: Option<&Object>| if let Some(Object::String(text)) = object { String::from_utf8_lossy(text).into_owned() } else { String::new() };
    let links = dict(&picked, pages[0]).get("Annots").unwrap().as_array().unwrap().to_vec();
    assert_eq!((id_of(target(&links[0])), target(&links[1]).is_null()), (Some(pages[1]), true));

    assert_eq!(picked.copy_outline(&source, &[2, 0]).unwrap(), 3);
    let follow = |from: &Dict, key: &str| {
        let Some(Object::Ref(id)) = from.get(key) else { panic!("no {key}") };
        dict(&picked, *id)
    };
    let top = follow(picked.root().unwrap(), "Outlines");
    let (chapter, last) = (follow(&top, "First"), follow(&top, "Last"));
    let seen = [&chapter, &follow(&chapter, "First"), &last].map(|item| (words(item.get("Title")), id_of(target(&Object::Dict(item.clone())))));
    assert_eq!(seen, [("1".into(), Some(pages[0])), ("1.1".into(), Some(pages[0])), ("2".into(), Some(pages[1]))]);
    assert_eq!(top.get("Count").and_then(Object::as_int), Some(3));
}

#[test]
fn selected_pages_make_the_same_bytes_and_keep_their_links() {
    let mut document = book(&["one", "two", "three", "four"], None);
    let pages = document.page_ids().unwrap();
    // 尺寸写在页面树上，搬走以后要落到页上
    for page in &pages {
        page_mut(&mut document, *page).remove("MediaBox");
    }
    let Some(Object::Ref(tree)) = root_mut(&mut document).get("Pages").cloned() else { panic!() };
    page_mut(&mut document, tree).set("MediaBox", Object::numbers(&[0.0, 0.0, 300.0, 400.0]));
    let link = |to: Ref| {
        Object::Dict(Dict::new().with("Subtype", Object::name("Link")).with("Dest", Object::Array(vec![Object::Ref(to)])))
    };
    page_mut(&mut document, pages[1]).set("Annots", Object::Array(vec![link(pages[3]), link(pages[0])]));

    let bytes = document.select_pages(&[1, 3]).unwrap().to_bytes();
    assert_eq!(bytes, document.select_pages(&[1, 3]).unwrap().to_bytes());
    let cut = Document::parse(bytes).unwrap();
    assert_eq!(texts(&cut), ["two", "four"]);
    let kept = cut.page_ids().unwrap();
    assert_eq!(cut.page_size(kept[1]), (300.0, 400.0));
    let annotations = cut.get(kept[0]).as_dict().unwrap().get("Annots").unwrap().as_array().unwrap();
    let target = |at: usize| annotations[at].as_dict().unwrap().get("Dest").unwrap().as_array().unwrap()[0].clone();
    assert!(matches!(target(0), Object::Ref(id) if id == kept[1]));
    assert!(target(1).is_null());
    assert!(document.select_pages(&[4]).is_err());
}

#[test]
fn a_picture_fills_its_own_page() {
    let image = retainpdf_image::Image { width: 40, height: 20, channels: 3, data: [200, 30, 30].repeat(800) };
    let jpeg = retainpdf_image::jpeg::encode(&image, 85, true).unwrap();
    let document = Document::from_jpeg(jpeg, (40, 20), 100.0, 50.0).unwrap();
    let document = Document::parse(document.to_bytes()).unwrap();
    let page = document.page_ids().unwrap()[0];
    assert_eq!(document.page_size(page), (100.0, 50.0));
    let drawn = document.picture(page, &retainpdf_pdf::Picturing::default()).unwrap();
    let corners = [0, 99, 49 * 100, 50 * 100 - 1].map(|at| drawn.data[at * 3]);
    assert!(corners.iter().all(|red| red.abs_diff(200) < 6), "{corners:?}");
}
