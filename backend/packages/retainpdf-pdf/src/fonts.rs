//! PDF 里的字体：字符码怎么拆、每个码多宽、是什么字、对应字体文件里的哪个字形。

use std::collections::HashMap;
use std::sync::{Arc, OnceLock};

use retainpdf_font::encoding::{self, Encoding};
use retainpdf_font::{Font, Kind, Matrix, Style};

use crate::cmap::CMap;
use crate::document::Document;
use crate::object::{Dict, Object, Stream};

/// 下沿写得比这还低的当没写。
const LOWEST_DESCENT: f64 = -2.0;

/// 一个字符码解出来的东西。长度都以字高为 1。
#[derive(Debug, Clone, Default)]
pub struct Code {
    pub code: u32,
    /// 占几个字节；单字节的空格（32）要另加词间距。
    pub length: usize,
    pub cid: u32,
    /// 字体文件里的字形号。没有内嵌字体、或字体里没有这个字是 `None`。
    pub glyph: Option<u16>,
    pub text: String,
    /// 横排往右走多少；竖排往上走多少（一般是负的）。
    pub advance: f64,
    /// 竖排时原点相对横排原点的位置。
    pub vertical_origin: (f64, f64),
}

#[derive(Debug)]
pub struct PdfFont {
    /// 去掉子集前缀（`ABCDEF+`）的名字。
    pub name: String,
    pub program: Option<Arc<Font>>,
    pub vertical: bool,
    pub ascent: f64,
    pub descent: f64,
    /// 字体描述里的标志位（2 是等宽、2^1 衬线、2^6 斜体……照规范）。
    pub flags: i64,
    /// 粗体、斜体、等宽。
    pub style: Style,
    pub type3: Option<Type3>,
    codes: Codes,
}

#[derive(Debug)]
pub struct Type3 {
    pub matrix: Matrix,
    pub resources: Option<Dict>,
    /// 字符码 → 画字形的内容流。
    pub glyphs: HashMap<u8, Stream>,
}

#[derive(Debug)]
enum Codes {
    /// 单字节，256 个码先算好。
    Simple(Vec<Code>),
    Composite(Box<Composite>),
}

#[derive(Debug)]
struct Composite {
    encoding: CMap,
    to_unicode: CMap,
    /// 没有 ToUnicode 时从字体自己的 cmap 倒查。
    by_glyph: HashMap<u16, char>,
    widths: HashMap<u32, f64>,
    default_width: f64,
    vertical: HashMap<u32, (f64, f64, f64)>,
    default_vertical: (f64, f64),
    cid_to_glyph: Option<Vec<u8>>,
    program: Option<Arc<Font>>,
}

/// `Helvetica` 等 14 个标准字体没有内嵌时的宽度和上下沿。
struct Standard {
    /// 宽度表里的第几列。
    column: usize,
    ascent: f64,
    descent: f64,
}

fn standard_font(name: &str) -> Option<Standard> {
    let name = name.replace([' ', ','], "-");
    let base = name.split('-').next().unwrap_or("");
    let bold = name.contains("Bold");
    let italic = name.contains("Italic") || name.contains("Oblique");
    let (column, [ascent, descent]) = match (base, bold, italic) {
        ("Helvetica" | "Arial" | "ArialMT", false, false) => (1, [1.075, -0.299]),
        ("Helvetica" | "Arial" | "ArialMT", false, true) => (1, [1.07, -0.284]),
        ("Helvetica" | "Arial" | "ArialMT", true, false) => (2, [1.07, -0.307]),
        ("Helvetica" | "Arial" | "ArialMT", true, true) => (2, [1.073, -0.309]),
        ("Times" | "TimesNewRoman" | "TimesNewRomanPS" | "TimesNewRomanPSMT", false, false) => (3, [1.053, -0.281]),
        ("Times" | "TimesNewRoman" | "TimesNewRomanPS" | "TimesNewRomanPSMT", true, false) => (4, [1.044, -0.341]),
        ("Times" | "TimesNewRoman" | "TimesNewRomanPS" | "TimesNewRomanPSMT", false, true) => (5, [0.951, -0.27]),
        ("Times" | "TimesNewRoman" | "TimesNewRomanPS" | "TimesNewRomanPSMT", true, true) => (6, [0.972, -0.324]),
        ("Courier" | "CourierNew" | "CourierNewPSMT", false, false) => (0, [0.932, -0.317]),
        ("Courier" | "CourierNew" | "CourierNewPSMT", false, true) => (0, [0.92, -0.317]),
        ("Courier" | "CourierNew" | "CourierNewPSMT", true, false) => (0, [1.007, -0.393]),
        ("Courier" | "CourierNew" | "CourierNewPSMT", true, true) => (0, [0.997, -0.393]),
        ("Symbol", ..) => (7, [1.01, -0.293]),
        ("ZapfDingbats", ..) => (8, [0.819, -0.144]),
        _ => return None,
    };
    Some(Standard { column, ascent, descent })
}

