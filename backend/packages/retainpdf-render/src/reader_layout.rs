//! 阅读页照排版结果画字用的版面，存在译文 PDF 旁边的 `reader-layout/`。后端 `/jobs/:id/reader/layout` 读它。
//!
//! 阅读页拿原文页做底，照引擎排好的位置把字摆上去，看着就和译文 PDF 一样。目录里有：
//!
//! - `manifest.json`：引擎版本、每页 `{index, width, height, etag, blocks, tables, file}`、底图、字体。最后写。
//! - `pages/<页号>.json.gz`：一页，页号是原件的（从 0 起）。`covers`、`blocks` 是引擎排的正文；`erase` 是正文没盖住、
//!   但译文 PDF 里去掉了的原字，一行一个 `{rect, fill}`；`tables` 是另外排的表格 `{id, cover, rules, blocks}`。
//!   换过标题的目录条目也在 `blocks` 里，原标题的框在 `erase` 里。`etag` 是这页 JSON 的 sha256 前 16 位。
//! - `background.pdf`：译文 PDF 的底稿里有版面的那几页；底稿就是原件时没有，清单里是 null。
//! - `fonts/<key>.woff2`：只留这本书用到的字。`key` 就是版面里字的 `font`。
//! - `math/<hash>.svg`：公式。

use std::collections::{BTreeMap, BTreeSet, HashSet};
use std::path::Path;

use retainpdf_font::{Font, Format, SubsetOptions};
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_pdf::{restore_regions, Document, Ref, Region};
use retainpdf_py::hash::sha256_hex;
use retainpdf_py::{is_space, round, str_or_empty, truthy};
use retainpdf_stage_base::io::atomic_write_bytes;

use crate::engine::{Engine, REGULAR_FONT};
use crate::parallel;
use crate::pixels::Pixels;
use crate::rect::Rect;
use crate::toc_replace::Entry;
use crate::{tables, toc_replace};

const DIR: &str = "reader-layout";
const MANIFEST: &str = "manifest.json";
const BACKGROUND: &str = "background.pdf";
const PAGES: &str = "pages";
const FONTS: &str = "fonts";
const MATH: &str = "math";

/// 译文 PDF 正文用的细体。阅读页给常规体：浏览器画字不像 PDF 阅读器那样发粗。版面里的 key 不改。
const LIGHT_FACE: &str = "RetainPDFSerifSC-W";
const REGULAR_FACE: &str = "SourceHanSerifSC-Regular";

/// 要抹掉的原字，行框往外放这么多，盖住字的边。
const ERASE_PAD: f64 = 0.6;
/// 一行有这么多在正文的底色块下面，就不用另外抹。
const COVERED: f64 = 0.8;
/// 盖原表的框往外放这么多：原表的线压在框边上。
const TABLE_PAD: f64 = 2.0;

pub struct Input<'a> {
    /// 引擎排正文写的 `layout.json`。
    pub layout: &'a Path,
    pub engine_version: &'a str,
    pub engine_commit: &'a str,
    pub original: &'a Document,
    /// 译文 PDF 的底稿；就是原件时没有。
    pub base: Option<&'a Document>,
    /// 公式没排成、盖回原件的块：原件页号和框。
    pub restored: &'a [(usize, Rect)],
    pub tables: Option<&'a tables::Outcome>,
    pub toc: &'a [toc_replace::Placement],
}

fn text_of(error: impl std::fmt::Display) -> String {
    error.to_string()
}

fn compact(value: &Value) -> String {
    to_string(value, &Style { separators: Style::COMPACT, ..Style::utf8(None) })
}

fn write(path: &Path, data: &[u8]) -> Result<(), String> {
    atomic_write_bytes(path, data, false).map_err(text_of)
}

fn read(path: &Path) -> Result<Value, String> {
    let layout = retainpdf_json::parse(&std::fs::read_to_string(path).map_err(text_of)?).map_err(text_of)?;
    if layout["schema"].as_str() != Some("rpr_layout_v1") {
        return Err(format!("not a rpr_layout_v1 file: {}", path.display()));
    }
    Ok(layout)
}

