//! 画成像素。和 PyMuPDF 的逐页对照在开发时用 `examples/pdf.rs draw` 跑，这里钉住各种画法的规则。

use retainpdf_image::Image;
use retainpdf_font::Font;
use retainpdf_pdf::{Document, Picturing, Sheet, Text};

/// 一页 100×100 的 PDF。`objects` 从 10 号起。
fn pdf(content: &str, resources: &str, objects: &str) -> Vec<u8> {
    format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 100 100]/Contents 4 0 R/Resources<<{resources}>>>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\n{objects}\ntrailer<</Root 1 0 R>>",
        content.len()
    )
    .into_bytes()
}

fn stream(id: u32, dict: &str, data: &str) -> String {
    format!("{id} 0 obj<<{dict}/Length {}>>stream\n{data}\nendstream endobj\n", data.len())
}

fn draw(content: &str, resources: &str, objects: &str) -> Image {
    let document = Document::parse(pdf(content, resources, objects)).unwrap();
    let page = document.page_ids().unwrap()[0];
    document.picture(page, &Picturing::default()).unwrap()
}

/// 左上角原点。
fn at(image: &Image, x: usize, y: usize) -> [u8; 3] {
    let start = (y * image.width + x) * 3;
    image.data[start..start + 3].try_into().unwrap()
}

const WHITE: [u8; 3] = [255; 3];
const BLACK: [u8; 3] = [0; 3];
const RED: [u8; 3] = [255, 0, 0];
const GREEN: [u8; 3] = [0, 255, 0];
const BLUE: [u8; 3] = [0, 0, 255];

#[test]
fn shapes_cover_exactly_the_pixels_they_touch() {
    let image = draw("1 0 0 rg 10 10 20 20 re f 0 0 1 rg 50.5 10 1 20 re f", "", "");
    assert_eq!((image.width, image.height), (100, 100));
    assert_eq!([at(&image, 10, 89), at(&image, 29, 70), at(&image, 30, 80), at(&image, 9, 80)], [RED, RED, WHITE, WHITE]);
    let half = at(&image, 50, 80);
    assert!((110..145).contains(&half[0]) && half[2] == 255, "盖住半个像素就是一半颜色：{half:?}");
    let ring = "10 10 80 80 re 30 30 40 40 re";
    assert_eq!(at(&draw(&format!("{ring} f"), "", ""), 50, 50), BLACK);
    assert_eq!(at(&draw(&format!("{ring} f*"), "", ""), 50, 50), WHITE);
    assert_eq!(at(&draw("20 20 60 60 re W n 0 1 0 rg 0 0 100 100 re f", "", ""), 10, 50), WHITE);
}

#[test]
fn strokes_have_width_caps_joins_and_dashes() {
    let line = |setup: &str| draw(&format!("{setup} 10 w 20 50 m 80 50 l S"), "", "");
    assert_eq!([at(&line(""), 50, 46), at(&line(""), 50, 44), at(&line(""), 17, 50)], [BLACK, WHITE, WHITE]);
    assert_eq!([at(&line("2 J"), 16, 46), at(&line("1 J"), 17, 50), at(&line("1 J"), 15, 45)], [BLACK, BLACK, WHITE]);
    let dashed = line("[10 5] 0 d");
    assert_eq!([at(&dashed, 25, 50), at(&dashed, 32, 50), at(&dashed, 37, 50)], [BLACK, WHITE, BLACK]);
    let corner = |join: &str| at(&draw(&format!("{join} j 10 w 20 20 m 20 80 l 80 80 l S"), "", ""), 15, 15);
    assert_eq!([corner("0"), corner("1"), corner("2")], [BLACK, WHITE, WHITE]);
    // 没有宽度的线也看得见，但很淡
    let thin = at(&draw("0 w 10 50.5 m 90 50.5 l S", "", ""), 50, 49);
    assert!((190..235).contains(&thin[0]), "{thin:?}");
}

#[test]
fn colors_come_from_their_space() {
    let color = |set: &str, resources: &str, objects: &str| at(&draw(&format!("{set} 0 0 100 100 re f"), resources, objects), 50, 50);
    assert_eq!(color("0 0 0 1 k", "", ""), [35, 31, 32]);
    assert_eq!(color("/C cs 1 sc", "/ColorSpace<</C[/Indexed/DeviceRGB 1<0000ff00ff00>]>>", ""), GREEN);
    // 函数的大括号后面紧跟着数字也要认得
    let tint = stream(10, "/FunctionType 4/Domain[0 1]/Range[0 1 0 1 0 1]", "{0 exch 0}");
    assert_eq!(color("/C cs 1 scn", "/ColorSpace<</C[/Separation/Spot/DeviceRGB 10 0 R]>>", &tint), GREEN);
}