impl Standard {
    fn width(&self, code: u8, name: &str) -> f64 {
        static TABLE: OnceLock<HashMap<&str, Vec<f64>>> = OnceLock::new();
        let table = TABLE.get_or_init(|| {
            let lines = include_str!("standard_widths.txt").lines();
            lines
                .filter_map(|line| {
                    let (name, widths) = line.split_once(' ')?;
                    Some((name, widths.split(' ').filter_map(|width| width.parse().ok()).collect()))
                })
                .collect()
        });
        let at = |key: &str, index: usize| table.get(key).and_then(|row| row.get(index)).copied().unwrap_or(0.0);
        match self.column {
            0 => 600.0,
            7 => at("Symbol", usize::from(code).wrapping_sub(32)),
            8 => at("ZapfDingbats", usize::from(code).wrapping_sub(32)),
            column => at(name, column - 1),
        }
    }
}

fn text_of(name: Option<&[u8]>) -> &str {
    name.and_then(|name| std::str::from_utf8(name).ok()).unwrap_or("")
}

impl PdfFont {
    pub(crate) fn load(document: &Document, dict: &Dict) -> Self {
        let subtype = document.lookup(dict, "Subtype").as_name().unwrap_or_default();
        let composite = subtype == b"Type0";
        let descendant = match document.lookup(dict, "DescendantFonts") {
            Object::Array(items) => items.first().and_then(|item| document.resolve(item).as_dict()),
            other => other.as_dict(),
        };
        let holder = descendant.filter(|_| composite).unwrap_or(dict);
        let empty = Dict::new();
        let descriptor = document.lookup(holder, "FontDescriptor").as_dict().unwrap_or(&empty);
        let full_name = text_of(document.lookup(holder, "BaseFont").as_name());
        let name = match full_name.split_once('+') {
            Some((prefix, rest)) if prefix.len() == 6 => rest,
            _ => full_name,
        };
        let program = ["FontFile3", "FontFile2", "FontFile"].iter().find_map(|key| {
            let stream = document.lookup(descriptor, key).as_stream()?;
            Font::parse(document.decode(stream).ok()?.data, 0).map(Arc::new)
        });
        let to_unicode = match document.lookup(dict, "ToUnicode") {
            Object::Stream(stream) => document.decode(stream).map(|d| CMap::parse(&d.data, &|_| None)).unwrap_or_default(),
            _ => CMap::default(),
        };
        let standard = if program.is_none() { standard_font(name) } else { None };
        let (ascent, descent) = vertical_extent(document, descriptor, program.as_deref(), standard.as_ref());
        // 有内嵌字体看字体自己写的，没有才看名字和描述里的标志
        let flags = document.lookup(descriptor, "Flags").as_int().unwrap_or(0);
        let style = program.as_ref().map(|program| program.style()).unwrap_or_else(|| Style {
            bold: name.contains("Bold") || flags & 1 << 18 != 0,
            italic: name.contains("Italic") || name.contains("Oblique") || flags & 1 << 6 != 0,
            fixed_pitch: name.starts_with("Courier") || flags & 1 != 0,
        });
        let mut font = Self {
            name: name.to_string(),
            program: program.clone(),
            vertical: false,
            ascent,
            descent,
            flags,
            style,
            type3: None,
            codes: Codes::Simple(Vec::new()),
        };
        if composite {
            let composite = Composite::load(document, dict, holder, program, to_unicode);
            font.vertical = composite.encoding.vertical;
            font.codes = Codes::Composite(Box::new(composite));
            return font;
        }
        let names = simple_encoding(document, dict, font.flags, program.as_deref(), name);
        let mut scale = 0.001;
        if subtype == b"Type3" {
            let matrix = document.numbers(document.lookup(dict, "FontMatrix")).unwrap_or([0.001, 0.0, 0.0, 0.001, 0.0, 0.0]);
            scale = matrix[0].abs();
            let procedures = document.lookup(dict, "CharProcs").as_dict().unwrap_or(&empty);
            let glyph = |code: usize| {
                let stream = document.lookup(procedures, names[code].as_deref()?).as_stream()?;
                Some((code as u8, stream.clone()))
            };
            if let Some(bbox) = document.numbers::<4>(document.lookup(dict, "FontBBox")) {
                (font.ascent, font.descent) = (bbox[3] * matrix[3], bbox[1] * matrix[3]);
            }
            font.type3 = Some(Type3 {
                matrix,
                resources: document.lookup(dict, "Resources").as_dict().cloned(),
                glyphs: (0..256).filter_map(glyph).collect(),
            });
        }
        let first = document.lookup(dict, "FirstChar").as_int().unwrap_or(0);
        let widths = document.lookup(dict, "Widths").as_array();
        let missing = document.lookup(descriptor, "MissingWidth").as_f64().unwrap_or(0.0);
        let codes = (0..=255u8).map(|code| {
            let name = names[usize::from(code)].as_deref();
            let glyph = program.as_deref().and_then(|font_file| simple_glyph(font_file, code, name, document.lookup(dict, "Encoding"), font.flags));
            let listed = widths.map(|widths| {
                let index = usize::try_from(i64::from(code) - first).ok();
                let value = index.and_then(|index| widths.get(index)).and_then(|width| document.resolve(width).as_f64());
                value.unwrap_or(missing) * scale
            });
            let own = || {
                let (program, glyph) = (program.as_deref()?, glyph?);
                Some(program.advance(glyph)? * program.font_matrix(glyph)[0])
            };
            let advance = listed.or_else(own).or_else(|| Some(standard.as_ref()?.width(code, name.unwrap_or("")) / 1000.0));
            let text = to_unicode.text(u32::from(code)).map(|text| if text == "\u{fffd}" { char::from(code).to_string() } else { text.to_string() });
            let text = text.or_else(|| name_text(name?)).or_else(|| fallback_text(program.as_deref(), glyph));
            Code {
                code: u32::from(code),
                length: 1,
                cid: u32::from(code),
                glyph,
                text: text.unwrap_or_else(|| char::from(code).to_string()),
                advance: advance.unwrap_or(0.0),
                vertical_origin: (0.0, 0.0),
            }
        });
        font.codes = Codes::Simple(codes.collect());
        font
    }

