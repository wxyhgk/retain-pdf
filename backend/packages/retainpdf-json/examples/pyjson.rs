//! 和 Python 对照用，由 `compare_python.py` 调。
//! `pyjson bench <文件>`：报读、写、释放各用多久。其余从标准输入读：
//! - `floats`：一串小端 f64，每个写一行。
//! - `numbers`：每行一个数，读出来的 f64 按小端写回。
//! - `docs`：一条是「风格 1 字节 + 长度 4 字节 + 内容」，回「成败 1 字节 + 长度 8 字节 + 结果或报错」。
use retainpdf_json::{parse, parse_bytes, to_string, to_writer, Style};
use std::io::{self, Read, Write};
use std::time::Instant;

fn style(bits: u8) -> Style {
    Style {
        ensure_ascii: bits & 1 != 0,
        separators: if bits & 2 != 0 { Style::COMPACT } else { None },
        sort_keys: bits & 4 != 0,
        indent: (bits >> 3).checked_sub(1).map(usize::from),
    }
}

fn main() -> io::Result<()> {
    let mode = std::env::args().nth(1).unwrap_or_default();
    if mode == "bench" {
        return bench(&std::env::args().nth(2).unwrap_or_default());
    }
    let mut input = io::stdin().lock();
    let mut out = io::BufWriter::new(io::stdout().lock());
    if mode == "docs" {
        let mut head = [0u8; 5];
        while input.read_exact(&mut head).is_ok() {
            let mut doc = vec![0; u32::from_le_bytes([head[1], head[2], head[3], head[4]]) as usize];
            input.read_exact(&mut doc)?;
            let (ok, text) = match parse_bytes(&doc) {
                Ok(value) => (1, to_string(&value, &style(head[0]))),
                Err(error) => (0, error.to_string()),
            };
            out.write_all(&[ok])?;
            out.write_all(&(text.len() as u64).to_le_bytes())?;
            out.write_all(text.as_bytes())?;
        }
        return out.flush();
    }
    let mut all = Vec::new();
    input.read_to_end(&mut all)?;
    if mode == "floats" {
        for bits in all.chunks_exact(8) {
            let value = f64::from_le_bytes(bits.try_into().unwrap());
            writeln!(out, "{}", to_string(&value.into(), &Style::default()))?;
        }
    } else {
        for line in String::from_utf8(all).unwrap().lines() {
            out.write_all(&parse(line).unwrap().as_f64().unwrap().to_le_bytes())?;
        }
    }
    out.flush()
}

fn bench(path: &str) -> io::Result<()> {
    let bytes = std::fs::read(path)?;
    let start = Instant::now();
    let value = parse_bytes(&bytes).unwrap();
    println!("parse {:?}", start.elapsed());
    drop(bytes);
    for (name, style) in [("compact", Style::utf8(None)), ("ascii", Style::default()), ("indent=2", Style::utf8(Some(2)))] {
        let start = Instant::now();
        to_writer(&value, &style, &mut io::sink())?;
        println!("write {name} {:?}", start.elapsed());
    }
    let start = Instant::now();
    drop(value);
    println!("drop {:?}", start.elapsed());
    Ok(())
}
