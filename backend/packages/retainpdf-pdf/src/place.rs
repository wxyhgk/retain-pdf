//! 把一页当成一张图摆到别的页上：双栏对照、下载用的水印、把排好的译文盖到底稿上。

use std::collections::HashMap;
use std::path::Path;

use crate::document::Document;
use crate::graft::Graft;
use crate::lexer::Lexer;
use crate::object::{Dict, Object, Ref, Stream};
use crate::write::{flate_stream, number};
use crate::{Error, Result};

/// 仿射变换 `[a b c d e f]`，和 PDF 的 `cm` 同一个写法。
type Matrix = [f64; 6];

/// 先做 `first` 再做 `second`。
fn then(first: Matrix, second: Matrix) -> Matrix {
    let [a, b, c, d, e, f] = first;
    let [g, h, i, j, k, l] = second;
    [a * g + b * i, a * h + b * j, c * g + d * i, c * h + d * j, e * g + f * i + k, e * h + f * j + l]
}

pub(crate) fn invert([a, b, c, d, e, f]: Matrix) -> Matrix {
    let det = a * d - b * c;
    [d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det]
}

fn operands(matrix: Matrix) -> String {
    // 保留六位小数，够打印机用了
    matrix.map(|v| number((v * 1e6).round() / 1e6)).join(" ")
}

/// 看到的页面：宽、高，和「页面坐标 → 看到的坐标（左下角是原点）」的变换。旋转、裁剪、单位都算进去。
pub(crate) struct View {
    pub width: f64,
    pub height: f64,
    pub matrix: Matrix,
}

pub(crate) fn view(document: &Document, page: Ref) -> View {
    let [x0, y0, x1, y1] = document.visible_box(page);
    let (w, h) = (x1 - x0, y1 - y0);
    let (width, height, matrix) = match document.rotation(page) {
        90 => (h, w, [0.0, -1.0, 1.0, 0.0, -y0, x1]),
        180 => (w, h, [-1.0, 0.0, 0.0, -1.0, x1, y1]),
        270 => (h, w, [0.0, 1.0, -1.0, 0.0, y1, -x0]),
        _ => (w, h, [1.0, 0.0, 0.0, 1.0, -x0, -y0]),
    };
    let unit = document.inherited(page, "UserUnit").as_f64().filter(|u| *u > 0.0).unwrap_or(1.0);
    View { width: width * unit, height: height * unit, matrix: then(matrix, [unit, 0.0, 0.0, unit, 0.0, 0.0]) }
}

fn content_streams(document: &Document, page: Ref) -> Vec<(&Object, &Stream)> {
    let contents = document.get(page).as_dict().and_then(|d| d.get("Contents")).unwrap_or(document.get(0));
    let items = match document.resolve(contents) {
        Object::Array(items) => items.iter().collect(),
        _ => vec![contents],
    };
    items
        .into_iter()
        .filter_map(|item| match document.resolve(item) {
            Object::Stream(stream) => Some((item, stream)),
            _ => None,
        })
        .collect()
}

/// 把一页做成表单对象，搬进 `target`。
fn page_as_form(target: &mut Document, source: &Document, page: Ref, graft: &mut Graft) -> Result<Ref> {
    let mut dict = Dict::new()
        .with("Type", Object::name("XObject"))
        .with("Subtype", Object::name("Form"))
        .with("BBox", Object::numbers(&source.visible_box(page)));
    let resources = graft.copy(target, source, source.inherited(page, "Resources"));
    dict.set("Resources", resources);
    if let Some(group) = source.get(page).as_dict().and_then(|d| d.get("Group")) {
        dict.set("Group", graft.copy(target, source, group));
    }
    let streams = content_streams(source, page);
    let form = match streams[..] {
        // 只有一段内容：压好的数据直接拿来用
        [(_, only)] => {
            for key in ["Filter", "DecodeParms"] {
                if let Some(value) = only.dict.get(key) {
                    dict.set(key, graft.copy(target, source, value));
                }
            }
            Stream { dict, data: only.data.clone() }
        }
        _ => {
            let mut data = Vec::new();
            for (_, stream) in streams {
                data.extend(source.decode(stream)?.data);
                data.push(b'\n');
            }
            flate_stream(dict, &data)
        }
    };
    Ok(target.add(Object::Stream(form)))
}

