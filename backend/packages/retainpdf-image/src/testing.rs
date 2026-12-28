//! 单元测试共用：固定种子的随机数、造图、把好数据改坏再解。
use crate::Image;

pub struct Random(pub u64);

impl Random {
    pub fn next(&mut self) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0.wrapping_mul(0x2545_F491_4F6C_DD1D) >> 32) as u32
    }

    pub fn below(&mut self, limit: usize) -> usize {
        self.next() as usize % limit.max(1)
    }
}

/// 平滑渐变加一点纹理，像照片。
pub fn photo(width: usize, height: usize, channels: usize) -> Image {
    let mut image = Image::new(width, height, channels).unwrap();
    for (i, value) in image.data.iter_mut().enumerate() {
        let (c, p) = (i % channels, i / channels);
        let (x, y) = ((p % width) as f32, (p / width) as f32);
        let wave = (x / (7.0 + c as f32)).sin() * 40.0 + (y / 11.0).cos() * 50.0 + (x + y) / 3.0;
        *value = (100.0 + wave).clamp(0.0, 255.0) as u8;
    }
    image
}

/// 改坏：翻位、改字节、截断、删一段、插一段。每份都解一遍，只要不 panic、不卡住就算过。
/// 设 `RETAINPDF_IMAGE_FUZZ=<倍数>` 多跑几倍（配合 `--release`）。
pub fn mutate(good: &[u8], rounds: usize, seed: u64, mut decode: impl FnMut(&[u8])) {
    let times = std::env::var("RETAINPDF_IMAGE_FUZZ").ok().and_then(|v| v.parse().ok()).unwrap_or(1);
    let mut random = Random(seed);
    for _ in 0..rounds * times {
        let mut data = good.to_vec();
        for _ in 0..1 + random.below(4) {
            if data.is_empty() {
                break;
            }
            // 一半的改动落在开头，文件头最容易出事。
            let span = if random.below(2) == 0 { data.len() } else { data.len().min(120) };
            let at = random.below(span);
            match random.below(6) {
                0 => data[at] ^= 1 << random.below(8),
                1 => data[at] = random.next() as u8,
                2 => data[at] = [0, 1, 0x7f, 0x80, 0xff][random.below(5)],
                3 => data.truncate(at),
                4 => drop(data.drain(at..(at + 1 + random.below(8)).min(data.len()))),
                _ => data.insert(at, random.next() as u8),
            }
        }
        let start = std::time::Instant::now();
        decode(&data);
        assert!(start.elapsed().as_secs() < 10, "解得太慢");
    }
}
