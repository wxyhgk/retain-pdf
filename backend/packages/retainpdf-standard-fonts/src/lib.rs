//! PDF 可以不内嵌 Times、Helvetica、Courier、Symbol 这些标准字体，画页面时要拿别的字体代替，
//! 不然字就没了。这里带一份，[`substitute`] 直接填进 `retainpdf_pdf::Picturing::substitute`。
//!
//! 只有拉丁、希腊字母和常用符号；没内嵌的中日韩字体还是画不出来。
#![forbid(unsafe_code)]

use std::sync::{Arc, OnceLock};

use retainpdf_font::Font;
use retainpdf_pdf::PdfFont;

macro_rules! fonts {
    ($($file:literal),* $(,)?) => { [$(include_bytes!(concat!("../fonts/", $file))),*] };
}

const SANS: usize = 0;
const SERIF: usize = 4;
const FIXED: usize = 8;
const SYMBOL: usize = 12;
const DINGBATS: usize = 13;

/// 前三族各四个：正体、粗体、斜体、粗斜体。
static FILES: [&[u8]; 14] = fonts![
    "RetainSans-Regular.ttf",
    "RetainSans-Bold.ttf",
    "RetainSans-Italic.ttf",
    "RetainSans-BoldItalic.ttf",
    "FoxitSerif.pfb",
    "FoxitSerifBold.pfb",
    "FoxitSerifItalic.pfb",
    "FoxitSerifBoldItalic.pfb",
    "FoxitFixed.pfb",
    "FoxitFixedBold.pfb",
    "FoxitFixedItalic.pfb",
    "FoxitFixedBoldItalic.pfb",
    "FoxitSymbol.pfb",
    "FoxitDingbats.pfb",
];

/// 代替一个没内嵌的字体。
pub fn substitute(font: &PdfFont) -> Option<Arc<Font>> {
    let (bold, italic) = (font.style.bold, font.style.italic);
    load(choose(&font.name, font.flags, font.style.fixed_pitch, bold, italic))
}

/// 自己要写几个字时用的无衬线正体。
pub fn sans() -> Option<Arc<Font>> {
    load(SANS)
}

fn load(index: usize) -> Option<Arc<Font>> {
    static LOADED: [OnceLock<Option<Arc<Font>>>; 14] = [const { OnceLock::new() }; 14];
    LOADED[index].get_or_init(|| Font::parse(FILES[index].to_vec(), 0).map(Arc::new)).clone()
}

/// 名字认得就按名字，认不得按字体描述里的标志。
fn choose(name: &str, flags: i64, fixed: bool, bold: bool, italic: bool) -> usize {
    let name = name.to_ascii_lowercase();
    let has = |words: &[&str]| words.iter().any(|word| name.contains(word));
    if has(&["dingbats"]) {
        return DINGBATS;
    }
    if name.starts_with("symbol") {
        return SYMBOL;
    }
    let family = if has(&["courier", "mono", "consolas"]) {
        FIXED
    } else if has(&["times", "serif", "georgia", "garamond", "palatino", "roman"]) && !has(&["sans"]) {
        SERIF
    } else if has(&["helvetica", "arial", "sans", "verdana", "calibri", "tahoma"]) {
        SANS
    } else if fixed || flags & 1 != 0 {
        FIXED
    } else if flags & 2 != 0 {
        SERIF
    } else {
        SANS
    };
    let bold = bold || has(&["bold", "black", "heavy"]);
    let italic = italic || flags & 64 != 0 || has(&["italic", "oblique"]);
    family + usize::from(bold) + 2 * usize::from(italic)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_font_draws_its_letters() {
        for index in 0..FILES.len() {
            let font = load(index).unwrap_or_else(|| panic!("读不了第 {index} 个字体"));
            let text = match index {
                SYMBOL => "∑αβ∂∫=",
                DINGBATS => "✓★",
                _ => "Az09é–“ﬁ",
            };
            for ch in text.chars() {
                let glyph = font.glyph_for_char(ch).unwrap_or_else(|| panic!("第 {index} 个字体没有 {ch}"));
                assert!(font.outline(glyph).is_some(), "{index} {ch}");
            }
        }
    }

    #[test]
    fn names_and_flags_pick_the_font() {
        let pick = |name: &str, flags| choose(name, flags, false, false, false);
        assert_eq!(pick("Times-BoldItalic", 0), SERIF + 3);
        assert_eq!(pick("TimesNewRomanPS-ItalicMT", 0), SERIF + 2);
        assert_eq!(pick("Helvetica-Oblique", 0), SANS + 2);
        assert_eq!(pick("ArialMT", 34), SANS);
        assert_eq!(pick("CourierNewPS-BoldMT", 0), FIXED + 1);
        assert_eq!(pick("Symbol", 4), SYMBOL);
        assert_eq!(pick("ZapfDingbats", 4), DINGBATS);
        assert_eq!(pick("Unknown", 2), SERIF);
        assert_eq!(pick("Unknown", 1), FIXED);
        assert_eq!(pick("Unknown", 32), SANS);
    }
}
