//! 把同一本书多个范围任务的译文数据合并成一个「长得和普通任务一样」的目录。
//!
//! 阅读器选区与「看另一栏」、Word 导出、AI 问答、agent 工作区、全文搜索读的都是**每页译文 JSON + manifest +
//! OCR 规范化文档**。这里把它们合成一份，下游照读普通任务的方式读就行：
//!
//! ```text
//! <out>/translated/translation-manifest.json
//! <out>/translated/page-NNN.json            每个文档页最多一个文件
//! <out>/ocr/normalized/                     OCR 规范化文档，整本长度，没覆盖的页 blocks 为空
//! <out>/md/images/page-N/…                  图片按文档页重新归档
//! <out>/md/full.md                          OCR 原文 Markdown（见 `write_markdown`）
//! ```
//!
//! # 页号改写
//!
//! 流水线从头到尾用**任务本地**页号：`page_idx`、`item_id`（`p003-b002`）、`block_id`、跨页引用
//! （`continuation_candidate_prev_id`、`translation_unit_member_ids`…）、图片路径（`page-3/…`）全是本地的。
//! 两个任务各自的「第 1 页」都叫 `p001`，合在一起就撞了。
//!
//! 规则只有一条：**任务 J 的 OCR 本地页 L 就是文档第 `ocr_page_numbers[L]` 页**。每一页整页取自一个任务，
//! 这页里所有页号相关的东西都按这个任务的表改写 —— 字符串里的 `pNNN-` 前缀和 `page-N/`，整数字段
//! `page_idx`、`page_index`、`page`。
//!
//! 因为每页整页来自一个任务、按同一张表改写，OCR 块和译文条目的 id 始终对得上。跨任务边界的引用会悬空；
//! 读这些字段的地方本来就要容忍找不到。
//!
//! 不写 checkpoint：下游读到没有 checkpoint 的 manifest 按历史独立 manifest 处理，照样能读。

use std::collections::{BTreeMap, BTreeSet, HashMap};
use std::path::{Path, PathBuf};

use retainpdf_api_base::error::AppError;
use retainpdf_api_base::job_loading::MergedTranslation;
use retainpdf_core::storage_paths::TRANSLATION_MANIFEST_FILE_NAME;
use retainpdf_json::{array, object, Object, Style, Value};

use super::plan::PageSource;
use super::sources::BuildInputs;

fn error(message: impl std::fmt::Display) -> AppError {
    AppError::internal(format!("failed to build merged-artifacts: {message}"))
}

fn at(path: &Path) -> impl Fn(std::io::Error) -> AppError + '_ {
    move |cause| error(format!("{}: {cause}", path.display()))
}

// ── 页号改写 ────────────────────────────────────────────────────────────────

/// 开头的一串数字：（数值，位数）。
fn leading_number(text: &str) -> Option<(usize, usize)> {
    let digits = text.bytes().take_while(u8::is_ascii_digit).count();
    Some((text[..digits].parse().ok()?, digits))
}

/// `pNNN-x…` 里的（页号，位数，`-` 后面的部分）。
///
/// 只认**字符串开头**的：真实数据 17050 处 id 全是整个字符串，锚定开头就不会误改正文里碰巧长这样的字；
/// 悬空标记 `detached:…` 也天然不会被再改一次。
fn item_page(value: &str) -> Option<(usize, usize, &str)> {
    let rest = value.strip_prefix('p')?;
    let (page, digits) = leading_number(rest)?;
    let rest = rest[digits..].strip_prefix('-')?;
    (digits >= 3 && rest.starts_with(|c: char| c.is_ascii_lowercase())).then_some((page, digits, rest))
}

/// 资源键 `page-N/…` 的页号。
fn asset_page(key: &str) -> Option<usize> {
    let rest = key.strip_prefix("page-")?;
    let (page, digits) = leading_number(rest)?;
    rest[digits..].starts_with('/').then_some(page)
}

/// 把一个任务的本地页号改写成文档页号。
///
/// `owned[文档页下标]` 说这一页在合并结果里是不是取自本任务。引用了**别的任务提供的页**的 id 不能照改：
/// 两次 OCR 的块编号不同，任务 B 第 5 页的翻译单元引用 `p004-b020`，而第 4 页取自任务 A —— 改成全局号就会
/// 悄悄指向 A 的另一段文字。这种 id 改成 `detached:<job>:<原 id>`，宁可悬空也不能指错。
struct Rewriter<'a> {
    job_id: &'a str,
    pages: &'a [u32],
    owned: Vec<bool>,
}

