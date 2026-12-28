//! 自己写的字体解析、字形轮廓和子集，零第三方依赖。
//!
//! 入口是 [`Font::parse`]：TrueType、OpenType、TTC、裸 CFF、Type 1 都认。字形号（gid）从 0 数起，
//! 坐标是字体单位，乘 [`Font::font_matrix`] 就是字高为 1 的坐标。输入一律当不可信的：坏字体最多读不出来，不会崩。
#![forbid(unsafe_code)]

pub mod brotli;
mod cff;
mod cff_write;
mod cmap;
pub mod encoding;
mod glyf;
mod layout;
mod outline;
mod read;
mod sfnt;
mod subset;
#[cfg(test)]
mod tests;
mod type1;
mod type2;
mod woff2;

pub use cmap::Subtable;
pub use outline::{apply, multiply, Matrix, Outline, Segment};
pub use sfnt::{face_count, Metrics, Tag};
pub use subset::{Format, Subset, SubsetOptions};
pub use woff2::decode as decode_woff2;

use std::collections::HashMap;
use std::sync::OnceLock;

/// 一个字体。只存整份数据和各部分的位置，字形要用时才解。
#[derive(Debug)]
pub struct Font {
    data: Vec<u8>,
    sfnt: Option<sfnt::Sfnt>,
    shape: Shape,
    cmaps: Vec<Subtable>,
    names: OnceLock<Vec<String>>,
    by_name: OnceLock<HashMap<String, u16>>,
    by_char: OnceLock<HashMap<char, u16>>,
}

#[derive(Debug)]
enum Shape {
    Glyf,
    Cff(cff::Cff),
    Type1(type1::Type1),
    /// 没有认识的轮廓（纯位图字体、CFF2）。
    None,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    TrueType,
    Cff,
    /// 按 CID 选字形的 CFF。
    CffCid,
    Type1,
    Unknown,
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Style {
    pub bold: bool,
    pub italic: bool,
    pub fixed_pitch: bool,
}

impl Style {
    /// Type 1 和裸 CFF 用一个词写粗细。
    fn heavy(weight: &str) -> bool {
        weight == "Bold" || weight == "Black"
    }
}

impl Font {
    /// `face` 是 TTC 里的第几个，别的字体填 0。认不出来是 `None`。
    pub fn parse(data: Vec<u8>, face: u32) -> Option<Self> {
        let (sfnt, shape) = if let Some(sfnt) = sfnt::Sfnt::parse(&data, face) {
            let cff = sfnt.tables.iter().find(|t| &t.0 == b"CFF ").and_then(|t| cff::Cff::parse(&data[..t.1.end], t.1.start));
            let shape = match cff {
                Some(cff) => Shape::Cff(cff),
                None if sfnt.table(&data, b"glyf").is_empty() => Shape::None,
                None => Shape::Glyf,
            };
            (Some(sfnt), shape)
        } else if data.first() == Some(&128) || data.trim_ascii_start().starts_with(b"%!") {
            (None, Shape::Type1(type1::Type1::parse(&data)?))
        } else if let Some(cff) = cff::Cff::parse(&data, 0) {
            (None, Shape::Cff(cff))
        } else {
            (None, Shape::Type1(type1::Type1::parse(&data)?))
        };
        let mut font = Self {
            data,
            sfnt,
            shape,
            cmaps: Vec::new(),
            names: OnceLock::new(),
            by_name: OnceLock::new(),
            by_char: OnceLock::new(),
        };
        font.cmaps = cmap::subtables(font.table(b"cmap"));
        Some(font)
    }

    /// 字体文件自己写的样式（不看名字，名字常常和样式对不上）。
    pub fn style(&self) -> Style {
        match (&self.sfnt, &self.shape) {
            (Some(sfnt), _) => sfnt.style(&self.data),
            (None, Shape::Cff(cff)) => cff.style(&self.data),
            (None, Shape::Type1(font)) => font.style,
            _ => Style::default(),
        }
    }

    pub fn kind(&self) -> Kind {
        match &self.shape {
            Shape::Glyf => Kind::TrueType,
            Shape::Cff(cff) if cff.cid => Kind::CffCid,
            Shape::Cff(_) => Kind::Cff,
            Shape::Type1(_) => Kind::Type1,
            Shape::None => Kind::Unknown,
        }
    }

    /// 一张 sfnt 表的原始数据；没有是空的。
    pub fn table(&self, tag: &Tag) -> &[u8] {
        self.sfnt.as_ref().map_or(&[], |s| s.table(&self.data, tag))
    }

