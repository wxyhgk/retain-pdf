//! 比数值用的十进制数，只有 Python `decimal` 里用得到的那点：非负数，乘 10 的几次方，按 28 位有效数字舍入。
use retainpdf_py::{digit, Error, Result};

const PRECISION: usize = 28;
const MAX_EXPONENT: i64 = 999_999;
const MIN_EXPONENT: i64 = -1_000_026;

/// `digits` 当整数，乘 10 的 `exponent` 次方。两头不留 0，所以相等就是值相等；零是空串。
#[derive(Clone, Debug, PartialEq, Eq, Hash)]
pub(super) struct Decimal {
    digits: Vec<u8>,
    exponent: i64,
}

impl Decimal {
    /// `12`、`3.50`。
    pub fn parse(text: &str) -> Self {
        let fraction = text.split_once('.').map_or(0, |(_, fraction)| fraction.chars().count());
        Self::new(text.chars().filter_map(digit).collect(), -(fraction as i64))
    }

    fn new(mut digits: Vec<u8>, mut exponent: i64) -> Self {
        while digits.last() == Some(&0) {
            digits.pop();
            exponent += 1;
        }
        digits.drain(..digits.iter().take_while(|digit| **digit == 0).count());
        if digits.is_empty() || exponent < MIN_EXPONENT {
            return Self { digits: Vec::new(), exponent: 0 };
        }
        Self { digits, exponent }
    }

    /// 四舍六入五成双。
    fn rounded(&self) -> Self {
        let mut digits = self.digits.clone();
        if digits.len() <= PRECISION {
            return self.clone();
        }
        let rest = digits.split_off(PRECISION);
        let mut exponent = self.exponent + rest.len() as i64;
        // 末位不是 0，所以恰好一半只能是单独一个 5。
        if rest[0] > 5 || rest[0] == 5 && (rest.len() > 1 || digits[PRECISION - 1] % 2 == 1) {
            match digits.iter().rposition(|digit| *digit < 9) {
                Some(at) => {
                    digits[at] += 1;
                    digits[at + 1..].fill(0);
                }
                None => {
                    digits = vec![1];
                    exponent += PRECISION as i64;
                }
            }
        }
        Self::new(digits, exponent)
    }

    /// 乘 10 的 `power` 次方；太大了和 Python 一样报 `Overflow`。
    pub fn times_ten_to(&self, power: i64) -> Result<Self> {
        let rounded = self.rounded();
        let exponent = rounded.exponent.saturating_add(power);
        let is_too_big = !rounded.digits.is_empty() && exponent.saturating_add(rounded.digits.len() as i64 - 1) > MAX_EXPONENT;
        if power > MAX_EXPONENT || is_too_big {
            return Err(Error::new("Overflow", "[<class 'decimal.Overflow'>]"));
        }
        Ok(Self::new(rounded.digits, exponent))
    }

    /// 不小于 10 的 `power` 次方。
    pub fn is_at_least_ten_to(&self, power: i64) -> bool {
        !self.digits.is_empty() && self.exponent + self.digits.len() as i64 > power
    }

    /// 不用科学计数法，不留多余的 0。
    pub fn to_text(&self) -> String {
        let Self { digits, exponent } = self.rounded();
        let mut text: String = digits.iter().map(|digit| char::from(b'0' + digit)).collect();
        let point = text.len() as i64 + exponent;
        if exponent >= 0 {
            text.extend(std::iter::repeat_n('0', exponent as usize));
        } else if point > 0 {
            text.insert(point as usize, '.');
        } else {
            text.insert_str(0, &format!("0.{}", "0".repeat(-point as usize)));
        }
        if text.is_empty() { "0".into() } else { text }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn same_value_same_text() {
        let text = |text: &str| Decimal::parse(text).to_text();
        assert_eq!(text("007.50"), "7.5");
        assert_eq!(text("0.00"), "0");
        assert_eq!(text("1200"), "1200");
        assert_eq!(text("0.0125"), "0.0125");
        assert_eq!(Decimal::parse("3.0"), Decimal::parse("3"));
        assert_eq!(Decimal::parse("7.61").times_ten_to(-19).unwrap().to_text(), "0.000000000000000000761");
        assert_eq!(Decimal::parse("3").times_ten_to(1_000_000).unwrap_err().kind, "Overflow");
        assert_eq!(text("12345678901234567890123456785"), "12345678901234567890123456780");
        assert_eq!(text("99999999999999999999999999995"), "100000000000000000000000000000");
    }
}
