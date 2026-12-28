//! OCR 流式公布：每做完一段，把到目前为止的规范化文档和就绪清单写到 `ocr/stream/`，翻译不用等整个 OCR 做完。
//!
//! - `document.v1.json`：页按原位置放，没做完的页是没有块的占位页；
//! - `manifest.json`：哪些页就绪（不一定连着）、`seq`（每公布一次加一）、做完没有、失败原因。
//!
//! 两个文件都原子写，先写文档、后写清单：清单说就绪的页，文档里一定有。
use crate::error::ErrorInfo;
use crate::io::{save_json_atomic, Layout};
use crate::upstream::Upstream;
use crate::{Error, Result};
use retainpdf_json::{object, Value};
use retainpdf_py::{int, or_empty, prefix, read_json, str_or_empty, truthy};
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

pub const OCR_STREAM_SCHEMA: &str = "ocr_stream_v1";
const DOCUMENT: &str = "stream/document.v1.json";

pub fn manifest_path(ocr_dir: &Path) -> PathBuf {
    ocr_dir.join("stream/manifest.json")
}

pub fn document_path(ocr_dir: &Path) -> PathBuf {
    ocr_dir.join(DOCUMENT)
}

/// 一版就绪清单。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct OcrStreamState {
    pub seq: i64,
    /// 就绪的页，从 0 数，升序。
    pub ready_pages: Vec<usize>,
    pub total_pages: i64,
    pub done: bool,
    pub failed: bool,
    pub error: String,
    pub document_path: PathBuf,
    /// 失败时 OCR 服务商回的是什么。
    pub upstream: Option<Upstream>,
}

fn count(value: &Value) -> Result<i64> {
    let value = or_empty(value);
    if truthy(value) { Ok(int(value)?.as_i64().unwrap_or(i64::MAX)) } else { Ok(0) }
}

/// 没有、读不了、不是这个版本都是 `None`，当作还没开始公布。数字字段写成别的东西时报错。
pub fn read_ocr_stream(ocr_dir: &Path) -> Result<Option<OcrStreamState>> {
    let Ok(manifest) = read_json(&manifest_path(ocr_dir)) else { return Ok(None) };
    if manifest["schema"].as_str() != Some(OCR_STREAM_SCHEMA) {
        return Ok(None);
    }
    let ready = count(&manifest["ready_pages"])?;
    let mut ready_pages: Vec<usize> = match manifest["ready_page_indices"].as_array() {
        Some(pages) => {
            let page = |page: &Value| page.as_i64().or(page.as_bool().map(i64::from));
            pages.iter().filter_map(page).filter_map(|page| page.try_into().ok()).collect()
        }
        // 2026-11-01 以前写的清单：就绪的总是前几页。
        None => (0..usize::try_from(ready).unwrap_or(0)).collect(),
    };
    ready_pages.sort_unstable();
    ready_pages.dedup();
    let document = str_or_empty(&manifest["document"]);
    let upstream = &manifest["upstream"];
    Ok(Some(OcrStreamState {
        seq: count(&manifest["seq"])?,
        ready_pages,
        total_pages: count(&manifest["total_pages"])?,
        done: truthy(&manifest["done"]),
        failed: truthy(&manifest["failed"]),
        error: str_or_empty(&manifest["error"]).into(),
        document_path: ocr_dir.join(if document.is_empty() { DOCUMENT } else { &document }),
        upstream: upstream.as_object().map(|_| Upstream::from_json(upstream)),
    }))
}

pub struct OcrStreamWriter {
    ocr_dir: PathBuf,
    provider: String,
    total_pages: usize,
    seq: i64,
}