    pub fn glyph_count(&self) -> usize {
        match (&self.shape, &self.sfnt) {
            (Shape::Cff(cff), _) => cff.programs.count,
            (Shape::Type1(font), _) => font.glyphs.len(),
            (_, Some(sfnt)) => sfnt.glyph_count,
            _ => 0,
        }
    }

    /// 整个字体的尺寸。裸 CFF 和 Type 1 没有这些表，只有 `units_per_em` 有意义。
    pub fn metrics(&self) -> Metrics {
        match &self.sfnt {
            Some(sfnt) => sfnt.metrics(&self.data),
            None => Metrics { units_per_em: (1.0 / self.font_matrix(0)[0].abs()).round().clamp(1.0, 65535.0) as u16, weight: 400, ..Metrics::default() },
        }
    }

    /// 字形坐标到「字高为 1」的变换。CID 字体里各个字形可以不一样。
    pub fn font_matrix(&self, glyph: u16) -> Matrix {
        match (&self.shape, &self.sfnt) {
            (Shape::Cff(cff), None) => cff.glyph_matrix(usize::from(glyph)),
            (Shape::Type1(font), _) => font.matrix.unwrap_or(cff::DEFAULT_MATRIX),
            _ => {
                let scale = 1.0 / f64::from(sfnt::units_per_em(self.table(b"head")));
                [scale, 0.0, 0.0, scale, 0.0, 0.0]
            }
        }
    }

    /// 轮廓。没有这个字形、字形坏了是 `None`；空格这类是空的轮廓。
    pub fn outline(&self, glyph: u16) -> Option<Outline> {
        let glyph = usize::from(glyph);
        match &self.shape {
            Shape::Glyf => {
                let mut outline = (glyph < self.glyph_count()).then(|| self.glyf().outline(glyph))??;
                // 轮廓按 hmtx 写的左边距摆，和坐标里的左边对不上时整个平移
                let owner = self.glyf().metrics_owner(glyph);
                let left = read::i16(self.glyf().data(owner), 2).map(f64::from);
                let bearing = sfnt::side_metrics(self.table(b"hhea"), self.table(b"hmtx"), owner).1.map(f64::from);
                if let (Some(left), Some(bearing)) = (left, bearing) {
                    if left != bearing {
                        outline.transform(&[1.0, 0.0, 0.0, 1.0, bearing - left, 0.0]);
                    }
                }
                Some(outline)
            }
            Shape::Cff(cff) => cff.outline(&self.data, glyph).map(|v| v.0),
            Shape::Type1(font) => font.outline(glyph).map(|v| v.0),
            Shape::None => None,
        }
    }

    fn glyf(&self) -> glyf::Glyf<'_> {
        glyf::Glyf { glyf: self.table(b"glyf"), loca: self.table(b"loca"), long: self.sfnt.as_ref().is_some_and(|s| s.long_loca) }
    }

    /// 横排步进，字体单位。
    pub fn advance(&self, glyph: u16) -> Option<f64> {
        let glyph = usize::from(glyph);
        let table = sfnt::side_metrics(self.table(b"hhea"), self.table(b"hmtx"), glyph).0.map(f64::from);
        table.filter(|_| glyph < self.glyph_count()).or_else(|| match &self.shape {
            Shape::Cff(cff) => cff.outline(&self.data, glyph).map(|v| v.1),
            Shape::Type1(font) => font.outline(glyph).map(|v| v.1),
            _ => None,
        })
    }

    /// 竖排步进。没有竖排表是 `None`。
    pub fn vertical_advance(&self, glyph: u16) -> Option<f64> {
        sfnt::side_metrics(self.table(b"vhea"), self.table(b"vmtx"), usize::from(glyph)).0.map(f64::from)
    }

    /// 竖排原点的 y：`VORG` 有就用它，不然是字形顶边加上边距。
    pub fn vertical_origin(&self, glyph: u16) -> Option<f64> {
        if let Some(y) = sfnt::vertical_origin(self.table(b"VORG"), glyph) {
            return Some(f64::from(y));
        }
        let bearing = sfnt::side_metrics(self.table(b"vhea"), self.table(b"vmtx"), usize::from(glyph)).1?;
        Some(self.outline(glyph)?.bounds()?[3] + f64::from(bearing))
    }

    pub fn cmaps(&self) -> &[Subtable] {
        &self.cmaps
    }

    /// 查指定的一张 `cmap` 子表。
    pub fn lookup(&self, table: &Subtable, code: u32) -> Option<u16> {
        cmap::lookup(self.table(b"cmap"), table, code)
    }

