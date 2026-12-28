//! 打开 PDF：交叉引用表和交叉引用流、对象流、解密、损坏修复；页面树。
//!
//! 打开时把对象全部读进来（流的数据只记位置，不复制），之后就是一张普通的表，读写都不用懒加载。

use std::collections::{BTreeMap, HashMap, HashSet};
use std::path::Path;
use std::sync::Arc;

use crate::crypt::Decryptor;
use crate::filters::{decode, Decoded};
use crate::lexer::{is_space, Lexer};
use crate::object::{Bytes, Dict, Object, Ref, Stream};
use crate::{Error, Result};

/// 规范的上限是 8388607，超过的一律当坏数据。
const MAX_ID: u32 = 8_388_607;

/// 复制很便宜：流的数据是共享的。
#[derive(Clone, Default)]
pub struct Document {
    pub(crate) objects: BTreeMap<Ref, Object>,
    /// 文件尾字典里有用的几项：`Root`、`Info`、`ID`。
    pub trailer: Dict,
    pub(crate) version: (u8, u8),
}

#[derive(Clone, Copy, Debug)]
enum Entry {
    At(usize),
    Packed(Ref),
}

impl Document {
    /// 一个空文档，只有目录和空的页面树。
    pub fn new() -> Self {
        let mut document = Self { version: (1, 5), ..Self::default() };
        let pages = Dict::new()
            .with("Type", Object::name("Pages"))
            .with("Kids", Object::Array(Vec::new()))
            .with("Count", Object::Int(0));
        let pages = document.add(Object::Dict(pages));
        let root = Dict::new().with("Type", Object::name("Catalog")).with("Pages", Object::Ref(pages));
        let root = document.add(Object::Dict(root));
        document.trailer.set("Root", Object::Ref(root));
        document
    }

    pub fn open(path: &Path) -> Result<Self> {
        let data = std::fs::read(path).map_err(|e| Error::new(format!("cannot read {}: {e}", path.display())))?;
        Self::parse(data)
    }

    pub fn parse(data: Vec<u8>) -> Result<Self> {
        let buffer = Arc::new(data);
        // 文件头前面有垃圾的，偏移是从 `%PDF-` 算的
        let head = &buffer[..buffer.len().min(1024)];
        let base = head.windows(5).position(|w| w == b"%PDF-").unwrap_or(0);
        let digit = |at: usize| buffer.get(base + at).filter(|b| b.is_ascii_digit()).map(|b| b - b'0');
        let version = digit(5).zip(digit(7)).unwrap_or((1, 4));

        let mut loader = Loader { buffer: buffer.clone(), base, entries: HashMap::new(), trailer: Dict::new(), scan: None };
        let direct = loader.read_tables().and_then(|()| loader.load());
        let mut document = match direct {
            Some(Ok(document)) if document.page_ids().is_ok_and(|pages| !pages.is_empty()) => document,
            Some(Err(error)) if error.0.contains("protected") || error.0.contains("unsupported") => return Err(error),
            _ => {
                loader.rebuild();
                loader.load().unwrap_or_else(|| Err(Error::new("not a PDF, or damaged beyond repair")))?
            }
        };
        document.root()?;
        document.version = version;
        Ok(document)
    }

    pub fn get(&self, id: Ref) -> &Object {
        static NULL: Object = Object::Null;
        self.objects.get(&id).unwrap_or(&NULL)
    }

    pub fn get_mut(&mut self, id: Ref) -> Option<&mut Object> {
        self.objects.get_mut(&id)
    }

    /// 顺着间接引用走到真的对象。
    pub fn resolve<'a>(&'a self, mut object: &'a Object) -> &'a Object {
        for _ in 0..32 {
            match object {
                Object::Ref(id) => object = self.get(*id),
                _ => return object,
            }
        }
        self.get(0)
    }

    /// 字典里的一项，已经顺着引用取到值；没有就是 null。
    pub fn lookup<'a>(&'a self, dict: &'a Dict, key: &str) -> &'a Object {
        self.resolve(dict.get(key).unwrap_or(self.get(0)))
    }

