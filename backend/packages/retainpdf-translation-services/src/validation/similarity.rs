//! `difflib.SequenceMatcher(None, a, b).ratio()`。

/// 两段文字有多像，0 到 1。按字节比，只给纯 ASCII 的用。
pub(super) fn ratio(a: &[u8], b: &[u8]) -> f64 {
    if a.is_empty() && b.is_empty() {
        return 1.0;
    }
    let mut places: Vec<Vec<usize>> = vec![Vec::new(); 256];
    for (at, byte) in b.iter().enumerate() {
        places[usize::from(*byte)].push(at);
    }
    if b.len() >= 200 {
        // difflib 的 autojunk：第二段够长时，出现太多次的字不拿来起头。
        let limit = b.len() / 100 + 1;
        places.iter_mut().filter(|at| at.len() > limit).for_each(Vec::clear);
    }
    let mut matched = 0;
    let mut todo = vec![(0, a.len(), 0, b.len())];
    while let Some((a_from, a_to, b_from, b_to)) = todo.pop() {
        let (i, j, size) = longest_match(a, b, &places, (a_from, a_to, b_from, b_to));
        if size > 0 {
            matched += size;
            todo.push((a_from, i, b_from, j));
            todo.push((i + size, a_to, j + size, b_to));
        }
    }
    2.0 * matched as f64 / (a.len() + b.len()) as f64
}

/// 最长的一段相同，`(a 里的位置, b 里的位置, 长度)`；一样长的取最靠前的。
fn longest_match(
    a: &[u8], b: &[u8], places: &[Vec<usize>], (a_from, a_to, b_from, b_to): (usize, usize, usize, usize),
) -> (usize, usize, usize) {
    let (mut i, mut j, mut size) = (a_from, b_from, 0);
    // 到 b 的每个位置为止，已经连着相同了多长；上一行和这一行。
    let mut before: Vec<(usize, usize)> = Vec::new();
    for (at, byte) in a.iter().enumerate().take(a_to).skip(a_from) {
        let mut row = Vec::new();
        let mut old = before.iter().peekable();
        let here = &places[usize::from(*byte)];
        for &place in here[here.partition_point(|place| *place < b_from)..].iter().take_while(|place| **place < b_to) {
            while old.next_if(|(end, _)| end + 1 < place).is_some() {}
            let length = 1 + old.peek().filter(|(end, _)| end + 1 == place).map_or(0, |(_, length)| *length);
            row.push((place, length));
            if length > size {
                (i, j, size) = (at + 1 - length, place + 1 - length, length);
            }
        }
        before = row;
    }
    while i > a_from && j > b_from && a[i - 1] == b[j - 1] {
        (i, j, size) = (i - 1, j - 1, size + 1);
    }
    while i + size < a_to && j + size < b_to && a[i + size] == b[j + size] {
        size += 1;
    }
    (i, j, size)
}

#[cfg(test)]
mod tests {
    use super::ratio;

    /// 期望值取自 Python 3.11 的 difflib。
    #[test]
    fn matches_difflib() {
        assert_eq!(ratio(b"", b""), 1.0);
        assert_eq!(ratio(b"abcd", b"bcde"), 0.75);
        assert_eq!(ratio(b"the quick brown fox", b"the brown quick fox"), 0.6842105263157895);
        let long = "energy of the state is given by the sum ".repeat(6);
        assert_eq!(ratio(long.as_bytes(), long.replace("given", "found").as_bytes()), 0.09583333333333334);
    }
}