fn list(value: &Value) -> &[Value] {
    value.as_array().unwrap_or_default()
}

fn numbers(sides: impl IntoIterator<Item = f64>, digits: usize) -> Value {
    sides.into_iter().map(|side| Value::from(round(side, digits))).collect()
}

fn paint(rect: &Rect, fill: [f64; 3]) -> Value {
    object! { "rect" => numbers([rect.x0, rect.y0, rect.x1, rect.y1], 2), "fill" => numbers(fill, 3) }
}

/// 页上所有的字和公式，表格里的也算。
fn items(page: &Object) -> impl Iterator<Item = &Value> {
    let of = |key: &str| page.get(key).map_or(&[][..], list);
    let blocks = of("blocks").iter().chain(of("tables").iter().flat_map(|table| list(&table["blocks"])));
    blocks.flat_map(|block| list(&block["lines"])).flat_map(|line| list(&line["items"]))
}

/// 底图里去掉了、又不在 `covers` 下面的原字，一行一个框。
fn erased(original: (&Document, Ref), background: (&Document, Ref), covers: &[Value]) -> retainpdf_pdf::Result<Vec<Value>> {
    let covers: Vec<Rect> = covers.iter().filter_map(|cover| Rect::of(&cover["rect"])).collect();
    let (width, height) = original.0.page_size(original.1);
    let sheet = Rect::new(0.0, 0.0, width, height);
    let is_covered = |rect: &Rect| covers.iter().map(|cover| rect.intersect(cover).area()).sum::<f64>() >= rect.area() * COVERED;
    let before = original.0.text_page(original.1)?;
    let after = background.0.text_page(background.1)?;
    let left: Vec<_> = after.blocks.iter().flat_map(|block| &block.lines).flat_map(|line| &line.spans).flat_map(|span| &span.chars).filter(|char| !is_space(char.c)).collect();
    let is_left = |text: &str, rect: &Rect| {
        let center = |[x0, y0, x1, y1]: [f64; 4]| ((x0 + x1) / 2.0, (y0 + y1) / 2.0);
        let inside = left.iter().filter(|char| {
            let (x, y) = center(char.bbox);
            rect.x0 <= x && x <= rect.x1 && rect.y0 <= y && y <= rect.y1
        });
        inside.map(|char| char.c).collect::<String>().contains(text)
    };
    let mut gone = Vec::new();
    for line in before.blocks.iter().flat_map(|block| &block.lines) {
        let text: String = line.spans.iter().flat_map(|span| &span.chars).map(|char| char.c).filter(|c| !is_space(*c)).collect();
        let [x0, y0, x1, y1] = line.bbox;
        let rect = Rect::new(x0, y0, x1, y1).pad(ERASE_PAD, ERASE_PAD).intersect(&sheet);
        if !text.is_empty() && !rect.is_empty() && !is_covered(&rect) && !is_left(&text, &rect) {
            gone.push(rect);
        }
    }
    if gone.is_empty() {
        return Ok(Vec::new());
    }
    // 看不见的文字层去掉了页面还是一样，不用盖
    let (before, after) = (Pixels::of(original.0, original.1)?, Pixels::of(background.0, background.1)?);
    Ok(gone.iter().filter(|rect| before.differs(&after, rect)).map(|rect| paint(rect, after.fill(rect))).collect())
}

/// 一条换过标题的目录，写成引擎的块的样子。
fn toc_block(entry: &Entry, font: &str) -> Value {
    let lines = entry.lines.iter().map(|line| {
        let is_latin = !toc_replace::has_cjk(&line.text);
        let items = line.chars.iter().map(|(x, c)| {
            let mut item = Object::new();
            item.insert("x", *x);
            item.insert("t", c.to_string());
            if is_latin {
                item.insert("mode", "dflt");
            }
            item.insert("font", font);
            Value::from(item)
        });
        object! { "text" => &*line.text, "x" => line.x, "baseline" => line.baseline, "width" => round(line.width, 3), "justified" => false, "items" => items.collect::<Value>() }
    });
    object! {
        "id" => &*entry.id,
        "fontSize" => round(entry.size * entry.scale, 3),
        "weight" => "regular",
        "color" => Value::Array(vec![0.into(), 0.into(), 0.into()]),
        "lines" => lines.collect::<Value>(),
    }
}

