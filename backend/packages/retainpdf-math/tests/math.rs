//! 从以前 Python 的 `backend/math/tests` 和流水线里直接测这个包的几处测试搬来。
use retainpdf_math::checks::{dropped_latex_commands, unbalanced_brace_math_spans};
use retainpdf_math::direct_typst::*;
use retainpdf_math::normalize::{aggressively_simplify_formula_for_latex_math, normalize_formula_for_latex_math};
use retainpdf_math::registry::{command, latex_commands};
use retainpdf_math::render_prep::{normalize_angstrom_in_text, prepare_formula_for_render};
use retainpdf_math::source_repair::{balance_left_right, collapse_doubled_command_backslashes};
use retainpdf_math::spans::{formula_spans, has_balanced_inline_math_delimiters, math_spans};

fn prepare(tex: &str, is_display: bool) -> (String, bool) {
    prepare_formula_for_render(tex, is_display).unwrap()
}

fn normalize(tex: &str) -> String {
    normalize_formula_for_latex_math(tex).unwrap()
}

#[test]
fn finds_inline_and_display_formulas() {
    assert_eq!(math_spans(r"a $x^2$ b $$\sum_i y$$ c \$5 d $ $"), ["x^2", r"\sum_i y"]);
    assert_eq!(formula_spans("$$a$$$b$"), [("a", true), ("b", false)]);
    assert_eq!(formula_spans("$$a$ b$"), [("$a", false)]);
}

#[test]
fn dollars_inside_inline_code_are_literal() {
    for text in [r"$a$ \$ $b$", "运行 `echo $HOME`，再看 $E(x)$", "", "``$`"] {
        assert!(has_balanced_inline_math_delimiters(text), "{text}");
    }
    for text in ["$a$ $b", "`echo`，再看 $E(x)", "`echo $HOME\n`"] {
        assert!(!has_balanced_inline_math_delimiters(text), "{text}");
    }
}

#[test]
fn unbalanced_braces_are_blamed_only_when_the_source_was_fine() {
    let source = r"$ \rho_{s}(\mathbf{r}) $ and OCR junk $ x_{i $";
    let translated = r"$\rho_{s}(\mathbf{r}})$，OCR $x_{i$，转义 $\{a\}$";
    assert_eq!(unbalanced_brace_math_spans(source, translated), [r"\rho_{s}(\mathbf{r}})"]);
}

#[test]
fn dropped_commands_ignore_equivalent_rewrites() {
    for (source, translated, lost) in [
        (r"$\mathsf{A} \cdot B$", "$A B$", &["mathsf", "cdot"][..]),
        (r"$A ^ { \prime }$", "$A'$", &[]),
        (r"$\bf R$", r"$\mathbf{R}$", &[]),
        (r"$\scriptstyle x$", "$x$", &[]),
        (r"$\overset { \cdot } { k }$", "$k$", &["overset", "cdot"]),
        (r"$\bf R$", "$R$", &["mathbf"]),
        (r"$\pmb { H }$", r"$\mathbf{H}$", &["pmb"]),
        (r"$\boldsymbol { \xi }$", r"$\mathbf{\xi}$", &["boldsymbol"]),
    ] {
        let found = dropped_latex_commands(source, translated);
        assert_eq!(found, lost.iter().map(|name| (name.to_string(), 1)).collect::<Vec<_>>(), "{source}");
    }
}

#[test]
fn rewrites_before_rendering() {
    for (tex, expected, is_math) in [
        (r"R_e/\AA=1.25", "R_e/Å=1.25", true),
        (r"\text{1 \AA}", r"\text{1 Å}", true),
        (r"\text{\mathring{A}}", r"\text{Å}", true),
        (r"\mathring{A}", r"\mathring{A}", true),
        (r"\circled{R}", "R", true),
        (r"\circled{\times}", r"\otimes", true),
        ("^®", "®", false),
        (r"\A\12", "A12", false),
        (r"\langlen|", r"\langle n|", true),
        (r"\angleABC", r"\angle ABC", true),
        (r"\mathbf{F}_1_* = -\mathbf{g}(\mathbf{x}_l^{1*})", r"\mathbf{F}_1{}_* = -\mathbf{g}(\mathbf{x}_l^{1*})", true),
        ("x^2^3", "x^2{}^3", true),
        ("x_{a}_{b}", "x_{a}{}_{b}", true),
        ("x_1^2_3", "x_1^2{}_3", true),
    ] {
        assert_eq!(prepare(tex, false), (expected.into(), is_math), "{tex}");
    }
    assert!(prepare(r"\begin{cases} a \\ b \end{cases}", true).0.contains(r"\\"));
    assert_eq!(normalize_angstrom_in_text(r"1 \AA thick, path \r\n"), r"1 Å thick, path \r\n");
}

