//! MQ 算术解码器：JBIG2（T.88 附录 E）和 JPEG 2000（T.800 附录 C）用的是同一个。

/// 每个状态：Qe、大概率后的状态、小概率后的状态、要不要翻转大概率符号。
#[rustfmt::skip]
pub(crate) const STATES: [(u16, u8, u8, u8); 47] = [
    (0x5601, 1, 1, 1), (0x3401, 2, 6, 0), (0x1801, 3, 9, 0), (0x0AC1, 4, 12, 0), (0x0521, 5, 29, 0),
    (0x0221, 38, 33, 0), (0x5601, 7, 6, 1), (0x5401, 8, 14, 0), (0x4801, 9, 14, 0), (0x3801, 10, 14, 0),
    (0x3001, 11, 17, 0), (0x2401, 12, 18, 0), (0x1C01, 13, 20, 0), (0x1601, 29, 21, 0), (0x5601, 15, 14, 1),
    (0x5401, 16, 14, 0), (0x5101, 17, 15, 0), (0x4801, 18, 16, 0), (0x3801, 19, 17, 0), (0x3401, 20, 18, 0),
    (0x3001, 21, 19, 0), (0x2801, 22, 19, 0), (0x2401, 23, 20, 0), (0x2201, 24, 21, 0), (0x1C01, 25, 22, 0),
    (0x1801, 26, 23, 0), (0x1601, 27, 24, 0), (0x1401, 28, 25, 0), (0x1201, 29, 26, 0), (0x1101, 30, 27, 0),
    (0x0AC1, 31, 28, 0), (0x09C1, 32, 29, 0), (0x08A1, 33, 30, 0), (0x0521, 34, 31, 0), (0x0441, 35, 32, 0),
    (0x02A1, 36, 33, 0), (0x0221, 37, 34, 0), (0x0141, 38, 35, 0), (0x0111, 39, 36, 0), (0x0085, 40, 37, 0),
    (0x0049, 41, 38, 0), (0x0025, 42, 39, 0), (0x0015, 43, 40, 0), (0x0009, 44, 41, 0), (0x0005, 45, 42, 0),
    (0x0001, 45, 43, 0), (0x5601, 46, 46, 0),
];

/// 上下文就是一个字节：`状态 << 1 | 大概率符号`。按它直接查：Qe，以及大、小概率之后的新上下文。
const NEXT: [(u32, u8, u8); 94] = {
    let mut table = [(0, 0, 0); 94];
    let mut i = 0;
    while i < 94 {
        let (qe, more, less, flip) = STATES[i / 2];
        let mps = i as u8 & 1;
        table[i] = (qe as u32, more << 1 | mps, less << 1 | (mps ^ flip));
        i += 1;
    }
    table
};

/// 数据用完后按标准一直补 1；补了这么多字节还没停，就是数据缺了。
const PADDING: usize = 64;

pub(crate) struct Mq<'a> {
    data: &'a [u8],
    pos: usize,
    c: u32,
    a: u32,
    count: u32,
}

impl<'a> Mq<'a> {
    pub fn new(data: &'a [u8]) -> Self {
        let mut mq = Self { data, pos: 0, c: 0, a: 0x8000, count: 0 };
        mq.c = mq.byte(0) << 16;
        mq.fill();
        mq.c <<= 7;
        mq.count -= 7;
        mq
    }

    fn byte(&self, at: usize) -> u32 {
        self.data.get(at).map_or(0xff, |b| u32::from(*b))
    }

    fn fill(&mut self) {
        let next = self.byte(self.pos + 1);
        if self.byte(self.pos) != 0xff {
            self.pos += 1;
            self.c += next << 8;
            self.count = 8;
        } else if next > 0x8f {
            self.c += 0xff00;
            self.count = 8;
            // 只在真的没有数据时往前数，用来发现数据缺了。
            self.pos += usize::from(self.pos >= self.data.len());
        } else {
            self.pos += 1;
            self.c += next << 9;
            self.count = 7;
        }
    }

