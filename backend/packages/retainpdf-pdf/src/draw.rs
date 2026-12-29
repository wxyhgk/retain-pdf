//! 往页面最上面画色块和字，字体只嵌用到的字。

use std::collections::{BTreeMap, HashMap};

use retainpdf_font::{Font, Format, Kind, SubsetOptions};

use crate::document::Document;
use crate::object::{Dict, Object, Ref};
use crate::place::{invert, view, Stamper};
use crate::text::Rect;
use crate::write::{flate_stream, number};
use crate::{Error, Result};

/// 一段连着画的字。
#[derive(Debug, Clone, PartialEq)]
pub struct Text {
    pub x: f64,
    pub baseline: f64,
    pub size: f64,
    pub text: String,
}

/// 画在一页上的东西，坐标是看到的样子，左上角是原点。先画色块再画字。
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Sheet {
    /// 框和颜色（0–1）。
    pub fills: Vec<(Rect, [f64; 3])>,
    pub texts: Vec<Text>,
    /// 字的颜色，默认黑。
    pub ink: [f64; 3],
}

/// 嵌好的字体：字体对象，每个字在里面是几号。
struct Embedded(Ref, HashMap<char, u16>);

impl Document {
    /// 生成一组透明的空白页，尺寸和次序与待叠加的原页相同。
    pub fn transparent_pages(sizes: &[(f64,f64)]) -> Result<Self> {
        let mut doc=Self::new();
        let Some(Object::Ref(parent))=doc.root()?.get("Pages").cloned() else{return Err(Error::new("missing pages"))};
        let mut kids=Vec::new();
        for &(w,h) in sizes{
            if !w.is_finite()||!h.is_finite()||w<=0.||h<=0.{return Err(Error::new("invalid overlay size"))}
            let page=Dict::new().with("Type",Object::name("Page")).with("Parent",Object::Ref(parent))
                .with("MediaBox",Object::numbers(&[0.,0.,w,h])).with("Resources",Object::Dict(Dict::new()));
            kids.push(Object::Ref(doc.add(Object::Dict(page))));
        }
        let tree=doc.get_mut(parent).and_then(Object::as_dict_mut).ok_or_else(||Error::new("missing page tree"))?;
        tree.set("Count",Object::Int(kids.len() as i64));
        tree.set("Kids",Object::Array(kids));
        Ok(doc)
    }

    /// 每项是第几页、画什么。字体里没有的字跳过。
    pub fn draw(&mut self, sheets: &[(usize, Sheet)], font: &Font) -> Result<()> {
        let pages = self.separate_pages()?;
        let texts = sheets.iter().flat_map(|(_, sheet)| &sheet.texts).flat_map(|text| text.text.chars());
        let mut chars: Vec<char> = texts.collect();
        chars.sort_unstable();
        chars.dedup();
        let embedded = if chars.is_empty() { None } else { Some(self.embed(font, &chars)?) };
        let mut stamper = Stamper::new(self);
        for (index, sheet) in sheets {
            let page = *pages.get(*index).ok_or_else(|| Error::new(format!("no page {index} to draw on ({} pages)", pages.len())))?;
            let seen = view(self, page);
            let mut content = String::new();
            for ([x0, y0, x1, y1], color) in &sheet.fills {
                let color = color.map(number).join(" ");
                let area = [*x0, seen.height - y1, x1 - x0, y1 - y0].map(short).join(" ");
                content.push_str(&format!("{color} rg {area} re f\n"));
            }
            let mut resources = Dict::new();
            if let Some(Embedded(font, codes)) = embedded.as_ref().filter(|_| !sheet.texts.is_empty()) {
                resources.set("Font", Object::Dict(Dict::new().with("F", Object::Ref(*font))));
                // 黑字用灰度的黑，印刷时只用黑墨
                let ink = if sheet.ink == [0.0; 3] { "0 g".to_owned() } else { sheet.ink.map(number).join(" ") + " rg" };
                content.push_str(&format!("BT {ink}\n"));
                for text in &sheet.texts {
                    let codes: String = text.text.chars().filter_map(|c| codes.get(&c)).map(|code| format!("{code:04X}")).collect();
                    content.push_str(&format!("/F {} Tf 1 0 0 1 {} {} Tm <{codes}> Tj\n", short(text.size), short(text.x), short(seen.height - text.baseline)));
                }
                content.push_str("ET\n");
            }
            let form = Dict::new()
                .with("Type", Object::name("XObject"))
                .with("Subtype", Object::name("Form"))
                .with("BBox", Object::numbers(&[0.0, 0.0, seen.width, seen.height]))
                .with("Resources", Object::Dict(resources));
            let form = self.add(Object::Stream(flate_stream(form, content.as_bytes())));
            stamper.stamp(self, page, form, invert(seen.matrix), None);
        }
        Ok(())
    }

