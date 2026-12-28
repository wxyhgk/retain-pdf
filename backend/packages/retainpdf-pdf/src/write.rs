//! 写出：只写用得到的对象，重新编号，非流对象打包进对象流，交叉引用也压缩。

use std::collections::HashMap;
use std::path::Path;

use crate::crypt::md5;
use crate::document::Document;
use crate::lexer::is_regular;
use crate::object::{Dict, Object, Ref, Stream};
use crate::Result;

/// 一个对象流装几个对象：多了压得好，但读一个对象要解开整块。
const OBJECTS_PER_STREAM: usize = 200;

pub(crate) fn write_name(out: &mut Vec<u8>, name: &[u8]) {
    out.push(b'/');
    for &byte in name {
        if is_regular(byte) && byte != b'#' && (33..=126).contains(&byte) {
            out.push(byte);
        } else {
            out.extend(format!("#{byte:02X}").bytes());
        }
    }
}

fn write_string(out: &mut Vec<u8>, value: &[u8]) {
    out.push(b'(');
    for &byte in value {
        match byte {
            b'(' | b')' | b'\\' => out.extend([b'\\', byte]),
            b'\r' => out.extend(b"\\r"),
            _ => out.push(byte),
        }
    }
    out.push(b')');
}

/// 两个普通字符挨着才要空格：`/A 1`、`/A/B`、`/A[`。
fn separate(out: &mut Vec<u8>, next: &Object) {
    let starts_regular = !matches!(
        next,
        Object::String(_) | Object::Name(_) | Object::Array(_) | Object::Dict(_) | Object::Stream(_)
    );
    if starts_regular && out.last().is_some_and(|b| is_regular(*b)) {
        out.push(b' ');
    }
}

fn write_dict(out: &mut Vec<u8>, dict: &Dict) {
    out.extend(b"<<");
    for (key, value) in dict.iter().filter(|(_, value)| !value.is_null()) {
        write_name(out, key);
        // 空名字 `/` 后面紧跟值会被读成名字的一部分
        if key.is_empty() {
            out.push(b' ');
        }
        separate(out, value);
        write_object(out, value);
    }
    out.extend(b">>");
}

pub(crate) fn write_object(out: &mut Vec<u8>, object: &Object) {
    match object {
        Object::Null => out.extend(b"null"),
        Object::Bool(value) => out.extend(value.to_string().bytes()),
        Object::Int(value) => out.extend(value.to_string().bytes()),
        Object::Real(value) => out.extend(number(*value).bytes()),
        Object::String(value) => write_string(out, value),
        Object::Name(value) => write_name(out, value),
        Object::Array(items) => {
            out.push(b'[');
            for item in items {
                separate(out, item);
                write_object(out, item);
            }
            out.push(b']');
        }
        Object::Dict(dict) => write_dict(out, dict),
        Object::Stream(stream) => {
            write_dict(out, &stream.dict);
            out.extend(b"stream\n");
            out.extend_from_slice(&stream.data);
            out.extend(b"\nendstream");
        }
        Object::Ref(id) => out.extend(format!("{id} 0 R").bytes()),
    }
}

/// 数字的最短写法：不用科学计数法（PDF 不认），去掉多余的零。
pub(crate) fn number(value: f64) -> String {
    if !value.is_finite() {
        return "0".into();
    }
    let text = value.to_string();
    match text.strip_prefix("0.").map(|rest| format!(".{rest}")) {
        Some(short) => short,
        None => text.strip_prefix("-0.").map(|rest| format!("-.{rest}")).unwrap_or(text),
    }
}

pub(crate) fn flate_stream(mut dict: Dict, data: &[u8]) -> Stream {
    let packed = retainpdf_flate::deflate(data);
    dict.remove("DecodeParms");
    if packed.len() < data.len() {
        dict.set("Filter", Object::name("FlateDecode"));
        Stream { dict, data: packed.into() }
    } else {
        dict.remove("Filter");
        Stream { dict, data: data.to_vec().into() }
    }
}

impl Document {
    /// 从文件尾走得到的对象，按走到的先后排。
    pub(crate) fn reachable(&self) -> Vec<Ref> {
        let mut order = Vec::new();
        let mut seen = std::collections::HashSet::new();
        let mut visit = |id: Ref, order: &mut Vec<Ref>| {
            if self.objects.contains_key(&id) && seen.insert(id) {
                order.push(id);
            }
        };
        self.trailer.iter().for_each(|(_, value)| value.each_ref(&mut |id| visit(id, &mut order)));
        let mut next = 0;
        while let Some(id) = order.get(next).copied() {
            next += 1;
            self.get(id).each_ref(&mut |id| visit(id, &mut order));
        }
        order
    }

    pub fn save(&self, path: &Path) -> Result<()> {
        Ok(std::fs::write(path, self.to_bytes())?)
    }