#[test]
fn pictures_are_placed_masked_and_not_smeared_when_enlarged() {
    let picture = stream(10, "/Subtype/Image/Width 2/Height 2/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/ASCIIHexDecode", "ff000000ff000000ffffffff>");
    let image = draw("q 80 0 0 80 10 10 cm /X Do Q", "/XObject<</X 10 0 R>>", &picture);
    assert_eq!([at(&image, 12, 12), at(&image, 48, 48), at(&image, 52, 12), at(&image, 12, 88)], [RED, RED, GREEN, BLUE]);
    let stencil = stream(10, "/Subtype/Image/Width 2/Height 1/ImageMask true/BitsPerComponent 1/Filter/ASCIIHexDecode", "40>");
    let image = draw("1 0 0 rg q 80 0 0 80 10 10 cm /X Do Q", "/XObject<</X 10 0 R>>", &stencil);
    assert_eq!([at(&image, 20, 50), at(&image, 80, 50)], [RED, WHITE]);
}

#[test]
fn patterns_and_shadings_fill_the_shape() {
    let tile = |x_step: u32| stream(10, &format!("/PatternType 1/PaintType 1/BBox[0 0 10 10]/XStep {x_step}/YStep 10/Resources<<>>"), "1 0 0 rg 0 0 5 10 re f");
    for step in [10, 90] {
        let image = draw("/Pattern cs /P scn 0 20 100 60 re f", "/Pattern<</P 10 0 R>>", &tile(step));
        assert_eq!([at(&image, 2, 50), at(&image, 7, 50), at(&image, 2, 10)], [RED, WHITE, WHITE]);
        assert_eq!(at(&image, 12, 50), if step == 10 { RED } else { WHITE });
    }
    let shading = "/Shading<</S<</ShadingType 2/ColorSpace/DeviceRGB/Coords[20 0 80 0]/Function<</FunctionType 2/Domain[0 1]/N 1/C0[1 0 0]/C1[0 0 1]>>>>>>";
    let image = draw("/S sh", shading, "");
    let middle = at(&image, 50, 50);
    assert_eq!([at(&image, 10, 50), at(&image, 90, 50)], [WHITE, WHITE], "没说要延伸");
    assert!(middle[0].abs_diff(127) < 5 && middle[2].abs_diff(127) < 5, "{middle:?}");
}

#[test]
fn transparency_is_applied_to_groups_as_a_whole() {
    let states = "/ExtGState<</A<</ca .5>>/M<</BM/Multiply>>/S<</SMask<</S/Luminosity/G 10 0 R>>>>>>";
    let form = "/Subtype/Form/BBox[0 0 100 100]/Group<</S/Transparency>>";
    let group = stream(10, form, "1 0 0 rg 0 0 60 100 re f 0 0 1 rg 40 0 60 100 re f");
    let image = draw("/A gs /X Do", &format!("{states}/XObject<</X 10 0 R>>"), &group);
    assert_eq!([at(&image, 20, 50), at(&image, 50, 50)], [[255, 127, 127], [127, 127, 255]], "重叠的地方不会透出组里下面那层");
    let image = draw("1 1 0 rg 0 0 100 50 re f /M gs 0 1 1 rg 0 0 100 100 re f", states, "");
    assert_eq!([at(&image, 50, 75), at(&image, 50, 25)], [GREEN, [0, 255, 255]], "不和白纸混");
    let mask = stream(10, form, "1 g 0 0 50 100 re f");
    let image = draw("/S gs 1 0 0 rg 0 0 100 100 re f", states, &mask);
    assert_eq!([at(&image, 20, 50), at(&image, 80, 50)], [RED, WHITE]);
}

#[test]
fn only_the_asked_part_is_drawn_and_absurd_sizes_are_refused() {
    let document = Document::parse(pdf("1 0 0 rg 40 40 20 20 re f", "", "")).unwrap();
    let page = document.page_ids().unwrap()[0];
    let part = document.picture(page, &Picturing { scale: 2.0, clip: Some([40.0, 30.0, 60.0, 50.0]), ..Picturing::default() }).unwrap();
    assert_eq!((part.width, part.height), (40, 40));
    assert_eq!([at(&part, 5, 5), at(&part, 5, 25)], [WHITE, RED]);
    assert!(document.picture(page, &Picturing { scale: 1e6, ..Picturing::default() }).is_err());
    assert!(document.picture(page, &Picturing { clip: Some([200.0, 0.0, 300.0, 10.0]), ..Picturing::default() }).is_err());
}

