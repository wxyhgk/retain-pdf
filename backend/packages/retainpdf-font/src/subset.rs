//! 子集：只留用到的字形，轮廓和尺寸不变。
use crate::cff_write;
use crate::glyf::{components, components_end, simple_points, HAVE_INSTRUCTIONS};
use crate::layout::{subset_gdef, Budget, GlyphMap, Layout, Set};
use crate::read::{i16, slice, u16};
use crate::{cmap, sfnt, Font, Shape, Tag};

/// 写成什么文件。
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Format {
    /// TrueType 或 OpenType。
    #[default]
    Sfnt,
    /// 网页用的 WOFF2。
    Woff2,
    /// 阅读器的低延迟路径。短字体流用 Brotli 原样块，大字体照常压缩。
    Woff2Fast,
    /// 不带外壳的 CFF，嵌进 PDF 用（只有 CFF 字体能写）。
    Cff,
}

/// 一次子集最多处理多少字节、多少个点。
const MAX_WORK: usize = 1 << 27;

/// 要留什么。默认是最小的一份：没有排版表、没有提示、字形重新编号。
#[derive(Clone, Copy, Debug, Default)]
pub struct SubsetOptions {
    pub format: Format,
    /// 留 `GSUB` / `GPOS` / `GDEF` / `BASE` / `kern` 和竖排的表，替换能换出来的字形一起留。浏览器自己整形时要。
    pub layout: bool,
    /// 留提示（低分辨率屏幕上小字更清楚，文件更大）。
    pub hints: bool,
    /// 字形号不变，没用到的留成空的（PDF 内容流按原来的号引用时用）。
    pub keep_ids: bool,
    /// 留字形名、CID 和自带编码。
    pub names: bool,
}

#[derive(Clone, Debug)]
pub struct Subset {
    pub data: Vec<u8>,
    /// 新字形号对应的旧字形号；`keep_ids` 时没用到的是 `None`。
    pub glyphs: Vec<Option<u16>>,
}

