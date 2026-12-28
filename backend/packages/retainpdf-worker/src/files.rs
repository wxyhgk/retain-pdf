//! 按需生成的文件：Word、页面图，还有上传时修坏掉的 PDF。
use retainpdf_image::jpeg;
use retainpdf_pdf::{Document, Picturing};
use retainpdf_render::{picturing, word};
use std::ffi::OsString;
use std::path::{Path, PathBuf};
use std::process::ExitCode;

/// 页码超出 PDF 的页数。后端（`retainpdf-files` 的 `preview.rs`）按它回 404。
const PAGE_OUT_OF_RANGE: u8 = 3;

fn done(result: Result<(), String>) -> ExitCode {
    match result {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("{error}");
            ExitCode::FAILURE
        }
    }
}

/// `layout-docx --job-root <目录> --source-pdf <文件> [--translated-pdf <文件>] --dpi <数> [--watermark] --output-docx <文件>`
pub fn layout_docx(args: &[OsString]) -> Option<ExitCode> {
    let value = |name: &str| args.iter().position(|arg| arg == name).and_then(|at| args.get(at + 1));
    let options = word::Options {
        job_root: value("--job-root")?.into(),
        source_pdf: value("--source-pdf")?.into(),
        translated_pdf: value("--translated-pdf").map(PathBuf::from),
        dpi: value("--dpi")?.to_str()?.parse().ok()?,
        watermark: args.iter().any(|arg| arg == "--watermark"),
    };
    Some(done(word::export(&options, Path::new(value("--output-docx")?))))
}

/// `page-image <PDF> <输出.jpg> <第几页，从 0 数> <宽，像素> <dpi，0 就按宽> <质量>`
pub fn page_image(args: &[OsString]) -> Option<ExitCode> {
    let [source, output, numbers @ ..] = args else { return None };
    let numbers: Vec<u32> = numbers.iter().map(|arg| arg.to_str()?.parse().ok()).collect::<Option<_>>()?;
    let [page, width, dpi, quality] = numbers[..] else { return None };
    let draw = || -> Result<Option<()>, String> {
        let text = |error: retainpdf_pdf::Error| error.to_string();
        let document = Document::open(Path::new(source)).map_err(text)?;
        let pages = document.page_ids().map_err(text)?;
        let Some(id) = pages.get(page as usize) else {
            eprintln!("page out of range: {}/{}", page + 1, pages.len());
            return Ok(None);
        };
        let scale = if dpi > 0 { f64::from(dpi) / 72.0 } else { f64::from(width) / document.page_size(*id).0.max(1.0) };
        let image = document.picture(*id, &Picturing { scale, ..picturing() }).map_err(text)?;
        let image = jpeg::encode(&image, quality.min(100) as u8, true).map_err(|error| error.to_string())?;
        std::fs::write(output, image).map_err(|error| error.to_string())?;
        Ok(Some(()))
    };
    Some(match draw() {
        Ok(None) => ExitCode::from(PAGE_OUT_OF_RANGE),
        drawn => done(drawn.map(|_| ())),
    })
}

/// `repair-pdf <PDF> <输出.pdf>`：交叉引用坏了的重新扫一遍对象，再整份写出来。
pub fn repair_pdf(args: &[OsString]) -> Option<ExitCode> {
    let [source, output] = args else { return None };
    let repaired = Document::open(Path::new(source)).and_then(|document| document.save(Path::new(output)));
    Some(done(repaired.map_err(|error| error.to_string())))
}

#[cfg(test)]
mod tests {
    use super::*;

    const PDF: &[u8] = b"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n\
        3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 100]>>endobj\ntrailer<</Root 1 0 R>>\nstartxref\n9999\n%%EOF";

    #[test]
    fn a_broken_pdf_is_repaired_and_its_page_drawn() {
        let dir = std::env::temp_dir().join(format!("retainpdf-worker-files-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let path = |name: &str| dir.join(name).into_os_string();
        std::fs::write(path("broken.pdf"), PDF).unwrap();
        assert_eq!(repair_pdf(&[path("broken.pdf"), path("fixed.pdf")]), Some(ExitCode::SUCCESS));
        let numbers = |page: &str, dpi: &str| [page, "300", dpi, "82"].map(OsString::from);
        let draw = |page: &str, dpi: &str| page_image(&[&[path("fixed.pdf"), path("page.jpg")][..], &numbers(page, dpi)].concat());
        let size = || jpeg::decode(&std::fs::read(path("page.jpg")).unwrap(), None).map(|jpeg| (jpeg.image.width, jpeg.image.height)).unwrap();
        assert_eq!((draw("0", "0"), size()), (Some(ExitCode::SUCCESS), (300, 150)));
        assert_eq!((draw("0", "144"), size()), (Some(ExitCode::SUCCESS), (400, 200)));
        assert_eq!(draw("1", "0"), Some(ExitCode::from(PAGE_OUT_OF_RANGE)));
        std::fs::write(path("broken.pdf"), "not a pdf").unwrap();
        assert_eq!(repair_pdf(&[path("broken.pdf"), path("fixed.pdf")]), Some(ExitCode::FAILURE));
        assert_eq!(page_image(&[path("fixed.pdf")]), None);
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
