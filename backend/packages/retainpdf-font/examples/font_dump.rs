//! 对照用的小程序：把字体里的东西写成文本，拿去和 fontTools、PyMuPDF 比。
//! `font_dump <字体> [第几个]`
use retainpdf_font::{face_count, Font, Segment};
use std::fmt::Write as _;
use std::io::Write as _;

fn main() {
    let mut args = std::env::args().skip(1);
    let mut data = std::fs::read(args.next().expect("要一个字体文件")).expect("读不了");
    if data.starts_with(b"wOF2") {
        data = retainpdf_font::decode_woff2(&data).unwrap_or_default();
    }
    let face = args.next().map_or(0, |v| v.parse().expect("第几个"));
    let faces = face_count(&data);
    let Some(font) = Font::parse(data, face) else {
        println!("坏字体");
        return;
    };
    let mut out = std::io::BufWriter::new(std::io::stdout().lock());
    let metrics = font.metrics();
    writeln!(out, "F\t{:?}\t{}\t{}\t{}\t{:?}", font.kind(), faces, font.glyph_count(), metrics.units_per_em, font.font_matrix(0)).unwrap();
    for id in [1, 2, 4, 6] {
        writeln!(out, "N\t{id}\t{}", font.name(id).unwrap_or_default()).unwrap();
    }
    for table in font.cmaps() {
        let entries: String = font.cmap_entries(table).iter().fold(String::new(), |mut s, (c, g)| {
            write!(s, "{c}:{g} ").unwrap();
            s
        });
        writeln!(out, "C\t{}\t{}\t{}\t{entries}", table.platform, table.encoding, table.format).unwrap();
    }
    let codes: Vec<u16> = (0..=255).map(|c| font.glyph_for_code(c).unwrap_or(0)).collect();
    writeln!(out, "E\t{codes:?}").unwrap();
    // 坐标乘 1000 取整再写，和对方的浮点数好比
    let n = |v: &f64| (v * 1000.0 + 0.5).floor() as i64;
    for glyph in 0..font.glyph_count().min(0x10000) {
        let glyph = glyph as u16;
        let mut path = String::new();
        for segment in font.outline(glyph).map_or(vec![Segment::Move(-9.0, -9.0)], |o| o.segments) {
            let (letter, numbers) = match &segment {
                Segment::Move(x, y) => ('M', vec![*x, *y]),
                Segment::Line(x, y) => ('L', vec![*x, *y]),
                Segment::Quad(p) => ('Q', p.to_vec()),
                Segment::Cubic(p) => ('C', p.to_vec()),
                Segment::Close => ('Z', vec![]),
            };
            path.push(letter);
            numbers.iter().for_each(|v| write!(path, "{} ", n(v)).unwrap());
        }
        let name = font.glyph_name(glyph).unwrap_or("");
        let advance = font.advance(glyph).map_or(-1, |v| n(&v));
        let vertical = font.vertical_advance(glyph).map_or(-1, |v| n(&v));
        writeln!(out, "G\t{glyph}\t{name}\t{advance}\t{vertical}\t{}\t{path}", font.cid_for_glyph(glyph).unwrap_or(0)).unwrap();
    }
}
