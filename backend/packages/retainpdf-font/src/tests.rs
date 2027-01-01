//! 小字体都在代码里现搭，不带字体文件。大批真字体的对照用 `examples/` 里的程序跑。
use crate::brotli::{compress, decompress};
use crate::encoding::{name_to_unicode, unicode_to_name, Encoding, MAC_ROMAN, WIN_ANSI};
use crate::type2::write_integer;
use crate::*;

fn words(values: &[u16]) -> Vec<u8> {
    values.iter().flat_map(|v| v.to_be_bytes()).collect()
}

type Point = (i16, i16, bool);

/// 一个简单字形，坐标都按两个字节写。
fn simple(contours: &[&[Point]], hints: &[u8]) -> Vec<u8> {
    let points: Vec<Point> = contours.concat();
    let side = |f: fn(&Point) -> i16| (points.iter().map(f).min().unwrap(), points.iter().map(f).max().unwrap());
    let ((left, right), (bottom, top)) = (side(|p| p.0), side(|p| p.1));
    let mut out = words(&[contours.len() as u16, left as u16, bottom as u16, right as u16, top as u16]);
    let mut end = 0;
    for contour in contours {
        end += contour.len() as u16;
        out.extend(words(&[end - 1]));
    }
    out.extend(words(&[hints.len() as u16]));
    out.extend(hints);
    out.extend(points.iter().map(|p| u8::from(p.2)));
    let mut at = (0i16, 0i16);
    let steps: Vec<(i16, i16)> = points.iter().map(|p| (p.0 - std::mem::replace(&mut at.0, p.0), p.1 - std::mem::replace(&mut at.1, p.1))).collect();
    out.extend(steps.iter().flat_map(|s| s.0.to_be_bytes()));
    out.extend(steps.iter().flat_map(|s| s.1.to_be_bytes()));
    out.resize(out.len().next_multiple_of(4), 0);
    out
}

const TRIANGLE: &[Point] = &[(100, 0, true), (500, 0, true), (300, 700, true)];
/// 全是控制点的一圈：实点在每两个的中间。
const ROUND: &[Point] = &[(0, 0, false), (400, 0, false), (400, 400, false), (0, 400, false)];

/// 只有一条查找的排版表。
fn layout(feature: &[u8; 4], kind: u16, subtable: &[u8]) -> Vec<u8> {
    let tag = |t: &[u8; 4]| [u16::from_be_bytes([t[0], t[1]]), u16::from_be_bytes([t[2], t[3]])];
    let ([d, e], [f, g]) = (tag(b"DFLT"), tag(feature));
    let mut out = words(&[1, 0, 10, 30, 44]);
    out.extend(words(&[1, d, e, 8, 4, 0, 0, 0xffff, 1, 0]));
    out.extend(words(&[1, f, g, 8, 0, 1, 0]));
    out.extend(words(&[1, 4, kind, 0, 1, 8]));
    out.extend(subtable);
    out
}

/// 字形：0 方框、1 A、2 o、3 组合（A 加半大的 o）、4 空格、5 Ao 连字。
fn truetype() -> Vec<u8> {
    let square: &[Point] = &[(50, 0, true), (450, 0, true), (450, 700, true), (50, 700, true)];
    let composite = words(&[0xffff, 100, 0, 700, 700, 0x0023, 1, 0, 0, 0x000b, 2, 500, 100, 0x2000]);
    let glyphs = [
        simple(&[square], &[]),
        simple(&[TRIANGLE], &[0xb0, 0x01]),
        simple(&[ROUND], &[]),
        composite,
        Vec::new(),
        simple(&[TRIANGLE, &[(600, -2000, true), (700, 3000, true), (5000, 300, false)]], &[]),
    ];
    let mut loca = vec![0u32];
    glyphs.iter().for_each(|g| loca.push(loca.last().unwrap() + g.len() as u32));
    let mut head = vec![0; 54];
    head[1] = 1;
    head[18..20].copy_from_slice(&1000u16.to_be_bytes());
    head[51] = 1;
    let mut hhea = vec![0; 36];
    (hhea[4..6].copy_from_slice(&800i16.to_be_bytes()), hhea[35] = 5);
    let mut maxp = vec![0; 32];
    (maxp[1] = 1, maxp[5] = 6);
    let mut post = vec![0; 32];
    post[1] = 2;
    post.extend(words(&[6, 0, 36, 82, 258, 3, 259]));
    post.extend(b"\x05combo\x03A_o");
    let pairs = [(32, 4), (65, 1), (111, 2), (192, 3), (0x1f600, 5)];
    let name = [words(&[0, 1, 18, 3, 1, 0x409, 1, 8, 0]), "Tiny".encode_utf16().flat_map(u16::to_be_bytes).collect()].concat();
    let ligature = words(&[1, 8, 1, 14, 1, 1, 1, 1, 4, 5, 2, 2]);
    let kerning = words(&[1, 12, 4, 0, 1, 18, 1, 1, 1, 1, 2, -50i16 as u16]);
    let tables: Vec<(Tag, Vec<u8>)> = vec![
        (*b"head", head),
        (*b"hhea", hhea),
        (*b"maxp", maxp),
        (*b"hmtx", words(&[500, 50, 600, 100, 400, 0, 900, 100, 250, 0, 700])),
        (*b"loca", loca.iter().flat_map(|v| v.to_be_bytes()).collect()),
        (*b"glyf", glyphs.concat()),
        (*b"cmap", cmap::write(&pairs, &[(0xfe00, 65, Some(5)), (0xfe00, 111, None)])),
        (*b"name", name),
        (*b"post", post),
        (*b"GSUB", layout(b"liga", 4, &ligature)),
        (*b"GPOS", layout(b"kern", 2, &kerning)),
        (*b"kern", words(&[0, 1, 0, 20, 1, 1, 6, 0, 0, 1, 2, -50i16 as u16])),
        (*b"fpgm", vec![0x2c, 0x2d]),
    ];
    sfnt::write(&[0, 1, 0, 0], tables)
}

