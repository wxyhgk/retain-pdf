//! 符号字典（T.88 6.5）和文本区域（6.4）。
use super::*;

/// 一个符号字典段解出来的东西。
pub(crate) struct Symbols {
    pub list: Vec<Rc<Bitmap>>,
    /// 留给下一个字典接着用的上下文：通用的和细化的。
    contexts: Option<(Vec<u8>, Vec<u8>)>,
}

/// 要读的整数的种类。算术编码时各有各的上下文，哈夫曼编码时各有各的表；最后两种只在哈夫曼编码时有。
#[derive(Clone, Copy)]
enum Int {
    DeltaHeight,
    DeltaWidth,
    Export,
    Aggregate,
    DeltaT,
    FirstS,
    DeltaS,
    CurrentT,
    Refined,
    RefineWidth,
    RefineHeight,
    RefineX,
    RefineY,
    BitmapSize,
    RefineSize,
}

/// 一次解码最多这么多符号。
const MAX_SYMBOLS: usize = 1 << 20;

/// 两种编码方式合在一起，上面的解码步骤就只写一遍。
struct Coder<'a> {
    huffman: bool,
    bits: Bits<'a>,
    tables: [Option<Rc<Table>>; 15],
    symbol_codes: Option<Table>,
    mq: Mq<'a>,
    integers: Vec<[u8; 512]>,
    ids: Vec<u8>,
    id_bits: u32,
    refine: Vec<u8>,
    fuel: &'a Fuel,
}

struct Text {
    count: usize,
    strip_bits: u32,
    corner: usize,
    transposed: bool,
    op: u8,
    offset: i64,
    refine: bool,
    template: usize,
    at: Vec<At>,
}

impl<'a> Coder<'a> {
    fn new(data: &'a [u8], huffman: bool, symbols: usize, fuel: &'a Fuel) -> Result<Self> {
        if symbols > MAX_SYMBOLS {
            return Err(Error::TooLarge);
        }
        let id_bits = usize::BITS - symbols.saturating_sub(1).leading_zeros();
        Ok(Self {
            huffman,
            bits: Bits { data, pos: 0 },
            tables: Default::default(),
            symbol_codes: None,
            mq: Mq::new(if huffman { &[] } else { data }),
            integers: vec![[0; 512]; 13],
            ids: vec![0; 1 << id_bits],
            id_bits: if huffman { id_bits.max(1) } else { id_bits },
            refine: vec![0; REFINE_CONTEXTS],
            fuel,
        })
    }

    fn table(&mut self, kind: Int, table: Rc<Table>) {
        self.tables[kind as usize] = Some(table);
    }

    /// 读一个整数；`None` 是带外值。
    fn int(&mut self, kind: Int) -> Result<Option<i32>> {
        self.fuel.burn(16)?;
        if self.huffman {
            return self.tables[kind as usize].as_ref().ok_or(Error::Invalid("JBIG2 缺哈夫曼表"))?.read(&mut self.bits);
        }
        if self.mq.exhausted() {
            return Err(Error::Truncated);
        }
        // T.88 附录 A.2。
        let contexts = &mut self.integers[kind as usize];
        let mq = &mut self.mq;
        let mut previous = 1usize;
        let mut read = |count: u32| {
            (0..count).fold(0u32, |value, _| {
                let bit = mq.bit(&mut contexts[previous]);
                previous = previous << 1 | bit as usize;
                if previous >= 512 {
                    previous = previous & 511 | 256;
                }
                value << 1 | bit
            })
        };
        let negative = read(1) == 1;
        const RANGES: [(u32, u32); 6] = [(2, 0), (4, 4), (6, 20), (8, 84), (12, 340), (32, 4436)];
        let range = (0..5).find(|_| read(1) == 0).unwrap_or(5);
        let value = read(RANGES[range].0).wrapping_add(RANGES[range].1) as i32;
        Ok(match (negative, value) {
            (true, 0) => None,
            (true, value) => Some(value.wrapping_neg()),
            (false, value) => Some(value),
        })
    }

    /// 读一个不该是带外值的整数。
    fn number(&mut self, kind: Int) -> Result<i64> {
        self.int(kind)?.map(i64::from).ok_or(Error::Invalid("JBIG2 数值"))
    }

    fn size(&mut self, kind: Int) -> Result<usize> {
        usize::try_from(self.number(kind)?).map_err(|_| Error::Invalid("JBIG2 数值"))
    }

