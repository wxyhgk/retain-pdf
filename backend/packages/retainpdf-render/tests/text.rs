use retainpdf_render::engine_text::engine_text;
use retainpdf_render::item_text::item_text;
use retainpdf_render::tokens::{tokenize, Kind};

#[test]
fn tokens_cover_the_text_without_gaps() {
    let text = "式 $a\\$b$ 和 $$x$$、<f1-a0c/> don't \\$5 $没收尾";
    let tokens = tokenize(text);
    assert_eq!(tokens.iter().map(|token| token.text).collect::<String>(), text);
    let of = |kind| tokens.iter().filter(|token| token.kind == kind).map(|token| token.text).collect::<Vec<_>>();
    assert_eq!(of(Kind::Inline), ["$a\\$b$"]);
    assert_eq!(of(Kind::Display), ["$$x$$"]);
    assert_eq!(of(Kind::Placeholder), ["<f1-a0c/>"]);
    assert_eq!(of(Kind::Word), ["don't", "5"]);
}

#[test]
fn markup_becomes_what_the_engine_understands() {
    let cases = [
        ("能量$E$是 **重要** 的*量", "能量 $E$ 是 重要 的*量"),
        ("刚度”。 $^{14}$ 力场", "刚度”。$^{14}$力场"),
        ("见图 2.7，在 300K 下(固定)", "见图\u{a0}2.7，在 300\u{a0}K 下（固定）"),
        ("引文（Bloomfield，2010）说\"好\"…", "引文(Bloomfield, 2010)说“好”……"),
        ("上标<sup>a_1</sup>", "上标$^{\\text{a\\_1}}$"),
        ("第一段\n接着\n\n第二段", "第一段接着\n\n第二段"),
        ("区间 ( $x$ ) 内", "区间 $(x)$ 内"),
        ("价格 \\$5", "价格 \\$5"),
        ("步骤 $\\textcircled{3}$", "步骤 ③"),
        ("$$\nx\n+y$$", "$x + y$"),
        ("  ", ""),
    ];
    for (text, expected) in cases {
        assert_eq!(engine_text(text, false).unwrap(), expected, "{text}");
    }
    assert_eq!(engine_text("一\n\n 二", true).unwrap(), "一\n二");
}

fn text_of(item: &str) -> (String, bool) {
    let found = item_text(&retainpdf_json::parse(item).unwrap()).unwrap();
    (found.text, found.keep_lines)
}

#[test]
fn same_text_stays_on_the_page_unless_it_must_be_redrawn() {
    assert_eq!(text_of(r#"{"source_text":"Ada  Lovelace","translated_text":"Ada Lovelace"}"#).0, "");
    assert_eq!(text_of(r#"{"source_text":"Index","translated_text":"Index","structure_role":"toc_entry"}"#).0, "Index");
    assert_eq!(text_of(r#"{"source_text":"with $x$","translated_text":""}"#).0, "with $x$", "带公式的没有译文就按原文重排");
    assert_eq!(text_of(r#"{"source_text":"with $x$","final_status":"failed"}"#).0, "", "翻译失败的留着原文");
    assert_eq!(text_of(r#"{"source_text":"$$x$$","should_translate":false,"skip_reason":"skip_display_formula"}"#).0, "");
}

#[test]
fn members_of_a_group_show_their_own_part() {
    let item = r#"{"translation_unit_kind":"group","continuation_group":"g","source_text":"a","translated_text":"自己的","group_translated_text":"整组的"}"#;
    assert_eq!(text_of(item).0, "自己的");
    assert_eq!(text_of(r#"{"translation_unit_kind":"group","source_text":"a","group_protected_translated_text":"整组的","translated_text":"自己的"}"#).0, "整组的");
}

#[test]
fn numbered_lines_are_split_where_the_source_splits() {
    let item = r#"{"semantic_role":"body","text_flow":"preserve_lines","source_line_texts":["1. First one","2. Second"],
        "source_text":"1. First one 2. Second","translated_text":"1. 第一条 2. 第二条"}"#;
    assert_eq!(text_of(item), ("1. 第一条\n2. 第二条".into(), true));
    let flowing = item.replace("1. First one", "Plain words").replace("2. Second", "go on");
    assert!(!text_of(&flowing).1, "正文里不是列表的照常连着排");
}
