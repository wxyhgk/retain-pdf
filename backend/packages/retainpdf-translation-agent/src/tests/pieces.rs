//! 不调模型的：整理译文、校验、切接续组、样张、章首小型大写、人名。
use super::*;
use crate::breaks::{move_leading_punctuation, split_at_formulas, split_by_ratio};
use crate::checks::{formula, meaning_flags, normalize_translation, restore_formulas, short_outliers, visible_length};
use crate::names::hyphenated_names;
use crate::translationese::suspects;
use crate::typography::fix_small_caps_opening;
use crate::{escape_currency, nothing_to_translate};
use retainpdf_regex::Lenient;

#[test]
fn prices_are_not_formulas() {
    let escaped = escape_currency("from $12.59 to $17 per hour, or $5 billion and $1,200.50.");
    assert_eq!(escaped, "from \\$12.59 to \\$17 per hour, or \\$5 billion and \\$1,200.50.");
    assert!(!formula().hits(&escaped));
    assert_eq!(escape_currency("\\$12 already"), "\\$12 already");
    assert_eq!(escape_currency("costs $5, $10 or $20"), "costs \\$5, \\$10 or \\$20");
    assert_eq!(escape_currency("US$5 to US$10"), "US\\$5 to US\\$10");
    assert_eq!(escape_currency("从$5到$10"), "从\\$5到\\$10");
    assert_eq!(escape_currency("about $5 - $10 or $7"), "about \\$5 - \\$10 or \\$7");
    assert_eq!(normalize_translation("从12.59美元到$17不等"), "从12.59美元到\\$17不等");
    assert!(!problems(&escaped, "按资历从 \\$12.59 到 \\$17 不等。").contains(&"formula_unbalanced".into()));
}

#[test]
fn formulas_that_start_with_a_number_are_not_prices() {
    for text in [
        "$3$", "$2^{n}$", "$ 3 + 4 $", "$x$", "$1 / r^{2}$", "$1/\\epsilon_0$", "$2e$", "取 $2 L+1$ 个值，从 $-L$ 到 $+L$", "有 $3 N-6$ 个振动",
        "一个 $1 s$ 电子", "（$\\left( R^{2}=\\right. $0.986)（图4C$i$）", "$a$$b$，$$x=1$$ 3 个",
    ] {
        assert_eq!(escape_currency(text), text);
    }
}

#[test]
fn quotes_and_citations_are_normalized() {
    assert_eq!(normalize_translation("光子计算高效［8，14，23］，见［2-3］。"), "光子计算高效[8,14,23]，见[2-3]。");
    assert_eq!(normalize_translation("他说\"我不知道\"，然后'被看见'。"), "他说“我不知道”，然后‘被看见’。");
    for text in ["他说\"我不知道", "Keenan, \"The Title,\" 2013."] {
        assert_eq!(normalize_translation(text), text);
    }
    assert_eq!(normalize_translation("公式 $a\"b$ 和 `x=\"1\"` 不动，\"这里\"换"), "公式 $a\"b$ 和 `x=\"1\"` 不动，“这里”换");
}

#[test]
fn punctuation_inside_a_formula_is_dropped_before_chinese_punctuation() {
    assert_eq!(normalize_translation("记为 $ M_{S}. $，则 $2 p_{x}, $、$ x; $。"), "记为 $ M_{S} $，则 $2 p_{x}$、$ x $。");
    for text in ["得 $ J_{1}. $ 每个", "取 $ 1, 2, ... $。", "取 $ 1, 2, . . . $。", "记 $x\\,$。", "$$ x=1. $$。", "$.$。"] {
        assert_eq!(normalize_translation(text), text);
    }
}

#[test]
fn a_slightly_changed_formula_is_restored_but_a_corrected_one_is_not() {
    let (fixed, restored) = restore_formulas("so $ S'_{rs}'=\\delta_{rs} $ holds", "所以 $S'_{rs}=\\delta_{rs}$ 成立");
    assert_eq!((&*fixed, restored), ("所以 $ S'_{rs}'=\\delta_{rs} $ 成立", vec!["$ S'_{rs}'=\\delta_{rs} $".to_owned()]));
    assert!(restore_formulas("value $ a+b $", "值 $x^2$").1.is_empty());
    for (source, translation) in [
        ("number be $ M_{S}. $ The only value", "量子数为 $M_{S}$，唯一的值"),
        ("states $ \\left| j m \\right\\rangle $ are", "态 $|jm\\rangle$ 是"),
        ("with $ a\\neq0 $ here", "其中 $a \\ne 0$ 时"),
        ("we get a $ ^{2} $ S term", "得到 $^{2}S$ 项"),
        ("range ( $ D=2 \\pi / q_{\\mathrm{max}}). $", "范围（$D=2 \\pi / q_{\\mathrm{max}}$）"),
    ] {
        assert_eq!(restore_formulas(source, translation), (translation.to_owned(), vec![]));
    }
    let source = "at $ 1 0^{1 0^{1 0 0 0 0 0}} $ points, not $ 1 0^{1 0^{1 0 0 0 0}} $ points";
    let restored = restore_formulas(source, "在 $10^{10^{10000}}$ 个点，不是 $10^{10^{10000}}$ 个").1;
    assert_eq!(restored, ["$ 1 0^{1 0^{1 0 0 0 0 0}} $"]);
}

