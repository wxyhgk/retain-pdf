//! 把真字体改坏再读：`font_fuzz <字体清单> <每个改几次> [从第几个起] [隔几个取一个]`。
//! 崩了会停在那里；慢的（超过 2 秒）打印出来。要用带溢出检查的 debug 版跑。
use retainpdf_font::{decode_woff2, Font, Format, SubsetOptions};
use std::time::Instant;

fn exercise(data: Vec<u8>, round: u64) -> usize {
    let data = if data.starts_with(b"wOF2") { decode_woff2(&data).unwrap_or_default() } else { data };
    let Some(font) = Font::parse(data, 0) else { return 0 };
    let count = font.glyph_count();
    let step = (count / 400).max(1);
    let mut drawn = 0;
    for gid in (0..=u16::MAX).take(count).step_by(step) {
        drawn += usize::from(font.outline(gid).is_some());
        let _ = (font.advance(gid), font.vertical_advance(gid), font.vertical_origin(gid), font.glyph_name(gid), font.cid_for_glyph(gid));
    }
    for c in (0..0x3000).step_by(7).filter_map(char::from_u32) {
        let _ = (font.glyph_for_char(c), font.glyph_for_code(c as u8), font.glyph_for_variant(c, '\u{fe00}'));
    }
    let entries: usize = font.cmaps().iter().map(|c| font.cmap_entries(c).len()).sum();
    let glyphs: Vec<u16> = (0..=u16::MAX).take(count).step_by(step * 5).collect();
    let flag = |bit: u64| round >> bit & 1 != 0;
    let options = SubsetOptions {
        format: if flag(0) { Format::Cff } else if flag(4) && glyphs.len() < 60 { Format::Woff2 } else { Format::Sfnt },
        layout: !flag(1),
        hints: flag(2),
        keep_ids: flag(3),
        names: flag(2) ^ flag(1),
    };
    let subset = font.subset(&glyphs, &['a', 'f', 'i', '中'], &options);
    drawn + entries + subset.map_or(0, |s| s.data.len())
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let list = std::fs::read_to_string(&args[1]).expect("要一个清单");
    let times: u64 = args[2].parse().expect("次数");
    let (from, every) = (args.get(3).map_or(0, |v| v.parse().unwrap()), args.get(4).map_or(1, |v| v.parse().unwrap()));
    let mut seed = 0x9E37_79B9_7F4A_7C15u64;
    let mut random = |below: usize| {
        seed ^= seed << 13;
        seed ^= seed >> 7;
        seed ^= seed << 17;
        (seed >> 11) as usize % below.max(1)
    };
    let (mut runs, mut alive) = (0, 0);
    for path in list.lines().skip(from).step_by(every) {
        let Ok(source) = std::fs::read(path) else { continue };
        if source.is_empty() || source.len() > 3_000_000 {
            continue;
        }
        for round in 0..times {
            let mut data = source.clone();
            // 一半改在开头（目录、表头最容易出事），一半随便改
            for _ in 0..1 + random(12) {
                let at = if random(2) == 0 { random(data.len().min(2000)) } else { random(data.len()) };
                data[at] = [0, 1, 0x7f, 0x80, 0xff, random(256) as u8, data[at] ^ 1 << random(8)][random(7)];
            }
            if random(8) == 0 {
                data.truncate(random(data.len()));
            }
            let start = Instant::now();
            alive += usize::from(exercise(data, round + random(32) as u64) > 0);
            runs += 1;
            if start.elapsed().as_secs_f32() > 2.0 {
                println!("慢 {path} 第 {round} 次 {:?}", start.elapsed());
            }
        }
    }
    println!("{runs} 次，{alive} 次还能读");
}
