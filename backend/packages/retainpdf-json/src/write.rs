//! 写出，逐字节等于 `json.dumps`。
use crate::parse::plain_end;
use crate::{code_points, Key, Value};
use std::fmt::Write as _;
use std::io;

/// `json.dumps` 的几个参数；`Style::default()` 就是什么都不传。
#[derive(Clone, Copy, Debug)]
pub struct Style {
    pub ensure_ascii: bool,
    pub indent: Option<usize>,
    /// （项之间，键和值之间）；`None` 按 Python 的默认：不缩进 `(", ", ": ")`，缩进 `(",", ": ")`。
    pub separators: Option<(&'static str, &'static str)>,
    pub sort_keys: bool,
}

impl Default for Style {
    fn default() -> Self {
        Self { ensure_ascii: true, indent: None, separators: None, sort_keys: false }
    }
}

impl Style {
    /// `separators=(",", ":")`
    pub const COMPACT: Option<(&'static str, &'static str)> = Some((",", ":"));

    /// 项目里最常见的写法：`ensure_ascii=False`，缩进自己定。
    pub fn utf8(indent: Option<usize>) -> Self {
        Self { ensure_ascii: false, indent, ..Self::default() }
    }
}

/// 等于 `json.dumps(value, …)`。
pub fn to_string(value: &Value, style: &Style) -> String {
    let mut writer = Writer::new(style, None);
    // 没有出口就不会有读写错误。
    let _ = writer.value(value, 0);
    writer.out
}

/// 边生成边写，大文件不用在内存里再放一整份。`out` 不用套 `BufWriter`。
pub fn to_writer(value: &Value, style: &Style, out: &mut dyn io::Write) -> io::Result<()> {
    let mut writer = Writer::new(style, Some(out));
    writer.value(value, 0)?;
    writer.flush(0)
}

struct Writer<'a> {
    out: String,
    sink: Option<&'a mut dyn io::Write>,
    style: &'a Style,
    separators: (&'static str, &'static str),
}

impl<'a> Writer<'a> {
    fn new(style: &'a Style, sink: Option<&'a mut dyn io::Write>) -> Self {
        let item = if style.indent.is_some() { "," } else { ", " };
        Self { out: String::new(), sink, style, separators: style.separators.unwrap_or((item, ": ")) }
    }

    fn flush(&mut self, above: usize) -> io::Result<()> {
        if let Some(sink) = &mut self.sink {
            if self.out.len() > above {
                sink.write_all(self.out.as_bytes())?;
                self.out.clear();
            }
        }
        Ok(())
    }

    fn value(&mut self, value: &Value, depth: usize) -> io::Result<()> {
        match value {
            Value::Null => self.out.push_str("null"),
            Value::Bool(value) => self.out.push_str(if *value { "true" } else { "false" }),
            Value::Int(value) => {
                if *value < 0 {
                    self.out.push('-');
                }
                decimal(&mut self.out, value.unsigned_abs(), 0);
            }
            Value::BigInt(digits) => self.out.push_str(digits),
            Value::Float(value) => float(&mut self.out, *value),
            Value::String(text) => string(&mut self.out, text, self.style.ensure_ascii),
            Value::Array(items) => {
                self.items('[', ']', depth, items.iter(), |writer, item| writer.value(item, depth + 1))?;
            }
            Value::Object(object) => {
                let write = |writer: &mut Self, (key, value): &(Key, Value)| {
                    string(&mut writer.out, key, writer.style.ensure_ascii);
                    writer.out.push_str(writer.separators.1);
                    writer.value(value, depth + 1)
                };
                if self.style.sort_keys {
                    let mut entries: Vec<_> = object.entries.iter().collect();
                    entries.sort_by(|a, b| code_points(&a.0).cmp(code_points(&b.0)));
                    self.items('{', '}', depth, entries.into_iter(), write)?;
                } else {
                    self.items('{', '}', depth, object.entries.iter(), write)?;
                }
            }
        }
        self.flush(1 << 16)
    }

    fn items<T>(
        &mut self,
        open: char,
        close: char,
        depth: usize,
        items: impl ExactSizeIterator<Item = T>,
        write: impl Fn(&mut Self, T) -> io::Result<()>,
    ) -> io::Result<()> {
        self.out.push(open);
        let empty = items.len() == 0;
        for (i, item) in items.enumerate() {
            if i > 0 {
                self.out.push_str(self.separators.0);
            }
            self.new_line(depth + 1);
            write(self, item)?;
        }
        if !empty {
            self.new_line(depth);
        }
        self.out.push(close);
        Ok(())
    }

    fn new_line(&mut self, depth: usize) {
        const SPACES: &str = "                                ";
        if let Some(indent) = self.style.indent {
            self.out.push('\n');
            let mut left = indent * depth;
            while left > 0 {
                let count = left.min(SPACES.len());
                self.out.push_str(&SPACES[..count]);
                left -= count;
            }
        }
    }
}