    fn symbol_id(&mut self) -> Result<usize> {
        if self.huffman {
            return match &self.symbol_codes {
                Some(table) => Ok(table.read(&mut self.bits)?.unwrap_or(0) as usize),
                None => Ok(self.bits.take(self.id_bits)? as usize),
            };
        }
        let mut previous = 1;
        for _ in 0..self.id_bits {
            previous = previous << 1 | self.mq.bit(&mut self.ids[previous]) as usize;
        }
        Ok(previous - (1 << self.id_bits))
    }

    /// 照着 `base` 细化出一个新符号。
    #[allow(clippy::too_many_arguments)]
    fn refined(&mut self, base: &Bitmap, width: i64, height: i64, dx: i64, dy: i64, template: usize, at: &[At]) -> Result<Bitmap> {
        let side = |v: i64| usize::try_from(v).map_err(|_| Error::Invalid("JBIG2 符号尺寸"));
        let (width, height) = (side(width)?, side(height)?);
        let spec = Refine { width, height, template, typical: false, at, reference: base, dx, dy };
        if !self.huffman {
            return spec.decode(&mut self.mq, &mut self.refine, self.fuel);
        }
        let size = self.size(Int::RefineSize)?;
        let mut mq = Mq::new(self.bits.bytes(size)?);
        spec.decode(&mut mq, &mut self.refine, self.fuel)
    }

    /// 文本区域：把符号一个个贴到 `out` 上。
    fn text(&mut self, text: &Text, symbols: &[Rc<Bitmap>], out: &mut Bitmap) -> Result<()> {
        let mut strip = -(self.number(Int::DeltaT)? << text.strip_bits);
        let (mut first, mut done) = (0, 0);
        while done < text.count {
            strip += self.number(Int::DeltaT)? << text.strip_bits;
            first += self.number(Int::FirstS)?;
            let mut s = first;
            loop {
                let mut t = strip;
                if text.strip_bits > 0 {
                    t += if self.huffman { i64::from(self.bits.take(text.strip_bits)?) } else { self.number(Int::CurrentT)? };
                }
                let id = self.symbol_id()?;
                let mut symbol = symbols.get(id).ok_or(Error::Invalid("JBIG2 符号编号"))?.clone();
                let refine = text.refine
                    && if self.huffman { self.bits.take(1)? == 1 } else { self.number(Int::Refined)? != 0 };
                if refine {
                    let dw = self.number(Int::RefineWidth)?;
                    let dh = self.number(Int::RefineHeight)?;
                    let dx = self.number(Int::RefineX)? + (dw >> 1);
                    let dy = self.number(Int::RefineY)? + (dh >> 1);
                    let (width, height) = (symbol.width as i64 + dw, symbol.height as i64 + dh);
                    symbol = Rc::new(self.refined(&symbol, width, height, dx, dy, text.template, &text.at)?);
                }
                // 参考角：0 左下，1 左上，2 右下，3 右上。s 沿行走，转置时行是竖的。
                let (width, height) = (symbol.width as i64 - 1, symbol.height as i64 - 1);
                let (right, bottom) = (text.corner >= 2, text.corner % 2 == 0);
                let (advance, before) = if text.transposed { (height, bottom) } else { (width, right) };
                if before {
                    s += advance;
                }
                let (x, y) = if text.transposed { (t, s) } else { (s, t) };
                let (x, y) = (if right { x - width } else { x }, if bottom { y - height } else { y });
                out.compose(&symbol, x, y, text.op, self.fuel)?;
                if !before {
                    s += advance;
                }
                done += 1;
                // 最后一个后面也有带外值，要读掉；有的文件就在这里断了，不算错。
                let gap = self.int(Int::DeltaS);
                match if done < text.count { gap? } else { None } {
                    Some(gap) => s += i64::from(gap) + text.offset,
                    None => break,
                }
            }
        }
        Ok(())
    }
}

