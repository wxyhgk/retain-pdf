//! 照 `backend/pipeline/devtools/tests/translation` 里接续组、切分、写回、建模板的那些测试。
use retainpdf_blocks::items::TextItem;
use retainpdf_json::{array, object, Object, Value};
use retainpdf_translation_core::orchestration::{annotate_abstract_translation_groups, finalize_orchestration_metadata};
use retainpdf_translation_core::payload::*;
use retainpdf_translation_core::terms::glossary_from_values;
use std::collections::HashSet;

const FORMULA: &str = r"$$ \mu_{x}=\sum_{i}Q_{i}x_{i} $$";

fn item(id: &str, source: &str, group: &str) -> Value {
    object! {
        "item_id" => id, "page_idx" => 0, "block_type" => "text", "math_mode" => "direct_typst", "should_translate" => true,
        "continuation_group" => group, "protected_source_text" => source, "source_text" => source,
        "formula_map" => array![], "protected_map" => array![],
    }
}

fn set(item: &mut Value, key: &str, value: impl Into<Value>) {
    item.as_object_mut().unwrap().insert(key, value);
}

fn text<'a>(item: &'a Value, key: &str) -> &'a str {
    item[key].as_str().unwrap_or_default()
}

fn pending(payload: &mut [Value]) -> Vec<Pending> {
    pending_translation_items(payload, &HashSet::new()).unwrap()
}

fn only_group(payload: &mut [Value]) -> Value {
    match pending(payload).as_slice() {
        [Pending::Group(unit)] => unit.clone(),
        other => panic!("{other:?}"),
    }
}

fn apply(payload: &mut [Value], id: &str, result: impl Into<Value>) {
    let results: Object = [(id, result.into())].into_iter().collect();
    apply_translated_text_map(payload, &results).unwrap();
}

fn translate_alone(item: &mut Value) {
    let text = format!("译文 {}", text(item, "item_id"));
    apply_single_translated_entry(item, &text.into(), "", "").unwrap();
}

// ── 夹着的独立公式 ──────────────────────────────────────────────────────────

fn around_a_formula() -> Vec<Value> {
    let mut formula = item("p1-b2", FORMULA, "");
    set(&mut formula, "block_type", "formula");
    set(&mut formula, "should_translate", false);
    vec![item("p1-b1", "a vector whose $ x $ component is", "g"), formula, item("p1-b3", "with similar expressions.", "g")]
}

#[test]
fn a_formula_between_two_halves_goes_into_the_joined_source_and_is_where_it_splits() {
    let mut payload = around_a_formula();
    let unit = only_group(&mut payload);
    assert_eq!(unit["protected_source_text"], format!("a vector whose $ x $ component is\n{FORMULA}\nwith similar expressions.").into());
    assert_eq!(payload[2]["translation_unit_formula_before"], FORMULA.into());

    apply(&mut payload, "__cg__:g", format!("是一个矢量，其 $ x $ 分量为\n{FORMULA}\n，其他分量类似。"));
    assert_eq!(text(&payload[0], "translated_text"), "是一个矢量，其 $ x $ 分量为");
    assert_eq!(text(&payload[2], "translated_text"), "其他分量类似。");
    assert!(pending(&mut payload).is_empty());
}

#[test]
fn a_rewritten_formula_is_found_and_a_dropped_one_falls_back_to_the_ratio() {
    let mut payload = around_a_formula();
    only_group(&mut payload);
    let members = [&payload[0], &payload[2]];
    let split = |text: &str| split_group_protected_translation(text, &members).unwrap();
    assert_eq!(split(r"前半句 $$\mu_{x} = \sum_{i} Q_{i}x_{i}$$ 后半句。"), ["前半句", "后半句。"]);
    let text = "电偶极矩是一个矢量，其分量为如上。其他分量的表达式类似。对于连续分布求和得到。";
    let chunks = split(text);
    assert_eq!(chunks.concat(), text);
    assert!(chunks.iter().all(|chunk| !chunk.is_empty()));
}

// ── 切分 ────────────────────────────────────────────────────────────────────