#[test]
fn damaged_pages_never_panic() {
    let content = "q /G gs /P0 cs /P scn 5 5 40 40 re B* Q /S sh /T sh /U sh q 30 9 -9 30 9 9 cm /I Do Q [3 1] 0 d 1 J 1 j 2 w 1 0 0 RG \
        9 9 m 20 80 50 20 60 60 c 7 8 9 9 v S 3 3 30 30 re W n /C cs .5 .2 scn 0 0 90 90 re f BT /F 20 Tf 5 Tr 9 50 Td (aa) Tj ET /X Do";
    let shading = "/ColorSpace/DeviceRGB/Function<</FunctionType 2/Domain[0 1]/N 2/C0[1 0 0]/C1[0 0 1]>>/Extend[true true]";
    let resources = format!(
        "/ExtGState<</G<</ca .5/BM/Hue/SMask<</S/Luminosity/BC[0 0 0]/G 12 0 R>>>>>>/ColorSpace<</P0[/Pattern/DeviceRGB]/C[/DeviceN[/A/B]/DeviceCMYK 11 0 R]>>\
         /Pattern<</P 10 0 R>>/Shading<</S<</ShadingType 2/Coords[0 0 50 50]{shading}>>/T<</ShadingType 3/Coords[20 20 5 50 50 20]{shading}>>/U 14 0 R>>\
         /XObject<</I 13 0 R/X 12 0 R>>/Font<</F<</Type/Font/Subtype/Type3/FontMatrix[.01 0 0 .01 0 0]/FirstChar 97/Widths[90]/Encoding<</Differences[97/a]>>/CharProcs<</a 15 0 R>>>>>>"
    );
    let objects = [
        stream(10, "/PatternType 1/PaintType 1/BBox[0 0 9 9]/XStep 9/YStep 9/Matrix[1 .1 0 1 0 0]/Resources<<>>", "1 0 0 rg 0 0 5 9 re f"),
        stream(11, "/FunctionType 4/Domain[0 1 0 1]/Range[0 1 0 1 0 1 0 1]", "{2 copy add 2 div dup 0.5 gt {pop 1}{2 mul} ifelse 3 1 roll 0 4 -1 roll}"),
        stream(12, "/Subtype/Form/BBox[0 0 80 80]/Group<</S/Transparency/I true>>", ".5 g 9 9 50 50 re f"),
        stream(13, "/Subtype/Image/Width 4/Height 3/BitsPerComponent 4/ColorSpace[/Indexed/DeviceRGB 3<ff000000ff000000ffffffff>]/Mask[1 1]/Decode[0 15]/Filter/ASCIIHexDecode", "012312302301>"),
        stream(14, "/ShadingType 4/BitsPerFlag 8/BitsPerCoordinate 8/BitsPerComponent 8/Decode[0 99 0 99 0 1 0 1 0 1]/ColorSpace/DeviceRGB/Filter/ASCIIHexDecode", "000909ff0000 005020 00ff00 003070 0000ff 016080ffff00>"),
        stream(15, "", "90 0 0 0 90 90 d1 9 9 50 50 re f"),
    ]
    .concat();
    let source = pdf(content, &resources, &objects);
    let picture = |bytes: Vec<u8>| {
        let document = Document::parse(bytes).ok()?;
        let page = *document.page_ids().ok()?.first()?;
        let size = document.visible_box(page);
        let sane = (size[2] - size[0]).max(size[3] - size[1]) < 2000.0;
        sane.then(|| document.picture(page, &Picturing::default()).ok()).flatten()
    };
    assert!(picture(source.clone()).unwrap().data.iter().any(|value| *value < 255));
    let rounds = std::env::var("RETAINPDF_FUZZ_ROUNDS").ok().and_then(|v| v.parse().ok()).unwrap_or(150);
    let mut seed = std::env::var("RETAINPDF_FUZZ_SEED").ok().and_then(|v| v.parse().ok()).unwrap_or(5u32);
    let mut random = |below: usize| {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        (seed >> 8) as usize % below
    };
    for _ in 0..rounds {
        let mut bytes = source.clone();
        for _ in 0..1 + random(5) {
            let at = random(bytes.len());
            bytes[at] = b"<>[]()/%0123456789- R\n\x00\xff"[random(24)];
        }
        let started = std::time::Instant::now();
        picture(bytes.clone());
        assert!(started.elapsed().as_secs() < 20, "太慢：{}", String::from_utf8_lossy(&bytes));
    }
}