impl Rewriter<'_> {
    /// 本地第几页（从 1 数）→ 文档第几页（从 1 数）。
    fn document_page(&self, local_page: usize) -> Option<usize> {
        self.pages.get(local_page.checked_sub(1)?).map(|page| *page as usize)
    }

    /// 没有要改的返回 `None`，绝大多数字符串（正文）走这条，不用复制。
    fn text(&self, value: &str) -> Option<String> {
        let item = item_page(value).map(|(page, digits, rest)| {
            match self.document_page(page).filter(|page| self.owned.get(page - 1) == Some(&true)) {
                Some(page) => format!("p{page:0width$}-{rest}", width = digits.max(3)),
                None => format!("detached:{}:{value}", self.job_id),
            }
        });
        let directories = self.directories(item.as_deref().unwrap_or(value));
        directories.or(item)
    }

    /// 前面不挨着字母、数字、下划线的 `page-N/`。
    fn directories(&self, value: &str) -> Option<String> {
        let mut out = String::new();
        let mut copied = 0;
        for (start, _) in value.match_indices("page-") {
            let attached = value[..start].ends_with(|c: char| c.is_ascii_alphanumeric() || c == '_');
            let Some(page) = asset_page(&value[start..]).filter(|_| !attached) else { continue };
            let Some(target) = self.document_page(page) else { continue };
            out.push_str(&value[copied..start]);
            out.push_str(&format!("page-{target}"));
            copied = start + value[start..].find('/').expect("asset_page saw a slash");
        }
        (copied > 0).then(|| out + &value[copied..])
    }

    fn value(&self, value: Value, key: Option<&str>) -> Value {
        match value {
            Value::Object(object) => {
                let entries = object.into_iter().map(|(key, value)| {
                    let value = self.value(value, Some(&key));
                    (self.text(&key).map_or(key, Into::into), value)
                });
                Value::from(entries.collect::<Object>())
            }
            Value::Array(items) => Value::Array(items.into_iter().map(|item| self.value(item, None)).collect()),
            Value::String(text) => self.text(&text).map_or(Value::String(text), Value::from),
            Value::Int(number) => {
                // `page_idx`、`page_index` 从 0 数，`page` 从 1 数
                let offset = match key {
                    Some("page_idx" | "page_index") => 1,
                    Some("page") => 0,
                    _ => return Value::Int(number),
                };
                let page = number.checked_add(offset).and_then(|page| usize::try_from(page).ok());
                Value::Int(page.and_then(|page| self.document_page(page)).map_or(number, |page| page as i64 - offset))
            }
            other => other,
        }
    }
}

// ── 合并 ────────────────────────────────────────────────────────────────────

/// 一个任务读出来的东西，和它要改写的表。
struct Job<'a> {
    inputs: &'a BuildInputs,
    translations_dir: &'a Path,
    rewriter: Rewriter<'a>,
    manifest: Value,
    /// 本地页下标 → 译文文件。
    page_files: HashMap<i64, PathBuf>,
    document: Option<Value>,
    /// 合并结果用了它的哪几页（本地页下标）。
    taken: BTreeSet<usize>,
}

impl<'a> Job<'a> {
    fn open(job_id: &'a str, inputs: &'a BuildInputs, plan: &[PageSource]) -> Result<Self, AppError> {
        let translations_dir = inputs
            .translations_dir
            .as_deref()
            .ok_or_else(|| AppError::internal(format!("job {job_id} has no translations dir to merge")))?;
        let manifest_path = translations_dir.join(TRANSLATION_MANIFEST_FILE_NAME);
        if !manifest_path.is_file() {
            return Err(error(format!("translation manifest not found: {}", manifest_path.display())));
        }
        let manifest = read_json(&manifest_path)?;
        let mut page_files = HashMap::new();
        for entry in manifest["pages"].as_array().unwrap_or_default() {
            let (Some(index), Some(path)) = (entry["page_index"].as_i64(), entry["path"].as_str()) else {
                return Err(error(format!("{}: a page has no page_index or path", manifest_path.display())));
            };
            page_files.insert(index, translations_dir.join(path));
        }
        let document = match inputs.normalized_document.as_deref().filter(|path| path.is_file()) {
            Some(path) => Some(read_json(path)?),
            None => None,
        };
        let owned = plan
            .iter()
            .map(|source| matches!(source, PageSource::Job { job_id: owner, .. } if owner == job_id))
            .collect();
        let rewriter = Rewriter { job_id, pages: &inputs.ocr_page_numbers, owned };
        Ok(Self { inputs, translations_dir, rewriter, manifest, page_files, document, taken: BTreeSet::new() })
    }

