//! 费时间的运算：矩阵乘、卷积、池化。
use crate::tensor::{count, mul_add, Tensor};
use crate::Result;

/// 一次算几行、几列：正好用满寄存器，x86 的只有 arm 的一半。
const ROWS: usize = 4;
const COLUMNS: usize = if cfg!(target_arch = "aarch64") { 16 } else { 8 };

/// 最多用几个线程；一个线程至少分到这么多次乘加，再少就不够开线程的钱。
const MAX_THREADS: usize = 8;
const WORK_PER_THREAD: usize = 1 << 20;

/// 把 `data` 按每块 `size` 个数切开，分给几个线程做；`work` 是总的乘加次数。
fn in_parallel(data: &mut [f32], size: usize, work: usize, task: impl Fn(usize, &mut [f32]) + Sync) {
    let size = size.max(1);
    let cores = std::thread::available_parallelism().map_or(1, usize::from).min(MAX_THREADS);
    let share = data.len().div_ceil(size).div_ceil((work / WORK_PER_THREAD).clamp(1, cores)).max(1);
    let run = |first: usize, part: &mut [f32]| {
        part.chunks_mut(size).enumerate().for_each(|(at, block)| task(first + at, block));
    };
    std::thread::scope(|scope| {
        let mut parts = data.chunks_mut(share * size).enumerate();
        let own = parts.next();
        for (at, part) in parts {
            scope.spawn(move || run(at * share, part));
        }
        if let Some((_, part)) = own {
            run(0, part);
        }
    });
}

/// 乘法右边的矩阵，按 `COLUMNS` 列一条重新排过，读起来是连续的。
struct Packed {
    data: Vec<f32>,
    height: usize,
    width: usize,
}

impl Packed {
    /// `fill(第几行, 从第几列起, 这一段)`。
    fn new(height: usize, width: usize, fill: impl Fn(usize, usize, &mut [f32]) + Sync) -> Result<Self> {
        let mut data = Tensor::zeros(vec![width.div_ceil(COLUMNS), height, COLUMNS])?.data;
        in_parallel(&mut data, height * COLUMNS, height * width, |strip, block| {
            let first = strip * COLUMNS;
            let used = COLUMNS.min(width - first);
            for (row, out) in block.chunks_exact_mut(COLUMNS).enumerate() {
                fill(row, first, &mut out[..used]);
            }
        });
        Ok(Self { data, height, width })
    }

    /// `out = left × self`；`left` 每行 `height` 个数。
    fn multiply(&self, left: &[f32], out: &mut [f32]) {
        let (height, width) = (self.height, self.width);
        if height == 0 || width == 0 {
            return;
        }
        in_parallel(out, ROWS * width, left.len() * width, |at, out| {
            let mut rows = vec![[0.0; ROWS]; height];
            for (row, values) in left[at * ROWS * height..].chunks_exact(height).take(ROWS).enumerate() {
                rows.iter_mut().zip(values).for_each(|(slot, value)| slot[row] = *value);
            }
            for (strip, columns) in self.data.chunks_exact(height * COLUMNS).enumerate() {
                let sums = kernel(&rows, columns.as_chunks().0);
                for (line, sums) in out.chunks_exact_mut(width).zip(&sums) {
                    line[strip * COLUMNS..].iter_mut().zip(sums).for_each(|(slot, sum)| *slot = *sum);
                }
            }
        });
    }
}

#[inline(never)]
fn kernel(rows: &[[f32; ROWS]], columns: &[[f32; COLUMNS]]) -> [[f32; COLUMNS]; ROWS] {
    let mut sums = [[0.0; COLUMNS]; ROWS];
    for (row, column) in rows.iter().zip(columns) {
        for (sums, a) in sums.iter_mut().zip(row) {
            for (sum, b) in sums.iter_mut().zip(column) {
                *sum = mul_add(*a, *b, *sum);
            }
        }
    }
    sums
}

/// 矩阵乘：右边是二维的，或者两边前面几维一样。
pub fn matmul(left: &Tensor, right: &Tensor) -> Result<Tensor> {
    let wrong = || format!("矩阵乘：{:?} × {:?}", left.shape, right.shape);
    let ([outer @ .., _, middle], [batches @ .., height, width]) = (&left.shape[..], &right.shape[..]) else {
        return Err(wrong());
    };
    if middle != height || !(batches.is_empty() || batches == outer) {
        return Err(wrong());
    }
    let mut out = Tensor::zeros([&left.shape[..left.shape.len() - 1], &[*width]].concat())?;
    let batch = batches.iter().product::<usize>();
    if out.data.is_empty() || *height == 0 || batch == 0 {
        return Ok(out);
    }
    let (left_size, out_size) = (left.data.len() / batch, out.data.len() / batch);
    let parts = left.data.chunks_exact(left_size).zip(right.data.chunks_exact(height * width));
    for ((left, right), out) in parts.zip(out.data.chunks_exact_mut(out_size)) {
        let fill = |row: usize, first: usize, out: &mut [f32]| out.copy_from_slice(&right[row * width + first..][..out.len()]);
        Packed::new(*height, *width, fill)?.multiply(left, out);
    }
    Ok(out)
}