#[test]
fn single_scripts_are_left_alone() {
    for tex in [
        "x_1^2",
        r"\sum_{i=1}^{n} a_i b_i",
        r"\sum\limits_{i}^{n} x",
        r"\mathbf{F}_1^* - \mathbf{F}_2^*",
        "{x_a}_b",
        "e^{x^2}",
        r"\begin{cases} a_1 & b_2 \\ c_3 & d_4 \end{cases}",
    ] {
        assert_eq!(prepare(tex, false), (tex.into(), true));
    }
}

#[test]
fn array_is_kept_for_matrices() {
    let tex = r"\mathbf {A} = \left( \begin{array}{c c} 3 & 2 i \\ - 2 i & 0 \end{array} \right)";
    let (rendered, _) = prepare(tex, true);
    assert!(rendered.contains(r"\begin{array}{c c}") && rendered.contains(r"\end{array}"), "{rendered}");
}

#[test]
fn unpaired_left_right_get_an_invisible_partner() {
    for (tex, expected) in [
        (
            r"S_{ij}\equiv \left\langle \Phi_{i}\left| \Phi_{j}\right\rangle.",
            r"S_{ij}\equiv \left\langle \Phi_{i}\left| \Phi_{j}\right\rangle. \right.",
        ),
        (r"x \right) + 1", r"\left. x \right) + 1"),
        (r"\left( a \right) \leftarrow \rightarrow", r"\left( a \right) \leftarrow \rightarrow"),
        (r"\left\langle a \middle| b \right\rangle", r"\left\langle a \middle| b \right\rangle"),
    ] {
        assert_eq!(balance_left_right(tex), expected);
    }
}

#[test]
fn a_trailing_formula_missing_its_closing_dollar_is_closed() {
    for (text, is_closed) in [
        (r"4 $s$ $(-)^{3+2} \sum_{abc}$ 5 $r$ $(-)^{3+3} \sum_{abcrst} \frac{a}{b}", true),
        (r"$$\frac{a}{b}$$ then $\alpha_{1}", true),
        (r"cost \$5 and $x^{2}", true),
        ("价格是 $5 美元", false),
        ("price $5 each", false),
        (r"$a$ 和 $\frac{1}{2} 之后", false),
        ("$x$ and $\\frac{1}{2}\nnext line", false),
        ("$x$ and $y$", false),
    ] {
        assert_eq!(close_trailing_inline_math(text), format!("{text}{}", if is_closed { "$" } else { "" }));
    }
}

#[test]
fn doubled_backslashes_are_repaired_but_row_separators_survive() {
    for tex in [
        r"\begin{pmatrix} a \\b \end{pmatrix}",
        r"\begin{cases} a & x>0 \\beta & x<0 \end{cases}",
        r"\substack{a\\beta}",
        r"a \\b c",
    ] {
        assert_eq!(collapse_doubled_command_backslashes(tex), tex);
        assert!(normalize_direct_typst_translation(&format!("矩阵 ${tex}$ 如上。")).contains(tex));
    }
    assert_eq!(collapse_doubled_command_backslashes(r"\\mu \\mathrm{m}"), r"\mu \mathrm{m}");
}

#[test]
fn spacing_around_formulas_in_translations() {
    for (source, expected) in [
        ("此前研究已有报道$^{[12,13]}$显示活性提升。", "此前研究已有报道 $^{[12,13]}$ 显示活性提升。"),
        ("$a$$b$", "$a$ $b$"),
        (r"浓度为 $10 \\mu mol$ 时反应完成。", r"浓度为 $10 \mu mol$ 时反应完成。"),
        ("（$x$）", "（$x$）"),
        ("$k =\nA$ 成立。", "$k = A$ 成立。"),
        ("$$a =\nb$$ 成立。", "$$a =\nb$$ 成立。"),
        (r"价格为 \$3.50 且 $x$成立。", r"价格为 \$3.50 且 $x$ 成立。"),
        ("请在 $rem 部分设置，并使用 $active_orbitals 输入段。", "请在 $rem 部分设置，并使用 $active_orbitals 输入段。"),
        ("极小值点， $dV/dl$ 在该处为零", "极小值点，$dV/dl$ 在该处为零"),
        ("由于 $x$ ，所以", "由于 $x$，所以"),
        ("力为$F$，方向", "力为 $F$，方向"),
        ("a $x$ b", "a $x$ b"),
        ("速率常数$k = A e^{-E_a/RT随温度上升。", "速率常数$k = A e^{-E_a/RT随温度上升。"),
    ] {
        let once = normalize_direct_typst_translation(source);
        assert_eq!(once, expected);
        assert_eq!(normalize_direct_typst_translation(&once), once);
    }
    assert!("，。、；：？！（）「」【】".chars().all(is_fullwidth_punctuation));
    assert!(!"Ａ１中,.".chars().any(is_fullwidth_punctuation));
}

