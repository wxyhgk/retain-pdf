//! UTC 时间写成文字。
use std::time::{SystemTime, UNIX_EPOCH};

/// 1970 年起的微秒数。
pub fn micros(time: SystemTime) -> i64 {
    time.duration_since(UNIX_EPOCH).map_or(0, |since| since.as_micros() as i64)
}

/// 到秒的 `2026-12-28T09:30:00`，后面接不接小数、`Z` 由调用方定。
fn seconds_text(micros: i64) -> String {
    let seconds = micros.div_euclid(1_000_000);
    let (days, rest) = (seconds.div_euclid(86400), seconds.rem_euclid(86400));
    // 把 3 月当一年的开头，闰日就总在年底。
    let shifted = days + 719_468;
    let era = shifted.div_euclid(146_097);
    let day_of_era = shifted.rem_euclid(146_097);
    let year_of_era = (day_of_era - day_of_era / 1460 + day_of_era / 36524 - day_of_era / 146_096) / 365;
    let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
    let month = (5 * day_of_year + 2) / 153;
    let day = day_of_year - (153 * month + 2) / 5 + 1;
    let month = if month < 10 { month + 3 } else { month - 9 };
    let year = era * 400 + year_of_era + i64::from(month <= 2);
    format!("{year:04}-{month:02}-{day:02}T{:02}:{:02}:{:02}", rest / 3600, rest / 60 % 60, rest % 60)
}

/// `2026-12-28T09:30:00Z`
pub fn to_seconds(micros: i64) -> String {
    seconds_text(micros) + "Z"
}

/// `2026-12-28T09:30:00.123Z`，多出来的位数舍去。
pub fn to_millis(micros: i64) -> String {
    format!("{}.{:03}Z", seconds_text(micros), micros.rem_euclid(1_000_000) / 1000)
}

/// `isoformat()`：微秒正好是 0 时不写小数。
pub fn to_micros(micros: i64) -> String {
    match micros.rem_euclid(1_000_000) {
        0 => to_seconds(micros),
        rest => format!("{}.{rest:06}Z", seconds_text(micros)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn dates() {
        assert_eq!(to_seconds(0), "1970-01-01T00:00:00Z");
        assert_eq!(to_micros(951_782_400_000_000), "2000-02-29T00:00:00Z");
        assert_eq!(to_micros(1_798_448_645_000_120), "2026-12-28T09:04:05.000120Z");
        assert_eq!(to_millis(4_107_542_399_999_999), "2100-02-28T23:59:59.999Z");
        assert_eq!(to_millis(4_107_542_400_000_000), "2100-03-01T00:00:00.000Z");
        assert_eq!(to_millis(253_402_300_799_999_999), "9999-12-31T23:59:59.999Z");
    }
}