fn split(text: &str, left: usize, right: usize, math_mode: &str) -> Vec<String> {
    let mut items = [item("a", &"word ".repeat(left), "g"), item("b", &"word ".repeat(right), "g")];
    items.iter_mut().for_each(|item| set(item, "math_mode", math_mode));
    split_group_protected_translation(text, &items.iter().collect::<Vec<_>>()).unwrap()
}

#[test]
fn formulas_and_placeholders_are_never_cut() {
    let formulas = r"能量定义为 $E = \langle \psi | \hat{H} | \psi \rangle$，其中 $\hat{H}$ 为哈密顿算符，满足 $\int |\psi|^2 d\tau = 1$ 的条件。";
    let tokens = "能量定义为 <f1-abc/>，其中 <f2-x9z/> 为哈密顿算符，满足 [[FORMULA_3]] 的归一化条件。";
    for left in 1..30 {
        assert!(split(formulas, left, 30 - left, "direct_typst").iter().all(|chunk| chunk.matches('$').count() % 2 == 0));
        let chunks = split(tokens, left, 30 - left, "placeholder");
        for token in ["<f1-abc/>", "<f2-x9z/>", "[[FORMULA_3]]"] {
            assert_eq!(chunks.iter().filter(|chunk| chunk.contains(token)).count(), 1, "{chunks:?}");
        }
    }
}

#[test]
fn an_unbalanced_dollar_keeps_everything_in_the_first_box() {
    let text = "定义能量为 $E = 1 其中算符作用在试探波函数上。";
    assert_eq!(split(text, 20, 20, "direct_typst"), [text, ""]);
    assert!(split(text, 20, 20, "placeholder").iter().all(|chunk| !chunk.is_empty()));
}

#[test]
fn unrequested_display_math_becomes_inline() {
    let text = "有效力的 z 分量为\n\n$$\n\\cos\\theta = z\n$$\n\n其中 $z$ 为负值。";
    let joined = split(text, 40, 60, "direct_typst").concat();
    assert!(joined.contains(r"$\cos\theta = z$") && !joined.contains("$$"), "{joined}");
}

#[test]
fn a_cut_prefers_punctuation_and_the_next_box_never_starts_with_it() {
    let text = "在缺乏可靠实验数据的情况下，有必要开展高水平的从头算（ab initio）计算。例如，要定量解释振动能级的劈裂，就需要知道能垒。$^{55}$ 该方法用于生成结构。";
    for left in 3..30 {
        let chunks = split(text, left, 32 - left, "direct_typst");
        assert!(!chunks[1].starts_with(['，', '。', '、', '）', '.']) && !chunks[1].starts_with("$^"), "{chunks:?}");
    }
}

#[test]
fn complete_members_are_split_at_sentence_ends_and_labels() {
    let items = [
        item("a", "Background: The first box is short.", "g"), item("b", "Methods: The second box is quite a bit longer than that.", "g"),
        item("c", "Results: Done.", "g"),
    ];
    let text = "背景：第一个框。有两句话。方法：第二个框，列出了数据。结果：完成。";
    let chunks = split_group_protected_translation(text, &items.iter().collect::<Vec<_>>()).unwrap();
    assert_eq!(chunks, ["背景：第一个框。有两句话。", "方法：第二个框，列出了数据。", "结果：完成。"]);
}

// ── 拼组 ────────────────────────────────────────────────────────────────────

#[test]
fn a_word_broken_across_boxes_is_repaired_when_joining() {
    let mut payload = vec![item("a", "high-level ab initio calculations.", "g"), item("b", "tions in order to explain", "g")];
    assert_eq!(text(&only_group(&mut payload), "protected_source_text"), "high-level ab initio calculations in order to explain");
    let mut payload = vec![item("a", "the SF-EOM-", "g"), item("b", "CCSD method", "g")];
    assert_eq!(text(&only_group(&mut payload), "protected_source_text"), "the SF-EOM-CCSD method");
}