    pub fn add(&mut self, object: Object) -> Ref {
        let id = self.objects.keys().next_back().map_or(1, |id| id + 1);
        self.objects.insert(id, object);
        id
    }

    pub fn decode(&self, stream: &Stream) -> Result<Decoded> {
        decode(stream, &|object| self.resolve(object).clone())
    }

    pub fn root(&self) -> Result<&Dict> {
        self.lookup(&self.trailer, "Root").as_dict().ok_or_else(|| Error::new("PDF has no catalog"))
    }

    pub(crate) fn root_id(&self) -> Option<Ref> {
        match self.trailer.get("Root") {
            Some(Object::Ref(id)) => Some(*id),
            _ => None,
        }
    }

    /// 每一页的对象编号，按页序。同一个页对象可能出现两次（见 [`Self::separate_pages`]）。
    pub fn page_ids(&self) -> Result<Vec<Ref>> {
        let Some(Object::Ref(top)) = self.root()?.get("Pages") else {
            return Err(Error::new("PDF has no page tree"));
        };
        let mut pages = Vec::new();
        let mut seen = HashSet::new();
        let mut stack = vec![*top];
        while let Some(id) = stack.pop() {
            let Some(node) = self.get(id).as_dict() else { continue };
            match self.lookup(node, "Kids").as_array() {
                // 页面树成环就只走一遍
                Some(kids) if seen.insert(id) => {
                    stack.extend(kids.iter().rev().filter_map(|kid| match kid {
                        Object::Ref(kid) => Some(*kid),
                        _ => None,
                    }));
                }
                Some(_) => {}
                None => pages.push(id),
            }
        }
        Ok(pages)
    }

    /// 同一个页对象在页面树里用了两次的，给后一次单独的一份，改一页才不会动到另一页。
    pub(crate) fn separate_pages(&mut self) -> Result<Vec<Ref>> {
        let pages = self.page_ids()?;
        if pages.iter().collect::<HashSet<_>>().len() == pages.len() {
            return Ok(pages);
        }
        let mut used = HashSet::new();
        let nodes: Vec<Ref> = self.objects.iter().filter(|(_, o)| o.as_dict().is_some_and(|d| d.contains("Kids"))).map(|(id, _)| *id).collect();
        for node in nodes {
            let Some(dict) = self.get(node).as_dict() else { continue };
            let Some(mut kids) = self.lookup(dict, "Kids").as_array().map(<[_]>::to_vec) else { continue };
            for kid in &mut kids {
                if let Object::Ref(id) = kid {
                    if self.get(*id).as_dict().is_some_and(|d| !d.contains("Kids")) && !used.insert(*id) {
                        *id = self.add(self.get(*id).clone());
                    }
                }
            }
            if let Some(dict) = self.get_mut(node).and_then(Object::as_dict_mut) {
                dict.set("Kids", Object::Array(kids));
            }
        }
        self.page_ids()
    }

    /// 页面属性，自己没有就往上级找（`Resources`、`MediaBox`、`CropBox`、`Rotate` 可以继承）。
    pub fn inherited(&self, page: Ref, key: &str) -> &Object {
        let mut node = self.get(page);
        for _ in 0..64 {
            let Some(dict) = node.as_dict() else { break };
            let value = self.lookup(dict, key);
            if !value.is_null() {
                return value;
            }
            node = self.lookup(dict, "Parent");
        }
        self.get(0)
    }

    /// 四个数的框，整理成左下、右上。
    pub(crate) fn page_box(&self, page: Ref, key: &str) -> Option<[f64; 4]> {
        let numbers: Vec<f64> =
            self.inherited(page, key).as_array()?.iter().filter_map(|v| self.resolve(v).as_f64()).collect();
        let [a, b, c, d] = numbers[..] else { return None };
        Some([a.min(c), b.min(d), a.max(c), b.max(d)])
    }

    /// 页面看得见的区域：裁剪框和媒体框的交集；都没有就是 Letter。
    pub fn visible_box(&self, page: Ref) -> [f64; 4] {
        let sound = |b: &[f64; 4]| b[2] - b[0] > 0.0 && b[3] - b[1] > 0.0;
        let media = self.page_box(page, "MediaBox").filter(sound).unwrap_or([0.0, 0.0, 612.0, 792.0]);
        self.page_box(page, "CropBox")
            .map(|c| [c[0].max(media[0]), c[1].max(media[1]), c[2].min(media[2]), c[3].min(media[3])])
            .filter(sound)
            .unwrap_or(media)
    }

