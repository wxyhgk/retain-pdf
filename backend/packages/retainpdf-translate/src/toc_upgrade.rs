//! 重翻时补拆目录：归一化文档是别的任务早先做的、目录还是一整块或按旧拆法拆的，就照原文 PDF 重新拆一遍，
//! 另存进这次的任务，翻译和排版都用它。原任务的文件不动。
//!
//! 出任何错只打日志，照旧用原来的文档翻。
use retainpdf_json::{object, Object, Value};
use retainpdf_model_wire::extend;
use retainpdf_normalize::passes::toc_upgrade::{toc_upgrade_needs, upgrade_toc_blocks};
use retainpdf_normalize::schema::reporting::refresh_report_for_final_document;
use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_py::hash::sha256_hex;
use retainpdf_py::{path_text, prefix, read_json, truthy, Error, Py, Result};
use retainpdf_stage_base::io::{replace_file, save_json_atomic, Layout};
use retainpdf_stage_base::toc_upgrade::{marker_path, own_document_path, read_marker, MARKER_SCHEMA};
use retainpdf_stage_base::{log, time};
use std::fs;
use std::path::{Path, PathBuf};
use std::time::SystemTime;

pub const REPORT: &str = "document.v1.report.json";

pub struct Prepared {
    /// 这次翻译用的归一化文档。
    pub document: PathBuf,
    /// 换了一份，要告诉后端：阅读页、导出都按它的块号配译文。
    pub is_replaced: bool,
    /// 写进总结的说明，`status` 是怎么处理的。
    pub summary: Object,
}

fn status(name: &str) -> Object {
    [("status", name)].into_iter().collect()
}

/// `job_root` 是这次的任务；`follows_ocr` 时文档还没写完，不动。
pub fn prepare(source: &Path, source_pdf: &Path, job_root: &Path, output_dir: &Path, follows_ocr: bool) -> Prepared {
    let summary = if source.starts_with(job_root) {
        status("own_document")
    } else if follows_ocr {
        status("skipped_ocr_stream")
    } else {
        upgrade(source, source_pdf, job_root, output_dir).unwrap_or_else(|error| {
            let reason = format!("{}: {error}", error.kind);
            let reason = prefix(&reason, 500);
            log!("toc upgrade: failed, translating the original document ({reason})");
            [("status", "failed"), ("error", reason)].into_iter().collect()
        })
    };
    let is_replaced = matches!(summary.get("status").and_then(Value::as_str), Some("upgraded" | "reused"));
    let document = if is_replaced { own_document_path(job_root) } else { source.into() };
    Prepared { document, is_replaced, summary }
}

fn upgrade(source: &Path, source_pdf: &Path, job_root: &Path, output_dir: &Path) -> Result<Object> {
    if !source.is_file() {
        return Ok(status("skipped_no_source"));
    }
    let digest = sha256_hex(&fs::read(source)?);
    let (marker, target) = (read_marker(job_root), own_document_path(job_root));
    let (from, document) = (path_text(source), path_text(&target));
    let is_done = |marker: &Value| marker["from"].as_str() == Some(&from) && marker["from_sha256"].as_str() == Some(&digest);
    if let Some(marker) = marker.as_ref().filter(|marker| is_done(marker) && target.is_file()) {
        // 不重写：文档变了翻译断点会作废
        log!("toc upgrade: reusing {document}");
        let mut out = status("reused");
        out.insert("from", from);
        out.insert("document", document);
        out.insert("split", marker["split"].as_i64().unwrap_or(0));
        return Ok(out);
    }
    let mut book = read_json(source)?;
    let needs = toc_upgrade_needs(&book)?;
    if needs.whole_blocks == 0 && needs.legacy_groups == 0 {
        return Ok(status("not_needed"));
    }
    let with_needs = |name: &str| {
        let mut out = status(name);
        out.insert("whole_blocks", needs.whole_blocks);
        out.insert("legacy_groups", needs.legacy_groups);
        out
    };
    if !source_pdf.is_file() {
        return Ok(with_needs("skipped_no_source"));
    }
    if has_checkpoint_on(output_dir, &digest) {
        // 换了文档，按原文档翻了一半的断点就作废，整本重翻要再花一遍钱
        log!("toc upgrade: skipped, translation checkpoint was made on the original document");
        return Ok(with_needs("skipped_checkpoint_on_original"));
    }
    // 上次补拆写了文档、没来得及写标记的照常重写
    let is_ours = || read_json(&target).is_ok_and(|own| own["derived"]["toc_upgrade"]["from"].as_str() == Some(&from));
    if target.exists() && marker.is_none() && !is_ours() {
        log!("toc upgrade: skipped, {document} already exists");
        return Ok(with_needs("own_document_exists"));
    }

    let done = upgrade_toc_blocks(&mut book, &SourcePdf::open(source_pdf)?)?;
    let counts: Object = [("split", done.split), ("legacy_groups", done.legacy_groups), ("legacy_resplit", done.legacy_resplit)].into_iter().collect();
    if done.split == 0 {
        let (whole, legacy) = (needs.whole_blocks, needs.legacy_groups);
        log!("toc upgrade: nothing split (whole_blocks={whole}, legacy_groups={legacy}), translating the original document");
        let mut out = with_needs("no_split");
        extend(&mut out, &counts);
        return Ok(out);
    }
    let mut record: Object = [("from", &*from)].into_iter().collect();
    extend(&mut record, &counts);
    write(source, &digest, book, &record, job_root)?;
    log!(
        "toc upgrade: split {} contents blocks (legacy groups re-split {}/{}), wrote {document}",
        done.split, done.legacy_resplit, done.legacy_groups
    );
    let mut out = status("upgraded");
    out.insert("document", document);
    extend(&mut out, &record);
    Ok(out)
}