impl Decoder {
    pub(super) fn symbol_dictionary(&self, segment: &Segment<'_>, mut fields: Fields<'_>) -> Result<Symbols> {
        let flags = fields.uint(2)?;
        let (huffman, aggregate) = (flags & 1 == 1, flags & 2 != 0);
        let (template, refine_template) = (flags >> 10 & 3, flags >> 12 & 1);
        let at = if huffman { Vec::new() } else { fields.at(at_count(template))? };
        let refine_at = if aggregate { fields.at(if refine_template == 0 { 2 } else { 0 })? } else { Vec::new() };
        let (exported, fresh) = (fields.uint(4)?, fields.uint(4)?);
        let mut list: Vec<Rc<Bitmap>> = self.symbols(segment).flat_map(|s| s.list.iter().cloned()).collect();
        let inherited = list.len();
        let total = inherited + fresh;

        let mut coder = Coder::new(fields.0, huffman, total, &self.fuel)?;
        let mut contexts = vec![0; if huffman { 0 } else { GENERIC_CONTEXTS }];
        if flags & 0x100 != 0 {
            let last = self.symbols(segment).last().and_then(|s| s.contexts.as_ref());
            let (generic, refine) = last.ok_or(Error::Invalid("JBIG2 没有可接着用的上下文"))?;
            contexts.clone_from(generic);
            coder.refine.clone_from(refine);
            contexts.resize(if huffman { 0 } else { GENERIC_CONTEXTS }, 0);
        }
        if huffman {
            let mut custom = self.tables(segment);
            let mut pick = |choice: usize, standard: &[usize]| match standard.get(choice) {
                Some(number) => Ok(Rc::new(Table::standard(*number))),
                None => custom.next().ok_or(Error::Invalid("JBIG2 缺哈夫曼表")),
            };
            coder.table(Int::DeltaHeight, pick(flags >> 2 & 3, &[4, 5])?);
            coder.table(Int::DeltaWidth, pick(flags >> 4 & 3, &[2, 3])?);
            coder.table(Int::BitmapSize, pick(flags >> 6 & 1, &[1])?);
            coder.table(Int::Aggregate, pick(flags >> 7 & 1, &[1])?);
            coder.table(Int::Export, pick(0, &[1])?);
            if aggregate {
                use Int::*;
                let fixed = [(FirstS, 6), (DeltaS, 8), (DeltaT, 11), (RefineWidth, 15), (RefineHeight, 15), (RefineX, 15), (RefineY, 15), (RefineSize, 1)];
                for (kind, number) in fixed {
                    coder.table(kind, pick(0, &[number])?);
                }
            }
        }

        let (mut height, mut widths) = (0i64, Vec::new());
        while list.len() < total {
            height += coder.number(Int::DeltaHeight)?;
            let rows = usize::try_from(height).map_err(|_| Error::Invalid("JBIG2 符号尺寸"))?;
            let mut width = 0i64;
            widths.clear();
            while let Some(delta) = coder.int(Int::DeltaWidth)? {
                if list.len() + widths.len() >= total {
                    return Err(Error::Invalid("JBIG2 符号太多"));
                }
                width += i64::from(delta);
                let columns = usize::try_from(width).map_err(|_| Error::Invalid("JBIG2 符号尺寸"))?;
                if huffman && !aggregate {
                    widths.push(columns);
                    continue;
                }
                let symbol = if !aggregate {
                    let spec = Generic { width: columns, height: rows, template, typical: false, at: &at, skip: None };
                    spec.decode(&mut coder.mq, &mut contexts, &self.fuel)?
                } else {
                    let count = coder.size(Int::Aggregate)?;
                    if count == 1 {
                        let id = coder.symbol_id()?;
                        let (dx, dy) = (coder.number(Int::RefineX)?, coder.number(Int::RefineY)?);
                        let base = list.get(id).ok_or(Error::Invalid("JBIG2 符号编号"))?.clone();
                        coder.refined(&base, width, height, dx, dy, refine_template, &refine_at)?
                    } else {
                        let text = Text {
                            count,
                            strip_bits: 0,
                            corner: 1,
                            transposed: false,
                            op: 0,
                            offset: 0,
                            refine: true,
                            template: refine_template,
                            at: refine_at.clone(),
                        };
                        let mut symbol = Bitmap::maybe_empty(columns, rows)?;
                        coder.text(&text, &list, &mut symbol)?;
                        symbol
                    }
                };
                list.push(Rc::new(symbol));
            }
            if !widths.is_empty() {
                // 同一高度的符号横着排成一条，一起压。
                let all = widths.iter().fold(0usize, |sum, w| sum.saturating_add(*w));
                let size = coder.size(Int::BitmapSize)?;
                self.fuel.burn(all.saturating_mul(rows) / 8)?;
                let strip = if size == 0 {
                    let mut strip = Bitmap::maybe_empty(all, rows)?;
                    let raw = coder.bits.bytes(strip.data.len())?;
                    strip.data.copy_from_slice(raw);
                    strip
                } else {
                    fax::decode_mmr(coder.bits.bytes(size)?, all, rows)?.0
                };
                let mut x = 0;
                for width in &widths {
                    list.push(Rc::new(strip.slice(x, *width, &self.fuel)?));
                    x += width;
                }
            }
        }

        // 哪些符号导出：不导、导、不导……交替的游程。
        let (mut kept, mut at, mut keep, mut idle) = (Vec::new(), 0, false, 0);
        while at < total {
            let run = coder.size(Int::Export)?;
            idle = if run == 0 { idle + 1 } else { 0 };
            if run > total - at || idle > 4 {
                return Err(Error::Invalid("JBIG2 导出标志"));
            }
            if keep {
                kept.extend_from_slice(&list[at..at + run]);
            }
            at += run;
            keep = !keep;
        }
        if kept.len() != exported {
            return Err(Error::Invalid("JBIG2 导出数量"));
        }
        let contexts = (flags & 0x200 != 0).then(|| (contexts, std::mem::take(&mut coder.refine)));
        Ok(Symbols { list: kept, contexts })
    }