    /// 恰好 `N` 个数的数组（多出来的不管）。
    pub(crate) fn numbers<const N: usize>(&self, object: &Object) -> Option<[f64; N]> {
        let items = object.as_array()?.get(..N)?;
        let mut out = [0.0; N];
        for (slot, item) in out.iter_mut().zip(items) {
            *slot = self.resolve(item).as_f64()?;
        }
        Some(out)
    }

    /// 一页的内容流，几段的话用换行接起来；坏掉的段跳过。
    pub(crate) fn page_content(&self, page: Ref) -> Vec<u8> {
        let contents = self.get(page).as_dict().map_or(&Object::Null, |page| self.lookup(page, "Contents"));
        let parts = match contents {
            Object::Array(items) => items.iter().map(|item| self.resolve(item)).collect(),
            other => vec![other],
        };
        let mut out = Vec::new();
        for part in parts.into_iter().filter_map(Object::as_stream) {
            if let Ok(decoded) = self.decode(part) {
                out.extend_from_slice(&decoded.data);
                out.push(b'\n');
            }
        }
        out
    }

    /// 一页的内容流解开以后有多大，不算表单里的。
    pub fn content_size(&self, page: Ref) -> usize {
        self.page_content(page).len()
    }

    /// 顺时针转多少度：0、90、180、270。
    pub fn rotation(&self, page: Ref) -> i64 {
        self.inherited(page, "Rotate").as_int().unwrap_or(0).rem_euclid(360) / 90 * 90
    }
}

struct Loader {
    buffer: Arc<Vec<u8>>,
    base: usize,
    entries: HashMap<Ref, Entry>,
    trailer: Dict,
    /// 通读整个文件找到的 `n g obj`，交叉引用表对不上时用。用到才扫。
    scan: Option<HashMap<Ref, Entry>>,
}

fn find(data: &[u8], needle: &[u8], from: usize) -> Option<usize> {
    let first = needle[0];
    let mut at = from;
    while let Some(step) = data.get(at..)?.iter().position(|b| *b == first) {
        at += step;
        if data[at..].starts_with(needle) {
            return Some(at);
        }
        at += 1;
    }
    None
}

impl Loader {
    /// 从文件尾的 `startxref` 开始，把新旧几层交叉引用都读进来；新的优先。
    fn read_tables(&mut self) -> Option<()> {
        let buffer = self.buffer.clone();
        let tail = buffer.len().saturating_sub(2048);
        let at = tail + buffer[tail..].windows(9).rposition(|w| w == b"startxref")?;
        let mut queue = vec![Lexer::new(&buffer, at + 9).unsigned()? as usize];
        let mut seen = HashSet::new();
        while let Some(offset) = queue.pop() {
            if !seen.insert(offset) {
                continue;
            }
            let trailer = self.read_table(self.base.checked_add(offset)?)?;
            let next = |key: &str| trailer.get(key).and_then(Object::as_int).and_then(|v| usize::try_from(v).ok());
            queue.extend(next("Prev"));
            // 混合文件：对象流里的对象另记在一个交叉引用流里，比 Prev 新
            queue.extend(next("XRefStm"));
            for (key, value) in trailer.iter() {
                let key = String::from_utf8_lossy(key);
                if !self.trailer.contains(&key) {
                    self.trailer.set(&key, value.clone());
                }
            }
        }
        self.trailer.contains("Root").then_some(())
    }

    fn read_table(&mut self, at: usize) -> Option<Dict> {
        let buffer = self.buffer.clone();
        let mut lexer = Lexer::new(&buffer, at);
        if !lexer.keyword(b"xref") {
            return self.read_table_stream(at);
        }
        loop {
            if lexer.keyword(b"trailer") {
                return match lexer.object()? {
                    Object::Dict(dict) => Some(dict),
                    _ => None,
                };
            }
            let (first, count) = (lexer.unsigned()?, lexer.unsigned()?);
            for id in first..first.checked_add(count)? {
                let (offset, _) = (lexer.unsigned()?, lexer.unsigned()?);
                match lexer.token() {
                    b"n" => self.record(id, Entry::At(self.base.saturating_add(offset as usize))),
                    b"f" => {}
                    _ => return None,
                }
            }
        }
    }

