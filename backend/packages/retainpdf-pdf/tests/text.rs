//! 取文字。数值和 PyMuPDF 对过；真实文件的逐字对照在开发时用 `examples/pdf.rs text` 跑。

use retainpdf_pdf::{Document, TextPage};

/// 一页 600×800 的 PDF。`resources` 之外可以再给几个对象（从 10 号起）。
fn pdf(content: &str, page: &str, resources: &str, objects: &str) -> Vec<u8> {
    format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Contents 4 0 R/Resources<</Font<</F 5 0 R>>{resources}>>{page}>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\n\
         5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>endobj\n{objects}\ntrailer<</Root 1 0 R>>",
        content.len()
    )
    .into_bytes()
}

fn read(bytes: Vec<u8>) -> TextPage {
    let document = Document::parse(bytes).unwrap();
    let page = document.page_ids().unwrap()[0];
    document.text_page(page).unwrap()
}

fn simple(content: &str) -> TextPage {
    read(pdf(content, "", "", ""))
}

/// 每块一个字符串，行之间用 `|` 隔开。
fn blocks(page: &TextPage) -> Vec<String> {
    let line = |line: &retainpdf_pdf::Line| line.spans.iter().map(|span| span.text()).collect::<String>();
    page.blocks.iter().map(|block| block.lines.iter().map(line).collect::<Vec<_>>().join("|")).collect()
}

fn close(left: [f64; 4], right: [f64; 4]) {
    assert!(left.iter().zip(right).all(|(a, b)| (a - b).abs() < 0.01), "{left:?} != {right:?}");
}

#[test]
fn characters_have_the_width_and_height_of_their_font() {
    let page = simple("BT /F 10 Tf 100 700 Td (Hi) Tj ET");
    assert_eq!((page.width, page.height), (600.0, 800.0));
    let span = &page.blocks[0].lines[0].spans[0];
    assert_eq!((span.font.name.as_str(), span.size, span.text().as_str()), ("Helvetica", 10.0, "Hi"));
    // Helvetica：H 宽 722、i 宽 222，上沿 1.075、下沿 -0.299
    close(span.chars[0].bbox, [100.0, 89.25, 107.22, 102.99]);
    close(span.chars[1].bbox, [107.22, 89.25, 109.44, 102.99]);
    assert_eq!(span.chars[0].origin, (100.0, 100.0));
}

#[test]
fn wide_gaps_become_spaces_and_rows_become_lines() {
    assert_eq!(blocks(&simple("BT /F 10 Tf 9 700 Td [(ab) -100 (c) -200 (d)] TJ ET")), ["abc d"]);
    assert_eq!(blocks(&simple("BT /F 10 Tf 9 700 Td (ab ) Tj 40 0 Td (c) Tj ET")), ["ab |c"], "离得太远另起一行");
    let rows = "BT /F 10 Tf 12 TL 50 700 Td (one) Tj T* (two) Tj 0 -30 Td (far) Tj ET";
    assert_eq!(blocks(&simple(rows)), ["one|two", "far"]);
    let indented = "BT /F 10 Tf 50 700 Td (one) Tj ET BT /F 10 Tf 65 688 Td (two) Tj ET BT /F 10 Tf 50 676 Td (three) Tj ET";
    assert_eq!(blocks(&simple(indented)), ["one", "two|three"], "往右缩进是新的一段，退回来不是");
}

#[test]
fn a_letter_drawn_twice_as_fake_bold_counts_once() {
    assert_eq!(blocks(&simple("BT /F 10 Tf 9 700 Td (a) Tj ET BT /F 10 Tf 9.3 700 Td (a) Tj ET")), ["a"]);
    assert_eq!(blocks(&simple("BT /F 10 Tf 9 700 Td (aa) Tj ET")), ["aa"]);
}