fn string(out: &mut String, text: &str, ensure_ascii: bool) {
    out.push('"');
    let bytes = text.as_bytes();
    let mut pos = 0;
    // 不用转义的整段搬。
    while pos < bytes.len() {
        let mut end = plain_end(bytes, pos);
        let special = |b: &u8| if ensure_ascii { *b >= 0x7F } else { *b == 0xF4 };
        end = bytes[pos..end].iter().position(special).map_or(end, |i| pos + i);
        out.push_str(&text[pos..end]);
        // 一段连着的特殊字符一起处理，相邻的两个代理才能合上。
        let stop = |b: &u8| if ensure_ascii { (0x20..0x7F).contains(b) } else { *b >= 0x20 && *b < 0x80 };
        pos = bytes[end..].iter().position(stop).map_or(bytes.len(), |i| end + i);
        if pos == end && end < bytes.len() {
            pos += 1;
        }
        code_points(&text[end..pos]).for_each(|code| escaped(out, code, ensure_ascii));
    }
    out.push('"');
}

fn escaped(out: &mut String, code: u32, ensure_ascii: bool) {
    match code {
        0x08 => out.push_str("\\b"),
        0x09 => out.push_str("\\t"),
        0x0A => out.push_str("\\n"),
        0x0C => out.push_str("\\f"),
        0x0D => out.push_str("\\r"),
        0x22 => out.push_str("\\\""),
        0x5C => out.push_str("\\\\"),
        _ => match char::from_u32(code) {
            Some(c) if !ensure_ascii && code >= 0x20 => out.push(c),
            _ if code >= 0x1_0000 => {
                unicode(out, 0xD800 + ((code - 0x1_0000) >> 10));
                unicode(out, 0xDC00 + (code & 0x3FF));
            }
            _ => unicode(out, code),
        },
    }
}

fn unicode(out: &mut String, unit: u32) {
    out.push_str("\\u");
    for shift in [12, 8, 4, 0] {
        out.push(char::from(b"0123456789abcdef"[((unit >> shift) & 15) as usize]));
    }
}

/// 写 `number / 10^places`；`places` 大于 0 时带小数点。
fn decimal(out: &mut String, mut number: u64, mut places: usize) {
    let mut buffer = [0u8; 24];
    let mut at = buffer.len();
    loop {
        at -= 1;
        buffer[at] = b'0' + (number % 10) as u8;
        number /= 10;
        if places > 0 {
            places -= 1;
            if places == 0 {
                at -= 1;
                buffer[at] = b'.';
                continue;
            }
        }
        if number == 0 && places == 0 {
            break;
        }
    }
    out.push_str(std::str::from_utf8(&buffer[at..]).unwrap_or_default());
}

/// Python 的 `repr(float)`：能读回原值的最短写法，[1e-4, 1e16) 之内不用指数。
fn float(out: &mut String, value: f64) {
    if value.is_nan() {
        return out.push_str("NaN");
    }
    if value.is_sign_negative() {
        out.push('-');
    }
    let size = value.abs();
    if size.is_infinite() {
        return out.push_str("Infinity");
    }
    let plain = size == 0.0 || (1e-4..1e16).contains(&size);
    // 坐标大多只有几位小数。15 位以内的小数和浮点数一一对应，除回去相等，它就是最短写法。
    for (places, power) in [1.0, 10.0, 100.0, 1000.0, 10000.0].into_iter().enumerate() {
        let scaled = size * power + 0.5;
        if !plain || scaled >= 1e15 {
            break;
        }
        let digits = scaled as u64;
        if digits as f64 / power == size {
            decimal(out, digits, places);
            if places == 0 {
                out.push_str(".0");
            }
            return;
        }
    }
    // 最短的那串数字让标准库算（写成 1.5e-7 这样），版面自己排。
    let start = out.len();
    let _ = write!(out, "{size:e}");
    let (mut digits, mut fraction, mut exponent) = (0u64, 0usize, 0i32);
    if let Some((mantissa, power)) = out[start..].split_once('e') {
        digits = mantissa.bytes().filter(u8::is_ascii_digit).fold(0, |n, b| n * 10 + u64::from(b - b'0'));
        fraction = mantissa.len().saturating_sub(2);
        exponent = power.parse().unwrap_or(0);
    }
    out.truncate(start);
    let places = fraction as i32 - exponent;
    digits = half_even(size, places).unwrap_or(digits);
    if !plain {
        decimal(out, digits, fraction);
        let _ = write!(out, "e{}{:02}", if exponent < 0 { '-' } else { '+' }, exponent.abs());
    } else if places > 0 {
        decimal(out, digits, places as usize);
    } else {
        decimal(out, digits * 10u64.pow(places.unsigned_abs()), 0);
        out.push_str(".0");
    }
}

/// 原值正好在两个最短写法的正中间时，标准库往上取，Python 取末位是偶数的那个；这里给出 Python 的数字。
/// 二进制有 k 位小数的数，十进制也正好 k 位、末位是 5，所以只有 k = places + 1 才会在正中间。
fn half_even(size: f64, places: i32) -> Option<u64> {
    let bits = size.to_bits();
    let mantissa = (bits & ((1 << 52) - 1)) | (1 << 52);
    let zeros = mantissa.trailing_zeros();
    let binary_places = 1075 - (bits >> 52) as i32 - zeros as i32;
    // 5^27 以上，乘出来的位数早超过 17 位，不会是最短写法。
    if binary_places != places + 1 || !(1..=27).contains(&binary_places) {
        return None;
    }
    let half = u128::from(mantissa >> zeros) * 5u128.pow(binary_places as u32) / 10;
    let even = u64::try_from(half + (half & 1)).ok()?;
    // 2 的整数次幂往下一侧的间隔只有一半，偶数那个可能读不回原值。
    (format!("{even}e-{places}").parse() == Ok(size)).then_some(even)
}