impl Font {
    /// 切子集。`glyphs` 和 `chars` 两样都算；字体里没有的字跳过。0 号字形总是留着。
    /// Type 1、没有轮廓的字体回 `None`；裸 CFF 只能切成 [`Format::Cff`]。
    pub fn subset(&self, glyphs: &[u16], chars: &[char], options: &SubsetOptions) -> Option<Subset> {
        let count = self.glyph_count().min(0xffff);
        let mut set = Set::new();
        set.insert(0);
        glyphs.iter().filter(|g| usize::from(**g) < count).for_each(|g| _ = set.insert(*g));
        let mut chars = chars.to_vec();
        chars.sort_unstable();
        chars.dedup();
        let mut pairs: Vec<(u32, u16)> = Vec::new();
        for ch in &chars {
            pairs.extend(self.glyph_for_char(*ch).filter(|g| usize::from(*g) < count).map(|g| (u32::from(*ch), g)));
        }
        let variants = self.variants(&chars);
        pairs.iter().map(|p| p.1).chain(variants.iter().filter_map(|v| v.2)).for_each(|g| _ = set.insert(g));

        let gsub = Layout::parse(self.table(b"GSUB"), false).filter(|_| options.layout);
        if let Some(gsub) = &gsub {
            gsub.close(&mut set);
        }
        if let Shape::Glyf = self.shape {
            self.close_components(&mut set);
        }
        // 坏的排版表可能换出不存在的字形
        let used: Vec<u16> = set.iter().filter(|g| usize::from(*g) < count).collect();
        let list: Vec<Option<u16>> = if options.keep_ids {
            (0..=*used.last()?).map(|g| set.has(g).then_some(g)).collect()
        } else {
            used.iter().copied().map(Some).collect()
        };
        let mut map = GlyphMap { new: vec![None; count], set: Set::new(), budget: Budget::new(50_000_000) };
        for (new, old) in list.iter().enumerate() {
            if let Some(old) = old {
                map.new[usize::from(*old)] = Some(new as u16);
                map.set.insert(*old);
            }
        }

        let cff = match &self.shape {
            Shape::Cff(cff) => {
                let name = self.name(6).unwrap_or_else(|| "Subset".into());
                let encoding = options.format == Format::Cff;
                let plan = cff_write::Plan { glyphs: &list, hints: options.hints, names: options.names, encoding };
                Some(cff_write::subset(cff, &self.data, &name, &plan)?)
            }
            Shape::Glyf => None,
            _ => return None,
        };
        if options.format == Format::Cff {
            return Some(Subset { data: cff?, glyphs: list });
        }
        self.sfnt.as_ref()?;
        let version: Tag = if cff.is_some() { *b"OTTO" } else { [0, 1, 0, 0] };
        let mut tables: Vec<(Tag, Vec<u8>)> = Vec::new();
        let mut head = self.table(b"head").to_vec();
        match cff {
            Some(cff) => tables.push((*b"CFF ", cff)),
            None => {
                let (glyf, loca, long) = self.subset_glyf(&list, &map, options.hints);
                if head.len() >= 54 {
                    head[50..52].copy_from_slice(&[0, long.into()]);
                }
                tables.extend([(*b"glyf", glyf), (*b"loca", loca)]);
                if options.hints {
                    tables.extend([b"cvt ", b"fpgm", b"prep", b"gasp"].map(|tag| (*tag, self.table(tag).to_vec())));
                }
            }
        }
        tables.push((*b"head", head));
        let mut maxp = self.table(b"maxp").to_vec();
        if maxp.len() >= 6 {
            maxp[4..6].copy_from_slice(&(list.len() as u16).to_be_bytes());
        }
        if maxp.len() >= 32 && !options.hints {
            // 没有指令了，给指令留的各种上限清零（区域数至少是 1）
            maxp[14..28].fill(0);
            maxp[15] = 1;
        }
        tables.push((*b"maxp", maxp));
        for (header, table) in [(b"hhea", b"hmtx"), (b"vhea", b"vmtx")] {
            if header == b"hhea" || options.layout {
                tables.extend(self.subset_metrics(header, table, &list).into_iter().flatten());
            }
        }
        if options.layout {
            tables.push((*b"VORG", self.subset_vorg(&map).unwrap_or_default()));
            tables.push((*b"BASE", self.table(b"BASE").to_vec()));
            tables.push((*b"GSUB", gsub.and_then(|t| t.subset(&map)).unwrap_or_default()));
            let gpos = Layout::parse(self.table(b"GPOS"), true);
            // GPOS 里有字距特性时浏览器不看 kern
            if gpos.as_ref().is_none_or(|t| !t.has_feature(b"kern")) {
                tables.push((*b"kern", self.subset_kern(&map).unwrap_or_default()));
            }
            // 有 GPOS 就留个空壳：整张没了，浏览器会自己估附标的位置，和原来不一样
            let empty = || vec![0, 1, 0, 0, 0, 10, 0, 10, 0, 10, 0, 0];
            tables.push((*b"GPOS", gpos.map_or(Vec::new(), |t| t.subset(&map).unwrap_or_else(empty))));
            tables.push((*b"GDEF", subset_gdef(self.table(b"GDEF"), &map).unwrap_or_default()));
        }
        let mapped: Vec<(u32, u16)> = pairs.iter().filter_map(|(c, g)| Some((*c, map.get(*g)?))).collect();
        let variants: Vec<_> = variants.into_iter().map(|(s, c, g)| (s, c, g.and_then(|g| map.get(g)))).collect();
        tables.push((*b"cmap", cmap::write(&mapped, &variants)));
        let mut os2 = self.table(b"OS/2").to_vec();
        if os2.is_empty() {
            os2 = plain_os2(self.table(b"hhea"));
        }
        if let (Some(first), Some(last), true) = (mapped.first(), mapped.last(), os2.len() >= 68) {
            let edge = |code: u32| (code.min(0xffff) as u16).to_be_bytes();
            os2[64..66].copy_from_slice(&edge(first.0));
            os2[66..68].copy_from_slice(&edge(last.0));
        }
        tables.push((*b"OS/2", os2));
        tables.push((*b"name", self.subset_name()));
        tables.push((*b"post", self.subset_post(&list, options.names)));
        tables.retain(|t| !t.1.is_empty());
        let data = match options.format {
            Format::Woff2 | Format::Woff2Fast => crate::woff2::encode(&version, tables, options.format == Format::Woff2Fast)?,
            _ => sfnt::write(&version, tables),
        };
        Some(Subset { data, glyphs: list })
    }

    /// 要留的异体字：选择符和字符都在 `chars` 里的（选择符，字符，字形）。
    fn variants(&self, chars: &[char]) -> Vec<(u32, u32, Option<u16>)> {
        let Some(table) = self.cmaps().iter().find(|t| t.format == 14) else { return Vec::new() };
        let selectors = chars.iter().filter(|c| matches!(**c, '\u{180b}'..='\u{180f}' | '\u{fe00}'..='\u{fe0f}' | '\u{e0100}'..='\u{e01ef}'));
        let count = self.glyph_count();
        selectors
            .flat_map(|s| chars.iter().map(move |c| (u32::from(*s), u32::from(*c))))
            .filter_map(|(s, c)| Some((s, c, cmap::variant(self.table(b"cmap"), table, c, s)?)))
            .filter(|v| v.2.is_none_or(|g| usize::from(g) < count))
            .collect()
    }