#[test]
fn words_are_split_at_spaces_and_know_their_line() {
    let words = simple("BT /F 10 Tf 12 TL 100 700 Td (a bc) Tj T* (d) Tj ET").words();
    let found: Vec<_> = words.iter().map(|word| (word.text.as_str(), word.block, word.line)).collect();
    assert_eq!(found, [("a", 0, 0), ("bc", 0, 0), ("d", 0, 1)]);
    close(words[1].bbox, [108.34, 89.25, 118.9, 102.99]);
}

#[test]
fn the_page_is_read_as_it_is_seen() {
    let rotated = read(pdf("BT /F 10 Tf 0 1 -1 0 100 700 Tm (up) Tj ET", "/Rotate 90", "", ""));
    assert_eq!((rotated.width, rotated.height), (800.0, 600.0));
    let line = &rotated.blocks[0].lines[0];
    assert!((line.direction.0 - 1.0).abs() < 1e-9, "转过以后是正的");
    let origin = line.spans[0].chars[0].origin;
    assert!((origin.0 - 700.0).abs() < 1e-9 && (origin.1 - 100.0).abs() < 1e-9, "{origin:?}");
    let cropped = read(pdf("BT /F 10 Tf 5 700 Td (out) Tj ET BT /F 10 Tf 100 700 Td (in) Tj ET", "/CropBox[50 50 550 750]", "", ""));
    assert_eq!(blocks(&cropped), ["in"], "裁掉的部分不要");
    assert_eq!(cropped.blocks[0].lines[0].spans[0].chars[0].origin, (50.0, 50.0));
}

#[test]
fn hidden_text_is_marked_and_hidden_layers_are_skipped() {
    let page = simple("BT /F 10 Tf 3 Tr 9 700 Td (x) Tj ET");
    assert!(page.blocks[0].lines[0].spans[0].chars[0].invisible);
    let objects = "10 0 obj<</Type/OCG/Name(off)>>endobj 1 0 obj<</Type/Catalog/Pages 2 0 R/OCProperties<</OCGs[10 0 R]/D<</OFF[10 0 R]>>>>>>endobj";
    let content = "/OC /L BDC BT /F 10 Tf 9 700 Td (no) Tj ET EMC BT /F 10 Tf 9 600 Td (yes) Tj ET";
    assert_eq!(blocks(&read(pdf(content, "", "/Properties<</L 10 0 R>>", objects))), ["yes"]);
}

#[test]
fn actual_text_replaces_what_the_glyphs_say() {
    let content = "BT /F 10 Tf 9 700 Td (a) Tj /Span<</ActualText<FEFF00AD>>>BDC (-) Tj EMC /Span<</ActualText(Z)>>BDC (yy) Tj EMC (b) Tj \
                   /Span<</ActualText(gone)>>BDC EMC ET";
    assert_eq!(blocks(&simple(content)), ["a\u{ad}Z b"], "多出来的字形不出字，占的地方当空格");
}

#[test]
fn forms_and_annotations_are_read_in_place() {
    let objects = "10 0 obj<</Subtype/Form/Matrix[1 0 0 1 100 0]/BBox[0 0 100 100]/Resources<</Font<</F 5 0 R>>>>/Length 31>>stream\n\
                   BT /F 10 Tf 0 50 Td (in) Tj ET /X Do\nendstream endobj\n\
                   11 0 obj<</Subtype/FreeText/Rect[300 400 500 600]/AP<</N 10 0 R>>>>endobj";
    let page = read(pdf("1 0 0 1 0 500 cm /X Do", "/Annots[11 0 R]", "/XObject<</X 10 0 R>>", objects));
    let origins: Vec<_> = page.blocks.iter().map(|block| block.lines[0].spans[0].chars[0].origin).collect();
    // 注释把 100×100 的外观放大一倍摆进自己的框
    assert_eq!(origins, [(100.0, 250.0), (300.0, 300.0)]);
    assert_eq!(page.blocks[1].lines[0].spans[0].size, 20.0);
}