/// 各页的版面，从引擎写的一点点补全。
struct Sheets<'a> {
    original: &'a Document,
    ids: Vec<Ref>,
    pages: BTreeMap<usize, Object>,
}

impl Sheets<'_> {
    /// 要补东西的那一页；正文没排它的另起一页。
    fn page(&mut self, index: usize) -> Option<&mut Object> {
        let (width, height) = self.original.page_size(*self.ids.get(index)?);
        let blank = || {
            let empty = || Value::Array(Vec::new());
            let page: [(&str, Value); 7] = [
                ("index", (index as i64).into()),
                ("width", round(width, 3).into()),
                ("height", round(height, 3).into()),
                ("covers", empty()),
                ("blocks", empty()),
                ("erase", empty()),
                ("tables", empty()),
            ];
            page.into_iter().collect()
        };
        Some(self.pages.entry(index).or_insert_with(blank))
    }

    fn push(&mut self, index: usize, key: &str, more: Vec<Value>) {
        let Some(page) = self.page(index) else { return };
        let mut all = page.get(key).map(|known| list(known).to_vec()).unwrap_or_default();
        all.extend(more);
        page.insert(key, Value::Array(all));
    }

    /// 底图里去掉的原字；`printed`：底图各页是原件的第几页。
    fn add_erased(&mut self, background: &Document, printed: &[usize]) -> Result<(), String> {
        let sheets: Vec<(usize, Ref)> = printed.iter().copied().zip(background.page_ids().map_err(text_of)?).collect();
        let covers = |index: &usize| self.pages[index].get("covers").map_or(&[][..], list);
        let found = parallel::map(&sheets, |(index, id)| erased((self.original, self.ids[*index]), (background, *id), covers(index)));
        for ((index, _), rects) in sheets.iter().zip(found) {
            self.push(*index, "erase", rects.map_err(text_of)?);
        }
        Ok(())
    }

    fn add_tables(&mut self, layout: &Value, placements: &[tables::Placement]) -> Result<(), String> {
        for placement in placements {
            let (Some(sheet), Some(id)) = (list(&layout["pages"]).get(placement.sheet), self.ids.get(placement.page)) else { continue };
            let (width, height) = self.original.page_size(*id);
            let rect = placement.rect.pad(TABLE_PAD, TABLE_PAD).intersect(&Rect::new(0.0, 0.0, width, height));
            let fill = Pixels::of(self.original, *id).map_err(text_of)?.fill(&rect);
            let rules = list(&sheet["covers"]).iter().map(|cover| object! { "rect" => cover["rect"].clone(), "fill" => cover["fill"].clone() });
            let table = object! { "id" => &*placement.id, "cover" => paint(&rect, fill), "rules" => rules.collect::<Value>(), "blocks" => list(&sheet["blocks"]).to_vec() };
            self.push(placement.page, "tables", vec![table]);
        }
        Ok(())
    }

    fn add_toc(&mut self, placements: &[toc_replace::Placement], font: &str) -> Result<(), String> {
        for placement in placements {
            let Some(id) = self.ids.get(placement.page).copied() else { continue };
            let pixels = Pixels::of(self.original, id).map_err(text_of)?;
            let mut rects = Vec::new();
            for entry in &placement.entries {
                if entry.covers.is_empty() {
                    let titles = entry.titles.iter().map(|title| title.pad(0.3, 0.3));
                    rects.extend(titles.map(|rect| paint(&rect, pixels.fill(&rect))));
                } else {
                    rects.extend(entry.covers.iter().map(|(rect, fill)| paint(rect, *fill)));
                }
            }
            self.push(placement.page, "erase", rects);
            let ids: HashSet<&str> = placement.entries.iter().map(|entry| &*entry.id).collect();
            let Some(page) = self.page(placement.page) else { continue };
            let is_other = |block: &&Value| !ids.contains(&*str_or_empty(&block["id"]));
            let others: Vec<Value> = page.get("blocks").map_or(&[][..], list).iter().filter(is_other).cloned().collect();
            page.insert("blocks", others.into_iter().chain(placement.entries.iter().map(|entry| toc_block(entry, font))).collect::<Value>());
        }
        Ok(())
    }
}

