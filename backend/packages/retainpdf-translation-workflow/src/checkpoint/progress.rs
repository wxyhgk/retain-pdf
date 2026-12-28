//! 断点里每页一条的进度：哪些块译完了、页文件是哪一版、和上一次比哪些块变了。
use super::store::Store;
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{dict, int, items_or_empty, or_empty, str, truthy, Error, Py, Result};
use retainpdf_translation_core::artifacts::{has_translation_artifact, is_blocking_untranslated, item_final_status};
use retainpdf_translation_core::payload::{pending_translation_items, translation_item_fingerprint, Pending};
use retainpdf_translation_core::Pages;
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::path::{Path, PathBuf};

/// 页 → 块号。
pub type ItemsByPage = BTreeMap<i64, BTreeSet<String>>;

/// 每页最后一次报给后端的页哈希；没报过是 null。
const PUBLISHED_HASH: &str = "published_page_hash";

/// 每页一条，加上整本的计数。顺带把每块的单元字段算好（见 `pending_translation_items`）。
pub(super) fn project_progress(
    store: &Store, book: &mut Pages, paths: &BTreeMap<i64, PathBuf>,
) -> Result<(Vec<Value>, Object)> {
    let mut flat: Vec<&mut Value> = book.values_mut().flatten().filter(|item| item.as_object().is_some()).collect();
    let units = pending_translation_items(&mut flat, &HashSet::new())?;
    let flat: Vec<&Value> = flat.into_iter().map(|item| &*item).collect();
    let (pending, blocking) = unfinished(&flat, &units)?;
    let mut translated = 0;
    for item in &flat {
        translated += i64::from(has_translation_artifact(item)?);
    }

    let mut files = Vec::new();
    for page in book.keys() {
        let path = paths.get(page).ok_or_else(|| Error::key(page.to_string()))?;
        files.push(path.clone());
    }
    let root = resolve(store.dir())?;
    let hashes = store.hash_files(&files)?;
    let mut entries = Vec::new();
    let (mut total, mut completed_total, mut completed_pages) = (0, 0, 0);
    for ((page, items), (path, hash)) in book.iter().zip(files.iter().zip(hashes)) {
        let relative = resolve(path)?;
        let relative = relative.strip_prefix(&root).map_err(|_| {
            Error::value(format!("{path:?} is not in the subpath of {root:?} OR one path is relative and the other is absolute."))
        })?;
        let first = total;
        let (mut unfinished, mut fingerprints, mut last) = (Vec::new(), Object::new(), Value::Null);
        for item in items.iter().filter(|item| item.as_object().is_some()) {
            let id = item.text("item_id")?;
            if pending.contains(&*id) {
                unfinished.push(id.clone());
            } else if !id.is_empty() {
                last = object! { "unit_key" => &*id, "unit_order" => total };
            }
            if !id.is_empty() {
                fingerprints.insert(&*id, translation_item_fingerprint(item)?);
            }
            total += 1;
        }
        let count = total - first;
        let completed = count - unfinished.len() as i64;
        completed_total += completed;
        completed_pages += i64::from(unfinished.is_empty());
        entries.push(object! {
            "page_index" => *page,
            "path" => relative.to_string_lossy().replace('\\', "/"),
            "item_count" => count,
            "completed_item_count" => completed,
            "pending_item_ids" => unfinished.iter().map(|id| &**id).collect::<Value>(),
            "page_hash" => hash,
            "item_fingerprints" => fingerprints,
            "last_committed_unit" => last,
        });
    }
    let progress = [
        ("item_count", total),
        ("completed_item_count", completed_total),
        ("pending_item_count", total - completed_total),
        // 待办里真正挡住收尾的：试过、救不回来的不算，还没试过的算。
        ("blocking_item_count", blocking.len() as i64),
        // 没有它，一块都没译成的文档会被「救不回来的不算」一路放行。
        ("translated_item_count", translated),
        ("completed_page_count", completed_pages),
    ];
    Ok((entries, progress.into_iter().collect()))
}

fn resolve(path: &Path) -> Result<PathBuf> {
    path.canonicalize().map_err(|error| Error::os(&error, path))
}

