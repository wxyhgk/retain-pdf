//! 普通翻译每次落盘后在后台试排。同进程时还会保留绘制结果，最终只发布经检查的译文。
use crate::analysis::{analyze, PageKind};
use crate::cleanup::Drawn;
use crate::measure::{cover, Item};
use crate::native::resident;
use crate::obstacles::{scan, PageBlocks};
use crate::page::Page;
use crate::rect::Rect;
use retainpdf_json::{object, parse, to_string, Object, Style, Value};
use retainpdf_pdf::Document;
use retainpdf_py::hash::sha256_hex;
use retainpdf_stage_base::io::atomic_write_bytes;
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::sync::mpsc::{sync_channel, SyncSender};
use std::thread::JoinHandle;

const DIR: &str = "artifacts/render_prewarm/layout-v1";
// 缓存不能把大书常驻内存。超限页照常走原来的路径。
const MAX_PAGE: u64 = 4 << 20;
const MAX_CACHE: u64 = 64 << 20;
fn compact(v: &Value) -> String {
    to_string(v, &Style { separators: Style::COMPACT, ..Style::utf8(None) })
}

fn source(path: &Path) -> Option<(String, Vec<u8>)> {
    if std::fs::metadata(path).ok()?.len() > 128 << 20 {
        return None;
    }
    let bytes = std::fs::read(path).ok()?;
    Some((sha256_hex(&bytes), bytes))
}

fn rects(rs: &[Rect]) -> Value {
    rs.iter().map(|r| [r.x0, r.y0, r.x1, r.y1].into_iter().map(Value::from).collect::<Value>()).collect()
}

fn read_rects(v: &Value) -> Option<Vec<Rect>> {
    v.as_array()?.iter().map(Rect::of).collect()
}

// 字色、缩进和原文字号只取决于原始块及覆盖框。公式标记也会影响框的范围。
fn metrics_key(page: &Page) -> Option<String> {
    let mut key = Vec::new();
    for row in &page.items {
        let mut fields = row.as_object()?.clone();
        for k in [
            "translated_text",
            "protected_translated_text",
            "translation_unit_translated_text",
            "translation_unit_protected_translated_text",
            "group_translated_text",
            "group_protected_translated_text",
            "translation_diagnostics",
            "final_status",
            "degradation_reason",
            "translation_context_before",
            "translation_context_after",
        ] {
            fields.remove(k);
        }
        let area = cover(&Item::of(row).ok()?).ok()?;
        key.push(object! {"item"=>fields,"cover"=>rects(area.as_slice())});
    }
    Some(sha256_hex(compact(&Value::Array(key)).as_bytes()))
}

pub(crate) type Cache = BTreeMap<usize, Prepared>;
pub(crate) struct Prepared {
    pub kind: PageKind,
    pub visible: bool,
    pub drawn: Drawn,
    pub drawings: Value,
    pub fits: Value,
    metrics: Value,
}

impl Prepared {
    pub fn measurements(&self, page: &Page) -> Option<(Vec<Option<f64>>, Vec<f64>, Object)> {
        if self.metrics["key"].as_str()? != metrics_key(page)? {
            return None;
        }
        let ms = self.metrics["entries"].as_array()?;
        if ms.len() != page.items.len() {
            return None;
        }
        let sizes = ms.iter().map(|v| v["size"].as_f64()).collect();
        let indent = ms.iter().map(|v| v["indent"].as_f64()).collect::<Option<Vec<_>>>()?;
        let colors = self.metrics["colors"].as_object()?.clone();

        Some((sizes, indent, colors))
    }

    fn decode(data: &[u8], pdf: &str, ocr: &Value) -> Option<Self> {
        let (digest, raw) = std::str::from_utf8(data).ok()?.split_once('\n')?;
        if sha256_hex(raw.as_bytes()) != digest {
            return None;
        }
        let v = parse(raw).ok()?;
        if v["source"].as_str()? != pdf || v["ocr"].as_str()? != sha256_hex(compact(ocr).as_bytes()) {
            return None;
        }
        Some(Self {
            kind: PageKind::from_name(v["kind"].as_str()?)?,
            visible: v["visible"].as_bool()?,
            drawn: Drawn {
                text: read_rects(&v["text"])?,
                images: read_rects(&v["images"])?,
                vectors: read_rects(&v["vectors"])?,
            },
            drawings: v["drawings"].clone(),
            fits: v["fits"].clone(),
            metrics: v["metrics"].clone(),
        })
    }
}

