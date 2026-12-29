use crate::{is_copy, judge, kept_reason, leftover, sentences, Kind, Leftover, Need};

#[test]
fn whole_blocks_without_any_language() {
    for (text, kind) in [
        ("$x_1 = 3$, 12.5 MHz", Kind::NoWords),
        ("www.howstuffworks.com; a@b.org", Kind::NoWords),
        ("5a. $ ^{1}\\text{H} $ NMR (CDCl $ _3 $, 400 MHz): $ \\delta = 7.90 $ (s, 1H), 7.55 (d, J=8.5 Hz, 1H), 7.49 (t, J=8.0 Hz, 1H).", Kind::NoWords),
        ("35. Brown-Saracino 2014, 43.", Kind::Citation),
        ("17. Boltanski and Chiapello 1999; Both 2007.", Kind::Citation),
        ("set_edt_pins output 1 tdo tap_i/tap_edt_channel_reg_in", Kind::Code),
        ("SETUP> add_scan_chains c1 g1 si so", Kind::Code),
        ("read_verilog -lockup on $spec", Kind::Code),
        ("```json {tp#test_module2/neg1/Z tp#test_module2/neg2/Z} ```", Kind::Code),
        ("Copyright 2023 Wiley-VCH GmbH. All rights reserved.", Kind::Notice),
        ("© 2023 The Authors. Chemistry - A European Journal published by Wiley-VCH GmbH", Kind::Notice),
    ] {
        assert_eq!(judge(text), Need::Nothing(kind), "{text}");
    }
}

#[test]
fn words_that_make_no_sentence_are_left_to_the_model() {
    for text in [
        "Corresponding Author",
        "SET UP",
        "or",
        "Keywords: All-Optical Computing · Reconfigurable Chip · Multimodal Learning",
        "- How Things Work (Bloomfield, 2010).",
        "Module...13-5 Instance...13-20 Port...13-37 Pin...13-63",
        "J. Smith, A. Jones, The structure of the atom and its role in the theory of matter, J. Phys. 1999, 12, 33.",
        "Department of Chemistry, University of California, Berkeley and the Lawrence Laboratory",
        "$^{1}$H NMR (CDCl$_{3}$): 7.90 (s, 1H). HRMS (ESI): m/z calcd for C$_{13}$H$_{12}$: 434.8525; found: 434.8532",
        "这是 the method of choice for 分析",
        "// Error: load_unload procedure retargeting failed.",
        "Металлические лестницы",
    ] {
        assert_eq!(judge(text), Need::Unsure, "{text}");
    }
}

#[test]
fn sentences_must_be_translated() {
    for text in [
        "The following loss function $ \\Gamma $ is defined.",
        "Can MLIPs scale to do more useful simulations of the material?",
        "The command is used to set the pins of the design.",
        "with $ \\Delta g $, and the update of the matrix is applied to each block",
        "It costs $5 for the first year and $10 for each of the following years.",
        "THE METHOD IS USED TO SET THE PINS OF THE DESIGN",
        "Все указания и сигналы при подъеме подает один человек, о назначении которого рабочих ставят в известность.",
        "Use set_edt_pins to set the pins of the design before the run.",
    ] {
        assert_eq!(judge(text), Need::Prose, "{text}");
    }
}

#[test]
fn only_language_that_was_not_translated_counts() {
    let source = "The method is used to set the pins of the design before the scan chains are added to it.";
    assert_eq!(leftover(source, source), Leftover::Whole);
    assert_eq!(leftover(source, "该方法用于在加入扫描链之前设置设计的引脚。"), Leftover::None);
    assert!(matches!(leftover(source, &format!("该方法。{source}")), Leftover::Sentences(found) if found.len() == 1));
    // 英文再多，只要不是原文里的整句就不算
    assert_eq!(leftover(source, "用 Tessent Shell EDT IP Creation Flow DFT Signals Scan Chain Insertion Utility Window Tool Command 设置。"), Leftover::None);
    // 本来就不用翻的，原样交回不算没翻
    assert_eq!(leftover("read_verilog -lockup on $spec", "read_verilog -lockup on $spec"), Leftover::None);
    assert_eq!(leftover("Corresponding Author", "Corresponding Author"), Leftover::None);
}

#[test]
fn english_sentences_inside_quotes_are_quotations() {
    assert!(sentences("他说“the method is used to set the pins of the design”。").is_empty());
    assert_eq!(sentences("结果 the method is used to set the pins 如下")[0].1, 8);
}

#[test]
fn the_model_can_say_the_block_stays() {
    assert_eq!(kept_reason(" 【保留原文】命令语法 "), Some("命令语法"));
    assert_eq!(kept_reason("【保留原文】"), Some(""));
    assert_eq!(kept_reason("命令语法"), None);
    assert!(is_copy("A  b-c", "a b c") && !is_copy("a b", "甲 乙"));
}

#[test]
fn a_copied_sentence_is_found_around_names_and_placeholders() {
    let source = "Electrochemical oxidations of nickel(II)(aryl)halide complexes result in irreversible oxidation waves ranging from   to   (vs SCE). Other text follows here.";
    let copied = source.split(" Other").next().unwrap();
    assert!(matches!(leftover(source, &format!("{copied} 或许更具信息量的是查看该研究。")), Leftover::Sentences(_)));
    let short = "The gas is stored in a steel tank.";
    assert!(matches!(leftover(short, &format!("{short} 气体储存在钢罐里。")), Leftover::Sentences(_)));
    assert_eq!(leftover(source, &format!("作者写道：“{copied}”")), Leftover::None);
}
