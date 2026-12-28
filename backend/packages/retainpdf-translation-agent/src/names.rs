//! 从原文里认出带连字符的人名（Hartree–Fock、Born–Oppenheimer）：理工书里一律保留英文。
//!
//! 认法：每一段都是首字母大写、三个字母以上的词；标题不看（标题里每个词都大写）。书里当普通词用过的不算：
//! - 有一段是小写的同一个词出现过（many-electron、Slater-type）；
//! - 每一段都以小写出现过（Many-Electron 只在文献标题里见到）；
//! - 只有一部分以小写出现过的（born、stern 也是普通词），要见过它后面跟着小写词；
//! - 国别、语言、方位、月份，和常见的前后缀。
use crate::memory::fold_dashes;
use crate::text::{is_lower, lstrip};
use retainpdf_regex::{regex, Lenient};
use std::collections::HashSet;

const NOT_NAMES: &str = "anglo sino indo franco euro afro judeo greco american european asian african english british french \
    german dutch spanish italian russian chinese japanese korean indian christian jewish islamic pacific atlantic asia europe \
    africa america north south east west northern southern eastern western january february march april may june july august \
    september october november december monday tuesday wednesday thursday friday saturday sunday spring summer autumn winter \
    sun earth moon cartesian gaussian non nano micro macro multi pseudo quasi semi self computer open closed assisted based \
    driven aware dependent type like shell level order scale free";
/// 词尾一看就是普通词的：Non-Negative、Pseudo-Classical、Nano-Porous
const COMMON_ENDINGS: [&str; 7] = ["ative", "itive", "ical", "ous", "tion", "able", "ible"];

struct Found {
    /// 连字符统一成 `-` 的写法。
    name: String,
    /// 第一次见到时的写法。
    spelling: String,
    /// 见过后面跟着小写词。
    in_running_text: bool,
}

/// `texts`（正文各段，公式已去掉）里带连字符的人名，按第一次出现的顺序。
pub fn hyphenated_names(texts: impl IntoIterator<Item = String>) -> Vec<String> {
    let hyphenated = regex!(r"(?<![\w\-‐-–])[^\W\d_]{3,}(?:[-‐-–][^\W\d_]{3,})+(?![\w\-‐-–])");
    let word = regex!(r"[^\W\d_]+");
    let mut found: Vec<Found> = Vec::new();
    let (mut half_lower, mut lowercase) = (HashSet::new(), HashSet::new());
    for text in texts {
        for spot in hyphenated.each(&text) {
            let name = fold_dashes(spot.as_str());
            if !name.split('-').all(is_name_part) {
                half_lower.insert(name.to_lowercase());
                continue;
            }
            let in_running_text = word.lead(lstrip(&text[spot.end()..])).is_some_and(|next| is_lower(next.as_str()));
            match found.iter_mut().find(|known| known.name == name) {
                Some(known) => known.in_running_text |= in_running_text,
                None => found.push(Found { name, spelling: spot.as_str().to_owned(), in_running_text }),
            }
        }
        lowercase.extend(word.each(&text).map(|word| word.as_str()).filter(|word| is_lower(word)).map(str::to_owned));
    }
    let not_names: HashSet<&str> = NOT_NAMES.split_ascii_whitespace().collect();
    let is_name = |found: &Found| {
        let lower = found.name.to_lowercase();
        let parts: Vec<&str> = lower.split('-').collect();
        let common = parts.iter().filter(|part| lowercase.contains(**part)).count();
        let is_ordinary = |part: &&str| not_names.contains(part) || COMMON_ENDINGS.iter().any(|end| part.ends_with(end));
        !half_lower.contains(&lower)
            && !parts.iter().any(is_ordinary)
            && common < parts.len()
            && (common == 0 || found.in_running_text)
    };
    found.into_iter().filter(is_name).map(|found| found.spelling).collect()
}

/// 首字母大写、第二个字母小写（NMR-HPLC 这种缩写不算）。
fn is_name_part(part: &str) -> bool {
    let mut chars = part.chars();
    chars.next().is_some_and(char::is_uppercase) && chars.next().is_some_and(char::is_lowercase)
}