    fn local_index(&self, document_page: usize) -> Result<usize, AppError> {
        self.inputs.ocr_page_numbers.iter().position(|page| *page as usize == document_page).ok_or_else(|| {
            let dir = self.translations_dir.display();
            error(format!("{dir}: document page {document_page} is not in this job's OCR coverage"))
        })
    }
}

/// `page_size(下标)` 给没被任何任务覆盖的页用：OCR 文档是整本长度，那些页也要有尺寸。
pub(super) fn merge_artifacts(
    plan: &[PageSource],
    inputs: &BTreeMap<&str, &BuildInputs>,
    mut page_size: impl FnMut(usize) -> Result<(f64, f64), AppError>,
    output: &MergedTranslation,
) -> Result<(), AppError> {
    let output_dir = output.root.as_path();
    let mut jobs: HashMap<&str, Job<'_>> = HashMap::new();
    // 按第一次用到的先后
    let mut contributing: Vec<&str> = Vec::new();
    let mut manifest_pages: Vec<Value> = Vec::new();
    let mut statuses: HashMap<String, i64> = HashMap::new();
    let mut document_pages: Vec<Value> = Vec::new();
    let mut assets = Object::new();

    for (position, source) in plan.iter().enumerate() {
        let page_number = position + 1;
        let mut document_page = None;
        if let PageSource::Job { job_id, .. } = source {
            let job_id = job_id.as_str();
            if !jobs.contains_key(job_id) {
                jobs.insert(job_id, Job::open(job_id, inputs[job_id], plan)?);
                contributing.push(job_id);
            }
            let job = jobs.get_mut(job_id).expect("just opened");
            let local = job.local_index(page_number)?;
            job.taken.insert(local);

            if let Some(path) = job.page_files.get(&(local as i64)) {
                if !path.is_file() {
                    return Err(error(format!("manifest entry points to missing file: {}", path.display())));
                }
                let items = job.rewriter.value(read_json(path)?, None);
                let name = format!("page-{page_number:03}.json");
                write_json(&output.translations_dir().join(&name), &items)?;
                manifest_pages.push(object! {
                    "page_index" => position as i64,
                    "page_number" => page_number as i64,
                    "path" => name,
                });
                for item in items.as_array().unwrap_or_default() {
                    if let Some(status) = item["final_status"].as_str() {
                        *statuses.entry(status.to_string()).or_default() += 1;
                    }
                }
            }

            if let Some(document) = &job.document {
                document_page = document["pages"]
                    .as_array()
                    .unwrap_or_default()
                    .iter()
                    .find(|page| page["page_index"].as_i64() == Some(local as i64))
                    .map(|page| job.rewriter.value(page.clone(), None));
                for (key, asset) in document["assets"].as_object().into_iter().flat_map(Object::iter) {
                    if asset_page(key) == Some(local + 1) {
                        let key = job.rewriter.text(key).unwrap_or_else(|| key.to_string());
                        assets.insert(key, job.rewriter.value(asset.clone(), None));
                    }
                }
            }

            if let Some(images) = &job.inputs.markdown_images_dir {
                copy_page_images(images, local + 1, &output_dir.join("md/images"), page_number)?;
            }
        }
        document_pages.push(match document_page {
            Some(page) => page,
            None => {
                let (width, height) = page_size(position)?;
                object! {
                    "page_index" => position as i64,
                    "page" => page_number as i64,
                    "width" => width,
                    "height" => height,
                    "unit" => "pt",
                    "blocks" => array![],
                    "metadata" => Object::new(),
                }
            }
        });
    }
    if contributing.is_empty() {
        return Err(error("plan does not take any page from a job; nothing to merge"));
    }

    write_markdown(plan.len(), contributing.iter().map(|id| jobs[id].inputs), output_dir)?;
    let manifest = merged_manifest(&contributing, &jobs, manifest_pages, &statuses);
    write_json(&output.translations_dir().join(TRANSLATION_MANIFEST_FILE_NAME), &manifest)?;
    let base = contributing.iter().find_map(|id| jobs[id].document.as_ref()?.as_object());
    if let Some(base) = base {
        let mut document: Object = base
            .iter()
            .filter(|(key, _)| !matches!(*key, "pages" | "assets" | "markers"))
            .map(|(key, value)| (key, value.clone()))
            .collect();
        document.insert("document_id", "merged");
        document.insert("doc_id", "merged");
        document.insert("page_count", plan.len() as i64);
        document.insert("pages", document_pages);
        document.insert("assets", assets);
        document.insert("markers", Object::new());
        document.insert("merged_from", contributing);
        write_json(&output.normalized_document(), &document.into())?;
    }
    Ok(())
}