impl OcrStreamWriter {
    /// 同一个目录以前跑过时 `seq` 接着数，读的一方只认比它见过的新的；旧清单是失败的先清掉，免得一上来就读到旧的失败。
    pub fn new(ocr_dir: &Path, provider: &str, total_pages: usize) -> Result<Self> {
        let manifest = manifest_path(ocr_dir);
        let dir = ocr_dir.join("stream");
        std::fs::create_dir_all(&dir).map_err(|error| Error::os(&error, &dir))?;
        let previous = read_ocr_stream(ocr_dir)?;
        if previous.as_ref().is_some_and(|previous| previous.failed) {
            std::fs::remove_file(&manifest).map_err(|error| Error::os(&error, &manifest))?;
        }
        let seq = previous.map_or(0, |previous| previous.seq);
        Ok(Self { ocr_dir: ocr_dir.into(), provider: provider.into(), total_pages, seq })
    }

    /// 公布一版。`ready_pages` 不给、或者 `is_done` 时，文档里的页全部就绪。
    pub fn publish(&mut self, document: &Value, is_done: bool, ready_pages: Option<&[usize]>) -> Result<()> {
        let page_count = document["pages"].as_array().map_or(0, |pages| pages.len());
        let mut ready: Vec<usize> = match ready_pages {
            Some(pages) if !is_done => pages.into(),
            _ => (0..page_count).collect(),
        };
        ready.sort_unstable();
        ready.dedup();
        if ready.last().is_some_and(|last| *last >= page_count) {
            let message = format!("ready pages {ready:?} out of range for a {page_count}-page stream document");
            return Err(Error::value(message));
        }
        save_json_atomic(&document_path(&self.ocr_dir), document, Layout::Indent(2), true)?;
        self.write_manifest(&ready, is_done, None, None)
    }

    /// 公布失败；已经就绪的页照旧写着。
    pub fn fail(&mut self, error: &str, upstream: Option<&Upstream>) -> Result<()> {
        let ready = read_ocr_stream(&self.ocr_dir)?.map_or_else(Vec::new, |state| state.ready_pages);
        self.write_manifest(&ready, false, Some(error), upstream)
    }

    fn write_manifest(
        &mut self, ready: &[usize], is_done: bool, error: Option<&str>, upstream: Option<&Upstream>,
    ) -> Result<()> {
        self.seq += 1;
        let now = SystemTime::now().duration_since(UNIX_EPOCH).map_or(0.0, |since| since.as_secs_f64());
        let mut manifest = object! {
            "schema" => OCR_STREAM_SCHEMA,
            "seq" => self.seq,
            "provider" => self.provider.as_str(),
            "ready_pages" => ready.len(),
            "ready_page_indices" => ready.iter().map(|page| Value::from(*page)).collect::<Vec<_>>(),
            "total_pages" => self.total_pages,
            "done" => is_done,
            "failed" => error.is_some(),
            "error" => prefix(error.unwrap_or_default(), 500),
            "document" => DOCUMENT,
            "updated_at" => now,
        };
        if let (Some(upstream), Some(fields)) = (upstream, manifest.as_object_mut()) {
            fields.insert("upstream", upstream.to_json());
        }
        save_json_atomic(&manifest_path(&self.ocr_dir), &manifest, Layout::Indent(2), true)
    }
}

/// 等到比 `after_seq` 新的一版清单；OCR 那边失败了报 `OcrStreamFailed`，带着服务商回的错误。
/// `pause` 每次没等到时调一下：在里面睡（0.5 秒左右），要取消就报错。这里不设超时，OCR 有自己的「多久没有进展」。
pub fn wait_for_ocr_stream(
    ocr_dir: &Path, after_seq: i64, mut pause: impl FnMut() -> std::result::Result<(), Box<ErrorInfo>>,
) -> std::result::Result<OcrStreamState, Box<ErrorInfo>> {
    loop {
        match read_ocr_stream(ocr_dir)? {
            Some(state) if state.failed => {
                let (ready, total) = (state.ready_pages.len(), state.total_pages);
                let message = format!("OCR stream failed after {ready}/{total} pages: {}", state.error);
                let mut error = ErrorInfo::new("OcrStreamFailed", message);
                let upstream = state.upstream.unwrap_or_default();
                error.tag(&upstream.provider, upstream.http_status, &upstream.code);
                return Err(error.into());
            }
            Some(state) if state.seq > after_seq && !state.ready_pages.is_empty() => return Ok(state),
            _ => pause()?,
        }
    }
}