#[test]
fn check_block_protects_marks_and_numbers() {
    let source = "We use $F_1$ and cite [3]{{fn:1}} on 2 pages.";
    assert!(problems(source, "我们在 2 页上使用 $F_1$ 并引用 [3]{{fn:1}}。").is_empty());
    assert_eq!(problems(source, "我们使用 F1 并引用。"), ["citation_lost", "footnote_mark_lost", "number_lost"]);
    assert_eq!(problems(source, source), ["untranslated"]);
    assert_eq!(codes(&check_block(source, None)), ["missing"]);
    for (source, translation) in [
        ("Acknowledgements", "致谢"),
        ("the z coordinate over the n/2 occupied orbitals", "对 $n/2$ 个占据轨道的 $ z $ 坐标"),
        ("See Figure 1.1 and Chapter 4 for details.", "详见图1.1和第4章。"),
        ("Commands start with a `$` prompt here.", "命令以 `$` 提示符开头。"),
        ("a level-2 heading reported as level 1 is a role error", "二级标题被报告为一级，算作角色错误"),
        ("35. Keenan 2013, xxiv.", "35. Keenan 2013, xxiv."),
        ("PBS\nBMS202\nM1 EV", "PBS\nBMS202\nM1 EV"),
        ("press.princeton.edu", "press.princeton.edu"),
        ("The value $ a $ here.", "值 $ b $ 在此。"),
        ("As Landau wrote, «Теория поля».", "正如朗道所写，«Теория поля»。"),
    ] {
        assert!(problems(source, translation).is_empty(), "{source}");
    }
    for (source, translation, code) in [
        ("It was originally above a shop.", "它最初设在商铺楼上，originally设于南街。", "stray_english"),
        ("Run `tw backup --json` to start.", "运行 tw backup 开始备份。", "code_changed"),
        ("Results and discussion", "Results and discussion", "untranslated"),
        ("The value $ a $ here.", "值 $ a 在此。", "formula_unbalanced"),
        ("The step should be parallel to the path.", "优化步长 должна 大致平行于路径。", "foreign_script"),
    ] {
        assert_eq!(problems(source, translation), [code], "{source}");
    }
}

#[test]
fn blocks_with_nothing_to_translate_get_a_reason() {
    for text in ["35. Brown-Saracino 2014, 43.", "9. Abend 2014; Khurana 2007; Schleef 2005.", "Ibid., 45."] {
        assert_eq!(nothing_to_translate(text), Some("skip_citation_only"), "{text}");
    }
    for text in ["$$E = mc^2$$", "https://press.princeton.edu/books", "12.3", "(a)", "`foo_bar()`", "[12, 14]", "DNA"] {
        assert_eq!(nothing_to_translate(text), Some("skip_no_prose"), "{text}");
    }
    for text in ["THE INTERLOPER", "Introduction", "11. On this point, see Keenan 2013.", "中文段落", ""] {
        assert_eq!(nothing_to_translate(text), None, "{text}");
    }
}

#[test]
fn visible_length_counts_marks_and_formulas_as_displayed() {
    assert_eq!(visible_length("阅读顺序{{fn:1}}。"), 6);
    assert_eq!(visible_length("边界框 $b_i$ 和"), 7);
}

#[test]
fn suspicious_meanings_are_flagged() {
    let source = "Perhaps he did not know. He never asked anyone. That was 1956. She left the next morning.";
    assert!(meaning_flags(source, "或许他并不知道。他从不问人。那是1956年。第二天早上她走了。").is_empty());
    let flags = meaning_flags(source, "他知道，也从不问人，那是1963年。");
    assert_eq!(flags.len(), 4, "{flags:?}");
    for (flag, word) in flags.iter().zip(["推测", "否定", "4 句", "1956"]) {
        assert!(flag.contains(word), "{flag}");
    }
    let (long, usual, short) = ("word ".repeat(40), "中".repeat(70), "中".repeat(30));
    let mut pairs = vec![("p", &*long, &*usual); 5];
    pairs.push(("short", &long, &short));
    assert_eq!(short_outliers(&pairs).iter().map(|(id, _)| *id).collect::<Vec<_>>(), ["short"]);
    assert!(short_outliers(&pairs[3..]).is_empty(), "段太少不比");
    assert!(!suspects("他们通过这种方式，对研究进行了深入的讨论。").is_empty());
}