/// 数字和操作拼成字形程序。
fn program(parts: &[&[i32]]) -> Vec<u8> {
    let mut out = Vec::new();
    for part in parts {
        let (op, numbers) = part.split_last().unwrap();
        numbers.iter().for_each(|n| write_integer(&mut out, *n));
        if *op > 255 {
            out.push(12);
        }
        out.push(*op as u8);
    }
    out
}

fn index(items: &[Vec<u8>]) -> Vec<u8> {
    if items.is_empty() {
        return vec![0, 0];
    }
    let mut out = words(&[items.len() as u16]);
    out.push(2);
    let mut at = 1;
    out.extend(words(&[at]));
    for item in items {
        at += item.len() as u16;
        out.extend(words(&[at]));
    }
    out.extend(items.concat());
    out
}

/// 字形：0 空、1 A（用到子程序、带提示和宽度）、2 自定的名字 star（一条曲线）。`cid` 时换成 CID 写法，CID 是 0、5、9。
fn bare_cff(cid: bool) -> Vec<u8> {
    let programs = [
        program(&[&[14]]),
        program(&[&[100, 0, 20, 680, 20, 1], &[100, 0, 21], &[-107, 10], &[14]]),
        program(&[&[10, 20, 21], &[10, 20, 30, 40, 50, 60, 8], &[14]]),
    ];
    let private = |base: usize| {
        // 默认宽度 500，名义宽度 600，子程序紧跟在后面
        let mut out = program(&[&[500, 20], &[600, 21]]);
        out.extend([28, 0, out.len() as u8 + 4, 19]);
        let size = out.len();
        out.extend(index(&[program(&[&[400, 6], &[-200, 700, 5], &[11]])]));
        (out, size, base)
    };
    let number = |v: usize| [&[29][..], &(v as u32).to_be_bytes()].concat();
    let mut places = [0usize; 5];
    loop {
        let mut top = if cid { vec![248, 27, 248, 27, 139, 12, 30] } else { Vec::new() };
        let (private, size, _) = private(places[2]);
        for (value, op) in [(places[0], &[15][..]), (places[1], &[17])] {
            top.extend([&number(value), op].concat());
        }
        let own = [number(size), number(places[2]), vec![18]].concat();
        if cid {
            top.extend([number(places[3]), vec![12, 36], number(places[4]), vec![12, 37]].concat());
        } else {
            top.extend(&own);
        }
        let mut out = [vec![1, 0, 4, 2], index(&[b"Tiny".to_vec()]), index(&[top]), index(&[b"star".to_vec()]), vec![0, 0]].concat();
        let mut next = [out.len(); 5];
        out.push(0);
        out.extend(words(&if cid { [5, 9] } else { [34, 391] }));
        next[1] = out.len();
        out.extend(index(&programs));
        next[2] = out.len();
        out.extend(private);
        next[3] = out.len();
        out.extend(if cid { index(&[own]) } else { Vec::new() });
        next[4] = out.len();
        out.extend([0, 0, 0, 0]);
        if next == places {
            return out;
        }
        places = next;
    }
}

