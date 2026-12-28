//! 双线性缩放，取整和 OpenCV 自带的 `cv2.resize` 一样（arm 上的 OpenCV 换成了厂家的实现，会差 1）。
use crate::Result;
use retainpdf_image::Image;

/// 每个目标位置取哪两个源像素，各占多少（合计 2048）。
fn plan(from: usize, to: usize) -> Vec<([usize; 2], [i32; 2])> {
    let scale = from as f64 / to as f64;
    let inside = |at: f32| at.clamp(0.0, (from - 1) as f32) as usize;
    (0..to)
        .map(|at| {
            let place = ((at as f64 + 0.5) * scale - 0.5) as f32;
            let first = place.floor();
            let part = place - first;
            ([inside(first), inside(first + 1.0)], [1.0 - part, part].map(|part| (part * 2048.0).round_ties_even() as i32))
        })
        .collect()
}

/// 灰度图（不能是空的）缩放到指定大小。
pub fn resize(image: &Image, width: usize, height: usize) -> Result<Image> {
    let mut out = Image::new(width, height, 1).map_err(|error| error.to_string())?;
    if (image.width, image.height) == (width, height) {
        return Ok(image.clone());
    }
    let columns = plan(image.width, width);
    let stretch = |y: usize| -> Vec<i32> {
        let row = &image.data[y * image.width..][..image.width];
        columns.iter().map(|([x0, x1], [a, b])| i32::from(row[*x0]) * a + i32::from(row[*x1]) * b).collect()
    };
    let mut last = ([usize::MAX; 2], [Vec::new(), Vec::new()]);
    for ((rows, [a, b]), out) in plan(image.height, height).into_iter().zip(out.data.chunks_exact_mut(width)) {
        if last.0 != rows {
            last = (rows, rows.map(stretch));
        }
        let [above, below] = &last.1;
        for ((out, above), below) in out.iter_mut().zip(above).zip(below) {
            *out = ((((a * (above >> 4)) >> 16) + ((b * (below >> 4)) >> 16) + 2) >> 2) as u8;
        }
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn resizing_rounds_like_opencv() {
        let image = Image { width: 4, height: 2, channels: 1, data: vec![0, 50, 100, 255, 10, 20, 30, 40] };
        let scaled = |width, height| resize(&image, width, height).unwrap().data;
        assert_eq!(scaled(4, 2), image.data);
        assert_eq!(scaled(2, 1), [20, 106]);
        assert_eq!(scaled(6, 3), [0, 25, 58, 92, 177, 255, 5, 20, 40, 60, 106, 148, 10, 15, 22, 28, 35, 40]);
        assert!(resize(&image, 0, 3).is_err());
    }
}