/// 左边原文、右边译文的对照 PDF，页数取两边多的。
pub fn side_by_side(source: &Path, translated: &Path, output: &Path) -> Result<()> {
    let sides = [(source, "source"), (translated, "translated")];
    let mut out = Document::new();
    let mut opened = Vec::new();
    for (path, label) in sides {
        let document = Document::open(path)?;
        let pages = document.page_ids()?;
        if pages.is_empty() {
            return Err(Error::new(format!("{label} pdf has no pages: {}", path.display())));
        }
        out.version = out.version.max(document.version);
        opened.push((document, pages, Graft::default()));
    }
    let count = opened.iter().map(|(_, pages, _)| pages.len()).max().unwrap_or(0);
    let Some(Object::Ref(tree)) = out.root()?.get("Pages").cloned() else { return Err(Error::new("no page tree")) };
    let mut kids = Vec::with_capacity(count);
    for index in 0..count {
        let views: Vec<Option<View>> =
            opened.iter().map(|(document, pages, _)| pages.get(index).map(|page| view(document, *page))).collect();
        // 一边没有这一页，就按另一边的宽度留空
        let width = |side: usize| views[side].as_ref().or(views[1 - side].as_ref()).map_or(0.0, |v| v.width);
        let height = views.iter().flatten().fold(0.0, |max: f64, v| max.max(v.height));
        let (mut content, mut forms, mut left) = (String::new(), Dict::new(), 0.0);
        for (side, (document, pages, graft)) in opened.iter_mut().enumerate() {
            if let (Some(page), Some(view)) = (pages.get(index), &views[side]) {
                let form = page_as_form(&mut out, document, *page, graft)?;
                let name = ["L", "R"][side];
                forms.set(name, Object::Ref(form));
                let shift = [1.0, 0.0, 0.0, 1.0, left, (height - view.height) / 2.0];
                content.push_str(&format!("q {} cm /{name} Do Q\n", operands(then(view.matrix, shift))));
            }
            left += width(side);
        }
        let content = out.add(Object::Stream(flate_stream(Dict::new(), content.trim_end().as_bytes())));
        let page = Dict::new()
            .with("Type", Object::name("Page"))
            .with("Parent", Object::Ref(tree))
            .with("MediaBox", Object::numbers(&[0.0, 0.0, left, height]))
            .with("Resources", Object::Dict(Dict::new().with("XObject", Object::Dict(forms))))
            .with("Contents", Object::Ref(content));
        kids.push(Object::Ref(out.add(Object::Dict(page))));
    }
    if let Some(tree) = out.get_mut(tree).and_then(Object::as_dict_mut) {
        tree.set("Count", Object::Int(kids.len() as i64));
        tree.set("Kids", Object::Array(kids));
    }
    out.dedupe_resources();
    out.save(output)
}

/// 每页右下角盖上水印（`stamp` 是一页的 PDF），回盖了几页。
///
/// 位置按**看到的**页面算：旋转过的页也在看到的右下角，而且是正的。大小是页面短边的 1.7%，夹在 7–16 点之间。
pub fn watermark(input: &Path, stamp: &[u8], output: &Path) -> Result<usize> {
    let stamp = Document::parse(stamp.to_vec())?;
    let stamp_page = *stamp.page_ids()?.first().ok_or_else(|| Error::new("empty watermark"))?;
    let stamp_view = view(&stamp, stamp_page);
    let mut document = Document::open(input)?;
    let pages = document.separate_pages()?;
    let form = page_as_form(&mut document, &stamp, stamp_page, &mut Graft::default())?;
    let mut stamper = Stamper::new(&mut document);
    for &page in &pages {
        let seen = view(&document, page);
        let height = (seen.width.min(seen.height) * 0.017).clamp(7.0, 16.0);
        let scale = height / stamp_view.height;
        let place = [
            scale,
            0.0,
            0.0,
            scale,
            seen.width - (height * 1.2).max(10.0) - stamp_view.width * scale,
            (height * 0.9).max(8.0),
        ];
        stamper.stamp(&mut document, page, form, then(then(stamp_view.matrix, place), invert(seen.matrix)), None);
    }
    document.save(output)?;
    Ok(pages.len())
}