/// 裸 CFF 套上 OpenType 的壳。
fn opentype() -> Vec<u8> {
    let source = truetype();
    let font = Font::parse(source, 0).unwrap();
    let mut maxp = vec![0, 0, 0x50, 0, 0, 3];
    maxp.truncate(6);
    let mut hhea = font.table(b"hhea").to_vec();
    hhea[35] = 3;
    let mut tables: Vec<(Tag, Vec<u8>)> = [b"head", b"name", b"cmap"].map(|t| (*t, font.table(t).to_vec())).to_vec();
    tables.extend([(*b"maxp", maxp), (*b"hhea", hhea), (*b"hmtx", words(&[500, 0, 700, 100, 500, 10])), (*b"CFF ", bare_cff(false))]);
    sfnt::write(b"OTTO", tables)
}

fn encrypt(data: &[u8], mut key: u16) -> Vec<u8> {
    [&[0; 4], data]
        .concat()
        .iter()
        .map(|plain| {
            let cipher = plain ^ (key >> 8) as u8;
            key = u16::from(cipher).wrapping_add(key).wrapping_mul(52845).wrapping_add(22719);
            cipher
        })
        .collect()
}

/// 明文和密文两半。字形：A（用子程序）、acute、Aacute（拼的）、flex。
fn type1_parts() -> (Vec<u8>, Vec<u8>) {
    let clear = b"%!PS-AdobeFont-1.0: Tiny\n/FontName /Tiny def /FontMatrix [0.001 0 0 0.001 0 0] readonly def\n\
        /Encoding 256 array 0 1 255 {1 index exch /.notdef put} for dup 8#101 /flex put dup 66 /A put readonly def\ncurrentfile eexec\n";
    let flex: &[&[i32]] = &[
        &[0, 500, 13],
        &[0, 0, 21],
        &[1, 10],
        &[50, 0, 21],
        &[2, 10],
        &[-40, 0, 21],
        &[2, 10],
        &[20, 10, 21],
        &[2, 10],
        &[20, 0, 21],
        &[2, 10],
        &[20, 0, 21],
        &[2, 10],
        &[20, -10, 21],
        &[2, 10],
        &[10, 0, 21],
        &[2, 10],
        &[50, 100, 0, 0, 10],
        &[0, 100, 5],
        &[9],
        &[14],
    ];
    let glyphs: [(&str, Vec<u8>); 5] = [
        (".notdef", program(&[&[0, 250, 13], &[14]])),
        ("A", program(&[&[100, 600, 13], &[0, 21 + 1], &[4, 10], &[9], &[14]])),
        ("acute", program(&[&[20, 300, 13], &[500, 4], &[100, 200, 5], &[-50, 6], &[9], &[14]])),
        ("Aacute", program(&[&[100, 600, 13], &[20, 150, 50, 65, 194, 0x0c06]])),
        ("flex", program(flex)),
    ];
    let subrs = [
        program(&[&[3, 0, 0x0c10], &[0x0c11], &[0x0c11], &[0x0c21], &[11]]),
        program(&[&[0, 1, 0x0c10], &[11]]),
        program(&[&[0, 2, 0x0c10], &[11]]),
        program(&[&[11]]),
        program(&[&[400, 6], &[-200, 700, 5], &[11]]),
    ];
    let mut secret = b"dup /Private 8 dict dup begin /lenIV 4 def /Subrs 5 array\n".to_vec();
    let mut entry = |head: String, code: &[u8], tail: &[u8]| {
        secret.extend(format!("{head} {} RD ", code.len() + 4).as_bytes());
        secret.extend(encrypt(code, 4330));
        secret.extend(tail);
    };
    subrs.iter().enumerate().for_each(|(i, code)| entry(format!("dup {i}"), code, b" NP\n"));
    entry("ND 2 index /CharStrings 5 dict dup begin\n/.notdef".into(), &glyphs[0].1, b" ND\n");
    glyphs[1..].iter().for_each(|(name, code)| entry(format!("/{name}"), code, b" ND\n"));
    secret.extend(b"end end readonly put\n");
    (clear.to_vec(), encrypt(&secret, 55665))
}

fn type1() -> Vec<u8> {
    let (clear, secret) = type1_parts();
    [clear, secret].concat()
}

fn parse(data: Vec<u8>) -> Font {
    Font::parse(data, 0).unwrap()
}

const A_PATH: [Segment; 4] = [Segment::Move(100.0, 0.0), Segment::Line(500.0, 0.0), Segment::Line(300.0, 700.0), Segment::Close];

