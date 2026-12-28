//! 挑几页出来单独成一份，书签按页跟过去。

use std::collections::{HashMap, HashSet};

use crate::document::Document;
use crate::graft::Graft;
use crate::object::{Dict, Object, Ref};
use crate::{Error, Result};

/// 命名目标的名字树、书签最多走多深。
const MAX_DEPTH: usize = 64;

struct Bookmark {
    title: Object,
    page: usize,
    children: Vec<Bookmark>,
}

impl Bookmark {
    /// 连同下面的一共几条。
    fn count(all: &[Self]) -> usize {
        all.iter().map(|bookmark| 1 + Self::count(&bookmark.children)).sum()
    }
}

impl Document {
    /// 按给的顺序（从 0 数）抽几页成一份新文档。页与页之间的链接照旧，指向没抽到的页的不通；没有书签。
    pub fn pick_pages(&self, pages: &[usize]) -> Result<Document> {
        let mut out = Document::new();
        out.version = out.version.max(self.version);
        let Some(Object::Ref(tree)) = out.root()?.get("Pages").cloned() else { return Err(Error::new("no page tree")) };
        let all = self.page_ids()?;
        let mut graft = Graft::default();
        let mut kids = Vec::with_capacity(pages.len());
        for index in pages {
            let from = *all.get(*index).ok_or_else(|| Error::new(format!("no page {index} ({} pages)", all.len())))?;
            let to = out.add(Object::Null);
            graft.known(from, to);
            kids.push((from, to));
        }
        for (from, to) in &kids {
            let mut page = self.get(*from).as_dict().cloned().unwrap_or_default();
            for key in ["Resources", "MediaBox", "CropBox", "Rotate"] {
                let value = self.inherited(*from, key);
                if !page.contains(key) && !value.is_null() {
                    page.set(key, value.clone());
                }
            }
            ["Parent", "StructParents", "B"].iter().for_each(|key| page.remove(key));
            let mut page = graft.copy(&mut out, self, &Object::Dict(page));
            if let Some(page) = page.as_dict_mut() {
                page.set("Parent", Object::Ref(tree));
            }
            out.objects.insert(*to, page);
        }
        if let Some(tree) = out.get_mut(tree).and_then(Object::as_dict_mut) {
            tree.set("Count", Object::Int(kids.len() as i64));
            tree.set("Kids", Object::Array(kids.into_iter().map(|(_, to)| Object::Ref(to)).collect()));
        }
        Ok(out)
    }

    /// 把 `source` 的书签抄过来，换掉自己的：这份的第 k 页是 `source` 的第 `pages[k]` 页。返回抄了几条。
    ///
    /// 指向没有的页的去掉；下面还有留着的，就改指第一个留下的那页，免得章节标题丢了、小节散到上一层。
    pub fn copy_outline(&mut self, source: &Document, pages: &[usize]) -> Result<usize> {
        let mine = self.page_ids()?;
        let place: HashMap<usize, usize> = pages.iter().take(mine.len()).enumerate().map(|(to, from)| (*from, to)).collect();
        let theirs = source.page_ids()?.into_iter().enumerate().map(|(index, id)| (id, index)).collect();
        let top = source.lookup(source.root()?, "Outlines").as_dict();
        let bookmarks = top.map_or_else(Vec::new, |top| source.bookmarks(top, &theirs, &place, &mut HashSet::new(), 0));
        if bookmarks.is_empty() {
            return Ok(0);
        }
        let count = Bookmark::count(&bookmarks);
        let id = self.add(Object::Null);
        let children = self.add_bookmarks(&bookmarks, id, &mine);
        self.objects.insert(id, Object::Dict(children.with("Type", Object::name("Outlines"))));
        let root = self.root_id().and_then(|id| self.get_mut(id)).and_then(Object::as_dict_mut);
        root.ok_or_else(|| Error::new("PDF has no catalog"))?.set("Outlines", Object::Ref(id));
        Ok(count)
    }

