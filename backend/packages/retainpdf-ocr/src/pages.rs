//! 选页、分片。
use crate::{runtime, Error, Job, Result};
use retainpdf_normalize::passes::pdf::Pdf;
use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_pdf::Document;
use retainpdf_py::{int, str_repr, strip};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_stage_base::io::atomic_write_bytes;
use std::collections::BTreeSet;
use std::ops::Range;
use std::path::{Path, PathBuf};

fn pdf_error(error: impl std::fmt::Display) -> Error {
    runtime(error.to_string())
}

pub(crate) fn open(path: &Path) -> Result<SourcePdf> {
    let opened = Document::open(path).map_err(|error| error.to_string());
    opened.and_then(|document| SourcePdf::new(document).map_err(|error| error.to_string())).map_err(|error| {
        let mut error = ErrorInfo::new("FileDataError", format!("cannot open broken document {}: {error}", path.display()));
        error.failure_code = "source_pdf_open_failed".into();
        error.failure_stage = "normalization".into();
        error.into()
    })
}

/// `1-3,5` → 从 0 数的页，排好序、去重。空的、`all` 是全部页；越界、写反、写错都报错。
pub fn parse_page_ranges(spec: &str, page_count: usize) -> Result<Vec<usize>> {
    let text = strip(spec).to_lowercase();
    if text.is_empty() || text == "all" {
        return Ok((0..page_count).collect());
    }
    let mut pages = BTreeSet::new();
    for part in text.split(',').map(strip).filter(|part| !part.is_empty()) {
        let (first, last) = part.split_once('-').unwrap_or((part, ""));
        let number = |text: &str| {
            let number = int(&text.into()).map_err(|_| runtime(format!("page_ranges 写法不对：{}", str_repr(spec))))?;
            Ok::<_, Error>(number.as_i64().and_then(|number| usize::try_from(number).ok()).unwrap_or(0))
        };
        let start = number(first)?;
        let end = if strip(last).is_empty() { start } else { number(last)? };
        if start < 1 || end < start || end > page_count {
            return Err(runtime(format!("page_ranges 超出原文页数（共 {page_count} 页）：{}", str_repr(spec))));
        }
        pages.extend(start - 1..end);
    }
    if pages.is_empty() {
        return Err(runtime(format!("page_ranges 没有选中任何页：{}", str_repr(spec))));
    }
    Ok(pages.into_iter().collect())
}

/// 从 0 数、每片 `size` 页。
pub fn chunk_ranges(page_count: usize, size: usize) -> Vec<Range<usize>> {
    (0..page_count).step_by(size.max(1)).map(|start| start..(start + size.max(1)).min(page_count)).collect()
}

/// 同样的原文、同样的页，切出来的字节都一样：断点、共用缓存拿它们的 sha256 当键。
pub(crate) fn subset(document: &Document, pages: &[usize]) -> Result<Vec<u8>> {
    Ok(document.select_pages(pages).map_err(pdf_error)?.to_bytes())
}

/// 上传的原文；选了页就切出这些页当原文，写在 `source/<名字>.pages.pdf`。
pub(crate) fn source_pdf(job: &Job) -> Result<PathBuf> {
    let Some(path) = &job.spec.file_path else {
        return Err(runtime("只支持上传的本地文件（不支持 source.file_url）"));
    };
    if !path.is_file() {
        return Err(runtime(format!("找不到原文 PDF：{}", path.display())));
    }
    let pdf = open(path)?;
    let page_count = pdf.page_count();
    let selected = parse_page_ranges(&job.spec.page_ranges, page_count)?;
    if selected.len() == page_count {
        return Ok(path.clone());
    }
    let stem = path.file_stem().unwrap_or_default().to_string_lossy();
    let target = job.dirs.source.join(format!("{stem}.pages.pdf"));
    atomic_write_bytes(&target, &subset(pdf.document(), &selected)?, false)?;
    Ok(target)
}

/// 隔多久公布一次：每次都要把整份文档重写一遍，翻译也要从头再看一遍，页一多就全花在这上面。
/// 新做完的不到已公布的四分之一就先攒着，总的活只是几倍，不是平方。
#[derive(Default)]
pub(crate) struct Pace {
    published: usize,
}

impl Pace {
    pub fn is_due(&mut self, ready: usize, total: usize) -> bool {
        let fresh = ready.saturating_sub(self.published);
        let is_due = ready >= total || fresh >= (self.published / 4).max(1);
        if is_due {
            self.published = ready;
        }
        is_due
    }
}
