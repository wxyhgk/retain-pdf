//! 张量和逐个元素、改形状的运算。
use crate::Result;

/// 一个张量最多这么多个数：形状算错时不去要几十 GB 内存。
const MAX_LEN: usize = 1 << 28;

/// 行优先存放。整数（只用来传形状和下标，都很小）也存成 `f32`。
#[derive(Clone, Debug, PartialEq)]
pub struct Tensor {
    pub shape: Vec<usize>,
    pub data: Vec<f32>,
}

pub fn count(shape: &[usize]) -> Result<usize> {
    let count = shape.iter().try_fold(1usize, |count, size| count.checked_mul(*size));
    count.filter(|count| *count <= MAX_LEN).ok_or_else(|| "张量太大".into())
}

fn mismatch(what: &str, shape: &[usize]) -> String {
    format!("{what}：形状 {shape:?} 不合适")
}

impl Tensor {
    pub fn new(shape: Vec<usize>, data: Vec<f32>) -> Result<Self> {
        if count(&shape)? != data.len() {
            return Err(mismatch("数据个数不对", &shape));
        }
        Ok(Self { shape, data })
    }

    pub fn zeros(shape: Vec<usize>) -> Result<Self> {
        Ok(Self { data: vec![0.0; count(&shape)?], shape })
    }

    /// 张数、通道、高、宽。
    pub fn image_shape(&self) -> Result<[usize; 4]> {
        self.shape[..].try_into().map_err(|_| mismatch("要四维的", &self.shape))
    }

    /// 从 `axis` 往后的总长。
    pub fn tail(&self, axis: usize) -> usize {
        self.shape.iter().skip(axis).product()
    }

    /// 负的轴从后面数。
    pub fn axis(&self, axis: i64) -> Result<usize> {
        resolve_axis(axis, self.shape.len())
    }

    pub fn map(mut self, f: impl Fn(f32) -> f32) -> Self {
        self.data.iter_mut().for_each(|value| *value = f(*value));
        self
    }

    pub fn reshape(self, shape: &[f32]) -> Result<Self> {
        let mut sizes = Vec::new();
        for (at, size) in shape.iter().enumerate() {
            sizes.push(match *size {
                0.0 => *self.shape.get(at).ok_or_else(|| mismatch("改形状", &self.shape))?,
                size => size.max(1.0) as usize,
            });
        }
        if let Some(unknown) = shape.iter().position(|size| *size < 0.0) {
            sizes[unknown] = self.data.len().checked_div(count(&sizes)?).unwrap_or(0);
        }
        Self::new(sizes, self.data)
    }

    pub fn squeeze(mut self, axes: &[i64]) -> Result<Self> {
        let mut axes = axes.iter().map(|axis| self.axis(*axis)).collect::<Result<Vec<_>>>()?;
        axes.sort_unstable();
        axes.dedup();
        for axis in axes.into_iter().rev() {
            if self.shape.remove(axis) != 1 {
                return Err(mismatch("去掉的轴长度不是 1", &self.shape));
            }
        }
        Ok(self)
    }

    pub fn unsqueeze(mut self, axes: &[i64]) -> Result<Self> {
        for axis in axes {
            let axis = resolve_axis(*axis, self.shape.len() + 1)?;
            self.shape.insert(axis, 1);
        }
        Ok(self)
    }

    pub fn transpose(&self, order: &[i64]) -> Result<Self> {
        let order = order.iter().map(|axis| self.axis(*axis)).collect::<Result<Vec<_>>>()?;
        let mut sorted = order.clone();
        sorted.sort_unstable();
        if !sorted.into_iter().eq(0..self.shape.len()) {
            return Err(mismatch("转置", &self.shape));
        }
        let shape: Vec<_> = order.iter().map(|axis| self.shape[*axis]).collect();
        let steps: Vec<_> = order.iter().map(|axis| self.tail(axis + 1)).collect();
        let mut out = Vec::with_capacity(self.data.len());
        walk(&shape, &steps, |from| out.push(self.data[from]));
        Self::new(shape, out)
    }