/// 子集里每个字形的轮廓、步进都和原来一样。
fn assert_same(font: &Font, subset: &Subset) -> Font {
    let small = parse(subset.data.clone());
    assert_eq!(small.glyph_count(), subset.glyphs.len());
    for (new, old) in subset.glyphs.iter().enumerate() {
        if let Some(old) = old {
            assert_eq!(small.outline(new as u16), font.outline(*old), "字形 {old}");
            assert_eq!(small.advance(new as u16), font.advance(*old));
        }
    }
    small
}

#[test]
fn reads_truetype() {
    let font = parse(truetype());
    assert_eq!((font.kind(), font.glyph_count(), font.metrics().units_per_em, font.metrics().ascent), (Kind::TrueType, 6, 1000, 800));
    assert_eq!(font.name(1).as_deref(), Some("Tiny"));
    assert_eq!(font.outline(1).unwrap().segments, A_PATH);
    let round = font.outline(2).unwrap();
    assert_eq!(round.segments[..2], [Segment::Move(0.0, 200.0), Segment::Quad([0.0, 0.0, 200.0, 0.0])]);
    assert_eq!((round.segments.len(), round.bounds()), (6, Some([0.0, 0.0, 400.0, 400.0])));
    // A 原样，o 缩一半再挪 (500, 100)
    let both = font.outline(3).unwrap();
    assert_eq!(both.segments[..4], A_PATH);
    assert_eq!(both.segments[5], Segment::Quad([500.0, 100.0, 600.0, 100.0]));
    assert!(font.outline(4).unwrap().is_empty() && font.outline(6).is_none());
    assert_eq!([1, 4, 5].map(|g| font.advance(g)), [Some(600.0), Some(250.0), Some(250.0)]);
    assert_eq!(['A', 'À', '😀', 'z'].map(|c| font.glyph_for_char(c)), [Some(1), Some(3), Some(5), None]);
    assert_eq!(['A', 'o', ' '].map(|c| font.glyph_for_variant(c, '\u{fe00}')), [Some(5), Some(2), None]);
    assert_eq!([1, 3, 5].map(|g| font.glyph_name(g)), [Some("A"), Some("combo"), Some("A_o")]);
    assert_eq!(font.glyph_for_name("combo"), Some(3));
}

#[test]
fn bounds_follow_the_curve_not_the_control_points() {
    let curve = Outline { segments: vec![Segment::Move(0.0, 0.0), Segment::Cubic([0.0, 100.0, 100.0, 100.0, 100.0, 0.0]), Segment::Close] };
    assert_eq!(curve.bounds(), Some([0.0, 0.0, 100.0, 75.0]));
    let curve = Outline { segments: vec![Segment::Move(0.0, 0.0), Segment::Quad([50.0, 100.0, 100.0, 0.0]), Segment::Close] };
    assert_eq!(curve.bounds(), Some([0.0, 0.0, 100.0, 50.0]));
}

#[test]
fn reads_every_cmap_format() {
    let mut bytes = vec![0; 262];
    (bytes[3] = 6, bytes[6 + 65] = 7);
    // 双字节：高位 0x81 用 1 号小表
    let mut mixed = words(&[2, 0, 0]);
    mixed.extend((0..256).flat_map(|i| if i == 0x81 { [0, 8] } else { [0, 0] }));
    mixed.extend(words(&[65, 1, 0, 10, 0x40, 2, 1, 4, 7, 8, 9]));
    // 两段：一段用差值，一段查字形表
    let segments = words(&[4, 0, 0, 6, 4, 1, 2, 66, 0x101, 0xffff, 0, 65, 0x100, 0xffff, 10, 0, 1, 0, 4, 0, 20, 0]);
    let pair = |v: u32| [(v >> 16) as u16, v as u16];
    let long = |kind: u16, values: &[u32]| [words(&[kind, 0]), values.iter().flat_map(|v| words(&pair(*v))).collect()].concat();
    let trimmed = [long(10, &[0, 0, 0x10000, 2]), words(&[3, 4])].concat();
    let cases: [(u16, Vec<u8>, &[(u32, u16)]); 7] = [
        (0, bytes, &[(65, 7)]),
        (2, mixed, &[(65, 7), (0x8140, 9), (0x8141, 10)]),
        (4, segments, &[(65, 75), (66, 76), (0x100, 20)]),
        (6, words(&[6, 0, 0, 65, 3, 5, 0, 6]), &[(65, 5), (67, 6)]),
        (10, trimmed, &[(0x10000, 3), (0x10001, 4)]),
        (12, long(12, &[0, 0, 2, 65, 66, 1, 0x20000, 0x20000, 9]), &[(65, 1), (66, 2), (0x20000, 9)]),
        (13, long(13, &[0, 0, 1, 65, 67, 1]), &[(65, 1), (66, 1), (67, 1)]),
    ];
    for (format, body, expected) in cases {
        let table = [words(&[0, 1, 3, 1, 0, 12]), body].concat();
        let subtable = cmap::subtables(&table)[0];
        assert_eq!(subtable.format, format);
        assert_eq!(cmap::entries(&table, &subtable), expected, "格式 {format}");
        for (code, glyph) in expected {
            assert_eq!(cmap::lookup(&table, &subtable, *code), Some(*glyph), "格式 {format}");
        }
        assert_eq!(cmap::lookup(&table, &subtable, 0x60), None);
    }
}