    /// 组合字形用到的部件也要留。
    fn close_components(&self, set: &mut Set) {
        let mut queue: Vec<u16> = set.iter().collect();
        while let Some(glyph) = queue.pop() {
            let data = self.glyf().data(glyph.into());
            if i16(data, 0) >= Some(0) {
                continue;
            }
            let parts = components(data).unwrap_or_default();
            queue.extend(parts.iter().map(|p| p.glyph).filter(|g| usize::from(*g) < self.glyph_count() && set.insert(*g)));
        }
    }

    /// 返回 `glyf`、`loca`、是不是长格式。
    fn subset_glyf(&self, list: &[Option<u16>], map: &GlyphMap, hints: bool) -> (Vec<u8>, Vec<u8>, bool) {
        let mut glyf = Vec::new();
        let mut offsets = vec![0];
        let mut work = 0;
        for glyph in list {
            // 坏字体能让几万个字形都指着同一大块数据：总量到顶就不再收
            if let Some(data) = glyph.filter(|_| work < MAX_WORK).and_then(|g| rewrite_glyph(self.glyf().data(g.into()), map, hints, &mut work)) {
                glyf.extend(data);
                glyf.resize(glyf.len().next_multiple_of(2), 0);
            }
            offsets.push(glyf.len());
        }
        let long = glyf.len() >= 0x20000;
        let loca = offsets.iter().flat_map(|o| if long { (*o as u32).to_be_bytes().to_vec() } else { ((o / 2) as u16).to_be_bytes().to_vec() });
        let loca = loca.collect();
        if glyf.is_empty() {
            // 全是空字形时也得有这张表
            glyf.push(0);
        }
        (glyf, loca, long)
    }

    fn subset_metrics(&self, header: &Tag, table: &Tag, list: &[Option<u16>]) -> Option<[(Tag, Vec<u8>); 2]> {
        let mut head = slice(self.table(header), 0, 36)?.to_vec();
        if head[2..4] != [0x10, 0] {
            // 有的字体版本号写错，浏览器会因此不收整个字体
            head[..4].copy_from_slice(&[0, 1, 0, 0]);
        }
        let data = self.table(table);
        let metrics: Vec<(u16, i16)> = list
            .iter()
            .map(|g| {
                let (advance, bearing) = g.map_or((None, None), |g| sfnt::side_metrics(&head, data, g.into()));
                (advance.unwrap_or(0), bearing.unwrap_or(0))
            })
            .collect();
        // 末尾步进一样的一串只写一次步进
        let last = metrics.last()?.0;
        let long = (metrics.iter().rposition(|m| m.0 != last).map_or(0, |i| i + 1) + 1).min(metrics.len());
        head[34..36].copy_from_slice(&(long as u16).to_be_bytes());
        let mut out = Vec::with_capacity(metrics.len() * 4);
        for (i, (advance, bearing)) in metrics.iter().enumerate() {
            if i < long {
                out.extend_from_slice(&advance.to_be_bytes());
            }
            out.extend_from_slice(&bearing.to_be_bytes());
        }
        Some([(*header, head), (*table, out)])
    }

    fn subset_vorg(&self, map: &GlyphMap) -> Option<Vec<u8>> {
        let table = self.table(b"VORG");
        let default = u16(table, 4)?;
        let rows = (0..usize::from(u16(table, 6)?)).map_while(|i| Some((u16(table, 8 + i * 4)?, u16(table, 10 + i * 4)?)));
        let rows: Vec<[u16; 2]> = rows.filter_map(|(g, y)| Some([map.get(g)?, y])).collect();
        let head = [1, 0, default, rows.len() as u16];
        Some(head.iter().chain(rows.as_flattened()).flat_map(|v| v.to_be_bytes()).collect())
    }

    fn subset_kern(&self, map: &GlyphMap) -> Option<Vec<u8>> {
        let mut pairs: Vec<[u16; 3]> =
            cmap::kern_pairs(self.table(b"kern")).into_iter().filter_map(|(a, b, v)| Some([map.get(a)?, map.get(b)?, v as u16])).collect();
        pairs.sort_unstable();
        pairs.dedup_by_key(|p| [p[0], p[1]]);
        pairs.truncate(10900);
        let count = pairs.len() as u16;
        let power = count.checked_ilog2()? as u16;
        let search = 6 << power;
        let head = [0, 1, 0, 14 + count * 6, 1, count, search, power, count * 6 - search];
        Some(head.iter().chain(pairs.as_flattened()).flat_map(|v| v.to_be_bytes()).collect())
    }