    pub fn slice(&self, axis: usize, start: f32, end: f32) -> Result<Self> {
        let size = *self.shape.get(axis).ok_or_else(|| mismatch("切片", &self.shape))?;
        let place = |at: f32| (if at < 0.0 { at + size as f32 } else { at }).clamp(0.0, size as f32) as usize;
        let (start, end) = (place(start), place(end).max(place(start)));
        let step = self.tail(axis + 1);
        let mut shape = self.shape.clone();
        shape[axis] = end - start;
        let blocks = self.data.chunks_exact((size * step).max(1));
        Self::new(shape, blocks.flat_map(|block| &block[start * step..end * step]).copied().collect())
    }

    pub fn concat(parts: &[&Tensor], axis: i64) -> Result<Self> {
        let first = parts.first().ok_or("拼接：没有输入")?;
        let axis = first.axis(axis)?;
        let mut shape = first.shape.clone();
        shape[axis] = 0;
        for part in parts {
            let same = |at: usize| at == axis || part.shape.get(at) == shape.get(at);
            if part.shape.len() != shape.len() || !(0..shape.len()).all(same) {
                return Err(mismatch("拼接", &part.shape));
            }
            shape[axis] += part.shape[axis];
        }
        let mut data = Vec::with_capacity(count(&shape)?);
        for block in 0..shape[..axis].iter().product() {
            for part in parts {
                let size = part.tail(axis);
                data.extend_from_slice(&part.data[block * size..][..size]);
            }
        }
        Self::new(shape, data)
    }

    /// 最后几个轴求平均。
    pub fn mean(&self, axes: &[i64], keep: bool) -> Result<Self> {
        let first = self.shape.len().checked_sub(axes.len()).ok_or_else(|| mismatch("求平均", &self.shape))?;
        for (axis, want) in axes.iter().zip(first..) {
            if self.axis(*axis)? != want {
                return Err(mismatch("只会对最后几个轴求平均", &self.shape));
            }
        }
        let size = self.tail(first);
        let mut shape = self.shape[..first].to_vec();
        let data = self.data.chunks_exact(size.max(1)).map(|chunk| sum(chunk) / size as f32).collect();
        if keep {
            shape.resize(self.shape.len(), 1);
        }
        Self::new(shape, data)
    }

    /// 两个张量逐个元素算，形状按 ONNX 的规矩对齐、补齐；能就地算就不另要内存。
    pub fn combine(self, other: &Tensor, f: impl Fn(f32, f32) -> f32) -> Result<Self> {
        let (mut out, rows) = self.align(other)?;
        for (row, from) in out.data.chunks_exact_mut(rows.size).zip(rows.starts) {
            if rows.is_single {
                let b = other.data[from];
                row.iter_mut().for_each(|a| *a = f(*a, b));
            } else {
                row.iter_mut().zip(&other.data[from..]).for_each(|(a, b)| *a = f(*a, *b));
            }
        }
        Ok(out)
    }

    /// 补齐成结果的形状，再看 `other` 按多长一段来对。和 `combine` 分开，免得每种运算各编译一份。
    fn align(self, other: &Tensor) -> Result<(Self, Rows)> {
        let rank = self.shape.len().max(other.shape.len());
        let padded = |shape: &[usize]| [vec![1; rank - shape.len()], shape.to_vec()].concat();
        let (left, right) = (padded(&self.shape), padded(&other.shape));
        let mut shape = Vec::new();
        for pair in left.iter().zip(&right) {
            shape.push(match pair {
                (a, b) if a == b => *a,
                (1, b) => *b,
                (a, 1) => *a,
                _ => return Err(mismatch("两边对不上", &other.shape)),
            });
        }
        let data = if left == shape { self.data } else { broadcast(&self.data, &left, &shape)? };
        // 从后往前，右边连续相同（或者一直是 1）的那几维当成一段。
        let tail = |same: &dyn Fn(usize) -> bool| (0..rank).rev().take_while(|at| same(*at)).count();
        let (same, single) = (tail(&|at| right[at] == shape[at]), tail(&|at| right[at] == 1));
        let split = rank - same.max(single);
        let mut starts = Vec::new();
        walk(&shape[..split], &steps(&right)[..split], |from| starts.push(from));
        let size = shape[split..].iter().product::<usize>().max(1);
        Ok((Self::new(shape, data)?, Rows { size, starts, is_single: single > same }))
    }
}

