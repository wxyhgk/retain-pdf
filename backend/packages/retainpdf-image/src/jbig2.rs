//! JBIG2（ITU-T T.88），PDF 里嵌的写法：没有文件头，全局段单独一个流。
//! 不支持 12 个自适应像素的扩展模板和彩色扩展，PDF 里也不许用。
mod generic;
mod halftone;
mod huffman;
mod symbol;

use crate::mq::Mq;
use crate::{fax, Bitmap, Error, Result};
use generic::{at_count, At, Generic, Refine, GENERIC_CONTEXTS, REFINE_CONTEXTS};
use huffman::{Bits, Table};
use std::cell::Cell;
use std::collections::BTreeMap;
use std::rc::Rc;
use symbol::Symbols;

/// 能花的工夫：解一个像素、读一个数、贴一个字节都要扣。几百字节的坏文件能要求反复解上亿像素，靠它停下来。
pub(crate) struct Fuel(Cell<u64>);

/// 起步给这么多，知道页面大小后再按像素加。单元测试没开优化，坏数据又多，调小。
const FUEL: u64 = if cfg!(test) { 1 << 21 } else { 1 << 27 };
const MAX_FUEL: u64 = FUEL << 3;

impl Fuel {
    fn new() -> Self {
        Self(Cell::new(FUEL))
    }

    fn add(&self, pixels: usize) {
        self.0.set((self.0.get() + pixels as u64 * 8).min(MAX_FUEL));
    }

    fn burn(&self, amount: usize) -> Result<()> {
        let left = self.0.get().checked_sub(amount as u64).ok_or(Error::TooLarge)?;
        self.0.set(left);
        Ok(())
    }
}

const REPLACE: u8 = 4;

impl Bitmap {
    /// 图外当 0。
    #[inline]
    fn get(&self, x: i64, y: i64) -> bool {
        x >= 0
            && y >= 0
            && (x as usize) < self.width
            && (y as usize) < self.height
            && self.data[y as usize * self.stride() + x as usize / 8] >> (7 - x % 8) & 1 == 1
    }

    /// 把 `source` 贴到 (x, y)，超出的部分不管。`op`：0 或、1 与、2 异或、3 同或、4 替换。
    fn compose(&mut self, source: &Bitmap, x: i64, y: i64, op: u8, fuel: &Fuel) -> Result<()> {
        let (left, right) = (x.max(0), (x + source.width as i64).min(self.width as i64));
        let (top, bottom) = (y.max(0), (y + source.height as i64).min(self.height as i64));
        if left >= right || top >= bottom {
            return Ok(());
        }
        let (first, last) = (left / 8, (right - 1) / 8);
        fuel.burn((bottom - top) as usize * (last - first + 1) as usize)?;
        let (stride, source_stride) = (self.stride(), source.stride());
        for row in top..bottom {
            let from = &source.data[(row - y) as usize * source_stride..][..source_stride];
            let into = &mut self.data[row as usize * stride..][..stride];
            for at in first..=last {
                let mut mask = 0xffu8;
                if at == first {
                    mask &= 0xff >> (left % 8);
                }
                if at == last {
                    mask &= 0xff << (7 - (right - 1) % 8);
                }
                let start = at * 8 - x;
                let byte = |i: i64| usize::try_from(i).ok().and_then(|i| from.get(i)).map_or(0, |b| u16::from(*b));
                let index = start.div_euclid(8);
                let bits = ((byte(index) << 8 | byte(index + 1)) >> (8 - start.rem_euclid(8))) as u8;
                let old = into[at as usize];
                let new = match op {
                    0 => old | bits,
                    1 => old & bits,
                    2 => old ^ bits,
                    3 => !(old ^ bits),
                    _ => bits,
                };
                into[at as usize] = old & !mask | new & mask;
            }
        }
        Ok(())
    }

    /// 从 `x` 开始切一条宽 `width` 的。
    fn slice(&self, x: usize, width: usize, fuel: &Fuel) -> Result<Bitmap> {
        let mut part = Bitmap::maybe_empty(width, self.height)?;
        part.compose(self, -(x as i64), 0, REPLACE, fuel)?;
        Ok(part)
    }
}