    /// 中途出错时，第一个值是已经贴好的部分。
    pub(super) fn text_region(&self, segment: &Segment<'_>, region: &Region, mut fields: Fields<'_>) -> Result<(Bitmap, Result<()>)> {
        let flags = fields.uint(2)?;
        let (huffman, refine, template) = (flags & 1 == 1, flags & 2 != 0, flags >> 15);
        let choices = if huffman { fields.uint(2)? } else { 0 };
        let at = if refine { fields.at(if template == 0 { 2 } else { 0 })? } else { Vec::new() };
        let count = fields.uint(4)?;
        let symbols: Vec<Rc<Bitmap>> = self.symbols(segment).flat_map(|s| s.list.iter().cloned()).collect();
        let mut coder = Coder::new(fields.0, huffman, symbols.len(), &self.fuel)?;
        if huffman {
            use Int::*;
            let mut custom = self.tables(segment);
            let slots: [(Int, usize, &[usize]); 8] = [
                (FirstS, 0, &[6, 7]),
                (DeltaS, 2, &[8, 9, 10]),
                (DeltaT, 4, &[11, 12, 13]),
                (RefineWidth, 6, &[14, 15]),
                (RefineHeight, 8, &[14, 15]),
                (RefineX, 10, &[14, 15]),
                (RefineY, 12, &[14, 15]),
                (RefineSize, 14, &[1]),
            ];
            for (kind, shift, standard) in slots {
                let table = match standard.get(choices >> shift & 3) {
                    Some(number) => Rc::new(Table::standard(*number)),
                    None => custom.next().ok_or(Error::Invalid("JBIG2 缺哈夫曼表"))?,
                };
                coder.table(kind, table);
            }
            coder.symbol_codes = Some(symbol_codes(&mut coder.bits, symbols.len())?);
        }
        let text = Text {
            count,
            strip_bits: (flags >> 2 & 3) as u32,
            corner: flags >> 4 & 3,
            transposed: flags & 0x40 != 0,
            op: (flags >> 7 & 3) as u8,
            offset: ((flags >> 10 & 31) as i64 ^ 16) - 16,
            refine,
            template,
            at,
        };
        let mut out = Bitmap::new(region.width, region.height)?;
        if flags & 0x200 != 0 {
            out.data.fill(0xff);
        }
        let result = coder.text(&text, &symbols, &mut out);
        Ok((out, result))
    }
}

/// 文本区域开头的符号编号码表：码长本身也用游程和哈夫曼压过（T.88 7.4.3.1.7）。
fn symbol_codes(bits: &mut Bits<'_>, count: usize) -> Result<Table> {
    let mut lengths = [0u8; 35];
    for length in &mut lengths {
        *length = bits.take(4)? as u8;
    }
    let runs = Table::from_lengths(&lengths);
    let mut lengths: Vec<u8> = Vec::with_capacity(count);
    while lengths.len() < count {
        let code = runs.read(bits)?.unwrap_or(0) as u8;
        let (value, repeat) = match code {
            32 => (*lengths.last().ok_or(Error::Invalid("JBIG2 符号码长"))?, bits.take(2)? + 3),
            33 => (0, bits.take(3)? + 3),
            34 => (0, bits.take(7)? + 11),
            _ => (code, 1),
        };
        lengths.extend((0..repeat).map(|_| value));
    }
    lengths.truncate(count);
    bits.pos = bits.pos.next_multiple_of(8);
    Ok(Table::from_lengths(&lengths))
}
