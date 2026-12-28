//! 小波反变换（T.800 附录 F）：可逆的 5/3 用整数，不可逆的 9/7 用浮点。

pub(super) trait Sample: Copy + Default {
    /// 提升的步数；第奇数步（从 0 数）改奇数位置，偶数步改偶数位置。
    const STEPS: usize;
    /// 9/7 的归一化系数；整数的不用乘。
    const LOW: f32;
    const HIGH: f32;
    fn lift(self, step: usize, before: Self, after: Self) -> Self;
    /// 乘上权重；整数的改成除以 2 的 `halvings` 次方。
    fn weigh(self, weight: f32, halvings: u32) -> Self;
}

impl Sample for i32 {
    const STEPS: usize = 2;
    const LOW: f32 = 1.0;
    const HIGH: f32 = 1.0;

    #[inline(always)]
    fn lift(self, step: usize, before: i32, after: i32) -> i32 {
        let sum = before.wrapping_add(after);
        if step == 0 {
            self.wrapping_sub(sum.wrapping_add(2) >> 2)
        } else {
            self.wrapping_add(sum >> 1)
        }
    }

    #[inline(always)]
    fn weigh(self, _: f32, halvings: u32) -> i32 {
        self / (1 << halvings)
    }
}

impl Sample for f32 {
    const STEPS: usize = 4;
    const LOW: f32 = 1.230_174_1;
    const HIGH: f32 = 1.0 / 1.230_174_1;

    #[inline(always)]
    fn lift(self, step: usize, before: f32, after: f32) -> f32 {
        const FACTORS: [f32; 4] = [-0.443_506_85, -0.882_911_1, 0.052_980_12, 1.586_134_3];
        self + FACTORS[step] * (before + after)
    }

    #[inline(always)]
    fn weigh(self, weight: f32, _: u32) -> f32 {
        self * weight
    }
}

/// 一个子带的系数，按行紧挨着放。
#[derive(Default)]
pub(super) struct Band<T> {
    pub width: usize,
    pub data: Vec<T>,
}

/// 一次处理这么多列：列方向的提升按整行做，太宽了缓存放不下。
const COLUMNS: usize = 256;

/// 四个子带（LL、HL、LH、HH）合成上一级。(x0, y0) 是结果左上角的坐标，奇偶决定低频从哪边开始。
pub(super) fn synthesize<T: Sample>(bands: [&Band<T>; 4], x0: usize, y0: usize, width: usize, height: usize) -> Band<T> {
    let mut out = Band { width, data: vec![T::default(); width * height] };
    if width == 0 || height == 0 {
        return out;
    }
    // 只有一个样本的方向不滤波：低频原样，高频减半。
    let weights = |length: usize| if length == 1 { [1.0, 0.5] } else { [T::LOW, T::HIGH] };
    let (across, down) = (weights(width), weights(height));
    let halving = |length: usize, high: usize| u32::from(length == 1 && high == 1);
    for (y, row) in out.data.chunks_exact_mut(width).enumerate() {
        let high_y = (y0 + y) % 2;
        // 这一行在子带里是第几行。
        let line = (y0 + y) / 2 - (y0 + 1 - high_y) / 2;
        for high_x in 0..2 {
            let band = bands[high_y * 2 + high_x];
            let source = &band.data[line * band.width..][..band.width];
            let (weight, halvings) = (across[high_x] * down[high_y], halving(width, high_x));
            let first = (x0 + high_x) % 2;
            for (out, value) in row[first.min(width)..].iter_mut().step_by(2).zip(source) {
                *out = value.weigh(weight, halvings);
            }
        }
        if width > 1 {
            lift_row(row, x0 % 2);
        }
        // 列方向的减半排在行方向滤波之后，整数的取整才对得上。
        if halving(height, high_y) == 1 {
            row.iter_mut().for_each(|v| *v = v.weigh(1.0, 1));
        }
    }
    if height > 1 {
        for left in (0..width).step_by(COLUMNS) {
            lift_columns(&mut out.data, width, height, y0 % 2, left..(left + COLUMNS).min(width));
        }
    }
    out
}

/// 两头按镜像延伸；`odd` 是第一个样本的奇偶。
fn lift_row<T: Sample>(row: &mut [T], odd: usize) {
    let last = row.len() - 1;
    for step in 0..T::STEPS {
        let mut start = (step + odd) % 2;
        if start == 0 {
            row[0] = row[0].lift(step, row[1], row[1]);
            start = 2;
        }
        let mut i = start;
        while i < last {
            row[i] = row[i].lift(step, row[i - 1], row[i + 1]);
            i += 2;
        }
        if i == last {
            row[last] = row[last].lift(step, row[last - 1], row[last - 1]);
        }
    }
}

fn lift_columns<T: Sample>(data: &mut [T], width: usize, height: usize, odd: usize, columns: std::ops::Range<usize>) {
    for step in 0..T::STEPS {
        for y in ((step + odd) % 2..height).step_by(2) {
            let (head, tail) = data.split_at_mut(y * width);
            let (own, tail) = tail.split_at_mut(width);
            let above = if y > 0 { &head[(y - 1) * width..] } else { &tail[..width] };
            let below = if y + 1 < height { &tail[..width] } else { above };
            let sides = above[columns.clone()].iter().zip(&below[columns.clone()]);
            for (value, (above, below)) in own[columns.clone()].iter_mut().zip(sides) {
                *value = value.lift(step, *above, *below);
            }
        }
    }
}