/// 往页面最上面盖一个表单。同样的收尾内容、同一份共享的资源表，整本只存一份。
pub(crate) struct Stamper {
    /// 开头的 `q`：原来的内容关在里面，它的变换漏不出来。
    opening: Ref,
    endings: HashMap<String, Ref>,
    tables: HashMap<(Ref, Ref), (Ref, String)>,
}

impl Stamper {
    pub fn new(document: &mut Document) -> Self {
        let opening = document.add(Object::Stream(Stream { dict: Dict::new(), data: b"q".to_vec().into() }));
        Self { opening, endings: HashMap::new(), tables: HashMap::new() }
    }

    /// `matrix`：表单坐标 → 页面坐标。只露出 `clip`（页面坐标）里的部分。
    pub fn stamp(&mut self, document: &mut Document, page: Ref, form: Ref, matrix: Matrix, clip: Option<[f64; 4]>) {
        let shared = match document.get(page).as_dict().and_then(|d| d.get("Resources")) {
            Some(Object::Ref(id)) => Some((*id, form)),
            _ => None,
        };
        let known = shared.and_then(|key| self.tables.get(&key).cloned());
        let (resources, name) = match known {
            Some((id, name)) => (Object::Ref(id), name),
            None => {
                let (table, name) = with_form(document, page, form);
                match shared {
                    Some(key) => {
                        let id = document.add(Object::Dict(table));
                        self.tables.insert(key, (id, name.clone()));
                        (Object::Ref(id), name)
                    }
                    None => (Object::Dict(table), name),
                }
            }
        };
        let streams: Vec<Object> = content_streams(document, page).iter().map(|(item, _)| (*item).clone()).collect();
        let clip = clip.map_or(String::new(), |[x0, y0, x1, y1]| format!("{} re W n ", [x0, y0, x1 - x0, y1 - y0].map(|v| number((v * 1e3).round() / 1e3)).join(" ")));
        let ending = format!("{} q {clip}{} cm /{name} Do Q", "Q ".repeat(1 + open_states(document, page)).trim_end(), operands(matrix));
        let ending = *self.endings.entry(ending).or_insert_with_key(|ending| {
            document.add(Object::Stream(flate_stream(Dict::new(), format!("\n{ending}").as_bytes())))
        });
        let contents = [vec![Object::Ref(self.opening)], streams, vec![Object::Ref(ending)]].concat();
        if let Some(dict) = document.get_mut(page).and_then(Object::as_dict_mut) {
            dict.set("Contents", Object::Array(contents));
            dict.set("Resources", resources);
        }
    }
}

/// 把 `over` 的第 k 页盖到 `document` 的第 `pages[k]` 页上，按看到的样子居中摆正，不缩放。页数对不上就失败。
pub fn overlay(document: &mut Document, over: &Document, pages: &[usize]) -> Result<()> {
    let targets = document.separate_pages()?;
    let sheets = over.page_ids()?;
    if sheets.len() != pages.len() {
        return Err(Error::new(format!("overlay has {} pages, expected {}", sheets.len(), pages.len())));
    }
    let mut graft = Graft::default();
    let mut stamper = Stamper::new(document);
    for (sheet, index) in sheets.into_iter().zip(pages) {
        let page = *targets.get(*index).ok_or_else(|| Error::new(format!("no page {index} to overlay ({} pages)", targets.len())))?;
        let (below, above) = (view(document, page), view(over, sheet));
        // 叠加层的页面大小常是单精度写的，和底稿差百万分之几，不算数
        let middle = |below: f64, above: f64| ((below - above) / 2.0 * 1e3).round() / 1e3;
        let center = [1.0, 0.0, 0.0, 1.0, middle(below.width, above.width), middle(below.height, above.height)];
        let form = page_as_form(document, over, sheet, &mut graft)?;
        stamper.stamp(document, page, form, then(then(above.matrix, center), invert(below.matrix)), None);
    }
    document.version = document.version.max(over.version);
    Ok(())
}