#[test]
fn written_cmap_reads_back() {
    // 连着的、散的、差值不一样的都有，还有基本平面以外的
    let mut pairs: Vec<(u32, u16)> = (32..127).map(|c| (c, c as u16 + 7)).collect();
    pairs.extend((0x4e00..0x5200).filter(|c| c % 7 < 4).map(|c| (c, (c * 31 % 5000) as u16 + 1)));
    pairs.extend([(0xfffe, 65535), (0x1f600, 3), (0x1f601, 4)]);
    let table = cmap::write(&pairs, &[]);
    let tables = cmap::subtables(&table);
    assert_eq!(tables.iter().map(|t| t.format).collect::<Vec<_>>(), [4, 12]);
    assert_eq!(cmap::entries(&table, &tables[1]), pairs);
    assert_eq!(cmap::entries(&table, &tables[0]), pairs[..pairs.len() - 2]);
}

#[test]
fn reads_cff() {
    for (cid, kind) in [(false, Kind::Cff), (true, Kind::CffCid)] {
        let font = parse(bare_cff(cid));
        assert_eq!((font.kind(), font.glyph_count(), font.metrics().units_per_em), (kind, 3, 1000));
        assert_eq!(font.outline(1).unwrap().segments, A_PATH);
        assert_eq!(font.outline(2).unwrap().segments[1], Segment::Cubic([20.0, 40.0, 50.0, 80.0, 100.0, 140.0]));
        assert_eq!([1, 2].map(|g| font.advance(g)), [Some(700.0), Some(500.0)]);
        assert_eq!(font.glyph_for_cid(9), if cid { Some(2) } else { None });
    }
    let font = parse(bare_cff(false));
    assert_eq!([1, 2].map(|g| font.glyph_name(g)), [Some("A"), Some("star")]);
    assert_eq!((font.glyph_for_code(65), font.glyph_for_char('A'), font.glyph_for_code(66)), (Some(1), Some(1), None));
}

#[test]
fn reads_type1_in_all_three_wrappings() {
    let (clear, secret) = type1_parts();
    let section = |kind: u8, data: &[u8]| [&[128, kind][..], &(data.len() as u32).to_le_bytes(), data].concat();
    let pfb = [section(1, &clear), section(2, &secret), vec![128, 3]].concat();
    let hex: String = secret.iter().map(|b| format!("{b:02x}")).collect();
    for data in [type1(), pfb, [clear, hex.into_bytes()].concat()] {
        let font = parse(data);
        assert_eq!((font.kind(), font.glyph_count(), font.name(6).as_deref()), (Kind::Type1, 5, Some("Tiny")));
        let letter = font.glyph_for_name("A").unwrap();
        assert_eq!((font.outline(letter).unwrap().segments, font.advance(letter)), (A_PATH.to_vec(), Some(600.0)));
        assert_eq!((font.glyph_for_code(66), font.glyph_for_code(65)), (Some(letter), font.glyph_for_name("flex")));
        // 重音的边距 20，拼的时候写着 20、挪 (150, 50)，字形自己的边距 100
        let accented = font.outline(font.glyph_for_char('Á').unwrap()).unwrap();
        assert_eq!(accented.segments[..4], A_PATH);
        assert_eq!(accented.segments[4], Segment::Move(250.0, 550.0));
        let flex = font.outline(font.glyph_for_name("flex").unwrap()).unwrap();
        assert_eq!(flex.segments[1], Segment::Cubic([10.0, 0.0, 30.0, 10.0, 50.0, 10.0]));
        assert_eq!(flex.segments[2..4], [Segment::Cubic([70.0, 10.0, 90.0, 0.0, 100.0, 0.0]), Segment::Line(100.0, 100.0)]);
    }
}