    fn bookmarks(&self, parent: &Dict, theirs: &HashMap<Ref, usize>, place: &HashMap<usize, usize>, seen: &mut HashSet<Ref>, depth: usize) -> Vec<Bookmark> {
        let mut kept = Vec::new();
        let mut next = parent.get("First");
        while let Some(Object::Ref(id)) = next {
            // 链成环就停
            if depth > MAX_DEPTH || !seen.insert(*id) {
                break;
            }
            let Some(item) = self.get(*id).as_dict() else { break };
            let children = self.bookmarks(item, theirs, place, seen, depth + 1);
            let page = self.target(item, theirs).and_then(|page| place.get(&page).copied()).or(children.first().map(|child| child.page));
            match page {
                Some(page) => kept.push(Bookmark { title: self.lookup(item, "Title").clone(), page, children }),
                None => kept.extend(children),
            }
            next = item.get("Next");
        }
        kept
    }

    /// 书签指向第几页。
    fn target(&self, item: &Dict, theirs: &HashMap<Ref, usize>) -> Option<usize> {
        let mut to = self.lookup(item, "Dest");
        if to.is_null() {
            let action = self.lookup(item, "A").as_dict().filter(|action| self.lookup(action, "S").as_name() == Some(b"GoTo"))?;
            to = self.lookup(action, "D");
        }
        if matches!(to, Object::Name(_) | Object::String(_)) {
            to = self.named_destination(to)?;
        }
        if let Object::Dict(dict) = to {
            to = self.lookup(dict, "D");
        }
        match to.as_array()?.first()? {
            Object::Ref(id) => theirs.get(id).copied(),
            page => usize::try_from(page.as_int()?).ok(),
        }
    }

    fn named_destination(&self, name: &Object) -> Option<&Object> {
        let root = self.root().ok()?;
        match name {
            Object::Name(name) => {
                let all = self.lookup(root, "Dests").as_dict()?;
                all.iter().find(|(key, _)| key == name).map(|(_, value)| self.resolve(value))
            }
            Object::String(name) => {
                let tree = self.lookup(self.lookup(root, "Names").as_dict()?, "Dests").as_dict()?;
                self.in_name_tree(tree, name, 0)
            }
            _ => None,
        }
    }

    fn in_name_tree<'a>(&'a self, node: &'a Dict, name: &[u8], depth: usize) -> Option<&'a Object> {
        if depth > MAX_DEPTH {
            return None;
        }
        if let [Object::String(low), Object::String(high)] = self.lookup(node, "Limits").as_array().unwrap_or_default() {
            if name < &low[..] || name > &high[..] {
                return None;
            }
        }
        let is_name = |key: &Object| matches!(self.resolve(key), Object::String(key) if key[..] == *name);
        let pairs = self.lookup(node, "Names").as_array().unwrap_or_default();
        if let Some(pair) = pairs.chunks_exact(2).find(|pair| is_name(&pair[0])) {
            return Some(self.resolve(&pair[1]));
        }
        let kids = self.lookup(node, "Kids").as_array().unwrap_or_default();
        kids.iter().filter_map(|kid| self.resolve(kid).as_dict()).find_map(|kid| self.in_name_tree(kid, name, depth + 1))
    }

    /// 一层书签连成链，回父节点要写的 `First`、`Last`、`Count`。
    fn add_bookmarks(&mut self, bookmarks: &[Bookmark], parent: Ref, pages: &[Ref]) -> Dict {
        let ids: Vec<Ref> = bookmarks.iter().map(|_| self.add(Object::Null)).collect();
        for (at, bookmark) in bookmarks.iter().enumerate() {
            let mut item = if bookmark.children.is_empty() { Dict::new() } else { self.add_bookmarks(&bookmark.children, ids[at], pages) };
            item.set("Title", bookmark.title.clone());
            item.set("Parent", Object::Ref(parent));
            item.set("Dest", Object::Array(vec![Object::Ref(pages[bookmark.page]), Object::name("Fit")]));
            if at > 0 {
                item.set("Prev", Object::Ref(ids[at - 1]));
            }
            if let Some(next) = ids.get(at + 1) {
                item.set("Next", Object::Ref(*next));
            }
            self.objects.insert(ids[at], Object::Dict(item));
        }
        Dict::new()
            .with("First", Object::Ref(ids[0]))
            .with("Last", Object::Ref(ids[ids.len() - 1]))
            .with("Count", Object::Int(Bookmark::count(bookmarks) as i64))
    }
}