/// 目录标题用的字体在清单里叫什么：正文用了常规体就是它；这几页引擎只画了粗体时按字体文件补一项。
fn regular_face(faces: &mut Vec<Value>, file: Option<&Path>) -> Option<String> {
    let is_regular = |face: &&Value| {
        let names = ["key", "postscript", "file"].map(|key| str_or_empty(&face[key]));
        !truthy(&face["mono"]) && names.iter().any(|name| name.starts_with(LIGHT_FACE) || name.starts_with(REGULAR_FACE))
    };
    if let Some(face) = faces.iter().find(is_regular) {
        return Some(str_or_empty(&face["key"]).into_owned());
    }
    let file = file?;
    let font = Font::parse(std::fs::read(file).ok()?, 0)?;
    let key = font.name(6)?;
    let weight = font.table(b"OS/2").get(4..6).map_or(400, |weight| i64::from(u16::from_be_bytes([weight[0], weight[1]])));
    let face = object! {
        "key" => &*key, "postscript" => &*key, "family" => font.name(1).unwrap_or_default(), "weight" => weight, "mono" => false,
        "file" => file.file_name()?.to_string_lossy().into_owned(),
    };
    faces.insert(0, face);
    Some(key)
}

/// 字体按用到的字切开存好。返回清单里的那几项、诊断里的那几项、找不到的字体文件。
fn save_fonts(dir: &Path, faces: &[Value], pages: &BTreeMap<usize, Object>, engine: &Engine) -> Result<(Vec<Value>, Vec<Value>, Vec<String>), String> {
    let mut used: BTreeMap<&str, BTreeSet<char>> = BTreeMap::new();
    for item in pages.values().flat_map(items) {
        if let (Some(text), Some(font)) = (item["t"].as_str(), item["font"].as_str()) {
            used.entry(font).or_default().extend(text.chars());
        }
    }
    let (mut listed, mut sizes, mut missing) = (Vec::new(), Vec::new(), Vec::new());
    let mut seen = HashSet::new();
    for face in faces {
        let [key, mut postscript, file] = ["key", "postscript", "file"].map(|key| str_or_empty(&face[key]).into_owned());
        let mut file = file.rsplit(['/', '\\']).next().unwrap_or_default().to_owned();
        let mut weight = face["weight"].as_i64().filter(|weight| *weight != 0).unwrap_or(400);
        if postscript.strip_prefix(LIGHT_FACE).is_some_and(retainpdf_py::is_digits) {
            (postscript, file, weight) = (REGULAR_FACE.into(), REGULAR_FONT.into(), 400);
        }
        // key 要做文件名
        let is_safe = !key.is_empty() && key.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_');
        let Some(chars) = used.get(&*key).filter(|_| is_safe && !file.is_empty()) else { continue };
        if !seen.insert(key.clone()) {
            continue;
        }
        let Some(path) = engine.font_file(&file) else {
            missing.push(file);
            continue;
        };
        let chars: Vec<char> = chars.iter().copied().collect();
        let options = SubsetOptions {
            format: if crate::incremental::disabled() { Format::Woff2 } else { Format::Woff2Fast },
            layout: true,
            hints: true,
            ..SubsetOptions::default()
        };
        let font = Font::parse(std::fs::read(&path).map_err(text_of)?, 0);
        let data = font.and_then(|font| font.subset(&[], &chars, &options)).ok_or_else(|| format!("cannot subset {}", path.display()))?.data;
        let name = format!("{FONTS}/{key}.woff2");
        write(&dir.join(&name), &data)?;
        sizes.push(object! { "key" => &*key, "chars" => chars.len() as i64, "bytes" => data.len() as i64 });
        listed.push(object! {
            "key" => key, "postscript" => postscript, "family" => str_or_empty(&face["family"]).into_owned(), "weight" => weight, "mono" => truthy(&face["mono"]),
            "file" => name, "etag" => &sha256_hex(&data)[..16], "source_file" => file,
        });
    }
    Ok((listed, sizes, missing))
}