    /// 一张 `cmap` 子表的全部（码，字形），按码排好。
    pub fn cmap_entries(&self, table: &Subtable) -> Vec<(u32, u16)> {
        cmap::entries(self.table(b"cmap"), table)
    }

    /// 一个字的字形。有 Unicode 的 `cmap` 查它；符号字体查 F000 起的那段；都没有就按字形名。
    pub fn glyph_for_char(&self, ch: char) -> Option<u16> {
        let code = u32::from(ch);
        if let Some(table) = cmap::best_unicode(&self.cmaps) {
            return self.lookup(&table, code);
        }
        if let Some(table) = self.cmaps.iter().find(|t| cmap::is_symbol(t)) {
            return self.lookup(table, code).or_else(|| self.lookup(table, 0xf000 + code).filter(|_| code < 256));
        }
        let map = self.by_char.get_or_init(|| {
            let mut map = HashMap::new();
            for (glyph, name) in self.names().iter().enumerate() {
                let text = encoding::name_to_unicode(name).unwrap_or_default();
                let mut chars = text.chars();
                if let (Some(ch), None) = (chars.next(), chars.next()) {
                    // 带后缀的（a.alt）让位给不带的
                    if !name.contains('.') {
                        map.insert(ch, glyph as u16);
                    } else {
                        map.entry(ch).or_insert(glyph as u16);
                    }
                }
            }
            map
        });
        map.get(&ch).copied()
    }

    /// 带异体字选择符时的字形。字体没登记这一对是 `None`。
    pub fn glyph_for_variant(&self, ch: char, selector: char) -> Option<u16> {
        let table = self.cmaps.iter().find(|t| t.format == 14)?;
        cmap::variant(self.table(b"cmap"), table, ch.into(), selector.into())?.or_else(|| self.glyph_for_char(ch))
    }

    fn names(&self) -> &[String] {
        self.names.get_or_init(|| match &self.shape {
            Shape::Cff(cff) if !cff.cid => cff.charset.iter().map(|sid| cff.string(&self.data, *sid).unwrap_or_default()).collect(),
            Shape::Type1(font) => font.glyphs.iter().map(|g| g.0.clone()).collect(),
            _ => sfnt::post_names(self.table(b"post"), self.glyph_count()),
        })
    }

    /// 字体里写的字形名；没写是 `None`。
    pub fn glyph_name(&self, glyph: u16) -> Option<&str> {
        self.names().get(usize::from(glyph)).map(|n| &n[..]).filter(|n| !n.is_empty())
    }

    pub fn glyph_for_name(&self, name: &str) -> Option<u16> {
        let map = self.by_name.get_or_init(|| self.names().iter().enumerate().rev().map(|(i, n)| (n.clone(), i as u16)).collect());
        map.get(name).copied().filter(|_| !name.is_empty())
    }

    /// 字体自带编码里一个码的字形（裸 CFF、Type 1）。
    pub fn glyph_for_code(&self, code: u8) -> Option<u16> {
        match &self.shape {
            Shape::Cff(cff) => cff.encoding.get(usize::from(code)).copied().filter(|g| *g != 0),
            Shape::Type1(font) => font.find(font.code_name(code)?).map(|g| g as u16),
            _ => None,
        }
    }

    /// CID 对应的字形。不是 CID 字体时 CID 就是字形号。
    pub fn glyph_for_cid(&self, cid: u16) -> Option<u16> {
        match &self.shape {
            Shape::Cff(cff) if cff.cid => {
                // 子集字体的字形大多按 CID 排好，先二分再挨个找
                let found = cff.charset.binary_search(&cid).ok().or_else(|| cff.charset.iter().position(|c| *c == cid));
                found.map(|g| g as u16)
            }
            _ => Some(cid).filter(|g| usize::from(*g) < self.glyph_count()),
        }
    }

    pub fn cid_for_glyph(&self, glyph: u16) -> Option<u16> {
        match &self.shape {
            Shape::Cff(cff) if cff.cid => cff.charset.get(usize::from(glyph)).copied(),
            _ => Some(glyph).filter(|g| usize::from(*g) < self.glyph_count()),
        }
    }

    /// `name` 表里的一个名字（1 家族、2 样式、4 全名、6 PostScript 名、16 排版家族）。
    /// Type 1 只有 PostScript 名。
    pub fn name(&self, id: u16) -> Option<String> {
        match &self.shape {
            Shape::Type1(font) if id == 6 => Some(font.name.clone()).filter(|n| !n.is_empty()),
            _ => sfnt::name(self.table(b"name"), id),
        }
    }
}