    fn record(&mut self, id: u64, entry: Entry) {
        if (1..=u64::from(MAX_ID)).contains(&id) {
            self.entries.entry(id as Ref).or_insert(entry);
        }
    }

    fn read_table_stream(&mut self, at: usize) -> Option<Dict> {
        let (_, _, object) = self.object_at(at)?;
        let Object::Stream(stream) = object else { return None };
        let data = decode(&stream, &Object::clone).ok()?.data;
        let ints = |key: &str| -> Option<Vec<usize>> {
            stream.dict.get(key)?.as_array()?.iter().map(|v| usize::try_from(v.as_int()?).ok()).collect()
        };
        let widths = ints("W")?;
        let [kind_width, second_width, third_width] = widths[..] else { return None };
        let row = kind_width.checked_add(second_width)?.checked_add(third_width)?;
        if row == 0 || widths.iter().any(|w| *w > 8) {
            return None;
        }
        let size = stream.dict.get("Size").and_then(Object::as_int).unwrap_or(0).max(0) as usize;
        let sections = ints("Index").unwrap_or_else(|| vec![0, size]);
        let mut rows = data.chunks_exact(row);
        for section in sections.chunks_exact(2) {
            for id in section[0]..section[0].checked_add(section[1])? {
                let Some(line) = rows.next() else { break };
                let field = |from: usize, width: usize| line[from..from + width].iter().fold(0u64, |v, b| v << 8 | u64::from(*b));
                let kind = if kind_width == 0 { 1 } else { field(0, kind_width) };
                let second = field(kind_width, second_width);
                match kind {
                    1 => self.record(id as u64, Entry::At(self.base.checked_add(second as usize)?)),
                    2 if second <= u64::from(MAX_ID) => self.record(id as u64, Entry::Packed(second as Ref)),
                    _ => {}
                }
            }
        }
        Some(stream.dict)
    }

    /// 某个位置上的间接对象。
    fn object_at(&self, at: usize) -> Option<(Ref, u16, Object)> {
        let mut lexer = Lexer::new(&self.buffer, at);
        let (id, generation) = lexer.object_header()?;
        let object = lexer.object().unwrap_or_default();
        let Object::Dict(dict) = object else { return Some((id, generation, object)) };
        if !lexer.keyword(b"stream") {
            return Some((id, generation, Object::Dict(dict)));
        }
        if lexer.peek() == Some(b'\r') {
            lexer.pos += 1;
        }
        if lexer.peek() == Some(b'\n') {
            lexer.pos += 1;
        }
        let start = lexer.pos;
        let end = self
            .stream_length(&dict)
            .and_then(|length| start.checked_add(length))
            .filter(|end| *end <= self.buffer.len() && Lexer::new(&self.buffer, *end).keyword(b"endstream"))
            .unwrap_or_else(|| self.guess_stream_end(start));
        Some((id, generation, Object::Stream(Stream { dict, data: Bytes::slice(&self.buffer, start, end) })))
    }

    fn stream_length(&self, dict: &Dict) -> Option<usize> {
        let length = match dict.get("Length")? {
            Object::Ref(id) => match self.entries.get(id)? {
                Entry::At(at) => {
                    let mut lexer = Lexer::new(&self.buffer, *at);
                    lexer.object_header().filter(|(found, _)| found == id)?;
                    lexer.object()?.as_int()?
                }
                // 长度放在对象流里：现在还没解开，按 endstream 找
                Entry::Packed(_) => return None,
            },
            direct => direct.as_int()?,
        };
        usize::try_from(length).ok()
    }