#[test]
fn composite_fonts_use_their_own_widths_and_text() {
    let map = "1 begincodespacerange<0000><FFFF>endcodespacerange 1 beginbfchar<0001><4E2D>endbfchar 1 beginbfrange<0002><0003><0061>endbfrange";
    let objects = format!(
        "5 0 obj<</Type/Font/Subtype/Type0/BaseFont/Song/Encoding/Identity-H/DescendantFonts[10 0 R]/ToUnicode 11 0 R>>endobj\n\
         10 0 obj<</Type/Font/Subtype/CIDFontType2/BaseFont/ABCDEF+Song/DW 900/W[2[400 300]]/FontDescriptor<</Ascent 880/Descent -120>>>>endobj\n\
         11 0 obj<</Length {}>>stream\n{map}\nendstream endobj",
        map.len()
    );
    let page = read(pdf("BT /F 10 Tf 0 700 Td <000100020003> Tj ET", "", "", &objects));
    let span = &page.blocks[0].lines[0].spans[0];
    assert_eq!((span.font.name.as_str(), span.text().as_str()), ("Song", "中ab"));
    close(span.chars[1].bbox, [9.0, 91.2, 13.0, 101.2]);
    close(span.bbox, [0.0, 91.2, 16.0, 101.2]);
}

#[test]
fn damaged_pages_never_panic() {
    let content = "q 1 0 0 1 5 5 cm /G gs BT /F 10 Tf 2 Tc 3 Tw 90 Tz 9 TL 1 Ts 9 700 Td [(ab) -300 (c d)] TJ T* (x) ' 1 2 (y) \" ET Q /X Do";
    let objects = "5 0 obj<</Type/Font/Subtype/Type0/Encoding/Identity-V/DescendantFonts[12 0 R]/ToUnicode 11 0 R>>endobj\n\
        10 0 obj<</Subtype/Form/BBox[0 0 9 9]/Length 24>>stream\nBT /F 9 Tf (abcd) Tj ET \nendstream endobj\n\
        11 0 obj<</Length 60>>stream\n1 beginbfrange<0002><00FF><0061>endbfrange 1 beginbfchar<61>\nendstream endobj\n\
        12 0 obj<</Subtype/CIDFontType2/W[2[400 300] 5 9 200]/W2[1[2 3 4]]/DW2[1 2]/FontDescriptor<</Ascent 880>>>>endobj";
    let source = pdf(content, "/Annots[<</Rect[0 0 9 9]/AP<</N 10 0 R>>>>]", "/XObject<</X 10 0 R>>/ExtGState<</G<</ca .5/Font[5 0 R 9]>>>>", objects);
    assert!(!read(source.clone()).words().is_empty());
    let rounds = std::env::var("RETAINPDF_FUZZ_ROUNDS").ok().and_then(|v| v.parse().ok()).unwrap_or(2000);
    let mut seed = 5u32;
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
        let Ok(document) = Document::parse(bytes) else { continue };
        for page in document.page_ids().unwrap_or_default() {
            if let Ok(page) = document.text_page(page) {
                page.words();
            }
        }
    }
}

#[test]
fn a_clip_keeps_the_letters_it_touches_and_runs_follow_the_drawing_order() {
    let source = pdf("BT /F 10 Tf 100 700 Td (abc) Tj 0 -50 Td 3 Tr (low) Tj ET", "", "", "");
    let document = Document::parse(source).unwrap();
    let page = document.page_ids().unwrap()[0];
    let text = |clip| blocks(&document.text_in(page, Some(clip)).unwrap());
    // Helvetica：a 占 100–105.56
    assert_eq!(text([106.0, 80.0, 300.0, 110.0]), ["bc"]);
    assert_eq!(text([0.0, 120.0, 300.0, 200.0]), ["low"]);
    let runs = document.text_runs(page).unwrap();
    assert_eq!(runs.iter().map(|run| (run.mode, run.text.as_str())).collect::<Vec<_>>(), [(0, "abc"), (3, "low")]);
}