/// 译文目录里有按这份文档翻过页的断点。
fn has_checkpoint_on(output_dir: &Path, digest: &str) -> bool {
    read_json(&output_dir.join("translation-checkpoint.v1.json")).is_ok_and(|checkpoint| {
        checkpoint["normalized_document_sha256"].as_str() == Some(digest)
            && (truthy(&checkpoint["pages"]) || truthy(&checkpoint["committed_pages"]))
    })
}

fn write(source: &Path, digest: &str, mut book: Value, record: &Object, job_root: &Path) -> Result<()> {
    // 文档里不记时间：同一份再补拆一次要逐字节一样，断点认它的 sha256
    let derived = book.object_mut()?;
    if derived.get("derived").is_none() {
        derived.insert("derived", Object::new());
    }
    match derived.get_mut("derived") {
        Some(derived) => derived.set("toc_upgrade", record.clone())?,
        None => return Err(Error::runtime("document has no derived")),
    }
    let original = read_json(&source.with_file_name(REPORT)).ok().filter(|report| report.as_object().is_some());
    let original = original.unwrap_or_else(|| Object::new().into());
    // 报告只给人看，重新校验不成就沿用原来的
    let mut report = match refresh_report_for_final_document(&original, &book) {
        Ok(report) => report,
        Err(error) => {
            let mut report = original;
            report.set("validation_refresh_error", prefix(&format!("{}: {error}", error.kind), 500))?;
            report
        }
    };
    report.set("toc_upgrade", record.clone())?;
    let target = own_document_path(job_root);
    save_json_atomic(&target, &book, Layout::Compact, true)?;
    save_json_atomic(&target.with_file_name(REPORT), &report, Layout::Indent(2), true)?;
    link_images(source, job_root)?;
    let count = |key: &str| record.get(key).cloned().unwrap_or_default();
    let now = time::to_seconds(time::micros(SystemTime::now()));
    // 标记最后写：渲染看到它时文档一定是完整的
    let marker = object! {
        "schema" => MARKER_SCHEMA,
        "from" => path_text(source),
        "from_sha256" => digest,
        "document" => path_text(&target),
        "split" => count("split"),
        "legacy_groups" => count("legacy_groups"),
        "legacy_resplit" => count("legacy_resplit"),
        "at" => now.replace('Z', "+00:00"),
    };
    save_json_atomic(&marker_path(job_root), &marker, Layout::Indent(2), true)
}

/// 识别出来的图片硬链接进本任务：后端按归一化文档的位置往上三级找它们。跨盘链接不了就复制。
fn link_images(source: &Path, job_root: &Path) -> Result<()> {
    let Some(images) = source.ancestors().nth(3).map(|root| root.join("md/images")) else { return Ok(()) };
    let target = job_root.join("md/images");
    if !images.is_dir() || target.exists() {
        return Ok(());
    }
    let staging = job_root.join("md/.images.toc-upgrade.tmp");
    _ = fs::remove_dir_all(&staging);
    link_tree(&images, &staging)?;
    replace_file(&staging, &target)
}

fn link_tree(from: &Path, to: &Path) -> Result<()> {
    fs::create_dir_all(to)?;
    for entry in fs::read_dir(from)? {
        let path = entry?.path();
        let target = to.join(path.file_name().unwrap_or_default());
        if path.is_dir() {
            link_tree(&path, &target)?;
        } else if fs::hard_link(&path, &target).is_err() {
            fs::copy(&path, &target)?;
        }
    }
    Ok(())
}