/// 原件的一块盖回译文里。
#[derive(Debug, Clone, PartialEq)]
pub struct Region {
    /// 盖到第几页、来自原件第几页。
    pub page: usize,
    pub source_page: usize,
    /// 看到的坐标，左上角是原点；两边在同一个位置。
    pub bbox: [f64; 4],
}

/// 把原件的这些块盖到最上面，返回盖了几块；没有这一页、框在页面外的跳过。
pub fn restore_regions(document: &mut Document, source: &Document, regions: &[Region]) -> Result<usize> {
    let (pages, originals) = (document.separate_pages()?, source.page_ids()?);
    let mut graft = Graft::default();
    let mut stamper = Stamper::new(document);
    let mut forms: HashMap<usize, Ref> = HashMap::new();
    let mut restored = 0;
    for region in regions {
        let (Some(&page), Some(&original)) = (pages.get(region.page), originals.get(region.source_page)) else { continue };
        let (seen, above) = (view(document, page), view(source, original));
        let [x0, y0, x1, y1] = region.bbox;
        let (x0, y0, x1, y1) = (x0.max(0.0), y0.max(0.0), x1.min(seen.width), y1.min(seen.height));
        if x0 >= x1 || y0 >= y1 {
            continue;
        }
        let form = match forms.get(&region.source_page) {
            Some(form) => *form,
            None => {
                let form = page_as_form(document, source, original, &mut graft)?;
                forms.insert(region.source_page, form);
                form
            }
        };
        let back = invert(seen.matrix);
        let corner = |x: f64, y: f64| (x * back[0] + y * back[2] + back[4], x * back[1] + y * back[3] + back[5]);
        let (a, b) = (corner(x0, seen.height - y0), corner(x1, seen.height - y1));
        let clip = [a.0.min(b.0), a.1.min(b.1), a.0.max(b.0), a.1.max(b.1)];
        // 两页的左上角对齐
        let shift = [1.0, 0.0, 0.0, 1.0, 0.0, seen.height - above.height];
        stamper.stamp(document, page, form, then(then(above.matrix, shift), back), Some(clip));
        restored += 1;
    }
    document.version = document.version.max(source.version);
    Ok(restored)
}

/// 这一页的资源表加上水印，和水印在里面叫什么。
fn with_form(document: &Document, page: Ref, form: Ref) -> (Dict, String) {
    let mut table = document.inherited(page, "Resources").as_dict().cloned().unwrap_or_default();
    let mut forms = document.lookup(&table, "XObject").as_dict().cloned().unwrap_or_default();
    let mut name = String::from("RpMark");
    while forms.contains(&name) {
        name.push('_');
    }
    forms.set(&name, Object::Ref(form));
    table.set("XObject", Object::Dict(forms));
    (table, name)
}

/// 页面内容里有几个 `q` 没有配对的 `Q`：不补上，水印会跟着页面最后的变换跑。
fn open_states(document: &Document, page: Ref) -> usize {
    let mut depth = 0usize;
    for (_, stream) in content_streams(document, page) {
        let Ok(decoded) = document.decode(stream) else { continue };
        let mut lexer = Lexer::new(&decoded.data, 0);
        loop {
            lexer.skip_space();
            if lexer.peek().is_none() {
                break;
            }
            if lexer.object().is_some() {
                continue;
            }
            let start = lexer.pos;
            match lexer.token() {
                b"q" => depth += 1,
                b"Q" => depth = depth.saturating_sub(1),
                // 内嵌图片的数据是任意字节：跳到后面跟着空白的 EI
                b"ID" => {
                    let rest = &lexer.buf[lexer.pos..];
                    let end = rest.windows(4).position(|w| {
                        crate::lexer::is_space(w[0]) && &w[1..3] == b"EI" && crate::lexer::is_space(w[3])
                    });
                    lexer.pos += end.map_or(rest.len(), |at| at + 3);
                }
                _ if lexer.pos == start => lexer.pos += 1,
                _ => {}
            }
        }
    }
    depth
}
