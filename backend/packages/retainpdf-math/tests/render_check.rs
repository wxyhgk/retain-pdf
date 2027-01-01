use retainpdf_math::render_check::{unrenderable_formulas, FormulaRenderer, NativeRenderer};
use retainpdf_math::render_prep::prepare_formula_for_render;
use retainpdf_math::typeset::layout;
#[test]
fn nested_formulas_and_invalid_input() {
    for tex in [
        r"\mathrm{H_aC_aH_b}",
        r"\frac{a}{b}",
        r"\sum_{i=1}^n\frac{\alpha_i}{\sqrt[3]{x_i^2+1}}",
        r"\left(\begin{matrix}a_1&b\\c&d\end{matrix}\right)",
        r"\mathbf{F}_1=-\mathbf{g}(\mathbf{x}_l^{1*})",
        r"\int_{0}^{\infty} e^{-x^2}\,dx",
        r"\begin{cases}1 & x>0\\0 & x\le 0\end{cases}",
    ] {
        let b = layout(tex, true, &|_| 0.6).unwrap_or_else(|e| panic!("{tex}: {e}"));
        assert!(b.width > 0. && b.ascent > 0. && !b.glyphs.is_empty());
    }
    for tex in [
        r"\rho_{s}(\mathbf{r}})",
        r"x^2^3",
        r"x_1_2",
        r"\undefinedxyz",
        r"\frac{1}",
        r"\left(x",
        r"\begin{matrix}a&b\end{array}",
        r"x^",
        r"\sqrt{",
    ] {
        assert!(layout(tex, false, &|_| 0.6).is_err(), "{tex}");
    }
    assert!(layout(&"{".repeat(3000), false, &|_| 0.6).is_err());
}
#[test]
fn formulas_broken_in_the_source_are_not_blamed_on_the_model() {
    let failures = unrenderable_formulas(
        r"原文 $\badocr$ 和 $y$",
        r"译文 $\badocr$、$\badnew$ 和 $y$",
        &NativeRenderer,
    )
    .unwrap()
    .unwrap();
    assert_eq!(failures.len(), 1);
    assert_eq!(failures[0].tex, r"\badnew");
}
#[test]
fn ocr_repairs_are_applied_before_checking() {
    for tex in [
        r"\mathbf{F}_1_* = -\mathbf{g}(\mathbf{x}_l^{1*})",
        "x^2^3",
        "x_1^2_3",
    ] {
        let fixed = prepare_formula_for_render(tex, false).unwrap().0;
        let results = NativeRenderer
            .check(&[(tex.to_string(), false), (fixed.clone(), false)])
            .unwrap();
        assert!(
            !results[0].ok && results[1].ok,
            "{tex} => {fixed}: {results:?}"
        );
    }
}

#[test]
fn supported_registry_examples_reach_the_rust_layout() {
    let registry = retainpdf_json::parse(include_str!("../src/latex_commands.json")).unwrap();
    for cmd in registry["commands"].as_array().unwrap() {
        if cmd["pipeline"].as_str() != Some("supported") {
            continue;
        }
        let source = cmd["sample"].as_str().unwrap();
        let (tex, math) = prepare_formula_for_render(source, false).unwrap();
        if math {
            layout(&tex, false, &|_| 0.6).unwrap_or_else(|e| panic!("{source} -> {tex}: {e}"));
        }
    }
}

#[test]
fn radical_stays_in_the_row_even_when_the_font_places_it_below_baseline() {
    let b = retainpdf_math::typeset::layout_measured(r"\sqrt{x_i^2+1}", false, &|c| {
        if c == '√' {
            (0.83, 0.04, 0.96)
        } else {
            (0.5, 0.7, 0.2)
        }
    })
    .unwrap();
    let root = b.glyphs.iter().find(|g| g.ch == '√').unwrap();
    assert!((root.y - root.size * 0.04 - b.bars[0][1]).abs() < 0.001);
    assert!(root.y + root.size * 0.96 < 0.55);
}

#[test]
fn right_arrow_is_not_a_closing_delimiter() {
    let b = layout(r"\left(x\rightarrow y\right)", false, &|_| 0.6).unwrap();
    assert_eq!(b.glyphs.iter().map(|g| g.ch).collect::<String>(), "(𝑥→𝑦)");
}

/// 真实论文里出现过、以前 MathJax 能排的写法。
#[test]
fn commands_seen_in_real_papers_are_laid_out() {
    for tex in [
        r"\varTheta_{l}", r"\varPsi", r"\varOmega", r"\varLambda", r"\Bbbk", r"\surd", r"^{\circledR}", r"^{\S}",
        r"E(3)=\mathbb{R}^{3}\rtimes\mathrm{SO}(3)", r"\pi\boxplus\mu_{j}[t]", r"\kappa\coth(\kappa a)",
        r"0.2\\,mL", r"X'^R", r"1a''^{2}", r"\overleftarrow{\boldsymbol{\xi}}", r"f_{n}\xrightarrow{unif} f",
        r"\xleftarrow[a]{b}", r"\mathrm{\scriptsize{H}}", r"\texttt{fuse\_box\_location}", r"\texttt{FILE \{1 | 0\};}",
        r"\mathrm{VNP}\not\subseteq\overline{\mathrm{VP}}", r"\boxed{I_{0}=\frac{a}{b}}",
        r"\sum_{j=1 \atop j\neq i}^{n}x", r"\sum_{\substack{i<j \\ j\neq k}}x",
        r"\begin{array}{c c} \hline & E \\ \hline E & A \\ \hline \end{array}",
    ] {
        let b = layout(tex, false, &|_| 0.6).unwrap_or_else(|e| panic!("{tex}: {e}"));
        assert!(b.width > 0. && !b.glyphs.is_empty(), "{tex}");
    }
    let text = |tex: &str| layout(tex, false, &|_| 0.6).unwrap().glyphs.iter().map(|g| g.ch).collect::<String>();
    assert_eq!(text(r"a\not\in b"), "𝑎∉𝑏");
    assert_eq!(text(r"\texttt{}"), "");
    for tex in [r"X^a^b", r"X'^a^b", r"\substack{a", r"\notDefined"] {
        assert!(layout(tex, false, &|_| 0.6).is_err(), "{tex}");
    }
    // 上下叠的两行不重叠
    let b = layout(r"{a \atop b}", false, &|_| 0.6).unwrap();
    assert!(b.glyphs[1].y - b.glyphs[0].y > 0.9);
    // 两行的下标不碰上标
    let b = layout(r"x_{a \atop b}^{n}", false, &|_| 0.6).unwrap();
    let at = |ch: char| b.glyphs.iter().find(|g| g.ch == ch).unwrap();
    assert!(at('𝑎').y - 0.74 * 0.7 > at('𝑛').y);
    // 三条横线，最后一条后面没有多出一行
    let b = layout(r"\begin{array}{c} \hline a \\ \hline b \\ \hline \end{array}", false, &|_| 0.6).unwrap();
    assert_eq!(b.bars.len(), 3);
    assert!(b.bars[2][1] - b.bars[1][1] < 1.6);
}