/// 窗口怎么走：步长和四边补多少（上、左、下、右）。
#[derive(Clone, Debug, PartialEq)]
pub struct Window {
    pub strides: [usize; 2],
    pub pads: [usize; 4],
}

impl Window {
    /// 输出的高、宽。
    fn output(&self, size: [usize; 2], kernel: [usize; 2]) -> Result<[usize; 2]> {
        let mut out = [0; 2];
        for at in 0..2 {
            let room = (size[at] + self.pads[at] + self.pads[at + 2]).checked_sub(kernel[at]);
            out[at] = room.ok_or("图比卷积核还小")?.checked_div(self.strides[at]).ok_or("步长是 0")? + 1;
        }
        Ok(out)
    }

    /// 一个通道四边补 `value`，返回每行多宽。
    fn pad(&self, plane: &[f32], width: usize, value: f32, out: &mut Vec<f32>) -> usize {
        let [top, left, bottom, right] = self.pads;
        let padded = left + width + right;
        out.resize(out.len() + top * padded, value);
        for row in plane.chunks_exact(width.max(1)) {
            out.resize(out.len() + left, value);
            out.extend_from_slice(row);
            out.resize(out.len() + right, value);
        }
        out.resize(out.len() + bottom * padded, value);
        padded
    }
}

/// 卷积：普通的，或者每个通道各卷各的（`groups` 等于通道数）。
pub fn conv(input: &Tensor, weight: &Tensor, groups: usize, window: &Window) -> Result<Tensor> {
    let [batch, channels, height, width] = input.image_shape()?;
    let [out_channels, per_group, kernel_height, kernel_width] = weight.image_shape()?;
    let depthwise = groups == channels && out_channels == channels && per_group == 1;
    if batch != 1 || !(depthwise || groups == 1 && per_group == channels) {
        return Err(format!("卷积：{:?} × {:?}，分 {groups} 组", input.shape, weight.shape));
    }
    let [out_height, out_width] = window.output([height, width], [kernel_height, kernel_width])?;
    let mut out = Tensor::zeros(vec![1, out_channels, out_height, out_width])?;
    let (plane, out_plane) = (height * width, out_height * out_width);
    if plane == 0 || out_plane == 0 {
        return Ok(out);
    }
    let size = kernel_height * kernel_width;
    if depthwise {
        in_parallel(&mut out.data, out_plane, weight.data.len() * out_plane, |channel, out| {
            let mut padded = Vec::new();
            let step = window.pad(&input.data[channel * plane..][..plane], width, 0.0, &mut padded);
            for (y, out) in out.chunks_exact_mut(out_width).enumerate() {
                for (at, weight) in weight.data[channel * size..][..size].iter().enumerate() {
                    let row = y * window.strides[0] + at / kernel_width;
                    merge(out, &padded[row * step + at % kernel_width..], window.strides[1], |sum, value| mul_add(value, *weight, sum));
                }
            }
        });
        return Ok(out);
    }
    // 每个输出位置对着的那一小块拉直成一列，卷积就成了矩阵乘。
    let mut padded = Vec::with_capacity(input.data.len());
    let mut step = width;
    if window.pads == [0; 4] {
        padded.extend_from_slice(&input.data);
    } else {
        input.data.chunks_exact(plane).for_each(|plane| step = window.pad(plane, width, 0.0, &mut padded));
    }
    let padded_plane = padded.len() / channels.max(1);
    let is_plain = size == 1 && window.strides == [1, 1] && window.pads == [0; 4];
    let columns = Packed::new(channels * size, out_plane, |row, first, out| {
        let (channel, at) = (row / size, row % size);
        let from = &padded[channel * padded_plane + at / kernel_width * step + at % kernel_width..];
        if is_plain {
            out.copy_from_slice(&from[first..][..out.len()]);
        } else {
            for (at, slot) in (first..).zip(out) {
                *slot = from[at / out_width * window.strides[0] * step + at % out_width * window.strides[1]];
            }
        }
    })?;
    columns.multiply(&weight.data, &mut out.data);
    Ok(out)
}