    fn guess_stream_end(&self, start: usize) -> usize {
        let mut end = find(&self.buffer, b"endstream", start)
            .or_else(|| find(&self.buffer, b"endobj", start))
            .unwrap_or(self.buffer.len());
        // 关键字前面的那一个换行不算数据
        if end > start && self.buffer[end - 1] == b'\n' {
            end -= 1;
        }
        if end > start && self.buffer[end - 1] == b'\r' {
            end -= 1;
        }
        end
    }

    fn scanned(&mut self) -> &HashMap<Ref, Entry> {
        let buffer = self.buffer.clone();
        self.scan.get_or_insert_with(|| {
            let mut found = HashMap::new();
            let mut at = 0;
            while let Some(obj) = find(&buffer, b"obj", at) {
                at = obj + 3;
                // 从 `obj` 往回认：编号、空白、代数、空白
                let back = |mut end: usize, test: fn(u8) -> bool| {
                    while end > 0 && test(buffer[end - 1]) {
                        end -= 1;
                    }
                    end
                };
                let digit = |b: u8| b.is_ascii_digit();
                let generation_end = back(obj, is_space);
                let generation = back(generation_end, digit);
                let id_end = back(generation, is_space);
                let id = back(id_end, digit);
                if id == id_end || generation == generation_end || id_end == generation {
                    continue;
                }
                if let Some((number, _)) = Lexer::new(&buffer, id).object_header() {
                    if (1..=MAX_ID).contains(&number) {
                        // 同一个编号出现几次，最后写的那个有效
                        found.insert(number, Entry::At(id));
                    }
                }
            }
            found
        })
    }

    /// 交叉引用坏了：扫全文件重建对象表和文件尾。
    fn rebuild(&mut self) {
        self.entries = self.scanned().clone();
        let mut trailer = Dict::new();
        let mut at = 0;
        while let Some(found) = find(&self.buffer, b"trailer", at) {
            at = found + 7;
            if let Some(Object::Dict(dict)) = Lexer::new(&self.buffer, at).object() {
                for key in ["Root", "Info", "ID", "Encrypt"] {
                    dict.get(key).into_iter().for_each(|value| trailer.set(key, value.clone()));
                }
            }
        }
        let mut positions: Vec<(usize, Ref)> = self
            .entries
            .iter()
            .filter_map(|(id, entry)| match entry {
                Entry::At(at) => Some((*at, *id)),
                Entry::Packed(_) => None,
            })
            .collect();
        positions.sort_unstable();
        let mut catalog = None;
        for (at, id) in positions {
            let Some((_, _, object)) = self.object_at(at) else { continue };
            let Some(dict) = object.as_dict() else { continue };
            match dict.get("Type").and_then(Object::as_name) {
                Some(b"XRef") => {
                    for key in ["Root", "Info", "ID", "Encrypt"] {
                        dict.get(key).into_iter().for_each(|value| trailer.set(key, value.clone()));
                    }
                }
                Some(b"Catalog") => catalog = Some(id),
                // 里面有哪些对象，加载时照它自己的目录读
                Some(b"ObjStm") => {}
                _ => {}
            }
        }
        if let (false, Some(id)) = (trailer.contains("Root"), catalog) {
            trailer.set("Root", Object::Ref(id));
        }
        self.trailer = trailer;
    }