#[test]
fn names_and_encodings() {
    let unicode = |name| name_to_unicode(name);
    assert_eq!(["A", "eacute", "uni4E2D", "u1F600", "A.alt", "f_i", "Euro"].map(|n| unicode(n).unwrap()), ["A", "é", "中", "😀", "A", "fi", "€"]);
    assert_eq!(unicode("nosuchname"), None);
    assert_eq!(['A', 'é', '中'].map(unicode_to_name), ["A", "eacute", "uni4E2D"]);
    assert_eq!((WIN_ANSI.name(0x80), MAC_ROMAN.name(0x8e), WIN_ANSI.unicode(0xe9)), (Some("Euro"), Some("eacute"), Some('é')));
    assert_eq!(Encoding::from_pdf_name("WinAnsiEncoding").and_then(|e| e.name(65)), Some("A"));
}

#[test]
fn subsets_truetype() {
    let font = parse(truetype());
    let subset = font.subset(&[], &['À', 'z'], &SubsetOptions::default()).unwrap();
    // 组合字形带上了部件
    assert_eq!(subset.glyphs, [Some(0), Some(1), Some(2), Some(3)]);
    let small = assert_same(&font, &subset);
    assert_eq!((small.glyph_for_char('À'), small.glyph_for_char('A')), (Some(3), None));
    for tag in [b"GSUB", b"GPOS", b"kern", b"fpgm"] {
        assert!(small.table(tag).is_empty());
    }
    assert!(!small.table(b"OS/2").is_empty(), "没有的要补上");
    // 指令去掉了；要留时另说
    assert_eq!(read::u16(small.glyf().data(1), 12), Some(0));
    let kept = font.subset(&[1], &[], &SubsetOptions { hints: true, names: true, ..Default::default() }).unwrap();
    let small = assert_same(&font, &kept);
    assert_eq!((small.table(b"fpgm"), small.glyph_name(1)), (&[0x2c, 0x2d][..], Some("A")));
    let sparse = font.subset(&[2], &[], &SubsetOptions { keep_ids: true, ..Default::default() }).unwrap();
    assert_eq!(sparse.glyphs, [Some(0), None, Some(2)]);
    assert_same(&font, &sparse);
}

#[test]
fn layout_keeps_what_can_still_happen() {
    let font = parse(truetype());
    let options = SubsetOptions { layout: true, ..Default::default() };
    // A 和 o 都在，连字也要留，编号跟着改
    let subset = font.subset(&[], &['A', 'o'], &options).unwrap();
    assert_eq!(subset.glyphs, [Some(0), Some(1), Some(2), Some(5)]);
    let small = assert_same(&font, &subset);
    let gsub = small.table(b"GSUB");
    assert!(gsub.ends_with(&words(&[3, 2, 2])) || gsub.windows(6).any(|w| w == words(&[3, 2, 2])), "{gsub:?}");
    assert!(small.table(b"GPOS").windows(4).any(|w| w == words(&[2, -50i16 as u16])));
    assert!(small.table(b"kern").is_empty(), "GPOS 已经有字距");
    // 只有 A：连字凑不出来
    let subset = font.subset(&[], &['A'], &options).unwrap();
    assert_eq!(subset.glyphs, [Some(0), Some(1)]);
    assert!(assert_same(&font, &subset).table(b"GSUB").is_empty());
}

#[test]
fn subsets_cff() {
    for source in [bare_cff(false), bare_cff(true), opentype()] {
        let font = parse(source);
        for bits in 0..8 {
            let flag = |bit: u32| bits >> bit & 1 != 0;
            let options = SubsetOptions { format: Format::Cff, names: flag(0), hints: flag(1), keep_ids: flag(2), layout: false };
            let subset = font.subset(&[2], &[], &options).unwrap();
            let small = assert_same(&font, &subset);
            let last = small.glyph_count() as u16 - 1;
            if options.names {
                assert_eq!((small.glyph_name(last), small.cid_for_glyph(last)), (font.glyph_name(2), Some(if font.kind() == Kind::CffCid { 9 } else { last })));
            } else {
                assert_eq!(small.kind(), Kind::CffCid);
            }
        }
    }
    let font = parse(opentype());
    let subset = font.subset(&[], &['A'], &SubsetOptions::default()).unwrap();
    assert_eq!(assert_same(&font, &subset).glyph_for_char('A'), Some(1));
    assert!(parse(bare_cff(false)).subset(&[1], &[], &SubsetOptions::default()).is_none(), "裸 CFF 没有壳");
    assert!(parse(type1()).subset(&[1], &[], &SubsetOptions::default()).is_none());
}