    /// 把要显示的字符串拆成一个个字。
    pub fn decode(&self, bytes: &[u8]) -> Vec<Code> {
        match &self.codes {
            Codes::Simple(codes) => bytes.iter().filter_map(|byte| codes.get(usize::from(*byte)).cloned()).collect(),
            Codes::Composite(composite) => {
                let (mut out, mut at) = (Vec::with_capacity(bytes.len() / 2), 0);
                while at < bytes.len() {
                    let (code, length) = composite.encoding.next_code(&bytes[at..]);
                    out.push(composite.code(code, length));
                    at += length;
                }
                out
            }
        }
    }
}

/// TeX 数学字体用的、不在 Adobe 字形表里的名字。
const MATH_NAMES: &[(&str, char)] = &[
    ("angbracketleft", '\u{27e8}'),
    ("angbracketright", '\u{27e9}'),
    ("arrowbothv", '\u{2195}'),
    ("bardbl", '\u{2225}'),
    ("circlecopyrt", '\u{20dd}'),
    ("circledot", '\u{2299}'),
    ("circlemultiplytext", '\u{2297}'),
    ("circleplustext", '\u{2295}'),
    ("epsilon1", '\u{3f5}'),
    ("greatermuch", '\u{226b}'),
    ("latticetop", '\u{22a4}'),
    ("lessmuch", '\u{226a}'),
    ("logicalnot", '\u{ac}'),
    ("negationslash", '\u{338}'),
    ("owner", '\u{220b}'),
    ("phi1", '\u{3d5}'),
    ("pi1", '\u{3d6}'),
    ("planckover2pi", '\u{210f}'),
    ("planckover2pi1", '\u{210f}'),
    ("precedesequal", '\u{2aaf}'),
    ("prime", '\u{2032}'),
    ("rho1", '\u{3f1}'),
    ("sigma1", '\u{3c2}'),
    ("similarequal", '\u{2243}'),
    ("theta1", '\u{3d1}'),
    ("triangleinv", '\u{25bd}'),
    ("trianglerightsld", '\u{25b6}'),
    ("turnstileleft", '\u{22a2}'),
    ("vector", '\u{20d7}'),
];

/// 字形名对应的文字。
fn name_text(name: &str) -> Option<String> {
    let math = MATH_NAMES.binary_search_by_key(&name, |entry| entry.0).ok().map(|at| MATH_NAMES[at].1.to_string());
    math.or_else(|| encoding::name_to_unicode(name))
}

fn fallback_text(program: Option<&Font>, glyph: Option<u16>) -> Option<String> {
    name_text(program?.glyph_name(glyph?)?)
}