/// 版面里公式指着的 SVG 从引擎的输出目录拷过来。
fn save_math(dir: &Path, pages: &BTreeMap<usize, Object>, from: &[&Path]) -> Result<BTreeSet<String>, String> {
    let names = pages.values().flat_map(items).filter_map(|item| item["svg"].as_str()?.strip_prefix("math/"));
    let is_plain = |name: &&str| name.ends_with(".svg") && !name.contains(['/', '\\']);
    let mut saved = BTreeSet::new();
    for name in names.filter(is_plain).collect::<BTreeSet<_>>() {
        let Some(data) = from.iter().find_map(|from| std::fs::read(from.join(MATH).join(name)).ok()) else { continue };
        write(&dir.join(MATH).join(name), &data)?;
        saved.insert(name.to_owned());
    }
    Ok(saved)
}

/// 删掉上一次留下的文件。
fn sweep(dir: &Path, keep: impl Fn(&str) -> bool) {
    for entry in std::fs::read_dir(dir).into_iter().flatten().flatten() {
        if entry.file_type().is_ok_and(|kind| kind.is_file()) && !keep(&entry.file_name().to_string_lossy()) {
            _ = std::fs::remove_file(entry.path());
        }
    }
}

/// 存到 `output_pdf` 旁边。返回写进诊断的几项。
pub fn save(output_pdf: &Path, input: &Input<'_>, engine: &Engine) -> Result<Object, String> {
    let dir = output_pdf.with_file_name(DIR);
    let layout = read(input.layout)?;
    let table_layout = input.tables.and_then(|tables| tables.layout.as_deref()).map(|path| Ok::<_, String>((path, read(path)?))).transpose()?;

    let mut sheets = Sheets { original: input.original, ids: input.original.page_ids().map_err(text_of)?, pages: BTreeMap::new() };
    for page in list(&layout["pages"]) {
        let (Some(index), Some(page)) = (page["index"].as_i64().and_then(|index| usize::try_from(index).ok()), page.as_object()) else { continue };
        let mut page = page.clone();
        page.insert("erase", Value::Array(Vec::new()));
        page.insert("tables", Value::Array(Vec::new()));
        sheets.pages.insert(index, page);
    }
    let printed: Vec<usize> = sheets.pages.keys().copied().filter(|index| *index < sheets.ids.len()).collect();
    let mut background_size = 0;
    if let Some(base) = input.base {
        let mut background = base.select_pages(&printed).map_err(text_of)?;
        let regions = input.restored.iter().filter_map(|(page, rect)| {
            let position = printed.binary_search(page).ok()?;
            Some(Region { page: position, source_page: *page, bbox: [rect.x0, rect.y0, rect.x1, rect.y1] })
        });
        restore_regions(&mut background, input.original, &regions.collect::<Vec<_>>()).map_err(text_of)?;
        let data = background.to_bytes();
        background_size = data.len();
        write(&dir.join(BACKGROUND), &data)?;
        sheets.add_erased(&background, &printed)?;
    }

    let mut faces = list(&layout["fonts"]).to_vec();
    if !input.toc.is_empty() {
        let font = regular_face(&mut faces, engine.body_font().as_deref()).unwrap_or_default();
        sheets.add_toc(input.toc, &font)?;
    }
    let mut engine_dirs = vec![input.layout.with_file_name("")];
    if let (Some((path, layout)), Some(tables)) = (&table_layout, input.tables) {
        sheets.add_tables(layout, &tables.placements)?;
        faces.extend_from_slice(list(&layout["fonts"]));
        engine_dirs.push(path.with_file_name(""));
    }

    let pages = sheets.pages;
    let packed = parallel::map(&pages.iter().collect::<Vec<_>>(), |(index, page)| {
        let text = compact(&Value::from((*page).clone()));
        let name = format!("{PAGES}/{index:05}.json.gz");
        let data = retainpdf_flate::gzip(text.as_bytes());
        write(&dir.join(&name), &data)?;
        let count = |key: &str| page.get(key).map_or(0, |all| list(all).len() as i64);
        let side = |key: &str| page.get(key).cloned().unwrap_or_default();
        let entry = object! {
            "index" => **index as i64, "width" => side("width"), "height" => side("height"), "etag" => &sha256_hex(text.as_bytes())[..16],
            "blocks" => count("blocks"), "tables" => count("tables"), "file" => name,
        };
        Ok::<_, String>((entry, text.len(), data.len()))
    });
    let packed = packed.into_iter().collect::<Result<Vec<_>, _>>()?;
    let math = save_math(&dir, &pages, &engine_dirs.iter().map(|dir| &**dir).collect::<Vec<_>>())?;
    let (fonts, sizes, missing) = save_fonts(&dir, &faces, &pages, engine)?;

    let indices = |indices: &[usize]| indices.iter().map(|index| Value::from(*index as i64)).collect::<Value>();
    let manifest: [(&str, Value); 9] = [
        ("schema", "reader_layout_v1".into()),
        ("layout_schema", "rpr_layout_v1".into()),
        ("engine_version", input.engine_version.into()),
        ("engine_commit", input.engine_commit.into()),
        ("output_pdf", output_pdf.file_name().unwrap_or_default().to_string_lossy().into_owned().into()),
        ("features", Value::Array(vec!["erase".into(), "tables".into()])),
        ("pages", packed.iter().map(|(entry, ..)| entry.clone()).collect()),
        ("background", input.base.map(|_| object! { "file" => BACKGROUND, "pages" => indices(&printed) }).unwrap_or_default()),
        ("fonts", fonts.iter().cloned().collect()),
    ];
    // 读的人先读清单：清单里的文件都已经在了才写它，旧文件等它写完再删
    write(&dir.join(MANIFEST), to_string(&Value::from(manifest.into_iter().collect::<Object>()), &Style::utf8(Some(1))).as_bytes())?;
    let is_listed = |folder: &str, all: &[Value], name: &str| all.iter().any(|entry| entry["file"].as_str().and_then(|file| file.strip_prefix(folder)?.strip_prefix('/')) == Some(name));
    let entries: Vec<Value> = packed.iter().map(|(entry, ..)| entry.clone()).collect();
    sweep(&dir.join(PAGES), |name| is_listed(PAGES, &entries, name));
    sweep(&dir.join(FONTS), |name| is_listed(FONTS, &fonts, name));
    sweep(&dir.join(MATH), |name| math.contains(name));
    sweep(&dir, |name| name == MANIFEST || name == BACKGROUND && input.base.is_some());

    let rects = |key: &str| pages.values().map(|page| page.get(key).map_or(0, |all| list(all).len())).sum::<usize>() as i64;
    let summary: [(&str, Value); 9] = [
        ("pages", (packed.len() as i64).into()),
        ("raw_bytes", (packed.iter().map(|(_, raw, _)| raw).sum::<usize>() as i64).into()),
        ("stored_bytes", (packed.iter().map(|(.., stored)| stored).sum::<usize>() as i64).into()),
        ("background_bytes", (background_size as i64).into()),
        ("erase", rects("erase").into()),
        ("tables", rects("tables").into()),
        ("math", (math.len() as i64).into()),
        ("fonts", sizes.into_iter().collect()),
        ("fonts_missing", missing.into_iter().map(Value::from).collect()),
    ];
    Ok(summary.into_iter().collect())
}