    /// 只留英文的版权、家族、样式、编号、全名、版本、PostScript 名。
    fn subset_name(&self) -> Vec<u8> {
        let records = sfnt::name_records(self.table(b"name"));
        let mut kept: Vec<_> = records.iter().filter(|r| r.0 == 3 && r.2 == 0x409 && r.3 <= 6).collect();
        if kept.is_empty() {
            kept = records.iter().filter(|r| r.3 <= 6).collect();
        }
        kept.truncate(256);
        let mut strings: Vec<u8> = Vec::new();
        let mut out = [0, kept.len() as u16, 6 + 12 * kept.len() as u16].iter().flat_map(|v: &u16| v.to_be_bytes()).collect::<Vec<u8>>();
        for (platform, encoding, language, id, text) in kept.iter().copied() {
            // 常有几条内容一样，共用一份
            let found = strings.windows(text.len().max(1)).position(|w| w == *text);
            let at = found.unwrap_or(strings.len());
            if found.is_none() {
                strings.extend_from_slice(text);
            }
            out.extend([*platform, *encoding, *language, *id, text.len() as u16, at as u16].iter().flat_map(|v| v.to_be_bytes()));
        }
        if kept.is_empty() || strings.len() > 0xffff {
            // 没有名字也得有这张表，浏览器才收
            return vec![0, 0, 0, 0, 0, 6];
        }
        out.extend(strings);
        out
    }

    fn subset_post(&self, list: &[Option<u16>], names: bool) -> Vec<u8> {
        let mut post = self.table(b"post").get(..32).map_or(vec![0; 32], <[u8]>::to_vec);
        // 后面四个数是旧打印机估内存用的
        post[16..32].fill(0);
        let named = names && matches!(self.shape, Shape::Glyf) && !self.names().is_empty();
        post[..4].copy_from_slice(&if named { [0, 2, 0, 0] } else { [0, 3, 0, 0] });
        if named {
            let mac = crate::encoding::mac_glyph_names();
            let mut own = Vec::new();
            let mut count = 258u16;
            post.extend_from_slice(&(list.len() as u16).to_be_bytes());
            for glyph in list {
                let name = glyph.and_then(|g| self.glyph_name(g)).unwrap_or(".notdef");
                let index = mac.iter().position(|n| *n == name).map(|i| i as u16);
                post.extend_from_slice(&index.unwrap_or(count).to_be_bytes());
                if index.is_none() {
                    count += 1;
                    let text: Vec<u8> = name.chars().map(|c| c as u8).take(255).collect();
                    own.push(text.len() as u8);
                    own.extend(text);
                }
            }
            post.extend(own);
        }
        post
    }
}

/// 原来没有 `OS/2` 时补一张：没有它浏览器不收。常规粗细、不限制嵌入，上下高度照 `hhea`。
fn plain_os2(hhea: &[u8]) -> Vec<u8> {
    let mut out = vec![0; 78];
    let height = |at| i16(hhea, at).unwrap_or(0);
    out[4..8].copy_from_slice(&[1, 144, 0, 5]);
    out[63] = 0x40;
    for (at, value) in [(68, height(4)), (70, height(6)), (72, height(8)), (74, height(4)), (76, height(6).saturating_neg())] {
        out[at..at + 2].copy_from_slice(&value.to_be_bytes());
    }
    out
}

/// 一个字形的新数据：部件改号，去掉末尾的填充，可选去掉指令。坏的、空的回 `None`。
fn rewrite_glyph(data: &[u8], map: &GlyphMap, hints: bool, work: &mut usize) -> Option<Vec<u8>> {
    let contours = i16(data, 0)?;
    if contours >= 0 {
        let mut points = Vec::new();
        let (instructions, end) = simple_points(data, contours as usize, &mut points)?;
        *work += end + points.len();
        if contours == 0 {
            return None;
        }
        let body = data.get(instructions.end..end)?;
        if hints {
            return Some(data[..end].to_vec());
        }
        return Some([&data[..instructions.start - 2], &[0, 0], body].concat());
    }
    let parts = components(data)?;
    let mut end = components_end(&parts);
    let mut out = data.get(..end)?.to_vec();
    *work += end;
    let instructions = parts.iter().any(|p| p.flags & HAVE_INSTRUCTIONS != 0);
    for part in &parts {
        out[part.at..part.at + 2].copy_from_slice(&map.get(part.glyph)?.to_be_bytes());
        if !hints {
            let flags = part.flags & !HAVE_INSTRUCTIONS;
            out[part.at - 2..part.at].copy_from_slice(&flags.to_be_bytes());
        }
    }
    if hints && instructions {
        let length = usize::from(u16(data, end)?);
        end += 2 + length;
        out.extend_from_slice(data.get(end - 2 - length..end)?);
    }
    Some(out)
}