#[test]
fn shapes_list_what_is_drawn_and_where() {
    use retainpdf_pdf::ShapeKind::{Fill, Image, Stroke};
    let image = "/XObject<</I 10 0 R>>";
    let object = "10 0 obj<</Subtype/Image/Width 1/Height 1/ColorSpace/DeviceGray/BitsPerComponent 8/Length 1>>stream\nx\nendstream endobj";
    let content = "2 w 10 10 30 20 re S 100 100 m 150 140 l S 5 5 m 10 10 20 20 re f q 50 0 0 40 100 200 cm /I Do Q 0 0 9 9 re n";
    let document = Document::parse(format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 300]/Contents 4 0 R/Resources<<{image}>>>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\n{object}\ntrailer<</Root 1 0 R>>",
        content.len()
    ).into_bytes()).unwrap();
    let shapes = document.shapes(document.page_ids().unwrap()[0]).unwrap();
    let shapes: Vec<_> = shapes.iter().map(|shape| (shape.kind, shape.bbox)).collect();
    // 斜线按尖角上限（10 倍线宽）外扩，横平竖直的只外扩一半线宽；没画线的起点不算
    assert_eq!(
        shapes,
        [
            (Stroke, [9.0, 269.0, 41.0, 291.0]),
            (Stroke, [80.0, 140.0, 170.0, 220.0]),
            (Fill, [10.0, 270.0, 30.0, 290.0]),
            (Image, [100.0, 60.0, 150.0, 100.0]),
        ]
    );
}

#[test]
fn text_takes_the_colour_of_its_sheet() {
    let font = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../rendering-engine/engine/data/fonts/fallback/DejaVuSansMono.ttf");
    let font = Font::parse(std::fs::read(font).unwrap(), 0).unwrap();
    let mut document = Document::parse(pdf("", "", "")).unwrap();
    let texts = vec![Text { x: 10.0, baseline: 60.0, size: 40.0, text: "H".into() }];
    document.draw(&[(0, Sheet { texts, ink: [1.0, 0.0, 0.0], ..Sheet::default() })], &font).unwrap();
    let image = document.picture(document.page_ids().unwrap()[0], &Picturing::default()).unwrap();
    assert!((10..35).any(|x| at(&image, x, 55) == RED));
}

/// 往页面上写字：位置对、搜得到，两种字体都行；转过的页也按看到的样子写。
#[test]
fn drawn_text_lands_where_asked_and_can_be_searched() {
    let fonts = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../rendering-engine/engine/data/fonts/fallback");
    for name in ["LibertinusSerif-Regular.otf", "DejaVuSansMono.ttf"] {
        let font = Font::parse(std::fs::read(fonts.join(name)).unwrap(), 0).unwrap();
        for rotate in [0, 90] {
            let page = format!("/Resources<<>>/Rotate {rotate}");
            let source = String::from_utf8(pdf("0.5 0 0 0.5 9 9 cm", "", "")).unwrap().replace("/Resources<<>>", &page);
            let mut document = Document::parse(source.into_bytes()).unwrap();
            let text = |x, text: &str| Text { x, baseline: 60.0, size: 20.0, text: text.into() };
            let sheet = Sheet { fills: vec![([5.0, 70.0, 25.0, 90.0], [1.0, 0.0, 0.0])], texts: vec![text(10.0, "Hé"), text(50.0, "H€\u{4e00}")], ..Sheet::default() };
            document.draw(&[(0, sheet)], &font).unwrap();

            let document = Document::parse(document.to_bytes()).unwrap();
            let page = document.page_ids().unwrap()[0];
            let words = document.text_page(page).unwrap().words();
            let found: Vec<(&str, i64)> = words.iter().map(|word| (&*word.text, word.bbox[0].round() as i64)).collect();
            assert_eq!(found, [("Hé", 10), ("H€", 50)], "{name} 转 {rotate}：字体里没有的字跳过");
            let image = document.picture(page, &Picturing::default()).unwrap();
            assert_eq!((at(&image, 15, 80), at(&image, 30, 80)), ([255, 0, 0], [255; 3]));
            assert!((10..25).any(|x| at(&image, x, 55)[0] < 90), "{name} 转 {rotate}：H 的竖画在基线上面");
        }
    }
}
