//! 和别的实现对照用：`image <命令> <输入> <输出>`。解出来的写成 `宽 高 通道\n` 加原始像素。
use retainpdf_image::*;
use std::{env, fs, process::exit, time::Instant};

fn raw(image: &Image) -> Vec<u8> {
    let mut out = format!("{} {} {}\n", image.width, image.height, image.channels).into_bytes();
    out.extend_from_slice(&image.data);
    out
}

fn read_raw(data: &[u8]) -> Image {
    let end = data.iter().position(|b| *b == b'\n').unwrap();
    let head: Vec<usize> = std::str::from_utf8(&data[..end]).unwrap().split(' ').map(|v| v.parse().unwrap()).collect();
    Image { width: head[0], height: head[1], channels: head[2], data: data[end + 1..].to_vec() }
}

fn run(command: &str, data: &[u8]) -> Result<(String, Vec<u8>)> {
    Ok(match command {
        "png" => (String::new(), raw(&png::decode(data)?)),
        "topng" => (String::new(), png::encode(&read_raw(data))),
        "jpeg" => {
            let jpeg = jpeg::decode(data, None)?.to_cmyk();
            (format!("{:?} {} {}", jpeg.color, jpeg.adobe, jpeg.complete), raw(&jpeg.image))
        }
        "jpx" => {
            let jpx = jpx::decode(data)?;
            (format!("{:?} {}", jpx.color, jpx.complete), raw(&jpx.image))
        }
        _ => match command.split_once(':') {
            Some(("jbig2", globals)) => {
                let globals = if globals.is_empty() { Vec::new() } else { fs::read(globals).unwrap() };
                let (bitmap, complete) = jbig2::decode(data, &globals)?;
                (complete.to_string(), raw(&bitmap.to_image()?))
            }
            // fax:K,列,行,BlackIs1,对齐
            Some(("fax", spec)) => {
                let v: Vec<i32> = spec.split(',').map(|v| v.parse().unwrap()).collect();
                let params = fax::Params {
                    k: v[0],
                    columns: v[1] as usize,
                    rows: v[2] as usize,
                    black_is_1: v[3] == 1,
                    byte_align: v[4] == 1,
                };
                let (bitmap, complete) = fax::decode(data, &params)?;
                (complete.to_string(), raw(&bitmap.to_image()?))
            }
            Some(("tojpeg", quality)) => {
                let quality = quality.parse::<i32>().unwrap();
                (String::new(), jpeg::encode(&read_raw(data), quality.unsigned_abs() as u8, quality > 0)?)
            }
            _ => return Err(Error::Unsupported("命令")),
        },
    })
}

/// 参数可以重复多组，每组打印一行：耗时（毫秒）和说明，或者错误。
fn main() {
    let args: Vec<String> = env::args().skip(1).collect();
    if args.is_empty() || args.len() % 3 != 0 {
        eprintln!("用法：image <命令> <输入> <输出> …");
        exit(2);
    }
    for group in args.chunks(3) {
        let data = fs::read(&group[1]).unwrap();
        let start = Instant::now();
        let result = run(&group[0], &data);
        let time = start.elapsed().as_secs_f64() * 1000.0;
        match result {
            Ok((note, out)) => {
                fs::write(&group[2], out).unwrap();
                println!("ok {time:.2} {note}");
            }
            Err(error) => println!("err {time:.2} {error}"),
        }
    }
}