#[test]
fn formula_normalization() {
    for (tex, expected) in [
        (r"\mathrm { C 0 0 H ^ { * } } ]", r"\mathrm{COOH^{*}} ]"),
        (r"1 . 2 7 ~ \mathrm { e V } .", r"1.27 \mathrm{eV}"),
        (r"\mathrm { C H } _ { 4 } ,", r"\mathrm{CH}_{4}"),
        (r"\langle A \rrangle", r"\langle A \rangle"),
        (r"\bf { g } { - } \vec { C } 3 N _ { 4 }", "g { - } C 3 N_{4}"),
        ("Ph(i- PrO)", "Ph(i-PrO)"),
        (r"_ { \textbf { \em x } }", "{} _{{x}}"),
        ("E _ { g } ^ { dir }", "E_{g}^{dir}"),
        (r"\Delta G _ { H ^ * }", r"\Delta G_{H^*}"),
        (r"m ^ \top", r"m^\top"),
        (r"\frac { a _ { i } } { b ^ 2 }", r"\frac { a_{i} } { b^2 }"),
        (r"\left ( x _ { i } + y ^ 2 \right )", r"\left ( x_{i} + y^2 \right )"),
    ] {
        assert_eq!(normalize(tex), expected);
    }
    assert_eq!(aggressively_simplify_formula_for_latex_math(r"\mathbf{x} + \frac{a}{b}").unwrap(), r"x + \frac{a}{b}");
}

#[test]
fn broken_macros_raise_like_python() {
    let error = normalize_formula_for_latex_math(r"\mbox{a").unwrap_err();
    assert_eq!((error.kind, error.message.as_str()), ("ValueError", "unbalanced braces"));
    let nested = r"\mbox{".repeat(400) + &"}".repeat(400);
    assert_eq!(normalize_formula_for_latex_math(&nested).unwrap_err().kind, "RecursionError");
}

#[test]
fn registry_is_consistent() {
    assert!(!latex_commands().is_empty());
    let table = retainpdf_json::parse(include_str!("../src/latex_commands.json")).unwrap();
    for entry in table["commands"].as_array().unwrap() {
        let name = entry["name"].as_str().unwrap();
        assert!(entry["sample"].as_str().unwrap().contains(&format!(r"\{name}")), "{name} 的样例里没有这个命令");
        for column in ["mitex_native", "pipeline", "mathjax"] {
            assert!(matches!(entry[column].as_str(), Some("supported" | "unsupported")), "{name} 的 {column}");
        }
        let renders = entry["pipeline"].as_str() == Some("supported");
        // 不许模型替换的命令：排得出来，也不能算成别人的等价写法或预期里的消失
        if entry["never_degrade"].as_bool() == Some(true) {
            let folded = entry["equivalent_to"].as_str().is_some_and(|target| !target.is_empty());
            assert!(renders && !folded && entry["drift_expected"].as_bool() != Some(true), "{name}");
        }
        // 靠清洗规则才排得出来的要写明是哪条，不然那条规则会被当成没用的删掉
        if renders && entry["mitex_native"].as_str() == Some("unsupported") {
            assert!(entry["handled_by"].as_str().is_some_and(|rule| !rule.is_empty()), "{name} 没写 handled_by");
        }
    }
    for entry in latex_commands() {
        assert!(std::ptr::eq(command(&entry.name).unwrap(), entry), "{} 重复登记", entry.name);
        assert!(entry.name.bytes().all(|byte| byte.is_ascii_alphabetic()), "{}", entry.name);
        if !entry.renders || entry.handled_by.is_some() {
            assert!(entry.rewrite_hint.is_some(), "{} 没写替代写法", entry.name);
        }
        if let Some(target) = &entry.equivalent_to {
            let target = command(target).expect("折叠到了没登记的命令");
            assert!(target.renders && target.equivalent_to.is_none(), "{}", entry.name);
        }
    }
    let hints = find_mitex_rewrites(r"见 \citep{1} 和 \citepx");
    assert_eq!(hints, [(r"\citep".to_owned(), "改写成 LaTeX 上标")]);
}

/// 以 `src/` 里这份为准；Python 包那份给它自己和前端测试读，不许改一份漏一份。
#[test]
fn registry_matches_the_python_copy() {
    let python = concat!(env!("CARGO_MANIFEST_DIR"), "/../../math/retainpdf_math/latex_commands.json");
    if let Ok(python) = std::fs::read_to_string(python) {
        assert!(python == include_str!("../src/latex_commands.json"), "两份 latex_commands.json 不一样");
    }
}