#[test]
fn woff2_unpacks_to_the_same_font() {
    for source in [truetype(), opentype()] {
        let font = parse(source);
        let glyphs: Vec<u16> = (0..font.glyph_count() as u16).collect();
        for hints in [false, true] {
            let options = SubsetOptions { hints, layout: true, format: Format::Woff2, ..Default::default() };
            let mut packed = font.subset(&glyphs, &['A', 'o'], &options).unwrap();
            assert_eq!(packed.data[..4], *b"wOF2");
            assert_eq!(read::u32(&packed.data, 8), Some(packed.data.len() as u32));
            packed.data = decode_woff2(&packed.data).unwrap();
            let fast = font.subset(&glyphs, &['A', 'o'], &SubsetOptions { format: Format::Woff2Fast, ..options }).unwrap();
            assert_eq!(packed.data, decode_woff2(&fast.data).unwrap());
            let small = assert_same(&font, &packed);
            let plain = font.subset(&glyphs, &['A', 'o'], &SubsetOptions { format: Format::Sfnt, ..options }).unwrap();
            let plain = parse(plain.data);
            for tag in [b"hmtx", b"cmap", b"GSUB", b"GPOS", b"CFF ", b"fpgm", b"OS/2", b"maxp"] {
                assert_eq!(small.table(tag), plain.table(tag));
            }
        }
    }
}

/// 固定种子的随机数。
fn random() -> impl FnMut(usize) -> usize {
    let mut seed = 0x9E37_79B9_7F4A_7C15u64;
    move |below| {
        seed ^= seed << 13;
        seed ^= seed >> 7;
        seed ^= seed << 17;
        (seed >> 11) as usize % below
    }
}

fn texts() -> Vec<Vec<u8>> {
    let mut random = random();
    vec![
        vec![],
        vec![65],
        b"ab".to_vec(),
        b"abcabcabcabcabcabc, ".repeat(300),
        vec![0; 30_000],
        (0..5000).map(|_| random(256) as u8).collect(),
        (0..20_000).map(|_| b"aaaabbcd"[random(8)]).collect(),
        // 前后两半内容不同，会分段
        (0..20_000).map(|i| if i < 10_000 { random(16) as u8 } else { 200 + random(40) as u8 }).collect(),
        (0..9000u64).flat_map(|i| (i * i % 977).to_string().into_bytes()).collect(),
    ]
}

#[test]
fn brotli_round_trips() {
    for text in texts() {
        let packed = compress(&text);
        assert!(packed.len() <= text.len() + 8, "{} 压成 {}", text.len(), packed.len());
        assert_eq!(decompress(&packed, 1 << 20).as_deref(), Some(&text[..]));
        assert!(text.is_empty() || decompress(&packed, text.len() - 1).is_none(), "超过上限要停");
    }
}

#[test]
fn reads_brotli_from_the_reference_encoder() {
    // `brotli` 质量 11、窗口 16 位压出来的
    const PACKED: [u8; 105] = [
        66, 42, 0, 191, 145, 210, 229, 12, 69, 238, 96, 243, 24, 170, 132, 96, 137, 39, 99, 21, 105, 54, 202, 245, 133, 112, 20, 127, 124,
        80, 209, 222, 37, 75, 8, 127, 164, 109, 112, 244, 177, 31, 214, 123, 250, 42, 195, 189, 27, 147, 247, 129, 6, 184, 36, 62, 17, 151,
        122, 221, 236, 239, 172, 86, 59, 251, 55, 175, 20, 78, 244, 37, 23, 64, 19, 220, 147, 227, 59, 110, 230, 106, 250, 109, 61, 236,
        207, 8, 220, 150, 126, 66, 129, 181, 244, 210, 170, 67, 236, 87, 56, 200, 151, 11, 117,
    ];
    let text: String = (0..120).map(|i| format!("{},", i * i % 97)).collect();
    assert_eq!(decompress(&PACKED, 1000).as_deref(), Some(text.as_bytes()));
    // 用到自带词典的读不了
    const WORDS: [u8; 20] = [27, 43, 0, 248, 165, 208, 232, 82, 16, 96, 166, 201, 19, 240, 73, 169, 133, 58, 239, 19];
    assert_eq!(decompress(&WORDS, 1000), None);
}