/// 字的上下沿：先看字体描述，没写再看字体文件。
fn vertical_extent(document: &Document, descriptor: &Dict, program: Option<&Font>, standard: Option<&Standard>) -> (f64, f64) {
    let number = |key| document.lookup(descriptor, key).as_f64().unwrap_or(0.0);
    let (ascent, descent) = (number("Ascent") / 1000.0, number("Descent").abs() / -1000.0);
    if ascent > 0.0 && descent > LOWEST_DESCENT {
        return (ascent, descent);
    }
    if let Some(standard) = standard {
        return (standard.ascent, standard.descent);
    }
    if let Some(program) = program.filter(|program| program.kind() == Kind::TrueType) {
        let metrics = program.metrics();
        let em = f64::from(metrics.units_per_em.max(1));
        if metrics.ascent != 0 {
            return (f64::from(metrics.ascent) / em, f64::from(metrics.descent) / em);
        }
    }
    (0.8, -0.2)
}

/// 单字节字体每个码的字形名。
fn simple_encoding(document: &Document, dict: &Dict, flags: i64, program: Option<&Font>, font_name: &str) -> Vec<Option<String>> {
    let encoding = document.lookup(dict, "Encoding");
    let base = match encoding {
        Object::Name(name) => Encoding::from_pdf_name(text_of(Some(name))),
        Object::Dict(dict) => Encoding::from_pdf_name(text_of(document.lookup(dict, "BaseEncoding").as_name())),
        _ => None,
    };
    let symbolic = flags & 4 != 0;
    let built_in = program.filter(|program| matches!(program.kind(), Kind::Cff | Kind::Type1));
    let mut names: Vec<Option<String>> = (0..=255u8)
        .map(|code| {
            if let Some(base) = base {
                return base.name(code).map(str::to_string);
            }
            if let Some(program) = built_in {
                return program.glyph_for_code(code).and_then(|glyph| program.glyph_name(glyph)).map(str::to_string);
            }
            let implied = match font_name {
                "Symbol" => encoding::SYMBOL,
                "ZapfDingbats" => encoding::ZAPF_DINGBATS,
                _ if program.is_some() && symbolic => return None,
                _ => encoding::STANDARD,
            };
            implied.name(code).map(str::to_string)
        })
        .collect();
    if let Some(differences) = encoding.as_dict().and_then(|dict| document.lookup(dict, "Differences").as_array()) {
        let mut code = 0;
        for item in differences {
            match document.resolve(item) {
                Object::Name(name) => {
                    if let Some(slot) = names.get_mut(code) {
                        *slot = Some(String::from_utf8_lossy(name).into_owned());
                    }
                    code += 1;
                }
                other => code = other.as_int().and_then(|code| usize::try_from(code).ok()).unwrap_or(code),
            }
        }
    }
    names
}

/// 单字节字体的一个码画哪个字形。
fn simple_glyph(program: &Font, code: u8, name: Option<&str>, encoding: &Object, flags: i64) -> Option<u16> {
    if program.kind() != Kind::TrueType {
        let by_name = name.and_then(|name| program.glyph_for_name(name));
        return by_name.or_else(|| program.glyph_for_code(code)).or_else(|| glyph_by_text(program, name?));
    }
    let table = |platform, encoding| program.cmaps().iter().find(|t| (t.platform, t.encoding) == (platform, encoding));
    let present = |glyph: &u16| *glyph != 0;
    // 有编码、又不是符号字体：字形名换成文字查 Unicode 表
    if !encoding.is_null() && flags & 4 == 0 || table(3, 0).is_none() && table(1, 0).is_none() {
        if let Some(glyph) = name.and_then(|name| glyph_by_text(program, name)).filter(present) {
            return Some(glyph);
        }
        if let Some(glyph) = name.and_then(|name| program.glyph_for_name(name)).filter(present) {
            return Some(glyph);
        }
    }
    let code = u32::from(code);
    let symbol = table(3, 0).and_then(|table| [0xf000, 0, 0xf100, 0xf200].iter().find_map(|base| program.lookup(table, base + code).filter(present)));
    let glyph = symbol.or_else(|| program.lookup(table(1, 0)?, code).filter(present));
    glyph.or_else(|| name.and_then(|name| glyph_by_text(program, name)))
}

fn glyph_by_text(program: &Font, name: &str) -> Option<u16> {
    program.glyph_for_char(encoding::name_to_unicode(name)?.chars().next()?)
}

