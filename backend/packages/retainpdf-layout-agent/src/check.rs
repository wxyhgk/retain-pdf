//! 事后检查：哪些块的文字没出现在成品里。
//!
//! 只数字，不评判排版：块的文字和成品 PDF 抽出来的文字都去掉空白、标点、大小写，按 6 个字一段比，找到的不到一半就算没找到。
//! 公式（`$…$`）和图不查——成品里的公式抽不出能比的文字，这一点跟模型也说明白。
use retainpdf_py::unicode::{is_alnum, nfkc};
use retainpdf_py::{prefix, squeeze, Result};
use retainpdf_regex::{regex, Flags};

const SHINGLE: usize = 6;
const FOUND_RATIO: f64 = 0.5;
/// 去掉公式和标点以后不到这么多字的块不查（编号、单个符号，在别处撞上也说明不了什么）。
const MIN_CHARS: usize = 4;
const MOST_LISTED: usize = 60;

/// 要排的一块。
#[derive(Clone, Debug, PartialEq)]
pub struct Block {
    pub id: String,
    pub page: i64,
    pub kind: String,
    /// 成品里该出现的文字：有译文是译文，没有（公式、保留原文的）是原文。
    pub text: String,
}

#[derive(Clone, Debug, PartialEq)]
pub struct Missing {
    pub block: Block,
    pub found: f64,
}

fn letters(text: &str) -> Vec<char> {
    // 识别出来的 3x3 排成 3×3 是对的写法，当同一个字比
    nfkc(text).to_lowercase().replace('×', "x").chars().filter(|char| is_alnum(*char)).collect()
}

/// 按公式、HTML 标签切开（表格是 HTML，一格一段）。
fn split(text: &str) -> Result<Vec<Vec<char>>> {
    let math = regex!(r"\$\$.+?\$\$|(?<!\\)\$[^$]+?(?<!\\)\$", Flags::DOTALL);
    let (tag, latex) = (regex!(r"</?[A-Za-z][^<>]*>"), regex!(r"\\[A-Za-z]+|\\."));
    let mut pieces = Vec::new();
    for chunk in math.split(text, 0)?.into_iter().flatten() {
        for part in tag.split(chunk, 0)?.into_iter().flatten() {
            pieces.push(letters(&latex.sub("", part)?));
        }
    }
    Ok(pieces)
}

pub fn missing_blocks(blocks: &[Block], output: &str) -> Result<Vec<Missing>> {
    let haystack: String = letters(output).into_iter().collect();
    let mut missing = Vec::new();
    for block in blocks.iter().filter(|block| block.kind != "formula") {
        let pieces = split(&block.text)?;
        if pieces.iter().map(Vec::len).sum::<usize>() < MIN_CHARS {
            continue;
        }
        let shingles: Vec<&[char]> = pieces
            .iter()
            .filter(|piece| !piece.is_empty())
            .flat_map(|piece| piece.windows(SHINGLE.min(piece.len())))
            .collect();
        let there = shingles.iter().filter(|shingle| haystack.contains(&shingle.iter().collect::<String>())).count();
        let found = there as f64 / shingles.len() as f64;
        if found < FOUND_RATIO {
            missing.push(Missing { block: block.clone(), found });
        }
    }
    Ok(missing)
}

pub fn describe(missing: &[Missing]) -> String {
    let line = |Missing { block, found }: &Missing| {
        let flat = squeeze(&block.text);
        let short = prefix(&flat, 60);
        let more = if short.len() < flat.len() { "……" } else { "" };
        format!("- {}（第 {} 页，{}，找到 {:.0}%）：{short}{more}", block.id, block.page, block.kind, found * 100.0)
    };
    let mut lines: Vec<String> = missing.iter().take(MOST_LISTED).map(line).collect();
    if missing.len() > MOST_LISTED {
        lines.push(format!("- ……还有 {} 块", missing.len() - MOST_LISTED));
    }
    lines.join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;

    fn block(kind: &str, text: &str) -> Block {
        Block { id: "p001-b001".into(), page: 1, kind: kind.into(), text: text.into() }
    }

    #[test]
    fn finds_what_was_left_out() {
        let output = "第一章 引言\n能量守恒定律说的是总量不变，卷积核是 3×3 的。";
        let missing = |kind: &str, text: &str| missing_blocks(&[block(kind, text)], output).unwrap();
        for there in ["能量守恒，定律说的是\n总量不变", "卷积核是 3x3 的", "能量守恒定律 $E = mc^2$ 说的是总量不变", "<td>第一章</td><td>引言</td>"] {
            assert_eq!(missing("body", there), [], "{there}");
        }
        assert_eq!(missing("body", "动量也守恒，角动量也一样")[0].found, 0.0);
        // 公式、太短的不查
        assert_eq!(missing("formula", "$$ 完全没有的内容 $$"), []);
        assert_eq!(missing("body", "(12)"), []);
    }

    #[test]
    fn the_list_is_short() {
        let missing = Missing { block: block("body", &"长 ".repeat(70)), found: 0.286 };
        let text = describe(&vec![missing; 61]);
        assert!(text.starts_with(&format!("- p001-b001（第 1 页，body，找到 29%）：{}……\n", "长 ".repeat(30))));
        assert!(text.ends_with("\n- ……还有 1 块"));
    }
}
