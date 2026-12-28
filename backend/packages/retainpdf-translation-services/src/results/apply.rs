use retainpdf_json::{array, object, Object, Value};
use retainpdf_py::{dict, or_empty, truthy, Py, Result};
use retainpdf_translation_core::item::{is_group_unit_id, own_source};
use retainpdf_translation_core::payload::{
    apply_group_translated_entry, apply_single_translated_entry, effective_translation_unit_id, existing_group_unit_id,
    translation_item_fingerprint,
};
use retainpdf_translation_core::value::first_text;
use retainpdf_translation_core::{ItemsByPage, Pages};
use std::collections::HashMap;

/// 原文一模一样的几块只翻一块（代表），别的照抄。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Duplicate {
    pub item_id: String,
    pub page_idx: Option<i64>,
}

/// （代表的块号，它的副本）。
pub type Duplicates = Vec<(String, Vec<Duplicate>)>;

/// 代表的结果抄给副本，接在后面。
///
/// 代表判了保留原文，副本也保留；代表没翻成，副本记成同样的失败、留在待办里，之后的重试、续跑照样会再翻。
pub fn expand_duplicates(translated: &Object, duplicates: &Duplicates) -> Result<Object> {
    let mut expanded = translated.clone();
    for (representative, copies) in duplicates {
        let Some(result) = translated.get(representative).filter(|result| truthy(result)) else { continue };
        let final_status = result.trimmed("final_status")?;
        let has_text = !first_text(result, &["translated_text", "protected_translated_text"])?.trim().is_empty();
        let keeps_origin = final_status != "failed"
            && (final_status == "kept_origin" || result.trimmed("decision")? == "keep_origin");
        let is_failed = !keeps_origin && (final_status == "failed" || !has_text);
        for copy in copies {
            let result = if keeps_origin {
                kept_copy(result, copy)?
            } else {
                translated_copy(result, copy, is_failed)?
            };
            expanded.insert(copy.item_id.as_str(), result);
        }
    }
    Ok(expanded)
}

fn diagnostics_of(result: &Value) -> Result<Object> {
    dict(or_empty(result.field("translation_diagnostics")?))
}

fn trace_of(diagnostics: &Object) -> Vec<Value> {
    diagnostics.get("error_trace").and_then(Value::as_array).unwrap_or_default().to_vec()
}

fn translated_copy(result: &Value, copy: &Duplicate, is_failed: bool) -> Result<Value> {
    let mut out = result.clone();
    let mut diagnostics = diagnostics_of(result)?;
    if diagnostics.is_empty() && !is_failed {
        return Ok(out);
    }
    diagnostics.insert("item_id", copy.item_id.as_str());
    diagnostics.insert("page_idx", copy.page_idx);
    if is_failed {
        let mut trace = trace_of(&diagnostics);
        trace.push(object! {
            "type" => "dedupe",
            "code" => "duplicate_representative_failed",
            "message" => "Duplicate item shares the failed result of its representative and stays pending for retry.",
        });
        diagnostics.insert("error_trace", trace);
    }
    out.set("translation_diagnostics", diagnostics)?;
    Ok(out)
}

fn kept_copy(result: &Value, copy: &Duplicate) -> Result<Value> {
    let diagnostics: Value = diagnostics_of(result)?.into();
    let reason = match diagnostics.trimmed("degradation_reason")? {
        reason if reason.is_empty() => "duplicate_representative_not_expandable".into(),
        reason => reason,
    };
    let mut trace = trace_of(&dict(&diagnostics)?);
    trace.push(object! {
        "type" => "dedupe",
        "code" => "duplicate_representative_not_expandable",
        "message" => "Duplicate item was kept as origin because representative translation did not succeed.",
    });
    Ok(object! {
        "decision" => "keep_origin",
        "translated_text" => "",
        "final_status" => "kept_origin",
        "translation_diagnostics" => object! {
            "item_id" => copy.item_id.as_str(),
            "page_idx" => copy.page_idx,
            "route_path" => array!["block_level", "duplicate_dedupe", "fast_path_keep_origin"],
            "error_trace" => trace,
            "fallback_to" => "keep_origin",
            "degradation_reason" => reason,
            "final_status" => "kept_origin",
        },
    })
}