#[test]
fn placeholders_are_renumbered_across_the_group() {
    let entry = |tag: &str, restore: &str| object! { "token_tag" => tag, "token_type" => "term", "restore_text" => restore, "checksum" => "abc" };
    let mut payload = vec![item("a", "one <t1-abc/> two", "g"), item("b", "<t2-abc/> and <t1-abc/> three", "g")];
    set(&mut payload[0], "protected_map", array![entry("<t1-abc/>", "甲")]);
    set(&mut payload[1], "protected_map", array![entry("<t2-abc/>", "乙"), entry("<t1-abc/>", "丙")]);
    let unit = only_group(&mut payload);
    assert_eq!(text(&unit, "protected_source_text"), "one <t1-abc/> two <t2-abc/> and <t3-abc/> three");
    let restored = restore_protected_tokens(text(&unit, "protected_source_text"), &unit["protected_map"]).unwrap();
    assert_eq!(restored, "one 甲 two 乙 and 丙 three");
}

#[test]
fn a_deferred_member_holds_back_the_whole_group() {
    let mut payload = vec![item("a", "one two", "g"), item("b", "three", "g"), item("c", "Four.", "")];
    let units = pending_translation_items(&mut payload, &HashSet::from(["b".to_owned()])).unwrap();
    assert!(matches!(units.as_slice(), [Pending::Block(2)]));
}

#[test]
fn a_stale_solo_text_does_not_make_a_group_complete() {
    let mut payload = vec![item("a", "one two", "g"), item("b", "three", "g")];
    finalize_orchestration_metadata(&mut payload).unwrap();
    set(&mut payload[0], "translation_unit_protected_translated_text", "旧的单块译文");
    assert_eq!(pending(&mut payload).len(), 1);
}

// ── 写回 ────────────────────────────────────────────────────────────────────

#[test]
fn a_member_that_is_not_translated_gets_no_share() {
    let mut payload = vec![item("a", "The results were quite", "g"), item("x", "kept in the original", "g"), item("b", "consistent with the theory.", "g")];
    set(&mut payload[1], "should_translate", false);
    let unit = only_group(&mut payload);
    assert_eq!(unit["translation_unit_member_ids"], array!["a", "b"]);
    let translated = "实验结果相当出人意料地与理论以及早先的工作保持一致。";
    apply(&mut payload, "__cg__:g", translated);
    assert_eq!(format!("{}{}", text(&payload[0], "translated_text"), text(&payload[2], "translated_text")), translated);
    assert_eq!(text(&payload[1], "translated_text"), "");
    assert!(pending(&mut payload).is_empty());
}

#[test]
fn a_formula_leaked_from_the_next_block_is_trimmed() {
    let leaky = r"耦合项 $\alpha_{I}$ 支配跃迁，而速率常数 $k_{B}T$ 由此得出。";
    let run = |source: &str| {
        let mut payload = vec![item("a", source, "g"), item("b", source, "g"), item("c", r"the rate constant $k_{B}T$ follows.", "")];
        pending(&mut payload);
        apply(&mut payload, "__cg__:g", leaky);
        payload.swap_remove(0)
    };
    let trimmed = run(r"The coupling term $\alpha_{I}$ governs the transition and");
    assert_eq!(text(&trimmed, "group_translated_text"), r"耦合项 $\alpha_{I}$ 支配跃迁，而速率常数");
    assert_eq!(text(&trimmed, "final_status"), "partially_translated");
    assert_eq!(trimmed["translation_diagnostics"]["trimmed_next_math"], array![r"$k_{B}T$"]);
    assert_eq!(text(&run(r"The coupling term $\alpha_{I}$ governs."), "group_translated_text"), leaky);
}

