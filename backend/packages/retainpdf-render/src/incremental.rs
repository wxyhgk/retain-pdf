//! 普通翻译落盘后在后台做页级试排。只留下可丢弃的测量数据，
//! 最终 PDF 仍只读已经提交的译文，由 render-only 一次性发布。
use crate::analysis::{analyze, PageKind};
use crate::cleanup::Drawn;
use crate::measure::{cover, Item};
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
fn prepare(doc: &Document, ids: &[u32], hash: &str, work: Work, dir: &Path) -> Option<usize> {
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
    let mut styles = Object::new();
    let mut sheets = Object::new();
    styles.insert(index.to_string(), object! {"items"=>colors});
    sheets.insert(index.to_string(), drawings.clone());
    let input = object! {"pages"=>Value::Array(vec![(index as i64).into()])};
    let items = entries.into_iter().map(Value::from).collect();
    let fits = crate::native::prefit(
        &input,
        &object! {"pages"=>Value::Array(vec![ocr.clone()])},
        &items,
        &object! {"pages"=>styles},
        &sheets.into(),
    )
    .unwrap_or_default();
    let count = fits.as_object().map_or(0, Object::len);
    let data = object! {"source"=>hash,"ocr"=>sha256_hex(compact(&ocr).as_bytes()),"kind"=>kind.name(),"visible"=>visible,
    "text"=>rects(&drawn.text),"images"=>rects(&drawn.images),"vectors"=>rects(&drawn.vectors),
    "metrics"=>metrics,"drawings"=>drawings,"fits"=>fits};
    let raw = compact(&data);
    if raw.len() as u64 + 65 > MAX_PAGE {
        return None;
    }
    let sealed = format!("{}\n{raw}", sha256_hex(raw.as_bytes()));
    atomic_write_bytes(&path, sealed.as_bytes(), false).ok()?;
    Some(count)
}

pub(crate) fn disabled() -> bool {
    std::env::var("RETAIN_INCREMENTAL_LAYOUT").is_ok_and(|v| v == "0")
}

/// 只有一个后台线程。队列满就丢掉本次预排，不能阻塞模型请求。
pub struct Queue {
    stop: std::sync::Arc<std::sync::atomic::AtomicBool>,
    tx: Option<SyncSender<Work>>,
    handle: Option<JoinHandle<()>>,
}
impl Queue {
    pub fn start(source_pdf: Option<&Path>, translated: &Path) -> Option<Self> {
        if disabled() || translated.file_name()? != "translated" {
            return None;
        }
        let pdf = source_pdf?.to_owned();
        let dir: PathBuf = translated.parent()?.join(DIR);
        let (tx, rx) = sync_channel::<Work>(8);
        let stop = std::sync::Arc::new(std::sync::atomic::AtomicBool::new(false));
        let closing = stop.clone();
        let handle = std::thread::Builder::new()
            .name("page-layout".into())
            .stack_size(16 << 20)
            .spawn(move || {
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
                    let index = work.index;
                    let now = std::time::Instant::now();
                    if let Some(count) = prepare(&doc, &ids, &hash, work, &dir) {
                        retainpdf_stage_base::log!(
                            "incremental: page={} fitted={} ms={}",
                            index + 1,
                            count,
                            now.elapsed().as_millis()
                        );
                    }
                }
            })
            .ok()?;
        Some(Self { stop, tx: Some(tx), handle: Some(handle) })
    }
    pub fn submit(&self, document: &Value, index: i64, items: &[Value]) {
        let Ok(index) = usize::try_from(index) else { return };
        let pages = document["pages"].as_array().unwrap_or_default();
        let matches = |p: &Value| p["page_index"].as_i64() == Some(index as i64);
        let ocr = pages.get(index).filter(|p| matches(p)).or_else(|| pages.iter().find(|p| matches(p)));
        if let (Some(ocr), Some(tx)) = (ocr, &self.tx) {
            let _ = tx.try_send(Work { index, ocr: ocr.clone(), items: items.to_vec() });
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
