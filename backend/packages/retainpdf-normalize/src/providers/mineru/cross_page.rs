//! MinerU 把跨页的一段话合进前一页：按 `preproc_blocks` 里的原始位置，把后半截还给它自己的页。
//!
//! 只凭坐标分不清"行跑出块框"和"在另一页上"，所以要在 `preproc_blocks` 里找到同一个片段才算；找不到或有歧义就报错，不猜。
use super::geometry::{union, valid_bbox, Bbox};
use super::text::{direct_lines, spans};
use crate::py::{eq, float_repr, items_or_empty, repr, str, truthy, unhashable, Error, Py, Result};
use retainpdf_json::{object, Object, Value};
use std::borrow::Cow;
use std::collections::{BTreeMap, BTreeSet, HashMap};

/// 恢复的说明写在块的这个字段里，搭记录时并进元数据。
pub(super) const RECOVERY_KEY: &str = "_retainpdf_cross_page_recovery";

const ROOT_FIELDS: [&str; 2] = ["para_blocks", "discarded_blocks"];

/// 一个块在哪：原始下标（找它用）、写在报告里的路径（子块只数 dict）。
#[derive(Clone)]
struct Place {
    page: usize,
    field: &'static str,
    indexes: Vec<usize>,
    path: String,
}

impl Place {
    fn find_mut<'a>(&self, pages: &'a mut [Value]) -> Option<&'a mut Value> {
        let (root, children) = self.indexes.split_first()?;
        let root = pages.get_mut(self.page)?.get_mut(self.field)?.as_array_mut()?.get_mut(*root)?;
        children.iter().try_fold(root, |block, index| block.get_mut("blocks")?.as_array_mut()?.get_mut(*index))
    }
}

/// 一页某个字段里的所有块，先父后子；作废的块（`lines_deleted`）不看子块。
fn blocks<'a>(page_index: usize, page: &'a Value, field: &'static str) -> Result<Vec<(Place, &'a Value)>> {
    fn visit<'a>(place: Place, block: &'a Value, out: &mut Vec<(Place, &'a Value)>) {
        out.push((place.clone(), block));
        if truthy(&block["lines_deleted"]) {
            return;
        }
        let children = block["blocks"].as_array().unwrap_or_default().iter().enumerate();
        for (counted, (index, child)) in children.filter(|(_, child)| child.as_object().is_some()).enumerate() {
            let mut place = place.clone();
            place.indexes.push(index);
            place.path = format!("{}/blocks/{counted}", place.path);
            visit(place, child, out);
        }
    }
    // 不能遍历的在这里报错；能遍历但不是列表的，里面没有 dict。
    items_or_empty(page.field(field)?)?;
    let mut out = Vec::new();
    for (index, block) in page[field].as_array().unwrap_or_default().iter().enumerate() {
        if block.as_object().is_some() {
            let path = format!("/pdf_info/{page_index}/{field}/{index}");
            visit(Place { page: page_index, field, indexes: vec![index], path }, block, &mut out);
        }
    }
    Ok(out)
}

fn block_spans(block: &Value) -> Vec<&Value> {
    direct_lines(block).flat_map(|line| spans(&line["spans"])).collect()
}

fn is_cross_page(span: &Value) -> bool {
    truthy(&span["cross_page"])
}

/// 认同一个片段：类型、文字、框。
type Key = (String, String, [String; 4]);

fn key(span: &Value) -> Result<Key> {
    let Some(bbox) = valid_bbox(&span["bbox"])? else {
        return Err(Error::value("MinerU cross-page recovery requires a valid span bbox"));
    };
    let kind = match &span["type"] {
        kind @ (Value::Array(_) | Value::Object(_)) => return Err(unhashable(kind)),
        Value::Bool(value) => i32::from(*value).to_string(),
        Value::Float(value) if value.fract() == 0.0 => format!("{value:.0}"),
        kind => repr(kind),
    };
    let content = span.get("content").map(str).unwrap_or_default().into_owned();
    // 加 0 让 -0.0 和 0.0 一样。
    Ok((kind, content, bbox.map(|number| float_repr(number + 0.0))))
}

fn counts(block: &Value) -> Result<HashMap<Key, usize>> {
    let mut out = HashMap::new();
    for span in block_spans(block) {
        *out.entry(key(span)?).or_insert(0) += 1;
    }
    Ok(out)
}

/// 去掉标着跨页的片段；整块都没了就标成作废。
fn strip_cross_page(block: &mut Value) -> Result<()> {
    let mut lines = Vec::new();
    for line in direct_lines(block) {
        let all = spans(&line["spans"]);
        if !all.iter().any(|span| is_cross_page(span)) {
            lines.push(line.clone());
            continue;
        }
        let rest: Vec<&Value> = all.into_iter().filter(|span| !is_cross_page(span)).collect();
        if rest.is_empty() {
            continue;
        }
        let boxes = rest.iter().map(|span| valid_bbox(&span["bbox"])).collect::<Result<Vec<_>>>()?;
        let boxes: Option<Vec<Bbox>> = boxes.into_iter().collect();
        let Some(bbox) = boxes.as_deref().and_then(union) else {
            return Err(Error::value("MinerU cross-page recovery requires valid remaining span bboxes"));
        };
        let mut line = line.clone();
        line.set("spans", rest.into_iter().cloned().collect::<Vec<_>>())?;
        line.set("bbox", bbox.to_vec())?;
        lines.push(line);
    }
    let emptied = lines.is_empty();
    block.set("lines", lines)?;
    if emptied {
        block.set("lines_deleted", true)?;
    }
    Ok(())
}