    fn embed(&mut self, font: &Font, chars: &[char]) -> Result<Embedded> {
        let is_outline = font.kind() == Kind::TrueType;
        let format = if is_outline { Format::Sfnt } else { Format::Cff };
        let subset = font.subset(&[], chars, &SubsetOptions { format, ..SubsetOptions::default() }).ok_or_else(|| Error::new("这个字体没法嵌进 PDF"))?;
        let place: HashMap<u16, u16> = subset.glyphs.iter().enumerate().filter_map(|(new, old)| Some(((*old)?, new as u16))).collect();
        let codes: HashMap<char, u16> = chars.iter().filter_map(|c| Some((*c, *place.get(&font.glyph_for_char(*c)?)?))).collect();
        let metrics = font.metrics();
        let thousand = |value: f64| (value * 1000.0 / f64::from(metrics.units_per_em)).round();
        let widths = subset.glyphs.iter().map(|old| Object::Real(thousand(old.and_then(|old| font.advance(old)).unwrap_or(0.0))));
        let widths = Object::Array(vec![Object::Int(0), Object::Array(widths.collect())]);

        let name: String = font.name(6).unwrap_or_default().chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').collect();
        let name = Object::name(&format!("RETAIN+{}", if name.is_empty() { "Text" } else { &name }));
        let (key, subtype) = if is_outline { ("FontFile2", None) } else { ("FontFile3", Some("CIDFontType0C")) };
        let mut dict = Dict::new();
        match subtype {
            Some(subtype) => dict.set("Subtype", Object::name(subtype)),
            None => dict.set("Length1", Object::Int(subset.data.len() as i64)),
        }
        let file = self.add(Object::Stream(flate_stream(dict, &subset.data)));
        let (ascent, descent) = (thousand(f64::from(metrics.ascent)), thousand(f64::from(metrics.descent)));
        let descriptor = Dict::new()
            .with("Type", Object::name("FontDescriptor"))
            .with("FontName", name.clone())
            .with("Flags", Object::Int(4))
            .with("FontBBox", Object::numbers(&metrics.bbox.map(|side| thousand(f64::from(side)))))
            .with("ItalicAngle", Object::Int(0))
            .with("Ascent", Object::Real(ascent))
            .with("Descent", Object::Real(descent))
            .with("CapHeight", Object::Real(metrics.cap_height.map_or(ascent, |height| thousand(f64::from(height)))))
            .with("StemV", Object::Int(80))
            .with(key, Object::Ref(file));
        let descriptor = self.add(Object::Dict(descriptor));
        let system = Dict::new().with("Registry", Object::String(b"Adobe".to_vec())).with("Ordering", Object::String(b"Identity".to_vec())).with("Supplement", Object::Int(0));
        let mut inner = Dict::new()
            .with("Type", Object::name("Font"))
            .with("Subtype", Object::name(if is_outline { "CIDFontType2" } else { "CIDFontType0" }))
            .with("BaseFont", name.clone())
            .with("CIDSystemInfo", Object::Dict(system))
            .with("FontDescriptor", Object::Ref(descriptor))
            .with("W", widths);
        if is_outline {
            inner.set("CIDToGIDMap", Object::name("Identity"));
        }
        let inner = self.add(Object::Dict(inner));
        let unicode = self.add(Object::Stream(flate_stream(Dict::new(), to_unicode(&codes).as_bytes())));
        let outer = Dict::new()
            .with("Type", Object::name("Font"))
            .with("Subtype", Object::name("Type0"))
            .with("BaseFont", name)
            .with("Encoding", Object::name("Identity-H"))
            .with("DescendantFonts", Object::Array(vec![Object::Ref(inner)]))
            .with("ToUnicode", Object::Ref(unicode));
        Ok(Embedded(self.add(Object::Dict(outer)), codes))
    }
}

fn short(value: f64) -> String {
    number((value * 1e3).round() / 1e3)
}

/// 搜字、复制要的对照表。两个字用同一个字形的，只记一个。
fn to_unicode(codes: &HashMap<char, u16>) -> String {
    let mut out = String::from("/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapType 2 def\n1 begincodespacerange <0000> <FFFF> endcodespacerange\n");
    let mut by_code: BTreeMap<u16, char> = BTreeMap::new();
    codes.iter().for_each(|(c, code)| _ = by_code.entry(*code).and_modify(|known| *known = (*known).min(*c)).or_insert(*c));
    let rows: Vec<String> = by_code.iter().map(|(code, c)| {
        let text: String = c.encode_utf16(&mut [0; 2]).iter().map(|unit| format!("{unit:04X}")).collect();
        format!("<{code:04X}> <{text}>\n")
    }).collect();
    for rows in rows.chunks(100) {
        out.push_str(&format!("{} beginbfchar\n{}endbfchar\n", rows.len(), rows.concat()));
    }
    out + "endcmap end end\n"
}
