//! 8×8 的离散余弦变换，正反两个方向（Loeffler 等人的 11 次乘法算法，13 位定点）。
//! 一次算 8 列，编译器能自动向量化；中间一律回绕，坏数据不会溢出报错。
use std::num::Wrapping as W;

type Lane = [W<i32>; 8];
pub type Block = [Lane; 8];

fn odd([a, b, c, d]: [W<i32>; 4]) -> [W<i32>; 4] {
    let shared = (a + c + b + d) * W(9633);
    let (ad, bc) = ((a + d) * W(-7373), (b + c) * W(-20995));
    let (ac, bd) = ((a + c) * W(-16069) + shared, (b + d) * W(-3196) + shared);
    [a * W(2446) + ad + ac, b * W(16819) + bc + bd, c * W(25172) + bc + ac, d * W(12299) + ad + bd]
}

fn transpose(v: &Block) -> Block {
    std::array::from_fn(|y| std::array::from_fn(|x| v[x][y]))
}

fn inverse_pass(v: &mut Block, shift: usize) {
    let round = W(1 << (shift - 1));
    for i in 0..8 {
        let mid = (v[2][i] + v[6][i]) * W(4433);
        let (e2, e3) = (mid - v[6][i] * W(15137), mid + v[2][i] * W(6270));
        let (e0, e1) = ((v[0][i] + v[4][i]) << 13, (v[0][i] - v[4][i]) << 13);
        let even = [e0 + e3, e1 + e2, e1 - e2, e0 - e3];
        let odd = odd([v[7][i], v[5][i], v[3][i], v[1][i]]);
        for k in 0..4 {
            v[k][i] = (even[k] + odd[3 - k] + round) >> shift;
            v[7 - k][i] = (even[k] - odd[3 - k] + round) >> shift;
        }
    }
}

/// 反变换：系数乘好量化表后放进来（`v[行][列]`），得到以 0 为中心的样本。
pub fn inverse(v: &mut Block) {
    inverse_pass(v, 11);
    *v = transpose(v);
    inverse_pass(v, 18);
    *v = transpose(v);
}

fn forward_pass(v: &mut Block, shift: usize) {
    let round = W(1 << (shift - 1));
    for i in 0..8 {
        let sum: [W<i32>; 4] = std::array::from_fn(|k| v[k][i] + v[7 - k][i]);
        let odd = odd([v[3][i] - v[4][i], v[2][i] - v[5][i], v[1][i] - v[6][i], v[0][i] - v[7][i]]);
        let (outer, inner) = (sum[0] - sum[3], sum[1] - sum[2]);
        let mid = (outer + inner) * W(4433);
        v[0][i] = (((sum[0] + sum[3] + sum[1] + sum[2]) << 13) + round) >> shift;
        v[4][i] = (((sum[0] + sum[3] - sum[1] - sum[2]) << 13) + round) >> shift;
        v[2][i] = (mid + outer * W(6270) + round) >> shift;
        v[6][i] = (mid - inner * W(15137) + round) >> shift;
        for k in 0..4 {
            v[7 - 2 * k][i] = (odd[k] + round) >> shift;
        }
    }
}

/// 正变换：结果放大了 8 倍。
pub fn forward(v: &mut Block) {
    *v = transpose(v);
    forward_pass(v, 11);
    *v = transpose(v);
    forward_pass(v, 15);
}