/// 两个问题分开答：还没有译文的（续跑要再翻），和其中挡住收尾的。
/// 试过、救不回来的块照样是待办，重翻靠它把它们捞回来；但它们不挡整本收尾。
fn unfinished(flat: &[&Value], units: &[Pending]) -> Result<(HashSet<String>, HashSet<String>)> {
    let mut places: HashMap<_, Vec<&Value>> = HashMap::new();
    for item in flat {
        places.entry(item.text("item_id")?).or_default().push(item);
    }
    let (mut pending, mut blocking) = (HashSet::new(), HashSet::new());
    for unit in units {
        let unit = match unit {
            Pending::Block(index) => flat[*index],
            Pending::Group(unit) => unit,
        };
        let members = items_or_empty(unit.field("translation_unit_member_ids")?)?;
        let members: Vec<_> = members.iter().filter(|id| truthy(id)).map(str).collect();
        // 只有一个成员的接续组记单元编号（`__cg__:…`，对不上任何一块）。改成记成员的话，旧断点上译完的块会「变回待办」，
        // 续跑当场报 regressed。
        let ids: Vec<String> = if members.len() > 1 {
            members.iter().map(|id| (**id).to_owned()).collect()
        } else {
            Some(unit.text("item_id")?.into_owned()).into_iter().filter(|id| !id.is_empty()).collect()
        };
        // 有一个成员挡着，整组都算挡着。一个成员的组也看成员：单元自己从来不会有最终状态。
        let mut blocks = false;
        if members.is_empty() {
            blocks = item_blocks(unit)?;
        } else {
            let items: Vec<_> = members.iter().filter_map(|id| places.get(id)).flatten().collect();
            blocks |= items.is_empty();
            for item in items {
                blocks = blocks || item_blocks(item)?;
            }
        }
        if blocks {
            blocking.extend(ids.iter().cloned());
        }
        pending.extend(ids);
    }
    Ok((pending, blocking))
}

fn item_blocks(item: &Value) -> Result<bool> {
    let diagnostics = dict(or_empty(item.field("translation_diagnostics")?))?.into();
    // 还没试过的没有最终状态，不能只看挡不挡导出，不然半途的断点会把没翻的块算成译完。
    Ok(item_final_status(item, &diagnostics)?.is_empty() || is_blocking_untranslated(item, &diagnostics)?)
}

// ── 和上一次比 ──────────────────────────────────────────────────────────────

pub(super) fn page_index(page: &Value) -> Result<i64> {
    let index = page.find("page_index")?.map_or(Ok(Value::from(-1)), int)?;
    index.as_i64().ok_or_else(|| Error::overflow("page_index out of range"))
}

/// 断点里的各页；不是对象的略过。
pub(super) fn page_entries(payload: &Value) -> Result<impl Iterator<Item = &Value>> {
    let pages = payload.get("pages").and_then(Value::as_array).unwrap_or_default();
    Ok(pages.iter().filter(|page| page.as_object().is_some()))
}

/// 指纹变了的块。上一次没有的块不算。
pub(super) fn changed_items(before: &[&Value], after: &[Value]) -> Result<ItemsByPage> {
    let mut old = HashMap::new();
    for page in before {
        old.insert(page_index(page)?, page["item_fingerprints"].as_object());
    }
    let mut changed = ItemsByPage::new();
    for page in after {
        let index = page_index(page)?;
        let (Some(Some(old)), Some(new)) = (old.get(&index), page["item_fingerprints"].as_object()) else { continue };
        let is_changed = |id: &str, hash: &Value| old.get(id).is_some_and(|old| old != hash);
        let ids: BTreeSet<_> = new.iter().filter(|(id, hash)| is_changed(id, hash)).map(|(id, _)| id.to_owned()).collect();
        if !ids.is_empty() {
            changed.insert(index, ids);
        }
    }
    Ok(changed)
}