pub(crate) fn open(
    root: &Path,
    pdf: &Path,
    ocr: &Value,
    indices: impl Iterator<Item = usize>,
) -> retainpdf_pdf::Result<(Document, Cache)> {
    if !disabled() && root.join(DIR).is_dir() && std::fs::metadata(pdf).is_ok_and(|m| m.len() <= 128 << 20) {
        if let Some((hash, bytes)) = source(pdf) {
            return Ok((Document::parse(bytes)?, load(root, &hash, ocr, indices)));
        }
    }
    Ok((Document::open(pdf)?, Cache::new()))
}
fn load(root: &Path, hash: &str, ocr: &Value, indices: impl Iterator<Item = usize>) -> Cache {
    let dir = root.join(DIR);

    let pages = by_index(ocr);
    let mut left = MAX_CACHE;
    let mut cache = Cache::new();
    for i in indices {
        let path = dir.join(format!("{i}.bin"));
        let Some(n) = std::fs::metadata(&path).ok().map(|m| m.len()) else { continue };
        if n > MAX_PAGE || n > left {
            continue;
        }
        left -= n;
        if let (Some(p), Ok(raw)) = (pages.get(&i), std::fs::read(path)) {
            if let Some(c) = Prepared::decode(&raw, hash, p) {
                cache.insert(i, c);
            }
        }
    }
    cache
}

fn by_index(doc: &Value) -> BTreeMap<usize, &Value> {
    doc["pages"]
        .as_array()
        .unwrap_or_default()
        .iter()
        .filter_map(|p| Some((usize::try_from(p["page_index"].as_i64()?).ok()?, p)))
        .collect()
}

struct Work {
    index: usize,
    ocr: Value,
    items: Vec<Value>,
}
struct Draft {
    page: Page,
    ocr: Value,
    styles: Object,
    entries: Vec<Object>,
    data: Object,
}

fn prepare(doc: &Document, ids: &[u32], hash: &str, work: Work, dir: &Path) -> Option<Draft> {
    let Work { index, ocr, items } = work;
    let path = dir.join(format!("{index}.bin"));
    let id = *ids.get(index)?;
    let page = Page::new(index, items).ok()?;
    let prior = std::fs::metadata(&path)
        .ok()
        .filter(|m| m.len() <= MAX_PAGE)
        .and_then(|_| std::fs::read(&path).ok())
        .and_then(|v| Prepared::decode(&v, hash, &ocr));
    let fresh;
    let (kind, visible, drawn, drawings) = if let Some(c) = &prior {
        (c.kind, c.visible, &c.drawn, c.drawings.clone())
    } else {
        let a = analyze(doc, id);
        fresh = Drawn::new(doc.shapes(id).ok()?);
        (a.kind, a.visible_text, &fresh, scan(doc, id, &PageBlocks::of(&ocr)).ok()?)
    };
    let (entries, colors) = crate::payload::measure_page(doc, Some(id), &page, prior.as_ref(), true).ok()?;
    let colors = colors?;
    let sizes:Value=entries.iter().map(|e|object!{"size"=>e.get("source_font_size_pt").cloned().unwrap_or_default(),"indent"=>e.get("first_line_indent_pt").and_then(Value::as_f64).unwrap_or(0.)}).collect();
    let metrics = object! {"key"=>metrics_key(&page)?,"entries"=>sizes,"colors"=>colors.clone()};
    let data = object! {"source"=>hash,"ocr"=>sha256_hex(compact(&ocr).as_bytes()),"kind"=>kind.name(),"visible"=>visible,
    "text"=>rects(&drawn.text),"images"=>rects(&drawn.images),"vectors"=>rects(&drawn.vectors),
    "metrics"=>metrics,"drawings"=>drawings};
    Some(Draft { page, ocr, styles: colors, entries, data: data.as_object()?.clone() })
}