impl Composite {
    fn load(document: &Document, dict: &Dict, holder: &Dict, program: Option<Arc<Font>>, to_unicode: CMap) -> Self {
        let named = |name: &str| match name {
            "Identity-V" => Some(CMap::identity(true)),
            "Identity-H" => Some(CMap::identity(false)),
            // 预定义的中日韩编码表还没有：先当两个字节一个字
            _ => Some(CMap::identity(name.ends_with("-V"))),
        };
        let encoding = match document.lookup(dict, "Encoding") {
            Object::Stream(stream) => document.decode(stream).map(|data| CMap::parse(&data.data, &named)).unwrap_or_default(),
            other => named(text_of(other.as_name())).unwrap_or_default(),
        };
        let number = |object: &Object| document.resolve(object).as_f64().unwrap_or(0.0);
        let mut widths = HashMap::new();
        read_cid_table(document, document.lookup(holder, "W"), 1, &mut |cid, values| {
            widths.insert(cid, values[0]);
        });
        let mut vertical = HashMap::new();
        read_cid_table(document, document.lookup(holder, "W2"), 3, &mut |cid, values| {
            vertical.insert(cid, (values[0], values[1], values[2]));
        });
        let default_vertical = match document.lookup(holder, "DW2").as_array() {
            Some([y, w, ..]) => (number(y), number(w)),
            _ => (880.0, -1000.0),
        };
        let cid_to_glyph = match document.lookup(holder, "CIDToGIDMap") {
            Object::Stream(stream) => document.decode(stream).ok().map(|decoded| decoded.data),
            _ => None,
        };
        let mut by_glyph = HashMap::new();
        if let Some(program) = program.as_deref().filter(|_| !to_unicode.has_text()) {
            for table in program.cmaps().iter().filter(|table| table.is_unicode()) {
                for (code, glyph) in program.cmap_entries(table) {
                    if let Some(ch) = char::from_u32(code) {
                        by_glyph.entry(glyph).or_insert(ch);
                    }
                }
            }
        }
        Self {
            encoding,
            to_unicode,
            by_glyph,
            widths,
            default_width: document.lookup(holder, "DW").as_f64().unwrap_or(1000.0),
            vertical,
            default_vertical,
            cid_to_glyph,
            program,
        }
    }

    fn code(&self, code: u32, length: usize) -> Code {
        let cid = self.encoding.cid(code, length);
        let glyph = self.program.as_deref().and_then(|program| match &self.cid_to_glyph {
            Some(map) => {
                let at = cid as usize * 2;
                map.get(at..at + 2).map(|pair| u16::from_be_bytes([pair[0], pair[1]]))
            }
            None if program.kind() == Kind::CffCid => program.glyph_for_cid(u16::try_from(cid).ok()?),
            None => u16::try_from(cid).ok(),
        });
        let text = self.to_unicode.text(code).map(str::to_string);
        let text = text.or_else(|| Some(self.by_glyph.get(&glyph?)?.to_string()));
        let width = self.widths.get(&cid).copied().unwrap_or(self.default_width) / 1000.0;
        let mut found = Code { code, length, cid, glyph, text: text.unwrap_or_default(), advance: width, vertical_origin: (0.0, 0.0) };
        if self.encoding.vertical {
            let (advance, x, y) =
                self.vertical.get(&cid).copied().unwrap_or((self.default_vertical.1, width * 500.0, self.default_vertical.0));
            found.advance = advance / 1000.0;
            found.vertical_origin = (x / 1000.0, y / 1000.0);
        }
        found
    }
}

/// `W`、`W2`：`c [v…]` 或 `起 止 v…`，每个 CID `size` 个数。
fn read_cid_table(document: &Document, table: &Object, size: usize, add: &mut impl FnMut(u32, &[f64])) {
    let items = table.as_array().unwrap_or_default();
    let mut at = 0;
    while at + 1 < items.len() {
        let Some(first) = document.resolve(&items[at]).as_int().and_then(|cid| u32::try_from(cid).ok()) else {
            at += 1;
            continue;
        };
        if let Some(values) = document.resolve(&items[at + 1]).as_array() {
            let values: Vec<f64> = values.iter().map(|value| document.resolve(value).as_f64().unwrap_or(0.0)).collect();
            for (cid, values) in (first..).zip(values.chunks_exact(size)) {
                add(cid, values);
            }
            at += 2;
        } else {
            let last = document.resolve(&items[at + 1]).as_int().unwrap_or(0).clamp(0, 0xffff) as u32;
            let Some(values) = items.get(at + 2..at + 2 + size) else { break };
            let values: Vec<f64> = values.iter().map(|value| document.resolve(value).as_f64().unwrap_or(0.0)).collect();
            for cid in first..=last {
                add(cid, &values);
            }
            at += 2 + size;
        }
    }
}