/// 换 PDF 时先撤下旧清单。写入失败则把旧清单归位，避免旧版阅读器也不可用。
pub(crate) fn publish_pdf(output: &Path, bytes: &[u8]) -> retainpdf_py::Result<()> {
    let manifest = output.with_file_name(DIR).join(MANIFEST);
    if !manifest.is_file() {
        return atomic_write_bytes(output, bytes, false);
    }
    let backup = manifest.with_extension(format!("previous-{}", std::process::id()));
    std::fs::rename(&manifest, &backup)?;
    match atomic_write_bytes(output, bytes, false) {
        Ok(()) => {
            let _ = std::fs::remove_file(backup);
            Ok(())
        }
        Err(error) => {
            std::fs::rename(backup, manifest)?;
            Err(error)
        }
    }
}

/// 这次没有版面可存：上一次的对不上新的译文 PDF，删掉。
pub fn clear(output_pdf: &Path) {
    _ = std::fs::remove_dir_all(output_pdf.with_file_name(DIR));
}

#[cfg(test)]
mod tests {
    use retainpdf_pdf::{Sheet, Text};

    use super::*;

    /// 300×400 的一页：底色一条，正文一行，小标题一行（`heading` 为假时没有）。
    fn page(heading: bool, body: bool, stripe: [f64; 3]) -> Document {
        let source = "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
                      3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 400]>>endobj\ntrailer<</Root 1 0 R>>";
        let mut document = Document::parse(source.as_bytes().to_vec()).unwrap();
        let font = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../rendering-engine/engine/data/fonts/fallback/LibertinusSerif-Regular.otf");
        let font = Font::parse(std::fs::read(font).unwrap(), 0).unwrap();
        let text = |baseline, text: &str| Text { x: 20.0, baseline, size: 12.0, text: text.into() };
        let mut texts = Vec::new();
        if body {
            texts.push(text(50.0, "body text under the cover"));
        }
        if heading {
            texts.push(text(120.0, "INTRODUCTION"));
        }
        document.draw(&[(0, Sheet { fills: vec![([0.0, 100.0, 300.0, 140.0], stripe)], texts, ..Sheet::default() })], &font).unwrap();
        document
    }

    fn gone(original: &Document, background: &Document, covers: &[[f64; 4]]) -> Vec<Value> {
        let covers: Vec<Value> = covers.iter().map(|rect| object! { "rect" => numbers(*rect, 2) }).collect();
        let id = |document: &Document| document.page_ids().unwrap()[0];
        erased((original, id(original)), (background, id(background)), &covers).unwrap()
    }

    const BODY: [f64; 4] = [10.0, 30.0, 280.0, 80.0];
    const BLUE: [f64; 3] = [0.9, 0.95, 1.0];

    #[test]
    fn a_stripped_line_outside_the_covers_is_erased_with_the_colour_behind_it() {
        let found = gone(&page(true, true, BLUE), &page(false, false, BLUE), &[BODY]);
        let [line] = &found[..] else { panic!("{found:?}") };
        let rect = Rect::of(&line["rect"]).unwrap();
        assert!(rect.x0 < 21.0 && rect.x1 > 90.0 && rect.y0 < 112.0 && rect.y1 > 120.0, "{rect:?}");
        let fill: Vec<f64> = list(&line["fill"]).iter().filter_map(Value::as_f64).collect();
        assert!(fill.iter().zip(BLUE).all(|(a, b)| (a - b).abs() < 0.01), "{fill:?}");
    }

    #[test]
    fn covered_lines_and_lines_still_on_the_background_are_left_alone() {
        let original = page(true, true, BLUE);
        assert!(gone(&original, &page(false, false, BLUE), &[BODY, [10.0, 100.0, 200.0, 130.0]]).is_empty());
        assert!(gone(&original, &page(true, false, BLUE), &[BODY]).is_empty());
    }

    #[test]
    fn the_regular_face_is_never_the_monospaced_one() {
        let mut faces = vec![object! { "key" => "Mono", "mono" => true, "file" => "SourceHanSerifSC-Regular.otf" }, object! { "key" => "RetainPDFSerifSC-W300", "file" => "x.otf" }];
        assert_eq!(regular_face(&mut faces, None).as_deref(), Some("RetainPDFSerifSC-W300"));
        faces.pop();
        assert_eq!(regular_face(&mut faces, None), None, "等宽的不算");
    }
}