/// 块在哪：页、第几块。
type Place = (i64, usize);

/// 把结果写回整本。块在书里的位置只算一次，翻的过程中不许增减块。
pub struct ResultApplier {
    order: Vec<Place>,
    /// 块号 → `order` 里的下标。
    by_id: HashMap<String, usize>,
    groups: HashMap<String, Vec<usize>>,
    duplicates: Duplicates,
}

impl ResultApplier {
    pub fn new(book: &Pages, duplicates: Duplicates) -> Result<Self> {
        let order: Vec<Place> = book.iter().flat_map(|(page, items)| (0..items.len()).map(|at| (*page, at))).collect();
        let mut by_id = HashMap::new();
        for (index, (page, at)) in order.iter().enumerate() {
            let id = book[page][*at].text("item_id")?;
            if !id.is_empty() {
                by_id.insert(id.into_owned(), index);
            }
        }
        let mut applier = Self { order, by_id, groups: HashMap::new(), duplicates };
        applier.find_groups(book)?;
        Ok(applier)
    }

    fn find_groups(&mut self, book: &Pages) -> Result<()> {
        self.groups.clear();
        for index in 0..self.order.len() {
            let unit_id = effective_translation_unit_id(self.item(book, index))?;
            if is_group_unit_id(&unit_id) {
                self.groups.entry(unit_id).or_default().push(index);
            }
        }
        Ok(())
    }

    fn item<'a>(&self, book: &'a Pages, index: usize) -> &'a Value {
        let (page, at) = self.order[index];
        &book[&page][at]
    }

    fn item_mut<'a>(&self, book: &'a mut Pages, index: usize) -> &'a mut Value {
        let (page, at) = self.order[index];
        &mut book.get_mut(&page).expect("块在书里")[at]
    }

    /// `translated`：块号或组的单元编号 → 结果。返回补上副本以后的结果（给 [`TranslationMemory`] 学）和变了的块。
    ///
    /// [`TranslationMemory`]: crate::memory::TranslationMemory
    pub fn apply(&mut self, book: &mut Pages, translated: &Object) -> Result<(Object, ItemsByPage)> {
        let translated = expand_duplicates(translated, &self.duplicates)?;
        let mut touched = Vec::new();
        for (id, _) in translated.iter() {
            match self.groups.get(id) {
                Some(members) => touched.extend(members),
                None => touched.extend(self.by_id.get(id)),
            }
        }
        touched.sort_unstable();
        touched.dedup();
        let mut before = Vec::with_capacity(touched.len());
        for index in &touched {
            before.push(translation_item_fingerprint(self.item(book, *index))?);
        }

        let mut has_groups = false;
        for (id, result) in translated.iter() {
            if is_group_unit_id(id) {
                has_groups = true;
                self.apply_group(book, id, result)?;
            } else if let Some(&index) = self.by_id.get(id) {
                let next_source = match index + 1 < self.order.len() {
                    true => own_source(self.item(book, index + 1))?,
                    false => String::new(),
                };
                let unit_id = existing_group_unit_id(self.item(book, index))?;
                has_groups |= !unit_id.is_empty();
                apply_single_translated_entry(self.item_mut(book, index), result, &next_source, &unit_id)?;
            }
        }
        if has_groups {
            self.find_groups(book)?;
        }

        let mut changed = ItemsByPage::new();
        for (index, before) in touched.into_iter().zip(before) {
            let item = self.item(book, index);
            if translation_item_fingerprint(item)? != before {
                changed.entry(self.order[index].0).or_default().insert(item.text("item_id")?.into_owned());
            }
        }
        Ok((translated, changed))
    }

    fn apply_group(&self, book: &mut Pages, unit_id: &str, result: &Value) -> Result<()> {
        let Some(members) = self.groups.get(unit_id) else { return Ok(()) };
        // 组里的块可能在两页上，取出来一起改完再放回去。
        let mut items: Vec<Value> = members.iter().map(|index| std::mem::take(self.item_mut(book, *index))).collect();
        let applied = apply_group_translated_entry(&mut items, &(0..members.len()).collect::<Vec<_>>(), result, "");
        for (index, item) in members.iter().zip(items) {
            *self.item_mut(book, *index) = item;
        }
        applied
    }
}