fn strip_blocks(block: &mut Value) -> Result<()> {
    if block_spans(block).into_iter().any(is_cross_page) {
        strip_cross_page(block)?;
    }
    if !truthy(&block["lines_deleted"]) {
        let children = block.get_mut("blocks").and_then(Value::as_array_mut).into_iter().flatten();
        children.filter(|child| child.as_object().is_some()).try_for_each(strip_blocks)?;
    }
    Ok(())
}

/// 往一个原始段落里还哪些片段。
struct Plan<'a> {
    page: usize,
    path: String,
    original: &'a Value,
    spans: HashMap<Key, usize>,
    sources: BTreeSet<String>,
}

/// 一页最外层的块，按（页，路径）认。
type Roots<'a> = Vec<(Place, &'a Value)>;

fn plan<'a>(pages: &'a [Value], merged: &[(Place, &Value)]) -> Result<(Vec<Plan<'a>>, Vec<Roots<'a>>)> {
    let mut physical: HashMap<Key, BTreeMap<(usize, String), &Value>> = HashMap::new();
    let mut roots = Vec::new();
    for (page_index, page) in pages.iter().enumerate() {
        roots.push(blocks(page_index, page, "para_blocks")?);
        for (place, block) in blocks(page_index, page, "preproc_blocks")? {
            for span in block_spans(block) {
                if !is_cross_page(span) && valid_bbox(&span["bbox"])?.is_some() {
                    physical.entry(key(span)?).or_default().insert((page_index, place.path.clone()), block);
                }
            }
        }
    }
    let mut plans: Vec<Plan> = Vec::new();
    for (place, block) in merged {
        for span in block_spans(block).into_iter().filter(|span| is_cross_page(span)) {
            let key = key(span)?;
            // 同一段里两个一模一样的片段是同一处，落在不同段上才算歧义。
            let mut matches = physical.get(&key).into_iter().flatten().filter(|((page, _), _)| *page > place.page);
            let (Some(((page, path), original)), None) = (matches.next(), matches.next()) else {
                let count =
                    physical.get(&key).into_iter().flatten().filter(|((page, _), _)| *page > place.page).count();
                return Err(Error::value(format!(
                    "MinerU cross-page span at {} has {count} physical matches; cannot safely assign its PDF page",
                    place.path
                )));
            };
            let index = plans.iter().position(|plan| plan.path == *path).unwrap_or_else(|| {
                let (spans, sources) = (HashMap::new(), BTreeSet::new());
                plans.push(Plan { page: *page, path: path.clone(), original, spans, sources });
                plans.len() - 1
            });
            *plans[index].spans.entry(key).or_insert(0) += 1;
            plans[index].sources.insert(place.path.clone());
        }
    }
    Ok((plans, roots))
}

fn restore(pages: &mut [Value], plan: &Plan, roots: &[(Place, &Value)]) -> Result<usize> {
    let (original, path) = (plan.original, &plan.path);
    let mut candidates = Vec::new();
    for (place, block) in roots {
        if eq(&block["type"], &original["type"])
            && eq(&block["index"], &original["index"])
            && valid_bbox(&block["bbox"])? == valid_bbox(&original["bbox"])?
        {
            candidates.push(place);
        }
    }
    let target = match candidates.as_slice() {
        [place] => place.find_mut(pages),
        _ => None,
    };
    let Some(target) = target else {
        return Err(Error::value(format!("MinerU cross-page recovery has no unique paragraph for {path}")));
    };
    let existing = if truthy(&target["lines_deleted"]) { HashMap::new() } else { counts(target)? };
    // 目标会整个换成原始的行，所以只要求每个片段都有着落；多出来的不管。
    let count = |counts: &HashMap<Key, usize>, key: &Key| counts.get(key).copied().unwrap_or(0);
    let short = counts(original)?.iter().any(|(key, wanted)| *wanted > count(&existing, key) + count(&plan.spans, key));
    if short {
        return Err(Error::value(format!("MinerU cross-page recovery has incomplete span coverage for {path}")));
    }
    let total: usize = plan.spans.values().sum();
    let target = target.object_mut()?;
    target.insert("lines", original.get("lines").cloned().unwrap_or_else(|| Value::Array(Vec::new())));
    target.remove("lines_deleted");
    target.insert(
        RECOVERY_KEY,
        object! {
            "cross_page_recovered_span_count" => total,
            "cross_page_source_paths" => plan.sources.iter().cloned().collect::<Vec<_>>(),
            "cross_page_physical_path" => path.as_str(),
        },
    );
    Ok(total)
}

/// 返回各归各页的页，和恢复了几块、几个片段（没有跨页的就是空的）。
pub(super) fn restore_cross_page_spans(pages: &[Value]) -> Result<(Cow<'_, [Value]>, Object)> {
    let mut merged = Vec::new();
    for (page_index, page) in pages.iter().enumerate() {
        for field in ROOT_FIELDS {
            merged.extend(blocks(page_index, page, field)?.into_iter().filter(|(_, block)| {
                !truthy(&block["lines_deleted"]) && block_spans(block).into_iter().any(is_cross_page)
            }));
        }
    }
    let mut signals = Object::new();
    if merged.is_empty() {
        return Ok((pages.into(), signals));
    }
    let (plans, roots) = plan(pages, &merged)?;
    let mut restored = pages.to_vec();
    for page in &mut restored {
        for field in ROOT_FIELDS {
            let blocks = page.get_mut(field).and_then(Value::as_array_mut).into_iter().flatten();
            blocks.filter(|block| block.as_object().is_some()).try_for_each(strip_blocks)?;
        }
    }
    let mut span_count = 0;
    for plan in &plans {
        span_count += restore(&mut restored, plan, &roots[plan.page])?;
    }
    signals.insert("cross_page_recovered_block_count", plans.len());
    signals.insert("cross_page_recovered_span_count", span_count);
    Ok((restored.into(), signals))
}