    pub fn to_bytes(&self) -> Vec<u8> {
        let order = self.reachable();
        let (streams, plain): (Vec<Ref>, Vec<Ref>) =
            order.into_iter().partition(|id| matches!(self.get(*id), Object::Stream(_)));
        let numbers: HashMap<Ref, Ref> =
            plain.iter().chain(&streams).enumerate().map(|(i, id)| (*id, i as Ref + 1)).collect();
        let renumber = |object: &Object| {
            let mut object = object.clone();
            object.map_refs(&mut |id| numbers.get(&id).copied());
            object
        };
        let major_minor = self.version.max((1, 5));
        let mut out = format!("%PDF-{}.{}\n%", major_minor.0, major_minor.1).into_bytes();
        out.extend([0xE2, 0xE3, 0xCF, 0xD3, b'\n']);
        // 每个对象在交叉引用里的一行：（类型，偏移或容器，容器里的第几个）
        let mut table: Vec<(u8, usize, usize)> = vec![(0, 0, 255)];
        let mut container = numbers.len() + 1;
        for (first, group) in plain.chunks(OBJECTS_PER_STREAM).enumerate() {
            for index in 0..group.len() {
                table.push((2, container + first, index));
            }
        }
        table.resize(numbers.len() + 1, (0, 0, 0));
        for id in &streams {
            let Object::Stream(mut stream) = renumber(self.get(*id)) else { continue };
            if !stream.dict.contains("Filter") && stream.data.len() > 32 {
                stream = flate_stream(stream.dict, &stream.data);
            }
            stream.dict.set("Length", Object::Int(stream.data.len() as i64));
            table[numbers[id] as usize] = (1, out.len(), 0);
            write_indirect(&mut out, numbers[id] as usize, &Object::Stream(stream));
        }
        for group in plain.chunks(OBJECTS_PER_STREAM) {
            let (mut index, mut body) = (Vec::new(), Vec::new());
            for id in group {
                if !body.is_empty() {
                    body.push(b'\n');
                }
                index.extend(format!("{} {} ", numbers[id], body.len()).bytes());
                write_object(&mut body, &renumber(self.get(*id)));
            }
            let dict = Dict::new()
                .with("Type", Object::name("ObjStm"))
                .with("N", Object::Int(group.len() as i64))
                .with("First", Object::Int(index.len() as i64));
            index.extend(body);
            let mut stream = flate_stream(dict, &index);
            stream.dict.set("Length", Object::Int(stream.data.len() as i64));
            table.push((1, out.len(), 0));
            write_indirect(&mut out, container, &Object::Stream(stream));
            container += 1;
        }
        self.write_table(&mut out, table, &renumber);
        out
    }

    fn write_table(&self, out: &mut Vec<u8>, mut table: Vec<(u8, usize, usize)>, renumber: &dyn Fn(&Object) -> Object) {
        let start = out.len();
        let id = table.len();
        table.push((1, start, 0));
        let bytes_for = |value: usize| (1..8).find(|n| value >> (n * 8) == 0).unwrap_or(8);
        let width = bytes_for(table.iter().map(|row| row.1).max().unwrap_or(0));
        let row_length = width + 2;
        // 偏移一行行递增，和上一行相减（PNG 的 Up）再压，小很多
        let mut rows = Vec::with_capacity(table.len() * (row_length + 1));
        let mut previous = vec![0u8; row_length];
        for (kind, second, third) in &table {
            let mut row = vec![*kind];
            row.extend(&second.to_be_bytes()[8 - width..]);
            row.push(*third as u8);
            rows.push(2);
            rows.extend(row.iter().zip(&previous).map(|(a, b)| a.wrapping_sub(*b)));
            previous = row;
        }
        let ints = |values: &[usize]| Object::Array(values.iter().map(|v| Object::Int(*v as i64)).collect());
        let mut dict = Dict::new()
            .with("Type", Object::name("XRef"))
            .with("Size", Object::Int(table.len() as i64))
            .with("W", ints(&[1, width, 1]));
        for (key, value) in self.trailer.iter().filter(|(key, _)| key != b"ID") {
            dict.set(&String::from_utf8_lossy(key), renumber(value));
        }
        // 文件标识：第一个保留原来的，第二个按内容算，同样的输入写出同样的文件
        let fresh = Object::String(md5(out).to_vec());
        let first = match self.trailer.get("ID").map(|v| self.resolve(v)).and_then(Object::as_array) {
            Some([first @ Object::String(_), ..]) => first.clone(),
            _ => fresh.clone(),
        };
        dict.set("ID", Object::Array(vec![first, fresh]));
        let mut stream = flate_stream(dict, &rows);
        let parameters = Dict::new().with("Predictor", Object::Int(12)).with("Columns", Object::Int(row_length as i64));
        if !stream.dict.contains("Filter") {
            // 只有几行时压了反而大；但差分必须有过滤器才能声明，照样压
            stream.data = retainpdf_flate::deflate(&rows).into();
            stream.dict.set("Filter", Object::name("FlateDecode"));
        }
        stream.dict.set("DecodeParms", Object::Dict(parameters));
        stream.dict.set("Length", Object::Int(stream.data.len() as i64));
        write_indirect(out, id, &Object::Stream(stream));
        out.extend(format!("startxref\n{start}\n%%EOF\n").bytes());
    }
}

fn write_indirect(out: &mut Vec<u8>, id: usize, object: &Object) {
    out.extend(format!("{id} 0 obj\n").bytes());
    write_object(out, object);
    out.extend(b"\nendobj\n");
}