    pub fn exhausted(&self) -> bool {
        self.pos > self.data.len() + PADDING
    }

    #[inline]
    pub fn bit(&mut self, context: &mut u8) -> u32 {
        let (qe, more, less) = NEXT[usize::from(*context).min(93)];
        let mps = u32::from(*context & 1);
        self.a -= qe;
        let low = self.c >> 16 < qe;
        if !low {
            self.c -= qe << 16;
            if self.a & 0x8000 != 0 {
                return mps;
            }
        }
        // 两段长度倒挂时，大小概率互换。
        let likely = low == (self.a < qe);
        if low {
            self.a = qe;
        }
        *context = if likely { more } else { less };
        while self.a & 0x8000 == 0 {
            if self.count == 0 {
                self.fill();
            }
            self.a <<= 1;
            self.c <<= 1;
            self.count -= 1;
        }
        if likely {
            mps
        } else {
            1 - mps
        }
    }
}

#[cfg(test)]
pub(crate) mod testing {
    use super::STATES;

    /// 测试用的编码器（T.88 附录 E.2）。
    pub struct Encoder {
        out: Vec<u8>,
        c: u32,
        a: u32,
        count: u32,
    }

    impl Encoder {
        pub fn new() -> Self {
            // 第一个字节是占位的，收尾时丢掉。
            Self { out: vec![0], c: 0, a: 0x8000, count: 12 }
        }

        pub fn bit(&mut self, context: &mut u8, bit: u32) {
            let (qe, more, less, flip) = STATES[usize::from(*context >> 1)];
            let (qe, mps) = (u32::from(qe), *context & 1);
            self.a -= qe;
            if bit == u32::from(mps) {
                if self.a & 0x8000 != 0 {
                    self.c += qe;
                    return;
                }
                if self.a < qe {
                    self.a = qe;
                } else {
                    self.c += qe;
                }
                *context = more << 1 | mps;
            } else {
                if self.a < qe {
                    self.c += qe;
                } else {
                    self.a = qe;
                }
                *context = less << 1 | (mps ^ flip);
            }
            while self.a & 0x8000 == 0 {
                self.a <<= 1;
                self.c <<= 1;
                self.count -= 1;
                if self.count == 0 {
                    self.byte_out();
                }
            }
        }

        fn byte_out(&mut self) {
            let last = self.out.len() - 1;
            if self.out[last] != 0xff && self.c >= 0x800_0000 {
                self.out[last] += 1;
                self.c &= 0x7ff_ffff;
            }
            if self.out[last] == 0xff {
                self.out.push((self.c >> 20) as u8);
                self.c &= 0xf_ffff;
                self.count = 7;
            } else {
                self.out.push((self.c >> 19) as u8);
                self.c &= 0x7_ffff;
                self.count = 8;
            }
        }

        pub fn finish(mut self) -> Vec<u8> {
            let limit = self.c + self.a;
            self.c |= 0xffff;
            if self.c >= limit {
                self.c -= 0x8000;
            }
            for _ in 0..2 {
                self.c <<= self.count;
                self.byte_out();
            }
            if self.out.last() != Some(&0xff) {
                self.out.push(0xff);
            }
            self.out.push(0xac);
            self.out.split_off(1)
        }
    }

    #[test]
    fn round_trips() {
        let mut random = crate::testing::Random(3);
        for bias in [2, 5, 200, 40000] {
            let bits: Vec<(usize, u32)> = (0..20000).map(|_| (random.below(9), u32::from(random.below(bias) == 0))).collect();
            let (mut encoder, mut contexts) = (Encoder::new(), [0u8; 9]);
            bits.iter().for_each(|(c, bit)| encoder.bit(&mut contexts[*c], *bit));
            let data = encoder.finish();
            let (mut mq, mut contexts) = (super::Mq::new(&data), [0u8; 9]);
            assert!(bits.iter().all(|(c, bit)| mq.bit(&mut contexts[*c]) == *bit));
            assert!(!mq.exhausted());
        }
    }
}
