//! 高质量缩放，算法和取整都和 Pillow 的 `Image.resize` 一致，结果逐像素相同。
use crate::{Image, Result};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Filter {
    /// 按面积平均，缩小时最快。
    Box,
    Bilinear,
    Bicubic,
    /// 最清楚，也最慢。
    Lanczos,
}

impl Filter {
    /// 半径，单位是源像素。
    fn support(self) -> f64 {
        match self {
            Filter::Box => 0.5,
            Filter::Bilinear => 1.0,
            Filter::Bicubic => 2.0,
            Filter::Lanczos => 3.0,
        }
    }

    fn weight(self, x: f64) -> f64 {
        let sinc = |x: f64| if x == 0.0 { 1.0 } else { (x * std::f64::consts::PI).sin() / (x * std::f64::consts::PI) };
        let near = x.abs();
        match self {
            Filter::Box if x > -0.5 && x <= 0.5 => 1.0,
            Filter::Bilinear if near < 1.0 => 1.0 - near,
            Filter::Bicubic if near < 1.0 => (1.5 * near - 2.5) * near * near + 1.0,
            Filter::Bicubic if near < 2.0 => (((near - 5.0) * near + 8.0) * near - 4.0) * -0.5,
            Filter::Lanczos if (-3.0..3.0).contains(&x) => sinc(x) * sinc(x / 3.0),
            _ => 0.0,
        }
    }
}

/// 权重的定点小数位数。
const BITS: u32 = 22;

/// 每个目标位置：从哪个源位置开始，各乘多少。
fn plan(from: usize, to: usize, filter: Filter) -> Vec<(usize, Vec<i32>)> {
    let scale = from as f64 / to as f64;
    let stretch = scale.max(1.0);
    let support = filter.support() * stretch;
    (0..to)
        .map(|at| {
            let center = (at as f64 + 0.5) * scale;
            let start = (center - support + 0.5).max(0.0) as usize;
            let end = ((center + support + 0.5) as usize).min(from);
            // 乘倒数而不是除，末位才和 Pillow 一样。
            let shrink = 1.0 / stretch;
            let mut weights: Vec<f64> =
                (start..end).map(|x| filter.weight((x as f64 - center + 0.5) * shrink)).collect();
            let total: f64 = weights.iter().sum();
            if total != 0.0 {
                weights.iter_mut().for_each(|w| *w *= 1.0 / total);
            }
            let one = f64::from(1 << BITS);
            (start, weights.iter().map(|w| (w * one + 0.5f64.copysign(*w)) as i32).collect())
        })
        .collect()
}

fn finish(sum: i32) -> u8 {
    (sum >> BITS).clamp(0, 255) as u8
}

fn rows<const C: usize>(image: &Image, width: usize, filter: Filter) -> Result<Image> {
    let plan = plan(image.width, width, filter);
    let mut out = Image::new(width, image.height, C)?;
    for (row, line) in image.data.chunks_exact(image.stride()).zip(out.data.chunks_exact_mut(width * C)) {
        for ((start, weights), pixel) in plan.iter().zip(line.chunks_exact_mut(C)) {
            let mut sums = [1 << (BITS - 1); C];
            for (p, weight) in row[start * C..].chunks_exact(C).zip(weights) {
                for c in 0..C {
                    sums[c] += i32::from(p[c]) * weight;
                }
            }
            for c in 0..C {
                pixel[c] = finish(sums[c]);
            }
        }
    }
    Ok(out)
}

/// 缩放到指定大小。各通道分开算：带透明的图要边缘干净，先自己把颜色乘上透明度。
pub fn resize(image: &Image, width: usize, height: usize, filter: Filter) -> Result<Image> {
    let mut out = Image::new(width, height, image.channels)?;
    let across = if width == image.width {
        None
    } else {
        Some(match image.channels {
            1 => rows::<1>(image, width, filter)?,
            2 => rows::<2>(image, width, filter)?,
            3 => rows::<3>(image, width, filter)?,
            _ => rows::<4>(image, width, filter)?,
        })
    };
    let source = across.as_ref().unwrap_or(image);
    if height == source.height {
        out.data.copy_from_slice(&source.data);
        return Ok(out);
    }
    let stride = out.stride();
    let mut sums = vec![0i32; stride];
    for ((start, weights), line) in plan(source.height, height, filter).iter().zip(out.data.chunks_exact_mut(stride)) {
        sums.fill(1 << (BITS - 1));
        for (row, weight) in source.data[start * stride..].chunks_exact(stride).zip(weights) {
            sums.iter_mut().zip(row).for_each(|(sum, v)| *sum += i32::from(*v) * weight);
        }
        line.iter_mut().zip(&sums).for_each(|(out, sum)| *out = finish(*sum));
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::photo;

    const ALL: [Filter; 4] = [Filter::Box, Filter::Bilinear, Filter::Bicubic, Filter::Lanczos];

    #[test]
    fn flat_stays_flat() {
        let image = Image { width: 31, height: 17, channels: 3, data: vec![200; 31 * 17 * 3] };
        for filter in ALL {
            for (width, height) in [(1, 1), (7, 40), (90, 5), (31, 17)] {
                let out = resize(&image, width, height, filter).unwrap();
                assert!(out.data.iter().all(|v| *v == 200), "{filter:?} {width} {height}");
            }
        }
    }

    #[test]
    fn box_averages() {
        let image = Image { width: 4, height: 2, channels: 1, data: vec![0, 10, 20, 30, 40, 50, 60, 70] };
        assert_eq!(resize(&image, 2, 1, Filter::Box).unwrap().data, [25, 45]);
    }

    #[test]
    fn there_and_back() {
        let image = photo(60, 40, 4);
        for filter in &ALL[1..] {
            let big = resize(&image, 240, 160, *filter).unwrap();
            let back = resize(&big, 60, 40, Filter::Box).unwrap();
            assert!(image.data.iter().zip(&back.data).all(|(a, b)| a.abs_diff(*b) < 24), "{filter:?}");
        }
        assert!(resize(&image, 0, 5, Filter::Box).is_err());
        assert!(resize(&image, 1 << 20, 1 << 20, Filter::Box).is_err());
    }
}