/// 引擎说改了 `hinted` 这些块，核对过再信。
///
/// 上一次的断点有块指纹时，以指纹比出来的为准：漏说的补上，改了又改回去的不算。旧断点没有指纹，才信引擎说的。
pub(super) fn reconcile_hint(before: &[&Value], after: &[Value], hinted: &ItemsByPage) -> Result<ItemsByPage> {
    let mut new = HashMap::new();
    for page in after {
        new.insert(page_index(page)?, page["item_fingerprints"].as_object());
    }
    let mut has_baseline = HashSet::new();
    for page in before {
        if page["item_fingerprints"].as_object().is_some() {
            has_baseline.insert(page_index(page)?);
        }
    }
    let mut changed = changed_items(before, after)?;
    for (index, ids) in hinted {
        if ids.is_empty() {
            continue;
        }
        let ids: BTreeSet<_> = ids.iter().filter(|id| !id.is_empty()).cloned().collect();
        let Some(Some(known)) = new.get(index) else {
            return Err(Error::runtime(format!("Changed translation page is missing: {index}")));
        };
        check_known(*index, &ids, known)?;
        if !has_baseline.contains(index) && !ids.is_empty() {
            changed.insert(*index, ids);
        }
    }
    Ok(changed)
}

fn check_known(page: i64, ids: &BTreeSet<String>, fingerprints: &Object) -> Result<()> {
    let missing: Vec<_> = ids.iter().filter(|id| !fingerprints.contains_key(id)).take(8).map(String::as_str).collect();
    if missing.is_empty() {
        return Ok(());
    }
    Err(Error::runtime(format!("Changed translation items are missing from page {page}: {}", missing.join(", "))))
}

/// 要报给后端的页，并在 `after` 里记下每页最后报的是哪一版。
///
/// 除了有块变了的，还有报过、但页文件字节变了的：译后各阶段只加诊断、不动译文，块指纹不变，不报的话后端永远停在
/// 已经删掉的旧版上。这些页的 `changed_item_ids` 是空的。
pub(super) fn committed_pages(before: &[&Value], after: &mut [Value], changed: &ItemsByPage) -> Result<Vec<Value>> {
    let mut published = HashMap::new();
    for page in before {
        // 旧断点没有这一项，拿页哈希当报过的：宁可多报一次。
        let key = if page.get(PUBLISHED_HASH).is_some() { PUBLISHED_HASH } else { "page_hash" };
        let hash = page.text(key)?;
        if page.get("page_index").is_some() && !hash.is_empty() {
            published.insert(page_index(page)?, hash);
        }
    }
    let mut committed = Vec::new();
    for page in after {
        let index = page_index(page)?;
        let hash = page.text("page_hash")?.into_owned();
        let ids = changed.get(&index);
        let is_stale = published.get(&index).is_some_and(|old| *old != hash);
        if ids.is_some() || is_stale {
            committed.push(object! {
                "unit_key" => format!("page:{index}"),
                "unit_order" => index,
                "page_index" => index,
                "page_hash" => hash.as_str(),
                "changed_item_ids" => ids.into_iter().flatten().map(String::as_str).collect::<Value>(),
            });
            page.set(PUBLISHED_HASH, hash)?;
        } else {
            page.set(PUBLISHED_HASH, published.get(&index).map(|hash| &**hash))?;
        }
    }
    Ok(committed)
}

/// 译完的块不许变回待办。只看断点里已经有的页：边 OCR 边翻时每轮都有新到的页，上面的块本来就待翻。
pub(super) fn check_not_regressed(before: &[&Value], after: &[Value]) -> Result<()> {
    if before.is_empty() {
        return Ok(());
    }
    let pending = |page: &Value| -> Result<Vec<String>> {
        Ok(items_or_empty(page.field("pending_item_ids")?)?.iter().map(|id| str(id).into_owned()).collect())
    };
    let (mut old, mut old_pages) = (HashSet::new(), HashSet::new());
    for page in before {
        old.extend(pending(page)?);
        old_pages.insert(page_index(page)?);
    }
    let mut regressed = BTreeSet::new();
    for page in after {
        if old_pages.contains(&page_index(page)?) {
            regressed.extend(pending(page)?.into_iter().filter(|id| !old.contains(id)));
        }
    }
    if regressed.is_empty() {
        return Ok(());
    }
    let shown: Vec<_> = regressed.into_iter().take(8).collect();
    Err(Error::runtime(format!("Translation checkpoint completed items regressed to pending: {}", shown.join(", "))))
}
