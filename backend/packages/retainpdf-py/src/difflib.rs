//! `difflib.SequenceMatcher(None, a, b).ratio()`，连「长文里太常见的字不拿来起头」（autojunk）也一样。
use std::collections::HashMap;

/// 有多像，0 到 1。
pub fn ratio(a: &str, b: &str) -> f64 {
    let (a, b): (Vec<char>, Vec<char>) = (a.chars().collect(), b.chars().collect());
    let total = a.len() + b.len();
    if total == 0 {
        return 1.0;
    }
    let mut places: HashMap<char, Vec<usize>> = HashMap::new();
    for (at, char) in b.iter().enumerate() {
        places.entry(*char).or_default().push(at);
    }
    if b.len() >= 200 {
        let common = b.len() / 100 + 1;
        places.retain(|_, at| at.len() <= common);
    }
    let (mut same, mut todo) = (0, vec![(0, a.len(), 0, b.len())]);
    while let Some((a0, a1, b0, b1)) = todo.pop() {
        let (i, j, size) = longest(&a, &b, &places, (a0, a1), (b0, b1));
        if size == 0 {
            continue;
        }
        same += size;
        if a0 < i && b0 < j {
            todo.push((a0, i, b0, j));
        }
        if i + size < a1 && j + size < b1 {
            todo.push((i + size, a1, j + size, b1));
        }
    }
    2.0 * same as f64 / total as f64
}

/// 两段里最长的一段相同的字；一样长的取最靠前的，再往两头接上太常见的字。
fn longest(
    a: &[char], b: &[char], places: &HashMap<char, Vec<usize>>, (a0, a1): (usize, usize), (b0, b1): (usize, usize),
) -> (usize, usize, usize) {
    let (mut i, mut j, mut size) = (a0, b0, 0);
    // 以上一个字和 b[j] 结尾的那段有多长。
    let mut row: HashMap<usize, usize> = HashMap::new();
    for (at, char) in (a0..a1).zip(&a[a0..a1]) {
        let mut next = HashMap::new();
        let found = places.get(char).map_or(&[][..], Vec::as_slice);
        let start = found.partition_point(|j| *j < b0);
        for bj in found[start..].iter().copied().take_while(|bj| *bj < b1) {
            let length = bj.checked_sub(1).and_then(|before| row.get(&before)).copied().unwrap_or(0) + 1;
            next.insert(bj, length);
            if length > size {
                (i, j, size) = (at + 1 - length, bj + 1 - length, length);
            }
        }
        row = next;
    }
    while i > a0 && j > b0 && a[i - 1] == b[j - 1] {
        (i, j, size) = (i - 1, j - 1, size + 1);
    }
    while i + size < a1 && j + size < b1 && a[i + size] == b[j + size] {
        size += 1;
    }
    (i, j, size)
}

#[cfg(test)]
mod tests {
    use super::ratio;

    /// 数字是 Python 3.11 算的。
    #[test]
    fn matches_python() {
        assert_eq!(ratio("", ""), 1.0);
        assert_eq!(ratio("abcd", "bcde"), 0.75);
        assert_eq!(ratio("S^{'}_{rs}", "S'_{rs}"), 14.0 / 17.0);
        let long = "ab".repeat(150);
        assert_eq!(ratio(&long, &long), 1.0);
        assert_eq!(ratio(&format!("x{long}"), &long), 0.0);
    }
}
