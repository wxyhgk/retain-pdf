//! 接续组当一块翻：被分栏、分页拆开的同一段话，进 agent 前合成一块，翻译、校验、重翻、审校、退回原文都按整段算，
//! 交回前才按原文比例切回各块；一组要么整段是译文，要么整段退回原文。
use crate::breaks::{move_leading_punctuation, split_at_formulas, split_by_ratio};
use crate::checks::prose_length;
use crate::contract::{BlockInput, BlockResult, PageInput, Results};
use retainpdf_py as py;
use std::collections::{HashMap, HashSet};

/// 组号 → 按顺序的各块。
pub type Groups = HashMap<String, Vec<BlockInput>>;

/// 这一页要翻的接续组各合成一块（id 用组号，放在组里第一块的位置）。组里只有一块要翻的就当普通的块。
pub fn merge_groups(mut page: PageInput) -> (PageInput, Groups) {
    let mut groups = Groups::new();
    for block in page.to_translate() {
        if let Some(group) = &block.group {
            groups.entry(group.id.clone()).or_default().push(block.clone());
        }
    }
    let alone: HashSet<String> = groups.values().filter(|members| members.len() == 1).map(|members| members[0].id.clone()).collect();
    groups.retain(|_, members| members.len() > 1);
    for members in groups.values_mut() {
        members.sort_by_key(|block| block.group.as_ref().map(|group| group.index));
    }
    let group_of: HashMap<&str, &str> =
        groups.iter().flat_map(|(id, members)| members.iter().map(|member| (&*member.id, &**id))).collect();
    page.blocks = page
        .blocks
        .into_iter()
        .filter_map(|mut block| {
            if let Some(id) = group_of.get(&*block.id) {
                return (groups[*id][0].id == block.id).then(|| merged(id, &groups[*id]));
            }
            if alone.contains(&block.id) {
                block.group = None;
            }
            Some(block)
        })
        .collect();
    (page, groups)
}

fn merged(id: &str, members: &[BlockInput]) -> BlockInput {
    BlockInput {
        id: id.to_owned(),
        text: join(members),
        translate: true,
        place: members.iter().map(|member| &*member.place).collect::<Vec<_>>().join(" → "),
        members: members.iter().map(|member| member.id.clone()).collect(),
        group: None,
        fixed_translation: None,
        formula_before: String::new(),
        ..members[0].clone()
    }
}

/// 各块原文用空格接起来；两块之间夹着独立公式的，公式放在中间、各占一行。
fn join(members: &[BlockInput]) -> String {
    let mut text = String::new();
    for member in members {
        let formula = py::strip(&member.formula_before);
        if text.is_empty() {
            text.clone_from(&member.text);
        } else if formula.is_empty() {
            text = format!("{text} {}", member.text);
        } else {
            text = format!("{text}\n{formula}\n{}", member.text);
        }
    }
    text
}

fn split(translation: &str, members: &[BlockInput]) -> Vec<String> {
    let weights: Vec<usize> = members.iter().map(|member| prose_length(&member.text).max(1)).collect();
    let mut parts = split_by_ratio(translation, &weights);
    move_leading_punctuation(&mut parts);
    parts
}

/// 合成的块切回各块；问题、状态、历史各块照抄整段的，`meta.unit_id` 记组号。
pub fn split_units(results: Results, groups: &Groups) -> Results {
    let mut out = Results::default();
    for result in results {
        let Some(members) = groups.get(&result.id) else {
            out.insert(result);
            continue;
        };
        let parts: Vec<Option<String>> = match &result.translation {
            None => vec![None; members.len()],
            Some(text) => {
                // 夹着独立公式的先在公式处切开（公式在版面上单独一块），每段再按比例切给其中的几块
                let before: Vec<&str> = members.iter().map(|member| &*member.formula_before).collect();
                let pieces = split_at_formulas(text, &before).unwrap_or_else(|| vec![(text.clone(), 0..members.len())]);
                pieces.into_iter().flat_map(|(piece, range)| split(&piece, &members[range])).map(Some).collect()
            }
        };
        out.extend(members.iter().zip(parts).map(|(member, translation)| {
            let mut meta = result.meta.clone();
            meta.insert("unit_id", &*result.id);
            BlockResult { id: member.id.clone(), translation, meta, ..result.clone() }
        }));
    }
    out
}