/// 段里的定长字段，依次往后读。
pub(crate) struct Fields<'a>(&'a [u8]);

impl<'a> Fields<'a> {
    fn bytes(&mut self, count: usize) -> Result<&'a [u8]> {
        let (head, tail) = self.0.split_at_checked(count).ok_or(Error::Truncated)?;
        self.0 = tail;
        Ok(head)
    }

    fn uint(&mut self, count: usize) -> Result<usize> {
        Ok(self.bytes(count)?.iter().fold(0, |v, b| v << 8 | usize::from(*b)))
    }

    /// 自适应像素的位置，只能指向已经解过的像素。
    fn at(&mut self, count: usize) -> Result<Vec<At>> {
        let list: Vec<At> = self.bytes(count * 2)?.chunks_exact(2).map(|p| (p[0] as i8, p[1] as i8)).collect();
        // 细化的第二个指向参考图，哪里都行；读到图外或者还没解的地方是 0，也不会出事。
        if list.iter().any(|(x, y)| *y == 0 && *x >= 0) && count != 2 {
            return Err(Error::Invalid("JBIG2 自适应像素"));
        }
        Ok(list)
    }
}

/// 区域段开头的 17 个字节。
struct Region {
    width: usize,
    height: usize,
    x: i64,
    y: i64,
    op: u8,
}

impl Region {
    fn read(fields: &mut Fields<'_>) -> Result<Self> {
        let [width, height, x, y] = [fields.uint(4)?, fields.uint(4)?, fields.uint(4)?, fields.uint(4)?];
        let op = fields.uint(1)? as u8 & 7;
        Ok(Self { width, height, x: i64::from(x as u32 as i32), y: i64::from(y as u32 as i32), op })
    }
}

/// 前面的段留给后面的段引用的东西。
enum Stored {
    Symbols(Symbols),
    Patterns(Vec<Bitmap>),
    Table(Rc<Table>),
    Region(Bitmap),
}

struct Page {
    bitmap: Bitmap,
    /// 高度事先不知道，边解边长。
    open: bool,
    fill: u8,
}

struct Segment<'a> {
    number: usize,
    kind: u8,
    refers: Vec<usize>,
    data: &'a [u8],
    /// 声明的长度比剩下的数据长。
    cut: bool,
}

struct Decoder {
    fuel: Fuel,
    stored: BTreeMap<usize, Stored>,
    page: Option<Page>,
}

/// 解码。`globals` 是 PDF 的 `JBIG2Globals` 流，没有就传空。输出和 PDF 过滤器一致：0 是黑。
/// 第二个值：数据完整、没有错；否则是解出来的那部分。
pub fn decode(data: &[u8], globals: &[u8]) -> Result<(Bitmap, bool)> {
    let mut decoder = Decoder { fuel: Fuel::new(), stored: BTreeMap::new(), page: None };
    let (mut complete, mut failure) = (true, Error::Truncated);
    'all: for stream in [globals, data] {
        // 有的文件把独立文件的文件头也嵌进来了。
        let mut rest = stream;
        if let Some(body) = stream.strip_prefix(b"\x97JB2\r\n\x1a\n") {
            rest = body.get(if body.first().is_some_and(|f| f & 2 == 0) { 5 } else { 1 }..).unwrap_or(&[]);
        }
        while !rest.is_empty() {
            let Ok(segment) = next_segment(&mut rest) else {
                complete = false;
                break;
            };
            if segment.kind == 51 || segment.kind == 48 && decoder.page.is_some() {
                break;
            }
            complete &= !segment.cut;
            if let Err(error) = decoder.segment(&segment) {
                (complete, failure) = (false, error);
                if error == Error::TooLarge {
                    break 'all;
                }
            }
        }
    }
    let mut bitmap = decoder.page.ok_or(failure)?.bitmap;
    bitmap.data.iter_mut().for_each(|b| *b = !*b);
    Ok((bitmap, complete))
}

