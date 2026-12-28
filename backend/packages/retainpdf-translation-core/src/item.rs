//! 译文文件里的一块：原文、是不是自成一个翻译单元、有没有定好的译文。
use crate::value::{first, first_text, raw_text};
use retainpdf_json::Value;
use retainpdf_py::{len_or_zero, or_empty, strip, truthy, Py, Result};
use retainpdf_regex::regex;

/// 接续组、摘要组的单元编号都以它开头。
pub const GROUP_ITEM_PREFIX: &str = "__cg__:";

pub fn is_group_unit_id(unit_id: &str) -> bool {
    unit_id.starts_with(GROUP_ITEM_PREFIX)
}

/// 发给模型的原文：整组的优先，其次换过占位符的。
pub fn source_text(item: &Value) -> Result<String> {
    first_text(
        or_empty(item),
        &["translation_unit_protected_source_text", "group_protected_source_text", "protected_source_text", "source_text"],
    )
}

/// 这一块自己的原文，不看整组的。
pub fn own_source(item: &Value) -> Result<String> {
    first_text(item, &["protected_source_text", "source_text"])
}

/// 同页摘要组：几块一起翻，译文按块分开，不参与接续。
pub const AGGREGATE_GEOMETRY_GROUP_STRATEGY: &str = "aggregate_geometry";

pub fn is_aggregate_geometry_member(item: &Value) -> Result<bool> {
    Ok(or_empty(item).trimmed("translation_group_strategy")? == AGGREGATE_GEOMETRY_GROUP_STRATEGY)
}

/// 自己就是一个完整的翻译单元：不在组里，也没有公式、受保护的片段。
///
/// 组里的一块只是整段的一截，不能单独给译文，也不能单独保留原文。
pub fn is_isolated_single_unit(item: &Value) -> Result<bool> {
    const MAPS: &[&str] = &[
        "formula_map", "protected_map", "translation_unit_formula_map", "translation_unit_protected_map", "group_formula_map",
        "group_protected_map",
    ];
    Ok(!(truthy(first(item, &["continuation_group", "translation_group_id"])?)
        || item.field("translation_unit_kind")?.as_str() == Some("group")
        || is_group_unit_id(&raw_text(item, "translation_unit_id")?)
        || len_or_zero(item.field("translation_unit_member_ids")?)? > 1
        || truthy(first(item, MAPS)?)))
}

/// 翻译开头定好的译文（目录 agent 写进元数据的）；不是自成一个单元的块不用它，照旧送去翻，返回空串。
pub fn fixed_translation(item: &Value) -> Result<String> {
    let preset = item.field("metadata")?.get("fixed_translation").map(retainpdf_py::str_or_empty).unwrap_or_default();
    let preset = strip(&preset);
    Ok(if !preset.is_empty() && is_isolated_single_unit(item)? { preset.to_owned() } else { String::new() })
}

/// 整块只有一个编号或标签：`1.`、`(7)`、`[12]`、`(5.6)`、`(a)`、`(ii)`。没有可译的内容，原样保留，不发请求。
/// 光秃秃的 `1.2`、`12 mg`、`(S1)` 不算。
pub fn is_standalone_number(item: &Value) -> Result<bool> {
    if !is_isolated_single_unit(item)? {
        return Ok(false);
    }
    let source = first_text(item, &["translation_unit_protected_source_text", "protected_source_text", "source_text"])?;
    let label = regex!(
        r"(?:[0-9]+\.?|\([0-9]+(?:\.[0-9]+)*[a-z]?\)|\[[0-9]+\]|\([A-Za-z]\)|\((?:i{1,3}|iv|vi{0,3}|ix|x)\))"
    );
    Ok(label.fullmatch(strip(&source))?.is_some())
}

/// 没写就是要翻。
pub fn should_translate(item: &Value) -> Result<bool> {
    Ok(item.find("should_translate")?.is_none_or(truthy))
}