/// 按条目带 `item_id` 的列表（死信、未解决）。
fn is_item_list(value: &Value) -> bool {
    value.as_array().is_some_and(|items| {
        !items.is_empty() && items.iter().all(|item| item.as_object().is_some_and(|item| item.contains_key("item_id")))
    })
}

fn merged_manifest(
    contributing: &[&str],
    jobs: &HashMap<&str, Job<'_>>,
    pages: Vec<Value>,
    statuses: &HashMap<String, i64>,
) -> Value {
    let entries = |id: &str| jobs[id].manifest.as_object().into_iter().flat_map(Object::iter);
    // 这些是单个任务的统计，跨任务没法相加（被盖掉的页会重复计数），不带过来。
    let mut manifest: Object = entries(contributing[contributing.len() - 1])
        .filter(|(key, _)| !key.starts_with("review_") && !matches!(*key, "slow_items" | "route_summary" | "error_summary"))
        .map(|(key, value)| (key, value.clone()))
        .collect();
    // 只收真正被采用的那些页的条目，并改写页号。
    let mut lists: Vec<(&str, Vec<Value>)> = Vec::new();
    for id in contributing {
        let job = &jobs[id];
        for (key, value) in entries(id).filter(|(key, value)| *key != "pages" && is_item_list(value)) {
            let kept = value.as_array().unwrap_or_default().iter().filter(|item| {
                let page = item["item_id"].as_str().and_then(item_page);
                page.is_some_and(|(page, ..)| page > 0 && job.taken.contains(&(page - 1)))
            });
            let kept = kept.map(|item| job.rewriter.value(item.clone(), None));
            match lists.iter_mut().find(|(name, _)| *name == key) {
                Some((_, items)) => items.extend(kept),
                None => lists.push((key, kept.collect())),
            }
        }
    }
    for (key, items) in lists {
        manifest.insert(key, items);
    }
    for (list, count) in [("dead_letter_items", "dead_letter_count"), ("unresolved_items", "unresolved_translation_count")] {
        if let Some(items) = manifest.get(list) {
            let length = items.as_array().map_or(0, <[Value]>::len) as i64;
            manifest.insert(count, length);
        }
    }
    let summary = ["translated", "partially_translated", "kept_origin", "failed"];
    let summary: Object = summary.into_iter().map(|key| (key, statuses.get(key).copied().unwrap_or(0))).collect();
    manifest.insert("status", "complete");
    manifest.insert("pages", pages);
    manifest.insert("status_summary", summary);
    manifest.insert("merged_from", contributing.to_vec());
    manifest.into()
}

// ── 图片和 Markdown ─────────────────────────────────────────────────────────

fn copy_page_images(images: &Path, local_page: usize, target: &Path, page_number: usize) -> Result<(), AppError> {
    let source = images.join(format!("page-{local_page}"));
    if !source.is_dir() {
        return Ok(());
    }
    copy_directory(&source, &target.join(format!("page-{page_number}")))?;
    // `md/images/` 根下还有一份平铺的同名副本，是给 full.md 引用的（文件名是内容哈希，不会撞）。
    // 页元数据里的 markdown.images 也按平铺名索引。
    for entry in std::fs::read_dir(&source).map_err(at(&source))? {
        let name = entry.map_err(at(&source))?.file_name();
        let flat = images.join(&name);
        if source.join(&name).is_file() && flat.is_file() {
            std::fs::copy(&flat, target.join(&name)).map_err(at(&flat))?;
        }
    }
    Ok(())
}