/// 段头（T.88 7.2）。
fn next_segment<'a>(rest: &mut &'a [u8]) -> Result<Segment<'a>> {
    let mut fields = Fields(rest);
    let number = fields.uint(4)?;
    let flags = fields.uint(1)?;
    let mut count = fields.uint(1)? >> 5;
    if count == 7 {
        // 长写法：刚读的字节是 4 字节计数的头一个。
        count = Fields(&rest[5..]).uint(4)? & 0x1fff_ffff;
        fields.bytes(3 + (count + 8) / 8)?;
    }
    let size = match number {
        ..=256 => 1,
        ..=65536 => 2,
        _ => 4,
    };
    let refers = fields.bytes(count.saturating_mul(size))?.chunks_exact(size);
    let refers = refers.map(|c| c.iter().fold(0, |v, b| v << 8 | usize::from(*b))).collect();
    fields.uint(if flags & 0x40 != 0 { 4 } else { 1 })?;
    let mut length = fields.uint(4)?;
    if length == 0xffff_ffff {
        // 只有通用区域可以不写长度：MMR 以 00 00 结尾，算术编码以 FF AC 结尾，后面跟 4 字节行数。
        let mark = if fields.0.get(17).is_some_and(|f| f & 1 == 1) { [0, 0] } else { [0xff, 0xac] };
        let at = fields.0.get(18..).and_then(|body| body.windows(2).position(|w| w == mark));
        length = at.map_or(fields.0.len(), |at| 18 + at + 6);
    }
    let cut = length > fields.0.len();
    let data = fields.bytes(length.min(fields.0.len()))?;
    *rest = fields.0;
    Ok(Segment { number, kind: flags as u8 & 63, refers, data, cut })
}

impl Decoder {
    fn segment(&mut self, segment: &Segment<'_>) -> Result<()> {
        let mut fields = Fields(segment.data);
        match segment.kind {
            0 => {
                let symbols = self.symbol_dictionary(segment, fields)?;
                self.stored.insert(segment.number, Stored::Symbols(symbols));
            }
            4 | 6 | 7 => {
                let region = Region::read(&mut fields)?;
                let (bitmap, result) = self.text_region(segment, &region, fields)?;
                self.emit(segment, &region, bitmap)?;
                return result;
            }
            16 => {
                let patterns = self.pattern_dictionary(fields)?;
                self.stored.insert(segment.number, Stored::Patterns(patterns));
            }
            20 | 22 | 23 => {
                let region = Region::read(&mut fields)?;
                let bitmap = self.halftone_region(segment, &region, fields)?;
                self.emit(segment, &region, bitmap)?;
            }
            36 | 38 | 39 => {
                let region = Region::read(&mut fields)?;
                let (bitmap, whole) = self.generic_region(&region, fields)?;
                self.emit(segment, &region, bitmap)?;
                if !whole {
                    return Err(Error::Truncated);
                }
            }
            40 | 42 | 43 => {
                let region = Region::read(&mut fields)?;
                let (bitmap, whole) = self.refinement_region(segment, &region, fields)?;
                self.emit(segment, &region, bitmap)?;
                if !whole {
                    return Err(Error::Truncated);
                }
            }
            48 => {
                let (width, height) = (fields.uint(4)?, fields.uint(4)?);
                fields.bytes(8)?;
                let flags = fields.uint(1)?;
                let open = height == 0xffff_ffff;
                let fill = if flags & 4 != 0 { 0xff } else { 0 };
                let mut bitmap = Bitmap::new(width, if open { 1 } else { height })?;
                bitmap.data.fill(fill);
                self.fuel.add(bitmap.data.len() * 8);
                self.page = Some(Page { bitmap, open, fill });
            }
            50 => {
                let end = fields.uint(4)?;
                self.grow(end + 1)?;
            }
            53 => {
                let table = Rc::new(Table::parse(segment.data)?);
                self.stored.insert(segment.number, Stored::Table(table));
            }
            _ => {}
        }
        Ok(())
    }