    /// 按对象表把所有对象读出来、解密、拆开对象流。`None`：缺根，或者加密信息读不到。
    fn load(&mut self) -> Option<Result<Document>> {
        let rebuilt = self.scan.is_some();
        let mut objects: BTreeMap<Ref, (u16, Object)> = BTreeMap::new();
        let mut packed: Vec<(Ref, Ref)> = Vec::new();
        for (id, entry) in self.entries.clone() {
            match entry {
                Entry::Packed(container) => packed.push((container, id)),
                Entry::At(at) => {
                    let mut found = self.object_at(at).filter(|(actual, _, _)| *actual == id);
                    if found.is_none() {
                        if let Some(Entry::At(at)) = self.scanned().get(&id).copied() {
                            found = self.object_at(at);
                        }
                    }
                    if let Some((_, generation, object)) = found {
                        objects.insert(id, (generation, object));
                    }
                }
            }
        }
        if let Some(encrypt) = self.trailer.get("Encrypt").cloned() {
            let (skip, encrypt) = match encrypt {
                Object::Ref(id) => (Some(id), objects.get(&id)?.1.clone()),
                direct => (None, direct),
            };
            let id = match self.trailer.get("ID").and_then(Object::as_array).and_then(<[_]>::first) {
                Some(Object::String(id)) => id.clone(),
                _ => Vec::new(),
            };
            if let Some(dict) = encrypt.as_dict() {
                let mut dict = dict.clone();
                // 字典里的值也可能是间接的
                dict.values_mut().for_each(|value| {
                    if let Object::Ref(id) = value {
                        *value = objects.get(id).map(|(_, object)| object.clone()).unwrap_or_default();
                    }
                });
                let decryptor = match Decryptor::new(&dict, &id) {
                    Ok(decryptor) => decryptor,
                    Err(error) => return Some(Err(error)),
                };
                for (id, (generation, object)) in objects.iter_mut().filter(|(id, _)| Some(**id) != skip) {
                    decryptor.object(*id, *generation, object);
                }
            }
        }
        let mut objects: BTreeMap<Ref, Object> = objects.into_iter().map(|(id, (_, object))| (id, object)).collect();
        let is_container = |object: &Object| {
            matches!(object, Object::Stream(s) if s.dict.get("Type").and_then(Object::as_name) == Some(b"ObjStm"))
        };
        let wanted: HashMap<Ref, Ref> = packed.into_iter().map(|(container, id)| (id, container)).collect();
        let containers: Vec<Ref> = objects.iter().filter(|(_, o)| is_container(o)).map(|(id, _)| *id).collect();
        for container in containers {
            let Some(Object::Stream(stream)) = objects.get(&container).cloned() else { continue };
            for (id, object) in unpack(&stream, &objects) {
                // 重建时没有对象表可查：文件里直接写着的优先，其余按顺序后来的算
                let take = if rebuilt { !self.entries.contains_key(&id) } else { wanted.get(&id) == Some(&container) };
                if take && (1..=MAX_ID).contains(&id) {
                    objects.insert(id, object);
                }
            }
        }
        // 对象流和交叉引用流拆完就没用了
        objects.retain(|_, object| {
            !is_container(object)
                && !matches!(object, Object::Stream(s) if s.dict.get("Type").and_then(Object::as_name) == Some(b"XRef"))
        });
        let mut trailer = Dict::new();
        for key in ["Root", "Info", "ID"] {
            self.trailer.get(key).into_iter().for_each(|value| trailer.set(key, value.clone()));
        }
        if !matches!(trailer.get("Root"), Some(Object::Ref(id)) if objects.contains_key(id)) {
            // 重建时目录可能就在对象流里
            let catalog = objects
                .iter()
                .rev()
                .find(|(_, o)| o.as_dict().is_some_and(|d| d.get("Type").and_then(Object::as_name) == Some(b"Catalog")))?;
            trailer.set("Root", Object::Ref(*catalog.0));
        }
        Some(Ok(Document { objects, trailer, version: (1, 4) }))
    }
}

/// 拆开一个对象流。
fn unpack(stream: &Stream, objects: &BTreeMap<Ref, Object>) -> Vec<(Ref, Object)> {
    let lookup = |object: &Object| match object {
        Object::Ref(id) => objects.get(id).cloned().unwrap_or_default(),
        other => other.clone(),
    };
    let number = |key: &str| stream.dict.get(key).map(lookup).and_then(|v| usize::try_from(v.as_int()?).ok());
    let (Some(count), Some(first)) = (number("N"), number("First")) else { return Vec::new() };
    let Ok(decoded) = decode(stream, &lookup) else { return Vec::new() };
    let mut index = Lexer::new(&decoded.data, 0);
    let mut out = Vec::new();
    for _ in 0..count {
        let (Some(id), Some(offset)) = (index.unsigned(), index.unsigned()) else { break };
        let Some(at) = first.checked_add(offset as usize) else { break };
        if let (Ok(id), true) = (Ref::try_from(id), at <= decoded.data.len()) {
            out.push((id, Lexer::new(&decoded.data, at).object().unwrap_or_default()));
        }
    }
    out
}