fn copy_directory(source: &Path, target: &Path) -> Result<(), AppError> {
    std::fs::create_dir_all(target).map_err(at(target))?;
    for entry in std::fs::read_dir(source).map_err(at(source))? {
        let entry = entry.map_err(at(source))?;
        let (from, to) = (entry.path(), target.join(entry.file_name()));
        if from.is_dir() {
            copy_directory(&from, &to)?;
        } else {
            std::fs::copy(&from, &to).map_err(at(&from))?;
        }
    }
    Ok(())
}

/// Markdown 里引用的 `](images/<文件名>)`、`](./images/<文件名>)`。
fn markdown_images(text: &str) -> BTreeSet<&str> {
    text.split("](")
        .skip(1)
        .filter_map(|rest| {
            let name = rest.strip_prefix("./").unwrap_or(rest).strip_prefix("images/")?;
            let end = name.find(|c: char| c == ')' || c == '/' || c.is_whitespace())?;
            (end > 0 && name[end..].starts_with(')')).then(|| &name[..end])
        })
        .collect()
}

/// 合并书的 `md/full.md`：阅读器 Markdown 视图和 AI 问答读的 **OCR 原文**。
///
/// MinerU 的 `full.md` 没有分页标记，没法按页拆开再拼。好在它是原文，和用了哪次翻译无关，所以按 OCR 来源取：
///
/// - 有一次 OCR 覆盖了整本：只用它。
/// - 否则按各 OCR 来源的起始页把它们的 `full.md` 依次拼起来，同一份 OCR 只用一次。来源之间有重叠时，
///   重叠部分会出现两遍 —— 宁可重复，不能缺页。
///
/// 引用到的图片（`images/<内容哈希>.jpg`，平铺）一起复制过来。
fn write_markdown<'a>(
    page_count: usize,
    contributing: impl Iterator<Item = &'a BuildInputs>,
    output_dir: &Path,
) -> Result<(), AppError> {
    let mut sources: Vec<(PathBuf, &[u32])> = Vec::new();
    for inputs in contributing {
        let Some(root) = inputs.markdown_images_dir.as_deref().and_then(Path::parent) else { continue };
        let markdown = root.join("full.md");
        if markdown.is_file() && sources.iter().all(|(path, _)| *path != markdown) {
            sources.push((markdown, &inputs.ocr_page_numbers));
        }
    }
    if sources.is_empty() {
        return Ok(());
    }
    let whole = |pages: &[u32]| {
        let pages: BTreeSet<u32> = pages.iter().copied().collect();
        (1..=page_count as u32).all(|page| pages.contains(&page))
    };
    match sources.iter().position(|(_, pages)| whole(pages)) {
        Some(index) => sources = vec![sources.swap_remove(index)],
        None => sources.sort_by_key(|(path, pages)| (pages.iter().min().copied().unwrap_or(0), path.clone())),
    }
    let images = output_dir.join("md/images");
    std::fs::create_dir_all(&images).map_err(at(&images))?;
    let mut parts = Vec::new();
    for (path, _) in &sources {
        let text = std::fs::read_to_string(path).map_err(at(path))?.replace("\r\n", "\n");
        for name in markdown_images(&text) {
            let (from, to) = (path.with_file_name("images").join(name), images.join(name));
            if from.is_file() && !to.exists() {
                std::fs::copy(&from, &to).map_err(at(&from))?;
            }
        }
        if !text.trim().is_empty() {
            parts.push(text.trim().to_string());
        }
    }
    let target = output_dir.join("md/full.md");
    std::fs::write(&target, parts.join("\n\n") + "\n").map_err(at(&target))
}

fn read_json(path: &Path) -> Result<Value, AppError> {
    let bytes = std::fs::read(path).map_err(at(path))?;
    retainpdf_json::parse_bytes(&bytes).map_err(|cause| error(format!("{}: {cause}", path.display())))
}

fn write_json(path: &Path, value: &Value) -> Result<(), AppError> {
    let parent = path.parent().expect("artifact file has a parent");
    std::fs::create_dir_all(parent).map_err(at(parent))?;
    let mut file = std::fs::File::create(path).map_err(at(path))?;
    retainpdf_json::to_writer(value, &Style::utf8(Some(2)), &mut file).map_err(at(path))
}

#[cfg(test)]
#[path = "artifacts_tests.rs"]
mod tests;
