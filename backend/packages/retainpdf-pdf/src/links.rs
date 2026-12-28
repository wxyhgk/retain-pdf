//! 页面上的链接：在哪、指向哪个名字，以及换到别的地方。

use std::collections::{BTreeMap, HashMap};

use retainpdf_font::multiply;

use crate::document::Document;
use crate::interpret::{page_matrix, IDENTITY};
use crate::object::{Object, Ref};
use crate::shapes::transformed;
use crate::text::Rect;

#[derive(Debug, Clone, PartialEq)]
pub struct Link {
    /// 在页面标注里排第几。
    pub index: usize,
    /// 左上角原点的页面坐标。
    pub bbox: Rect,
    /// 按名字指向文档里某处时的名字，比如 `cite.smith2020`；别的都是空的。
    pub destination: String,
}

/// 一个链接换到哪一页的哪几块（PDF 坐标）。折行的一行一块。
#[derive(Debug, Clone, PartialEq)]
pub struct MovedLink {
    pub page: usize,
    pub boxes: Vec<Rect>,
}

impl Document {
    pub fn links(&self, page: Ref) -> Vec<Link> {
        let matrix = multiply(&page_matrix(self, page).0, &IDENTITY);
        let annotations = self.get(page).as_dict().and_then(|page| self.lookup(page, "Annots").as_array()).unwrap_or_default();
        let read = |(index, annotation): (usize, &Object)| {
            let dict = self.resolve(annotation).as_dict()?;
            let bbox = self.numbers::<4>(self.lookup(dict, "Rect"))?;
            let action = self.lookup(dict, "A").as_dict();
            let to = match (self.lookup(dict, "Dest"), action) {
                (Object::Null, None) => return None,
                (Object::Null, Some(action)) if self.lookup(action, "S").as_name() == Some(b"GoTo") => self.lookup(action, "D"),
                (to, _) => to,
            };
            let destination = match to {
                Object::Name(name) => String::from_utf8_lossy(name).into_owned(),
                Object::String(name) => String::from_utf8_lossy(name).into_owned(),
                _ => String::new(),
            };
            let is_link = self.lookup(dict, "Subtype").as_name() == Some(b"Link");
            is_link.then(|| Link { index, bbox: transformed(&bbox, &matrix), destination })
        };
        annotations.iter().enumerate().filter_map(read).collect()
    }

    /// `moves`：第几页的第几个标注换到哪。别的标注不动。
    pub fn move_links(&mut self, moves: &HashMap<(usize, usize), MovedLink>) -> crate::Result<()> {
        let pages = self.separate_pages()?;
        let annotations = |document: &Self, page: Ref| -> Vec<Object> {
            document.get(page).as_dict().and_then(|page| document.lookup(page, "Annots").as_array()).unwrap_or_default().to_vec()
        };
        let mut changed: BTreeMap<usize, Vec<Object>> = BTreeMap::new();
        for page in moves.iter().flat_map(|((from, _), to)| [*from, to.page]) {
            changed.entry(page).or_insert_with(|| pages.get(page).map_or_else(Vec::new, |page| annotations(self, *page)));
        }
        let mut added: Vec<(usize, Object)> = Vec::new();
        let mut order: Vec<_> = moves.iter().collect();
        order.sort_by_key(|(from, _)| **from);
        for ((page, index), to) in order {
            let (Some(link), Some(target)) = (changed.get(page).and_then(|all| all.get(*index)), pages.get(to.page)) else { continue };
            let Some(link) = self.resolve(link).as_dict().cloned() else { continue };
            for bbox in &to.boxes {
                let mut link = link.clone();
                link.set("Rect", Object::numbers(bbox));
                link.set("P", Object::Ref(*target));
                // 点的范围以前另写了四边形的，跟着旧位置走，去掉
                link.remove("QuadPoints");
                added.push((to.page, Object::Ref(self.add(Object::Dict(link)))));
            }
        }
        for (page, all) in &mut changed {
            let mut index = 0;
            all.retain(|_| {
                index += 1;
                !moves.contains_key(&(*page, index - 1))
            });
        }
        for (page, link) in added {
            changed.entry(page).or_default().push(link);
        }
        for (page, all) in changed {
            if let Some(dict) = pages.get(page).and_then(|page| self.get_mut(*page)).and_then(Object::as_dict_mut) {
                dict.set("Annots", Object::Array(all));
            }
        }
        Ok(())
    }
}
