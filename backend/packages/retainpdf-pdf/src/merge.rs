//! 把同一本书几次范围翻译的译文 PDF 拼成整本。
//!
//! **打开源 PDF 当底本**，只把要换成译文的那几页的 `/Contents`、`/Resources`、`/Group` 换掉，页对象本身不动。
//! 从空文档拼会丢掉 `/Names`、`/Outlines`、`/PageLabels`：真实书籍的内部链接几乎全是命名目标，全会断掉。
//! 移植时页数、页序、页对象都和源 PDF 一样，书签、链接、页标签原样有效，第 k 页就是文档第 k 页。
//!
//! 计划由调用方算好（每页取哪份的哪一页），这里只照做；对不上就失败，拼错页比不拼更糟。

use std::collections::HashMap;
use std::path::{Path, PathBuf};

use crate::document::Document;
use crate::graft::Graft;
use crate::object::{Object, Ref};
use crate::{Error, Result};

/// 这一页换成哪份译文 PDF 的第几页（从 0 数）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PageSource {
    pub pdf: PathBuf,
    pub index: usize,
}

const TOLERANCE: f64 = 0.5;

/// `plan` 每页一项，`None` 是保留原文；长度必须等于源 PDF 的页数。
pub fn merge_pages(source: &Path, plan: &[Option<PageSource>], output: &Path) -> Result<()> {
    let mut base = Document::open(source)?;
    let pages = base.separate_pages()?;
    if plan.len() != pages.len() {
        return Err(Error::new(format!(
            "plan has {} pages but source pdf has {}; refusing to stitch",
            plan.len(),
            pages.len()
        )));
    }
    // 一份一份地搬：同时只有一份译文 PDF 的对象表在内存里
    let mut by_file: Vec<(&Path, Vec<(usize, usize)>)> = Vec::new();
    let mut slots: HashMap<&Path, usize> = HashMap::new();
    for (position, entry) in plan.iter().enumerate() {
        if let Some(entry) = entry {
            let slot = *slots.entry(&entry.pdf).or_insert_with(|| {
                by_file.push((&entry.pdf, Vec::new()));
                by_file.len() - 1
            });
            by_file[slot].1.push((position, entry.index));
        }
    }
    for (path, taken) in by_file {
        let rendered = Document::open(path)?;
        let rendered_pages = rendered.page_ids()?;
        let mut graft = Graft::default();
        for (position, index) in taken {
            let donor = *rendered_pages.get(index).ok_or_else(|| {
                Error::new(format!(
                    "page {}: {} has {} pages, index {index} is out of range",
                    position + 1,
                    path.display(),
                    rendered_pages.len()
                ))
            })?;
            let name = path.file_name().unwrap_or_default().to_string_lossy();
            let label = format!("page {} ← {name}#{index}", position + 1);
            transplant(&mut base, pages[position], &rendered, donor, &mut graft, &label)?;
        }
    }
    drop_stale_structure(&mut base, &pages);
    base.dedupe_resources();
    base.save(output)
}

fn transplant(base: &mut Document, target: Ref, rendered: &Document, donor: Ref, graft: &mut Graft, label: &str) -> Result<()> {
    require_same_geometry(base, target, rendered, donor, label)?;
    let donor_dict = rendered.get(donor).as_dict().ok_or_else(|| Error::new(format!("{label}: broken page")))?;
    let part = |key: &str| donor_dict.get(key).cloned().unwrap_or_default();
    // 资源可能继承自页面树：取解开后的值
    let resources = if donor_dict.contains("Resources") { part("Resources") } else { rendered.inherited(donor, "Resources").clone() };
    let parts = [("Contents", part("Contents")), ("Resources", resources), ("Group", part("Group"))]
        .map(|(key, value)| (key, graft.copy(base, rendered, &value)));
    let Some(page) = base.get_mut(target).and_then(Object::as_dict_mut) else {
        return Err(Error::new(format!("{label}: broken source page")));
    };
    for (key, value) in parts {
        if value.is_null() {
            page.remove(key);
        } else {
            page.set(key, value);
        }
    }
    // 源页的缩略图是英文的、PieceInfo 是编辑器的私有数据，换了内容就都过期了
    page.remove("Thumb");
    page.remove("PieceInfo");
    Ok(())
}

fn require_same_geometry(base: &Document, target: Ref, rendered: &Document, donor: Ref, label: &str) -> Result<()> {
    for key in ["MediaBox", "CropBox"] {
        // 没写 CropBox 就等于 MediaBox
        let read = |document: &Document, page: Ref| document.page_box(page, key).or_else(|| document.page_box(page, "MediaBox"));
        let (left, right) = (read(base, target), read(rendered, donor));
        let same = left.zip(right).is_some_and(|(l, r)| l.iter().zip(r).all(|(a, b)| (a - b).abs() <= TOLERANCE));
        if !same {
            return Err(Error::new(format!("{label}: {key} differs (source {left:?}, rendered {right:?})")));
        }
    }
    let (left, right) = (base.rotation(target), rendered.rotation(donor));
    if left != right {
        return Err(Error::new(format!("{label}: Rotate differs (source {left}, rendered {right})")));
    }
    Ok(())
}

/// 结构树指着源页的内容，换过的页对不上了。留着比删掉更糟：屏幕阅读器会读出错位的内容。
fn drop_stale_structure(base: &mut Document, pages: &[Ref]) {
    let root = base.root_id();
    for (ids, keys) in [(root.as_slice(), &["StructTreeRoot", "MarkInfo"][..]), (pages, &["StructParents"][..])] {
        for id in ids {
            if let Some(dict) = base.get_mut(*id).and_then(Object::as_dict_mut) {
                keys.iter().for_each(|key| dict.remove(key));
            }
        }
    }
}