/// 逐个元素算时一次算一段：每段多长，右边从哪开始，右边是不是整段就一个数。
struct Rows {
    size: usize,
    starts: Vec<usize>,
    is_single: bool,
}

pub fn resolve_axis(axis: i64, rank: usize) -> Result<usize> {
    let axis = if axis < 0 { axis + rank as i64 } else { axis };
    usize::try_from(axis).ok().filter(|axis| *axis < rank).ok_or_else(|| "轴超出范围".into())
}

/// 每一维走一格跨几个数；长度是 1 的维不动。
fn steps(shape: &[usize]) -> Vec<usize> {
    (0..shape.len()).map(|at| if shape[at] == 1 { 0 } else { shape[at + 1..].iter().product() }).collect()
}

fn broadcast(data: &[f32], from: &[usize], to: &[usize]) -> Result<Vec<f32>> {
    let mut out = Vec::with_capacity(count(to)?);
    walk(to, &steps(from), |at| out.push(data[at]));
    Ok(out)
}

/// 按行优先的顺序走遍 `shape`，给出每一格在源数据里的位置。
fn walk(shape: &[usize], steps: &[usize], mut visit: impl FnMut(usize)) {
    fn go(shape: &[usize], steps: &[usize], from: usize, visit: &mut dyn FnMut(usize)) {
        match (shape, steps) {
            ([size, shape @ ..], [step, steps @ ..]) => (0..*size).for_each(|at| go(shape, steps, from + at * step, visit)),
            _ => visit(from),
        }
    }
    go(shape, steps, 0, &mut visit);
}

/// 分 8 路加，编译器能向量化，误差也比从头加到尾小。
fn sum(data: &[f32]) -> f32 {
    let (chunks, rest) = data.as_chunks::<8>();
    let mut lanes = [0.0; 8];
    for chunk in chunks {
        lanes.iter_mut().zip(chunk).for_each(|(sum, value)| *sum += value);
    }
    lanes.iter().chain(rest).sum()
}

/// 有融合乘加指令的机器用它（误差小、快一倍），没有的分开算：库函数模拟的慢几十倍。
#[inline(always)]
pub fn mul_add(a: f32, b: f32, c: f32) -> f32 {
    if cfg!(any(target_arch = "aarch64", target_feature = "fma")) {
        a.mul_add(b, c)
    } else {
        a * b + c
    }
}

#[inline(always)]
fn polynomial<const N: usize>(x: f32, terms: [f32; N]) -> f32 {
    terms.into_iter().reduce(|sum, term| mul_add(sum, x, term)).unwrap_or(0.0)
}

/// e 的 x 次方。不用标准库的：它不能向量化。
#[inline(always)]
pub fn exp(x: f32) -> f32 {
    // 加上它以后，小数部分被挤掉，最低几位就是四舍五入的整数
    const SHIFT: f32 = 12_582_912.0;
    let x = x.clamp(-87.0, 88.0);
    let shifted = mul_add(x, std::f32::consts::LOG2_E, SHIFT);
    let n = shifted - SHIFT;
    let r = mul_add(n, 2.121_944_4e-4, mul_add(n, -0.693_359_4, x));
    let terms = [1.987_569_1e-4, 1.398_2e-3, 8.333_452e-3, 4.166_579_6e-2, 1.666_666_5e-1, 0.5, 1.0, 1.0];
    let power = shifted.to_bits().wrapping_sub(SHIFT.to_bits()).wrapping_add(127) << 23;
    polynomial(r, terms) * f32::from_bits(power)
}

#[inline(always)]
pub fn sigmoid(x: f32) -> f32 {
    1.0 / (1.0 + exp(-x))
}

/// 误差函数，分两段用多项式逼近。
#[inline(always)]
pub fn erf(x: f32) -> f32 {
    let (t, square) = (x.abs(), x * x);
    let near = [-5.967_617e-4, 4.991_194_3e-3, -2.676_813_5e-2, 1.128_199_3e-1, -3.761_253_4e-1, 1.283_791_7e-1];
    let far = [
        -1.728_534_7e-5, 3.831_971_3e-4, -3.883_964_4e-3, 2.425_462_2e-2, -1.067_778_8e-1, -6.348_468_7e-1, -1.287_175_1e-1,
    ];
    let near = mul_add(polynomial(square, near), x, x);
    let far = (1.0 - exp(mul_add(polynomial(t, far), t, -t))).copysign(x);
    if t > 0.927_734_4 {
        far
    } else {
        near
    }
}

