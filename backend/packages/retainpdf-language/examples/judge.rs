//! 逐行判断：标准输入每行「原文\t译文」（换行、制表符先换成空格），输出「结论\t剩下没翻的」。拿历史任务核对判断用。
use retainpdf_language::{judge, leftover, Leftover, Need};
use std::io::{BufRead, Write};

fn main() -> std::io::Result<()> {
    let mut out = std::io::BufWriter::new(std::io::stdout().lock());
    for line in std::io::stdin().lock().lines() {
        let line = line?;
        let (source, translated) = line.split_once('\t').unwrap_or((&line, ""));
        let need = match judge(source) {
            Need::Nothing(kind) => kind.label(),
            Need::Unsure => "unsure",
            Need::Prose => "prose",
        };
        let left = match leftover(source, translated) {
            Leftover::None => "none",
            Leftover::Whole => "whole",
            Leftover::Sentences(_) => "sentences",
        };
        writeln!(out, "{need}\t{left}")?;
    }
    out.flush()
}