#[test]
fn failed_and_kept_results_leave_no_translation() {
    let mut payload = vec![item("a", "One.", ""), item("b", "Two.", ""), item("c", "Three.", "")];
    apply(&mut payload, "a", object! { "translated_text" => "x", "final_status" => "failed" });
    apply(&mut payload, "b", r#"{"decision": "keep_origin", "translated_text": ""}"#);
    apply(&mut payload, "c", r#"{"translations": [{"translated_text": "三。"}]}"#);
    assert_eq!((text(&payload[0], "final_status"), text(&payload[0], "translated_text")), ("failed", ""));
    assert_eq!((text(&payload[1], "final_status"), text(&payload[1], "skip_reason")), ("kept_origin", KEEP_ORIGIN_LABEL));
    assert_eq!((text(&payload[2], "final_status"), text(&payload[2], "translated_text")), ("translated", "三。"));
}

#[test]
fn a_success_turned_into_a_failure_is_recorded() {
    let mut one = item("a", "One.", "");
    translate_alone(&mut one);
    set_final_status(&mut one, "failed").unwrap();
    assert_eq!(one["translation_diagnostics"]["final_status_violations"], array!["demotion:translated->failed"]);
}

// ── 续跑重新分组 ────────────────────────────────────────────────────────────

#[test]
fn a_translated_block_is_not_grouped_with_an_untranslated_one() {
    let mut payload = vec![item("a", "The results were", "g"), item("b", "consistent with", "g"), item("c", "the theory.", "g")];
    translate_alone(&mut payload[0]);
    finalize_orchestration_metadata(&mut payload).unwrap();
    assert_eq!((text(&payload[0], "continuation_group"), text(&payload[0], "continuation_decision")), ("", "kept_translated"));
    assert_eq!(only_group(&mut payload)["translation_unit_member_ids"], array!["b", "c"]);
    assert_eq!(text(&payload[0], "translated_text"), "译文 a");
}

#[test]
fn blocks_translated_as_one_unit_stay_together() {
    let mut payload = vec![item("a", "The results were", "g"), item("b", "consistent with", "g")];
    only_group(&mut payload);
    apply(&mut payload, "__cg__:g", "结果是一致的，与理论相符。");
    payload.push(item("c", "the theory and", "g"));
    payload.push(item("d", "with the experiment.", "g"));
    finalize_orchestration_metadata(&mut payload).unwrap();
    let groups: Vec<&str> = payload.iter().map(|item| text(item, "continuation_group")).collect();
    assert_eq!(groups, ["g", "g", "g-r2", "g-r2"]);
}

#[test]
fn a_group_across_pages_survives_reading_one_page() {
    let mut page = vec![item("a", "One", "g")];
    set(&mut page[0], "translation_unit_member_ids", array!["a", "b"]);
    set(&mut page[0], "group_translated_text", "整组");
    refresh_translation_units(&mut page, true).unwrap();
    assert_eq!(text(&page[0], "group_translated_text"), "整组");
    refresh_translation_units(&mut page, false).unwrap();
    assert_eq!(text(&page[0], "group_translated_text"), "");
}

#[test]
fn abstract_blocks_on_one_page_form_one_unit() {
    let mut payload = vec![item("a", "Background.", ""), item("b", "Results.", "")];
    for item in &mut payload {
        set(item, "semantic_role", "abstract");
        set(item, "bbox", array![0, 0, 10, 10]);
    }
    let mut done = payload.clone();
    assert_eq!(annotate_abstract_translation_groups(&mut payload).unwrap(), 2);
    finalize_orchestration_metadata(&mut payload).unwrap();
    assert_eq!(text(&payload[1], "translation_unit_id"), "__cg__:abstract:a");
    assert!(is_aggregate_geometry_group_unit(&payload[1]).unwrap());
    translate_alone(&mut done[0]);
    assert_eq!(annotate_abstract_translation_groups(&mut done).unwrap(), 0);
}

// ── 术语 ────────────────────────────────────────────────────────────────────

#[test]
fn a_term_is_protected_outside_formulas_only() {
    let entries = glossary_from_values(&[object! { "source" => "Si", "target" => "硅", "level" => "canonical" }]);
    let source = r"The Si film with $\mathrm{Si}_2$ on Si.";
    let (protected, map) = protect_glossary_terms(source, &entries, &[]).unwrap();
    assert!(protected.contains(r"$\mathrm{Si}_2$") && !protected.contains("The Si"));
    assert_eq!(map[1]["source_offset"], 36.into());
    assert_eq!(restore_protected_tokens(&protected, &map.into()).unwrap(), r"The 硅 film with $\mathrm{Si}_2$ on 硅.");
}

// ── 文件 ────────────────────────────────────────────────────────────────────

fn ocr_item(id: &str, text: &str) -> TextItem {
    let role = || "body".to_owned();
    TextItem {
        item_id: id.into(), kind: "text".into(), text: text.into(), text_flow: "flow".into(), metadata: object! {}, structure_role: role(),
        semantic_role: role(), block_class: "body".into(), layout_role: "paragraph".into(), bbox: vec![0.into(), 0.into(), 9.into(), 9.into()],
        policy_translate: Some(true), ..TextItem::default()
    }
}

#[test]
fn a_template_keeps_translations_when_the_ocr_result_changes() {
    let dir = std::env::temp_dir().join(format!("retainpdf-tcore-{}", std::process::id()));
    let path = dir.join("page-001.json");
    let build = |items: &[TextItem]| {
        ensure_translation_template(items, &path, "direct_typst").unwrap();
        load_translations(&path, true).unwrap()
    };
    let mut page = build(&[ocr_item("a", "One."), ocr_item("b", "Two.")]);
    assert_eq!((page.len(), &page[0]["should_translate"]), (2, &Value::Bool(true)));
    // `$` 不成对的译文只记一笔日志，不清掉。
    apply(&mut page, "a", "一 $x。");
    save_translations(&path, &page).unwrap();

    let page = build(&[ocr_item("a", "One, again."), ocr_item("c", "Three.")]);
    let ids: Vec<&str> = page.iter().map(|item| text(item, "item_id")).collect();
    assert_eq!(ids, ["a", "c"]);
    assert_eq!((text(&page[0], "source_text"), text(&page[0], "translated_text")), ("One, again.", "一 $x。"));
    let modified = || std::fs::metadata(&path).unwrap().modified().unwrap();
    let before = modified();
    build(&[ocr_item("a", "One, again."), ocr_item("c", "Three.")]);
    assert_eq!(modified(), before, "没有变化就不写盘");

    let paths = [(0, path.clone())].into_iter().collect();
    std::fs::write(dir.join("page-002.json"), "[]").unwrap();
    write_translation_manifest(&dir, &paths, &Object::new(), &Object::new()).unwrap();
    assert!(!dir.join("page-002.json").exists());
    assert_eq!(load_translation_manifest(&dir).unwrap(), paths);
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn a_manifest_only_points_inside_its_directory() {
    let dir = std::env::temp_dir().join(format!("retainpdf-manifest-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    std::fs::write(dir.join("page-001.json"), "[]").unwrap();
    let refused = |schema: &str, pages: &str| {
        let manifest = format!(r#"{{"schema": "{schema}", "schema_version": 1, "pages": {pages}}}"#);
        std::fs::write(translation_manifest_path(&dir), manifest).unwrap();
        load_translation_manifest(&dir).map_or_else(|error| error.to_string(), |pages| format!("{} 页", pages.len()))
    };
    let first = r#"{"page_index": 0, "path": "page-001.json"}"#;
    let v1 = "translation_manifest_v1";
    assert_eq!(refused(v1, &format!("[{first}]")), "1 页");
    for (schema, pages, reason) in [
        ("other_v1", "[]".to_owned(), "Unsupported translation manifest schema: other_v1"),
        (v1, "{}".into(), "Invalid translation manifest pages"),
        (v1, "[1]".into(), "Invalid translation manifest page entry"),
        (v1, r#"[{"page_index": 0}]"#.into(), "page 0 is missing path"),
        (v1, r#"[{"page_index": 0, "path": "/etc/hosts"}]"#.into(), "uses absolute payload path"),
        (v1, r#"[{"page_index": 0, "path": "../page-001.json"}]"#.into(), "escapes translations_dir"),
        (v1, format!("[{first}, {first}]"), "uplicate"),
    ] {
        let error = refused(schema, &pages);
        assert!(error.contains(reason), "{pages}: {error}");
    }
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn revised_texts_are_joined_without_a_space_between_chinese() {
    assert_eq!(join_unit_text(&["前半句", "后半句", " and ", "more"]), "前半句后半句 and more");
}