    fn grow(&mut self, height: usize) -> Result<()> {
        match &mut self.page {
            Some(page) if page.open && height > page.bitmap.height => {
                let size = page.bitmap.stride().checked_mul(height).filter(|s| *s <= crate::MAX_BYTES).ok_or(Error::TooLarge)?;
                page.bitmap.data.resize(size, page.fill);
                page.bitmap.height = height;
                self.fuel.add(size);
            }
            _ => {}
        }
        Ok(())
    }

    /// 解好的区域：中间结果存起来，其余贴到页面上。
    fn emit(&mut self, segment: &Segment<'_>, region: &Region, bitmap: Bitmap) -> Result<()> {
        if matches!(segment.kind, 4 | 20 | 36 | 40) {
            self.stored.insert(segment.number, Stored::Region(bitmap));
            return Ok(());
        }
        self.grow((region.y.max(0) as usize).saturating_add(bitmap.height))?;
        let page = self.page.as_mut().ok_or(Error::Invalid("JBIG2 没有页面信息"))?;
        page.bitmap.compose(&bitmap, region.x, region.y, region.op, &self.fuel)
    }

    fn generic_region(&self, region: &Region, mut fields: Fields<'_>) -> Result<(Bitmap, bool)> {
        let flags = fields.uint(1)?;
        if flags & 1 == 1 {
            self.fuel.burn(region.width.saturating_mul(region.height) / 8)?;
            return Ok((fax::decode_mmr(fields.0, region.width, region.height)?.0, true));
        }
        if flags & 16 != 0 {
            return Err(Error::Unsupported("JBIG2 扩展模板"));
        }
        let template = flags >> 1 & 3;
        let at = fields.at(at_count(template))?;
        let mut mq = Mq::new(fields.0);
        let typical = flags & 8 != 0;
        let spec = Generic { width: region.width, height: region.height, template, typical, at: &at, skip: None };
        let bitmap = spec.decode(&mut mq, &mut vec![0; GENERIC_CONTEXTS], &self.fuel)?;
        Ok((bitmap, !mq.exhausted()))
    }

    fn refinement_region(&self, segment: &Segment<'_>, region: &Region, mut fields: Fields<'_>) -> Result<(Bitmap, bool)> {
        let flags = fields.uint(1)?;
        let template = flags & 1;
        let at = fields.at(if template == 0 { 2 } else { 0 })?;
        // 没有引用别的区域，就照着页面上同一块改。
        let stored = segment.refers.iter().find_map(|n| match self.stored.get(n) {
            Some(Stored::Region(bitmap)) => Some(bitmap),
            _ => None,
        });
        let (reference, dx, dy) = match (stored, &self.page) {
            (Some(bitmap), _) => (bitmap, 0, 0),
            (None, Some(page)) => (&page.bitmap, -region.x, -region.y),
            _ => return Err(Error::Invalid("JBIG2 细化区域没有参考图")),
        };
        let mut mq = Mq::new(fields.0);
        let Region { width, height, .. } = *region;
        let spec = Refine { width, height, template, typical: flags & 2 != 0, at: &at, reference, dx, dy };
        let bitmap = spec.decode(&mut mq, &mut vec![0; REFINE_CONTEXTS], &self.fuel)?;
        Ok((bitmap, !mq.exhausted()))
    }

    /// 段引用的自带哈夫曼表，按顺序一张张取。
    fn tables<'s>(&'s self, segment: &'s Segment<'_>) -> impl Iterator<Item = Rc<Table>> + 's {
        segment.refers.iter().filter_map(|n| match self.stored.get(n) {
            Some(Stored::Table(table)) => Some(table.clone()),
            _ => None,
        })
    }

    fn symbols<'s>(&'s self, segment: &'s Segment<'_>) -> impl Iterator<Item = &'s Symbols> + 's {
        segment.refers.iter().filter_map(|n| match self.stored.get(n) {
            Some(Stored::Symbols(symbols)) => Some(symbols),
            _ => None,
        })
    }
}

#[cfg(test)]
mod tests;