// 同一检查点中，跨页段落修改的页一起重分行。最终排版仍按全书重算接续，
// 若其余页导致断点改变，画布键会失效。
fn paint_changed(mut drafts: Vec<Draft>, dir: &Path) {
    if drafts.is_empty() {
        return;
    }
    drafts.sort_by_key(|d| d.page.index);
    let mut styles = Object::new();
    let mut sheets = Object::new();
    let mut entries = Vec::new();
    for d in &mut drafts {
        let index = d.page.index.to_string();
        styles.insert(index.as_str(), object! {"items"=>std::mem::take(&mut d.styles)});
        sheets.insert(index.as_str(), d.data.get("drawings").cloned().unwrap_or_default());
        entries.append(&mut d.entries);
    }
    if crate::payload::join_pages(drafts.iter().map(|d| &d.page), &mut entries).is_err() {
        return;
    }
    let indices: Value = drafts.iter().map(|d| Value::from(d.page.index as i64)).collect();
    let pages: Value = drafts.iter_mut().map(|d| std::mem::take(&mut d.ocr)).collect();
    let fits = crate::native::prefit(
        &object! {"pages"=>indices},
        &object! {"pages"=>pages},
        &entries.into_iter().map(Value::from).collect(),
        &object! {"pages"=>styles},
        &sheets.into(),
    )
    .unwrap_or_default();
    for mut d in drafts {
        let mut own = Object::new();
        for item in &d.page.items {
            if let Some(id) = item["item_id"].as_str() {
                if let Some(fit) = fits.get(id) {
                    own.insert(id, fit.clone());
                }
            }
        }
        let count = own.len();
        d.data.insert("fits", own);
        let raw = compact(&d.data.into());
        if raw.len() as u64 + 65 > MAX_PAGE {
            continue;
        }
        let sealed = format!("{}\n{raw}", sha256_hex(raw.as_bytes()));
        let index = d.page.index;
        if atomic_write_bytes(&dir.join(format!("{index}.bin")), sealed.as_bytes(), false).is_ok() {
            retainpdf_stage_base::log!("incremental: page={} fitted={}", index + 1, count);
        }
    }
}

/// 普通翻译和最终排版在同一任务中共享已绘制的文字及公式。失败退出也释放会话。
pub fn resident<T>(work: impl FnOnce() -> T) -> T {
    let _scope = resident::enter((!disabled()).then(Default::default));
    work()
}

pub(crate) fn disabled() -> bool {
    std::env::var("RETAIN_INCREMENTAL_LAYOUT").is_ok_and(|v| v == "0")
}

/// 只有一个后台线程。队列满就丢掉本次预排，不能阻塞模型请求。
pub struct Queue {
    stop: std::sync::Arc<std::sync::atomic::AtomicBool>,
    tx: Option<SyncSender<Vec<Work>>>,
    handle: Option<JoinHandle<()>>,
}
impl Queue {
    pub fn start(source_pdf: Option<&Path>, translated: &Path) -> Option<Self> {
        if disabled() || translated.file_name()? != "translated" {
            return None;
        }
        let pdf = source_pdf?.to_owned();
        let dir: PathBuf = translated.parent()?.join(DIR);
        let (tx, rx) = sync_channel::<Vec<Work>>(4);
        let stop = std::sync::Arc::new(std::sync::atomic::AtomicBool::new(false));
        let closing = stop.clone();
        let session = resident::current();
        let handle = std::thread::Builder::new()
            .name("page-layout".into())
            .stack_size(16 << 20)
            .spawn(move || {
                let _session = resident::enter(session);
                let Some((hash, bytes)) = source(&pdf) else { return };
                let Ok(doc) = Document::parse(bytes) else { return };
                let Ok(ids) = doc.page_ids() else { return };
                if std::fs::create_dir_all(&dir).is_err() {
                    return;
                }
                for work in rx {
                    if closing.load(std::sync::atomic::Ordering::Relaxed) {
                        break;
                    }
                    let drafts = work.into_iter().filter_map(|w| prepare(&doc, &ids, &hash, w, &dir)).collect();
                    paint_changed(drafts, &dir);
                }
            })
            .ok()?;
        Some(Self { stop, tx: Some(tx), handle: Some(handle) })
    }
    pub fn submit(&self, document: &Value, index: i64, items: &[Value]) {
        self.submit_changed(document, [(index, items)]);
    }

    pub fn submit_changed<'a>(&self, document: &Value, changes: impl IntoIterator<Item = (i64, &'a [Value])>) {
        let Some(tx) = &self.tx else { return };
        let pages = document["pages"].as_array().unwrap_or_default();
        let mut work = Vec::new();
        for (index, items) in changes {
            let Ok(index) = usize::try_from(index) else { continue };
            let matches = |p: &Value| p["page_index"].as_i64() == Some(index as i64);
            if let Some(ocr) = pages.get(index).filter(|p| matches(p)).or_else(|| pages.iter().find(|p| matches(p))) {
                work.push(Work { index, ocr: ocr.clone(), items: items.to_vec() });
            }
            if work.len() == 4 {
                if tx.try_send(std::mem::take(&mut work)).is_err() {
                    return;
                }
            }
        }
        if !work.is_empty() {
            let _ = tx.try_send(work);
        }
    }
}
impl Drop for Queue {
    fn drop(&mut self) {
        self.stop.store(true, std::sync::atomic::Ordering::Relaxed);
        self.tx.take();
        if let Some(task) = self.handle.take() {
            let _ = task.join();
        }
    }
}