/// 隔 `stride` 个取一个，并进 `out`。
fn merge(out: &mut [f32], row: &[f32], stride: usize, f: impl Fn(f32, f32) -> f32) {
    if stride == 1 {
        out.iter_mut().zip(row).for_each(|(slot, value)| *slot = f(*slot, *value));
    } else {
        out.iter_mut().zip(row.iter().step_by(stride)).for_each(|(slot, value)| *slot = f(*slot, *value));
    }
}

/// 反卷积；只做窗口不重叠的（步长等于核的大小）。
pub fn conv_transpose(input: &Tensor, weight: &Tensor, window: &Window) -> Result<Tensor> {
    let [batch, channels, height, width] = input.image_shape()?;
    let [in_channels, out_channels, kernel_height, kernel_width] = weight.image_shape()?;
    if batch != 1 || in_channels != channels || window.strides != [kernel_height, kernel_width] || window.pads != [0; 4] {
        return Err(format!("反卷积：{:?} × {:?}", input.shape, weight.shape));
    }
    let size = kernel_height * kernel_width;
    let turned = weight.clone().reshape(&[channels as f32, -1.0])?.transpose(&[1, 0])?;
    let parts = matmul(&turned, &Tensor::new(vec![channels, height * width], input.data.clone())?)?;
    let mut out = Tensor::zeros(vec![1, out_channels, height * kernel_height, width * kernel_width])?;
    let (plane, out_width) = (height * width, width * kernel_width);
    for (row, values) in parts.data.chunks_exact(plane.max(1)).enumerate() {
        let (channel, at) = (row / size, row % size);
        let first = channel * size * plane + at / kernel_width * out_width + at % kernel_width;
        for (from, value) in values.iter().enumerate() {
            out.data[first + from / width * kernel_height * out_width + from % width * kernel_width] = *value;
        }
    }
    Ok(out)
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Pool {
    Max,
    /// 不会补边。
    Average,
}

pub fn pool(input: &Tensor, kernel: [usize; 2], window: &Window, kind: Pool) -> Result<Tensor> {
    let [batch, channels, height, width] = input.image_shape()?;
    let [out_height, out_width] = window.output([height, width], kernel)?;
    if kind == Pool::Average && window.pads != [0; 4] {
        return Err("平均池化不会补边".into());
    }
    let start = if kind == Pool::Max { f32::NEG_INFINITY } else { 0.0 };
    let mut out = Tensor::zeros(vec![batch, channels, out_height, out_width])?.map(|_| start);
    let planes = input.data.chunks_exact((height * width).max(1));
    let mut padded = Vec::new();
    for (plane, out) in planes.zip(out.data.chunks_exact_mut((out_height * out_width).max(1))) {
        padded.clear();
        let step = window.pad(plane, width, start, &mut padded);
        for (y, out) in out.chunks_exact_mut(out_width).enumerate() {
            for at in 0..kernel[0] * kernel[1] {
                let row = &padded[(y * window.strides[0] + at / kernel[1]) * step + at % kernel[1]..];
                match kind {
                    Pool::Max => merge(out, row, window.strides[1], f32::max),
                    Pool::Average => merge(out, row, window.strides[1], |sum, value| sum + value),
                }
            }
        }
    }
    let share = 1.0 / (kernel[0] * kernel[1]) as f32;
    Ok(if kind == Pool::Average { out.map(|sum| sum * share) } else { out })
}

/// 按整数倍放大，每个点重复几次。
pub fn enlarge(input: &Tensor, scales: [usize; 2]) -> Result<Tensor> {
    let [batch, channels, height, width] = input.image_shape()?;
    let shape = vec![batch, channels, height.saturating_mul(scales[0]), width.saturating_mul(scales[1])];
    let mut out = Vec::with_capacity(count(&shape)?);
    for row in input.data.chunks_exact(width.max(1)) {
        let start = out.len();
        row.iter().for_each(|value| out.resize(out.len() + scales[1], *value));
        let end = out.len();
        (1..scales[0]).for_each(|_| out.extend_from_within(start..end));
    }
    Tensor::new(shape, out)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// 不重样的一串数。
    fn numbers(shape: &[usize]) -> Tensor {
        let size = shape.iter().product::<usize>();
        Tensor::new(shape.to_vec(), (0..size).map(|at| (at * 37 % 101) as f32 / 50.0 - 1.0).collect()).unwrap()
    }

    /// 照定义算的卷积。
    fn slow_conv(input: &Tensor, weight: &Tensor, groups: usize, window: &Window) -> Vec<f32> {
        let ([_, channels, height, width], [out_channels, per_group, rows, columns]) =
            (input.image_shape().unwrap(), weight.image_shape().unwrap());
        let [out_height, out_width] = window.output([height, width], [rows, columns]).unwrap();
        let mut out = Vec::new();
        for at in 0..out_channels * out_height * out_width {
            let (channel, y, x) = (at / out_width / out_height, at / out_width % out_height, at % out_width);
            let first = if groups == 1 { 0 } else { channel };
            let mut sum = 0.0;
            for part in 0..per_group * rows * columns {
                let (from, row, column) = (part / columns / rows, part / columns % rows, part % columns);
                let y = (y * window.strides[0] + row).wrapping_sub(window.pads[0]);
                let x = (x * window.strides[1] + column).wrapping_sub(window.pads[1]);
                if y < height && x < width && first + from < channels {
                    let weight = weight.data[(channel * per_group * rows * columns) + part];
                    sum += weight * input.data[((first + from) * height + y) * width + x];
                }
            }
            out.push(sum);
        }
        out
    }

    #[test]
    fn convolutions_match_the_definition() {
        for (size, weight, groups, strides, pads) in [
            ([1, 5, 9, 37], [7, 5, 1, 1], 1, [1, 1], [0, 0, 0, 0]),
            ([1, 3, 9, 38], [6, 3, 3, 3], 1, [2, 2], [1, 1, 1, 1]),
            ([1, 3, 8, 21], [5, 3, 2, 2], 1, [1, 1], [0, 0, 1, 1]),
            ([1, 4, 8, 21], [4, 1, 3, 3], 4, [2, 1], [1, 1, 1, 1]),
            ([1, 4, 3, 40], [4, 1, 1, 7], 4, [1, 1], [0, 3, 0, 3]),
        ] {
            let (input, weight, window) = (numbers(&size), numbers(&weight), Window { strides, pads });
            let out = conv(&input, &weight, groups, &window).unwrap();
            let want = slow_conv(&input, &weight, groups, &window);
            assert_eq!(out.data.len(), want.len());
            assert!(out.data.iter().zip(&want).all(|(a, b)| (a - b).abs() < 1e-5), "{:?}", weight.shape);
        }
    }

    #[test]
    fn mismatched_shapes_are_errors() {
        let window = Window { strides: [1, 1], pads: [0; 4] };
        assert!(conv(&numbers(&[1, 3, 4, 4]), &numbers(&[2, 4, 1, 1]), 1, &window).is_err());
        assert!(conv(&numbers(&[1, 3, 2, 2]), &numbers(&[2, 3, 3, 3]), 1, &window).is_err());
        assert!(conv(&numbers(&[3, 4]), &numbers(&[2, 3, 3, 3]), 1, &window).is_err());
        assert!(matmul(&numbers(&[2, 3]), &numbers(&[2, 3])).is_err());
    }

    #[test]
    fn matmul_multiplies_each_batch() {
        let (left, right) = (numbers(&[2, 5, 3]), numbers(&[2, 3, 19]));
        let out = matmul(&left, &right).unwrap();
        assert_eq!(out.shape, [2, 5, 19]);
        for (at, value) in out.data.iter().enumerate() {
            let (batch, row, column) = (at / 95, at / 19 % 5, at % 19);
            let want: f32 = (0..3).map(|k| left.data[(batch * 5 + row) * 3 + k] * right.data[(batch * 3 + k) * 19 + column]).sum();
            assert!((value - want).abs() < 1e-5);
        }
    }

    #[test]
    fn enlarging_and_pooling() {
        let input = Tensor::new(vec![1, 1, 2, 2], vec![1.0, 2.0, 3.0, 4.0]).unwrap();
        let double = enlarge(&input, [2, 2]).unwrap();
        assert_eq!(double.data[..8], [1.0, 1.0, 2.0, 2.0, 1.0, 1.0, 2.0, 2.0]);
        let same = Window { strides: [1, 1], pads: [0, 0, 1, 1] };
        assert_eq!(pool(&input, [2, 2], &same, Pool::Max).unwrap().data, [4.0; 4]);
        let halves = Window { strides: [2, 2], pads: [0; 4] };
        assert_eq!(pool(&double, [2, 2], &halves, Pool::Average).unwrap().data, input.data);
        // 每个点展开成 2×2 的一块，块里是权重乘这个点
        let weight = Tensor::new(vec![1, 1, 2, 2], vec![1.0, 0.0, 0.0, -1.0]).unwrap();
        let out = conv_transpose(&input, &weight, &halves).unwrap();
        assert_eq!(out.data[..8], [1.0, 0.0, 2.0, 0.0, 0.0, -1.0, 0.0, -2.0]);
    }
}