/// 最后一个轴上做 softmax。
pub fn softmax(mut tensor: Tensor) -> Tensor {
    let size = tensor.shape.last().map_or(1, |size| (*size).max(1));
    for row in tensor.data.chunks_exact_mut(size) {
        let top = row.iter().copied().fold(f32::NEG_INFINITY, f32::max);
        row.iter_mut().for_each(|value| *value = exp(*value - top));
        let total = sum(row);
        row.iter_mut().for_each(|value| *value /= total);
    }
    tensor
}

#[cfg(test)]
mod tests {
    use super::*;

    fn tensor(shape: &[usize], data: &[f32]) -> Tensor {
        Tensor::new(shape.to_vec(), data.to_vec()).unwrap()
    }

    #[test]
    fn functions_match_the_standard_library() {
        for at in -4000..4000 {
            let x = at as f32 / 50.0;
            let want = f64::from(x).exp();
            assert!((f64::from(exp(x)) / want - 1.0).abs() < 2e-7, "exp({x})");
        }
        // 标准库没有 erf，对几个查表的值
        for (x, want) in [(0.0, 0.0), (0.5, 0.520_499_9), (0.927, 0.810_134_1), (1.0, 0.842_700_8), (2.0, 0.995_322_3), (9.0, 1.0)] {
            assert!((erf(x) - want).abs() < 2e-7 && erf(-x) == -erf(x), "erf({x})");
        }
        assert_eq!(sigmoid(0.0), 0.5);
    }

    #[test]
    fn shapes_broadcast_like_numpy() {
        let grid = tensor(&[2, 3], &[1.0, 2.0, 3.0, 4.0, 5.0, 6.0]);
        let sub = |a: &Tensor, b: &Tensor| a.clone().combine(b, |a, b| a - b);
        assert_eq!(sub(&grid, &tensor(&[2, 1], &[1.0, 2.0])).unwrap().data, [0.0, 1.0, 2.0, 2.0, 3.0, 4.0]);
        assert_eq!(sub(&grid, &tensor(&[3], &[1.0, 2.0, 3.0])).unwrap().data, [0.0, 0.0, 0.0, 3.0, 3.0, 3.0]);
        assert_eq!(sub(&tensor(&[], &[6.0]), &grid).unwrap(), tensor(&[2, 3], &[5.0, 4.0, 3.0, 2.0, 1.0, 0.0]));
        assert!(sub(&grid, &tensor(&[2], &[1.0, 2.0])).is_err());
    }

    #[test]
    fn layout_changes() {
        let grid = tensor(&[2, 3], &[1.0, 2.0, 3.0, 4.0, 5.0, 6.0]);
        assert_eq!(grid.transpose(&[1, 0]).unwrap(), tensor(&[3, 2], &[1.0, 4.0, 2.0, 5.0, 3.0, 6.0]));
        assert_eq!(grid.slice(1, -2.0, 99.0).unwrap(), tensor(&[2, 2], &[2.0, 3.0, 5.0, 6.0]));
        assert_eq!(grid.mean(&[-1], false).unwrap(), tensor(&[2], &[2.0, 5.0]));
        assert_eq!(grid.clone().reshape(&[0.0, -1.0, 1.0]).unwrap().shape, [2, 3, 1]);
        assert!(grid.clone().reshape(&[4.0, -1.0]).is_err());
        assert_eq!(Tensor::concat(&[&grid, &grid], 1).unwrap().data[..6], [1.0, 2.0, 3.0, 1.0, 2.0, 3.0]);
        assert_eq!(grid.unsqueeze(&[0]).unwrap().squeeze(&[0]).unwrap().shape, [2, 3]);
        let even = softmax(tensor(&[1, 2], &[7.0, 7.0]));
        assert_eq!(even.data, [0.5, 0.5]);
    }
}
