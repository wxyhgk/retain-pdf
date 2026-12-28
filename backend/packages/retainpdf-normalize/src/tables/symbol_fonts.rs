//! 符号字体的错码对照表：文字层抽出来的字和页面上画的不一样的字体（没有正确的 ToUnicode）。
//!
//! 每一项都把字形渲染出来看图核对过；只收核对过的字体，别的不动。
use crate::passes::unicode::is_alpha;

/// 字体名，和「文字层的字、页面上的字」一对对连着写。
const FONTS: [(&str, &str); 10] = [
    // Elsevier、RSC 的 Advent 字体。
    ("AdvP4C4E74", "\x02−\x03·\x04×0′h⟨i⟩"),
    ("AdvPi1", "4>DΔbβmμpπsσ"),
    ("AdvPi2", "FΦlλpπtτ"),
    ("AdvEls-ent4", "o<"),
    ("AdvEls-ent5", "1°p∝"),
    ("AdvEls-ent6", "Q="),
    ("AdvEls-ent7", "B∼E≈"),
    // Universal、MathematicalPi 字体。Python 版里 `…MathP` 少一个 i：MuPDF 的字体名连子集前缀最多 31 个字，这里拿到的是全名。
    ("MathematicalPi-Six", "/∠"),
    ("Universal-GreekwithMathPi", ";∼DΔ[≡dδkκÞ≠"),
    ("Universal-NewswithCommPi", "8′9″"),
];

/// 去掉子集前缀 `ABCDEF+`。
fn base_name(font: &str) -> &str {
    let Some((at, _)) = font.char_indices().nth(6) else { return font };
    let (prefix, rest) = font.split_at(at);
    let is_subset = prefix.chars().all(|char| is_alpha(char) && !char.is_lowercase()) && prefix.contains(char::is_uppercase);
    rest.strip_prefix('+').filter(|name| is_subset && !name.is_empty()).unwrap_or(font)
}

/// 这个字体里的这个字，页面上实际画的是什么；不在表里就原样还回去。
pub fn fix_symbol_char(font: &str, char: char) -> char {
    let name = base_name(font);
    let Some((_, pairs)) = FONTS.iter().find(|(own, _)| *own == name) else { return char };
    let mut pairs = pairs.chars();
    while let (Some(from), Some(to)) = (pairs.next(), pairs.next()) {
        if from == char {
            return to;
        }
    }
    char
}