#[test]
fn groups_are_split_near_the_ratio_without_cutting_formulas_marks_or_words() {
    let formula = r"$ \Delta\mathbf{g}_{l+1}=\mathbf{g}(\mathbf{x}_{l+1})-\mathbf{g}(\mathbf{x}_{l}) $";
    let long = format!("一种由甲提出，另一种由乙提出。甲的更新为其中 {formula}，乙的更新为");
    let short = "设预算 $b_{max} = 0.01$ 与 Tidewater 一起使用{{fn:2}}即可";
    for (text, weights) in [
        (&*long, &[50, 50][..]), (&long, &[30, 70]), (&long, &[70, 30]), (short, &[10, 10]), (short, &[3, 10]), (short, &[12, 3]), (short, &[1, 1, 1]),
    ] {
        let parts = split_by_ratio(text, weights);
        assert_eq!(parts.len(), weights.len());
        assert_eq!(parts.concat().replace(' ', ""), text.replace(' ', ""));
        for part in &parts {
            assert!(part.matches('$').count() % 2 == 0 && part.matches("{{").count() == part.matches("}}").count(), "{parts:?}");
            assert!(!["{{fn", "idewater", "ater", "max"].iter().any(|start| part.starts_with(start)), "{parts:?}");
        }
    }
    let text = "甲乙丙丁戊己庚辛壬癸。{{fn:28-32}} 子丑寅卯辰巳午未申酉。$ ^{26,27} $ 天地玄黄宇宙洪荒日月盈昃。";
    assert_eq!(split_by_ratio(text, &[10, 23])[0], "甲乙丙丁戊己庚辛壬癸。{{fn:28-32}}");
    assert!(split_by_ratio(text, &[20, 13])[0].ends_with("。$ ^{26,27} $"));
    let mut parts = ["第一段", "。第二段", "，第三段"].map(String::from);
    move_leading_punctuation(&mut parts);
    assert_eq!(parts, ["第一段。", "第二段，", "第三段"]);
}

#[test]
fn a_formula_between_the_halves_decides_the_split() {
    let formula = r"$$ \mu_{x,\mathrm{cl}}=\sum_{i}Q_{i}x_{i} $$";
    let text = r"甲乙丙。$$\mu_{x,\mathrm{cl}} = \sum_i Q_i x_i$$ 丁戊己，庚辛。";
    assert_eq!(split_at_formulas(text, &["", formula]), Some(vec![("甲乙丙。".into(), 0..1), ("丁戊己，庚辛。".into(), 1..2)]));
    assert_eq!(split_at_formulas(text, &["", "", formula]), Some(vec![("甲乙丙。".into(), 0..2), ("丁戊己，庚辛。".into(), 2..3)]));
    assert_eq!(split_at_formulas(text, &["", ""]), None);
    assert_eq!(split_at_formulas("甲，乙", &["", formula]), Some(vec![("甲，乙".into(), 0..2)]));
}

#[test]
fn small_caps_openings_are_restored_to_sentence_case() {
    for (text, expected) in [
        ("\"CATCH,\" HE CALLED OUT LOUDLY. I was in the dark office.", "\"Catch,\" he called out loudly. I was in the dark office."),
        ("“WHEN I ARRIVED, the door was closed for good.", "“When I arrived, the door was closed for good."),
        ("THE FBI ARRIVED at dawn, and the FBI agents left.", "The FBI arrived at dawn, and the FBI agents left."),
    ] {
        assert_eq!(fix_small_caps_opening(text).as_deref(), Some(expected));
    }
    for text in ["INTRODUCTION", "THE BODY TRADE", "DNA samples were taken from every donor.", "The FBI ARRIVED at dawn.", "ON THE ROAD again"] {
        assert_eq!(fix_small_caps_opening(text), None, "{text}");
    }
}

#[test]
fn hyphenated_names_are_told_from_ordinary_words() {
    let names = |texts: &[&str]| hyphenated_names(texts.iter().map(|text| text.to_string()));
    assert_eq!(
        names(&["The Hartree–Fock method and the Hartree-Fock limit.", "Hartree–Fock–Roothaan equations; Møller–Plesset theory."]),
        ["Hartree–Fock", "Hartree–Fock–Roothaan", "Møller–Plesset"]
    );
    assert!(names(&[
        "Quantum Theory of Many-Electron Systems, Slater-Type Orbitals, Anglo-American, May-June, NMR-HPLC, X-Ray, Non-Negative.",
        "There are many ways for an electron. A Slater-type orbital is simple.",
    ])
    .is_empty());
    assert_eq!(names(&["He was born in 1882.", "The Born–Oppenheimer approximation holds."]), ["Born–Oppenheimer"]);
    assert!(names(&["of this type.", "Basis Sets of Zzyzx-Type Orbitals"]).is_empty());
}
