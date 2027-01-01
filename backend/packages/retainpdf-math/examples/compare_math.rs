//! 按名字调这个包的函数，`tests/python_cases.rs` 用它的分发。直接运行时标准输入每行 `[函数, 参数…]`，每行回结果；报错回 `{"error": [类型, 文字]}`。
use retainpdf_json::{array, object, to_string, Style, Value};
use retainpdf_math::*;
use std::io::{self, BufRead, Write};

fn call(name: &str, a: &str, b: &Value) -> Result<Value> {
    let second = b.as_str().unwrap_or_default();
    Ok(match name {
        "balanced_inline" => spans::has_balanced_inline_math_delimiters(a).into(),
        "formula_spans" => spans::formula_spans(a).into_iter().map(|(tex, display)| array![tex, display]).collect(),
        "compact_tex" => spans::compact_tex(a).into(),
        "unbalanced_brace" => checks::unbalanced_brace_math_spans(a, second).into(),
        "dropped" => checks::dropped_latex_commands(a, second).into_iter().map(|(name, count)| array![name, count]).collect(),
        "collapse" => source_repair::collapse_doubled_command_backslashes(a).into_owned().into(),
        "separate" => source_repair::separate_double_scripts(a).into_owned().into(),
        "balance" => source_repair::balance_left_right(a).into_owned().into(),
        "balanced_dollars" => direct_typst::has_balanced_unescaped_dollars(a).into(),
        "close_trailing" => direct_typst::close_trailing_inline_math(a).into(),
        "direct_typst" => direct_typst::normalize_direct_typst_translation(a).into(),
        "rewrites" => direct_typst::find_mitex_rewrites(a).into_iter().map(|(name, hint)| array![name, hint]).collect(),
        "fullwidth" => a.chars().map(direct_typst::is_fullwidth_punctuation).collect(),
        "angstrom_text" => render_prep::normalize_angstrom_in_text(a).into_owned().into(),
        "prepare" => {
            let (text, is_math) = render_prep::prepare_formula_for_render(a, b.as_bool() == Some(true))?;
            array![text, is_math]
        }
        "normalize" => normalize::normalize_formula_for_latex_math(a)?.into(),
        "simplify" => normalize::aggressively_simplify_formula_for_latex_math(a)?.into(),
        "unrenderable" => {
            let found = render_check::unrenderable_formulas(a, second, render_check::NativeRenderer::shared())?;
            found.map_or(Value::Null, |items| items.into_iter().map(|item| array![item.tex, item.error]).collect())
        }
        _ => panic!("没有 {name}"),
    })
}

pub fn answer(request: &Value) -> Value {
    call(request[0].as_str().unwrap_or_default(), request[1].as_str().unwrap_or_default(), &request[2])
        .unwrap_or_else(|error| object! { "error" => array![error.kind, error.message] })
}

fn main() -> io::Result<()> {
    let mut out = io::BufWriter::new(io::stdout().lock());
    for line in io::stdin().lock().lines() {
        let request = retainpdf_json::parse(&line?).expect("不是 JSON");
        writeln!(out, "{}", to_string(&answer(&request), &Style::default()))?;
    }
    out.flush()
}