/// 把能调的都调一遍。
fn exercise(data: Vec<u8>, round: usize) {
    let Some(font) = Font::parse(data, 0) else { return };
    for glyph in (0..font.glyph_count().min(300) as u16).chain([u16::MAX]) {
        let _ = (font.outline(glyph).and_then(|o| o.bounds()), font.advance(glyph), font.vertical_origin(glyph), font.font_matrix(glyph));
        let _ = (font.glyph_name(glyph), font.cid_for_glyph(glyph), font.glyph_for_cid(glyph), font.glyph_for_code(glyph as u8));
    }
    for c in ['A', 'o', '中', '😀'] {
        let _ = (font.glyph_for_char(c), font.glyph_for_variant(c, '\u{fe00}'));
    }
    font.cmaps().iter().for_each(|t| _ = font.cmap_entries(t));
    let _ = (font.metrics(), font.name(1), font.glyph_for_name("A"));
    // 不带优化时压 WOFF2 慢，少做几次
    let format = if round == 3 { Format::Woff2 } else { [Format::Sfnt, Format::Cff][round % 2] };
    let flag = |bit: usize| round >> bit & 1 != 0;
    let options = SubsetOptions { format, layout: !flag(2), hints: flag(3), keep_ids: flag(4), names: flag(5) };
    font.subset(&[1, 3, 5, 700], &['A', 'o', '\u{fe00}'], &options);
}

#[test]
fn broken_fonts_never_panic() {
    let mut random = random();
    for source in [truetype(), opentype(), bare_cff(false), bare_cff(true), type1()] {
        for i in 0..source.len() {
            for value in [0, 0xff, source[i] ^ 1 << random(8)] {
                let mut broken = source.clone();
                broken[i] = value;
                exercise(broken, random(256));
            }
            exercise(source[..i].to_vec(), i);
        }
    }
    // Type 1 的字形程序在两层加密里面：直接改明文
    let (clear, secret) = type1_parts();
    let mut key = 55665u16;
    let plain: Vec<u8> = secret
        .iter()
        .map(|c| {
            let p = c ^ (key >> 8) as u8;
            key = u16::from(*c).wrapping_add(key).wrapping_mul(52845).wrapping_add(22719);
            p
        })
        .collect();
    for _ in 0..1000 {
        let mut broken = plain[4..].to_vec();
        let at = random(broken.len());
        broken[at] = random(256) as u8;
        exercise([clear.clone(), encrypt(&broken, 55665)].concat(), random(256));
    }
}

#[test]
fn broken_layout_tables_never_panic() {
    let mut random = random();
    let source = truetype();
    let font = parse(source.clone());
    for tag in [b"GSUB", b"GPOS", b"kern", b"cmap", b"post", b"name"] {
        let start = font.sfnt.as_ref().unwrap().tables.iter().find(|t| &t.0 == tag).unwrap().1.clone();
        for _ in 0..500 {
            let mut broken = source.clone();
            for _ in 0..1 + random(3) {
                broken[start.start + random(start.len())] = [0, 1, 2, 3, 0xff, random(256) as u8][random(6)];
            }
            exercise(broken, random(256) & !4);
        }
    }
}

#[test]
fn broken_brotli_and_woff2_never_panic() {
    let mut random = random();
    for text in texts().into_iter().filter(|t| t.len() > 100 && t.len() < 25_000) {
        let packed = compress(&text);
        for _ in 0..40 {
            let mut broken = packed.clone();
            let at = random(broken.len().min(400));
            broken[at] ^= 1 << random(8);
            decompress(&broken, 1 << 20);
            decompress(&broken[..at], 1 << 20);
        }
    }
    let options = SubsetOptions { format: Format::Woff2, layout: true, hints: true, ..Default::default() };
    let packed = parse(truetype()).subset(&[1, 2, 3, 4, 5], &['A', 'o'], &options).unwrap().data;
    // 压缩数据后面补 0 到四的倍数，从哪里开始要试
    let end = packed.len() - read::u32(&packed, 20).unwrap() as usize;
    let unpack = |head: usize| Some((head, decompress(&packed[head..], 1 << 20).filter(|b| b.len() > 300)?));
    let (head, body) = (end - 3..=end).find_map(unpack).unwrap();
    for i in 0..4000 {
        // 一半改目录，一半改解开以后的数据再压回去
        let mut broken = packed.clone();
        if i % 200 != 0 {
            broken[random(head)] = random(256) as u8;
        } else {
            let mut body = body.clone();
            body[random(300)] = random(256) as u8;
            let again = compress(&body);
            broken.truncate(head);
            broken[20..24].copy_from_slice(&(again.len() as u32).to_be_bytes());
            broken.extend(again);
        }
        if let Some(font) = decode_woff2(&broken) {
            exercise(font, 0);
        }
    }
}

#[test]
fn stored_brotli_blocks_round_trip() {
    for len in [0, 1, 65536, 65537, 1 << 20, (1 << 20) + 1] {
        let data: Vec<u8> = (0..len).map(|i| i as u8).collect();
        let encoded = crate::brotli::stored(&data);
        assert_eq!(crate::brotli::decompress(&encoded, len + 1).unwrap(), data);
    }
}
