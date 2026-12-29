//! 保留排版的 Word：算好每块的位置、字号、行距，交给 `retainpdf2doc`（Node 包）生成文档。
//!
//! 字号、行距从译文 PDF 里读回来，那才是真正排出来的样子；读不到（改过译文、还没重新渲染），或者按 Word 的断行装不下，
//! 就从原文字号往下找装得下的。

use std::collections::{BTreeMap, HashMap};
use std::path::{Path, PathBuf};
use std::process::Command;

use retainpdf_font::Font;
use retainpdf_image::png;
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_pdf::{Document, Picturing, Ref, TextPage};
use retainpdf_py::{is_space, round};
use retainpdf_stage_base::io::atomic_write_bytes;

use crate::engine::{self, Failure};
use crate::measure::{self, Item};
use crate::page::Page;
use crate::rect::Rect;
use crate::{parallel, picturing, translations};

/// 相邻两行基线的距离是字号的几倍。译文 PDF 里量出来的中位数（9 本书 111 块，1.289）。
const LINE_STEP: f64 = 1.289;
/// 量宽度用的就是它，文档里必须声明同一个字体，不然 Word 换个字体断行，算好的字号就不准了。
const FONT_FAMILY: &str = "Source Han Serif SC";
/// 换掉它公式会缺字形，除非目标机器装了替代品。
const MATH_FONT_FAMILY: &str = "Cambria Math";
/// 量不到原文字号的块从这个字号往下找。
const USUAL_SIZE: f64 = 10.5;
/// 往下找字号最多缩到几成，再装不下就让它超一点。
const LEAST_SHARE: f64 = 0.6;
/// 透明底的水印，`ops/development/build_watermark_stamp.py` 生成。
const WATERMARK: &[u8] = include_bytes!("../assets/watermark.png");

pub struct Options {
    /// 任务目录：译文在 `translated/`，背景图放 `rendered/docx/`。
    pub job_root: PathBuf,
    pub source_pdf: PathBuf,
    pub translated_pdf: Option<PathBuf>,
    pub dpi: u32,
    pub watermark: bool,
}

/// 生成 Word 写到 `output`。
pub fn export(options: &Options, output: &Path) -> Result<(), String> {
    let (node, is_electron) = find_node().map_err(|failure| failure.message)?;
    let script = document_builder().map_err(|failure| failure.message)?;
    let dir = options.job_root.join("rendered/docx");
    std::fs::create_dir_all(&dir).map_err(|error| format!("{}: {error}", dir.display()))?;
    let layout = layout(options, &dir)?;
    // 带水印、不带水印的两份会同时导出，各写各的
    let path = dir.join(format!("layout-spec-{}.json", std::process::id()));
    std::fs::write(&path, to_string(&layout, &Style::utf8(None))).map_err(|error| format!("{}: {error}", path.display()))?;
    let mut command = Command::new(&node);
    if is_electron && std::env::var_os("ELECTRON_RUN_AS_NODE").is_none() {
        command.env("ELECTRON_RUN_AS_NODE", "1");
    }
    let made = command.arg(script).arg(&path).arg(output).output();
    _ = std::fs::remove_file(&path);
    let made = made.map_err(|error| format!("{}: {error}", node.display()))?;
    let said = String::from_utf8_lossy(&made.stderr);
    if !made.status.success() {
        return Err(format!("retainpdf2doc 生成文档失败（{}）：{}", made.status, said.trim()));
    }
    if !said.trim().is_empty() {
        // 公式降级之类的提醒，不影响产出
        eprintln!("{}", said.trim());
    }
    Ok(())
}

/// Node 在哪，是不是桌面端拿 Electron 顶的（那样要带 `ELECTRON_RUN_AS_NODE`）。
fn find_node() -> Result<(PathBuf, bool), Failure> {
    match std::env::var("RETAINPDF_NODE_BIN").ok().map(|s|s.trim().to_owned()).filter(|s|!s.is_empty()) {
        Some(node) if Path::new(&node).is_file() => Ok((node.into(), true)),
        Some(node) => Err(Failure::new(
            "node_not_found",
            format!("RETAINPDF_NODE_BIN 指向的文件不存在：{node}"),
        )),
        None => node_in_path().map(|node| (node, false)).ok_or_else(|| {
            Failure::new(
                "node_not_found",
                "找不到 node（要 22.8 以上）；打包环境用 RETAINPDF_NODE_BIN 指定",
            )
        }),
    }
}

fn node_in_path() -> Option<PathBuf> {
    let name = if cfg!(windows) { "node.exe" } else { "node" };
    std::env::split_paths(&std::env::var_os("PATH")?)
        .map(|dir| dir.join(name))
        .find(|file| file.is_file())
}

fn document_builder() -> Result<PathBuf, Failure> {
    let configured = std::env::var("RETAINPDF2DOC_CLI").unwrap_or_default();
    let path = match configured.trim() {
        "" => retainpdf_stage_base::paths::root_dir().join("backend/packages/retainpdf2doc/dist/cli.mjs"),
        path => path.into(),
    };
    if path.is_file() {
        return Ok(path);
    }
    Err(Failure::new("word_builder_not_installed", format!(
        "找不到 retainpdf2doc 的 CLI {}：仓库里跑 npm run build --workspace retainpdf2doc，打包环境用 RETAINPDF2DOC_CLI 指定 dist/cli.mjs",
        path.display()
    )))
}

/// `retainpdf2doc` 要的排版规格（形状见它的 `src/spec.mjs`），背景图画到 `dir` 下。
pub fn layout(options: &Options, dir: &Path) -> Result<Value, String> {
    let source = Document::open(&options.source_pdf).map_err(|error| format!("{}: {error}", options.source_pdf.display()))?;
    let translated = options.translated_pdf.as_deref().and_then(|path| Document::open(path).ok());
    let pages = translations::load(&options.job_root.join("translated"), None).map_err(|error| error.to_string())?;
    let pages = pages.into_iter().map(|(index, items)| Page::new(index, items)).collect::<Result<Vec<_>, _>>().map_err(|error| error.to_string())?;
    // 带上清晰度：同一个任务两种清晰度可以同时导出
    let background = format!("background-pages-{}", options.dpi);
    std::fs::create_dir_all(dir.join(&background)).map_err(|error| format!("{}: {error}", dir.display()))?;
    let work = Work {
        ids: source.page_ids().map_err(|error| error.to_string())?,
        translated_ids: translated.as_ref().and_then(|document| document.page_ids().ok()).unwrap_or_default(),
        source, translated, options, dir, background,
        widths: Widths::load(),
        stamp: png::decode(WATERMARK).map_or(1.0, |stamp| stamp.width as f64 / stamp.height as f64),
    };
    let pages = parallel::map(&pages, |page| work.page(page)).into_iter().filter_map(Result::transpose).collect::<Result<Value, _>>()?;
    let name = |path: &Path, stem: bool| if stem { path.file_stem() } else { path.file_name() }.unwrap_or_default().to_string_lossy().into_owned();
    let mut layout: Object = [
        ("version", Value::from(1_i64)),
        ("job", object! { "id" => name(&options.job_root, false), "title" => name(&options.source_pdf, true) }),
        ("font", object! { "family" => FONT_FAMILY, "mathFamily" => MATH_FONT_FAMILY }),
        ("pages", pages),
    ].into_iter().collect();
    if options.watermark {
        let path = dir.join("watermark.png");
        write(&path, WATERMARK)?;
        layout.insert("watermark", object! { "path" => path.display().to_string() });
    }
    Ok(layout.into())
}

/// 两份导出会同时写同一批图，换名写进去，谁后写都对。
fn write(path: &Path, data: &[u8]) -> Result<(), String> {
    atomic_write_bytes(path, data, false).map_err(|error| format!("{}: {error}", path.display()))
}

struct Work<'a> {
    source: Document,
    ids: Vec<Ref>,
    translated: Option<Document>,
    translated_ids: Vec<Ref>,
    options: &'a Options,
    dir: &'a Path,
    background: String,
    widths: Widths,
    stamp: f64,
}

impl Work<'_> {
    fn page(&self, page: &Page) -> Result<Option<Value>, String> {
        let Some(id) = self.ids.get(page.index).copied() else { return Ok(None) };
        let failed = |error: retainpdf_pdf::Error| format!("page {}: {error}", page.index + 1);
        let (width, height) = self.source.page_size(id);
        let picture = self.source.picture(id, &Picturing { scale: f64::from(self.options.dpi) / 72.0, ..picturing() }).map_err(failed)?;
        let background = format!("{}/page-{:03}.png", self.background, page.index + 1);
        write(&self.dir.join(&background), &png::encode(&picture))?;
        let mut made: Object = [
            ("pageIndex", Value::from(page.index as i64)),
            ("widthPt", width.into()),
            ("heightPt", height.into()),
            ("background", object! { "path" => background }),
            ("blocks", self.blocks(page, id).map_err(|error| error.to_string())?),
        ].into_iter().collect();
        if self.options.watermark {
            // 和 PDF 的水印同一个位置（`retainpdf-pdf` 的 `watermark`），改一处两处都改
            let tall = (width.min(height) * 0.017).clamp(7.0, 16.0);
            let (right, bottom) = (width - (tall * 1.2).max(10.0), height - (tall * 0.9).max(8.0));
            made.insert("watermark", object! { "rect" => sides(&Rect::new(right - tall * self.stamp, bottom - tall, right, bottom)) });
        }
        Ok(Some(made.into()))
    }

    fn blocks(&self, page: &Page, id: Ref) -> retainpdf_py::Result<Value> {
        let original = self.source.text_page(id).ok();
        let printed = self.translated.as_ref().and_then(|document| document.text_page(*self.translated_ids.get(page.index)?).ok());
        let printed = printed.as_ref().map(rows).unwrap_or_default();
        let items: Vec<Item<'_>> = page.items.iter().map(Item::of).collect::<Result<_, _>>()?;
        let indents = original.as_ref().map(|text| measure::indents(&self.source, id, &items, text)).transpose()?.unwrap_or_default();
        let mut blocks = Vec::new();
        for (index, item) in items.iter().enumerate() {
            let text = &page.texts[index].text;
            let Some(area) = item.bbox.filter(|_| !text.trim().is_empty()) else { continue };
            let shown = shown(text);
            let found = type_of(&printed, &area, &shown);
            // 单行的标题比原文长时，引擎让它往右伸出原来的框
            let area = found.as_ref().map_or(area, |found| Rect::new(area.x0, area.y0, area.x1.max(found.area.x1), area.y1.max(found.area.y1)));
            let fitting = Fitting { widths: &self.widths, text: &shown, area };
            let (size, step) = match found {
                Some(found) if fitting.fits(found.size, found.step) => (found.size, found.step),
                _ => {
                    let size = original.as_ref().map(|text| measure::source_size(item, text)).transpose()?.flatten();
                    let size = fitting.largest(size.unwrap_or(USUAL_SIZE));
                    (size, size * LINE_STEP)
                }
            };
            let is_title = item.block.is_title_like();
            blocks.push(object! {
                "id" => measure::id(item.source)?,
                "rect" => sides(&area),
                "text" => &**text,
                "fontSizePt" => round(size, 3),
                "lineStepPt" => round(fitting.squeeze(size, step), 3),
                "bold" => is_title,
                "justify" => !is_title && !page.texts[index].keep_lines,
                "firstLineIndentPt" => indents.get(index).copied().unwrap_or(0.0),
            });
        }
        Ok(blocks.into_iter().collect())
    }
}

fn sides(rect: &Rect) -> Value {
    [rect.x0, rect.y0, rect.x1, rect.y1].into_iter().map(|side| Value::from(round(side, 3))).collect()
}

// ── 从译文 PDF 读回字号、行距 ───────────────────────────────────────────────

struct Row {
    area: Rect,
    baseline: f64,
    /// 每种字号（百分之一点）有几个字：汉字、别的字。
    sizes: BTreeMap<i64, [usize; 2]>,
}

struct Found {
    size: f64,
    step: f64,
    area: Rect,
}

fn is_wide(char: char) -> bool {
    matches!(char, '\u{3000}'..='\u{303f}' | '\u{3400}'..='\u{4dbf}' | '\u{4e00}'..='\u{9fff}' | '\u{f900}'..='\u{faff}' | '\u{ff00}'..='\u{ffef}')
}

fn rows(page: &TextPage) -> Vec<Row> {
    let mut rows = Vec::new();
    for line in page.blocks.iter().flat_map(|block| &block.lines) {
        let (mut sizes, mut baseline, mut most) = (BTreeMap::<i64, [usize; 2]>::new(), 0.0, 0);
        for span in &line.spans {
            let chars = span.chars.iter().filter(|char| !is_space(char.c)).count();
            if chars == 0 || span.size <= 0.0 {
                continue;
            }
            let wide = span.chars.iter().filter(|char| is_wide(char.c)).count();
            let counts = sizes.entry((span.size * 100.0).round() as i64).or_default();
            *counts = [counts[0] + wide, counts[1] + chars - wide];
            // 上下标的基线不算数，取字最多的那一段
            if chars > most {
                (baseline, most) = (span.chars[0].origin.1, chars);
            }
        }
        if most > 0 {
            let [x0, y0, x1, y1] = line.bbox;
            rows.push(Row { area: Rect::new(x0, y0, x1, y1), baseline, sizes });
        }
    }
    rows
}

/// 框里排出来的字号、行距。框里的字明显少于这块该有的，就是没排在这儿，返回 `None`。
fn type_of(rows: &[Row], area: &Rect, text: &str) -> Option<Found> {
    let area = area.pad(1.0, 1.0);
    // 横着看中间或开头在框里：伸出框的标题，中间可能已经在外面
    let is_inside = |row: &&Row| {
        let row = row.area;
        [row.x0, (row.x0 + row.x1) / 2.0].iter().any(|x| (area.x0..=area.x1).contains(x)) && (area.y0..=area.y1).contains(&((row.y0 + row.y1) / 2.0))
    };
    let inside = || rows.iter().filter(is_inside);
    let mut sizes: BTreeMap<i64, [usize; 2]> = BTreeMap::new();
    for (size, count) in inside().flat_map(|row| &row.sizes) {
        let counts = sizes.entry(*size).or_default();
        *counts = [counts[0] + count[0], counts[1] + count[1]];
    }
    let expected = text.chars().filter(|char| !is_space(*char)).count();
    if sizes.values().flatten().sum::<usize>() * 2 < expected {
        return None;
    }
    // 看汉字多大；公式多的段里，上下标的字比正文还多
    let size = *sizes.iter().max_by_key(|(size, count)| (**count, **size))?.0 as f64 / 100.0;
    let mut baselines: Vec<f64> = inside().map(|row| row.baseline).collect();
    baselines.sort_by(f64::total_cmp);
    // 差得太少是同一行断成几段，太多是隔了段
    let steps = baselines.windows(2).map(|pair| pair[1] - pair[0]).filter(|step| *step > size * 0.5 && *step < size * 3.0);
    let step = measure::median(steps.collect()).unwrap_or(size * LINE_STEP);
    Some(Found { size, step, area: inside().map(|row| row.area).reduce(|all, row| all.union(&row))? })
}

// ── 按字宽估 Word 怎么断行 ──────────────────────────────────────────────────

/// 公式换成排出来大致那么长的几个字，LaTeX 源码要长得多。
fn shown(text: &str) -> String {
    // 整理不了的照原样算，宁可估长
    let formula = |body: &str| measure::visible_formula(body).unwrap_or_else(|_| body.to_owned()).split_whitespace().collect::<String>();
    text.split('$').enumerate().map(|(index, part)| if index % 2 == 1 { formula(part) } else { part.to_owned() }).collect()
}

/// 每个字多宽（以字号为 1）。
struct Widths(HashMap<char, f64>, Option<Font>);

impl Widths {
    fn load() -> Self {
        let font = engine::regular_font().and_then(|path| Font::parse(std::fs::read(path).ok()?, 0));
        let ascii = (' '..='~').filter_map(|char| Some((char, Self::measure(font.as_ref()?, char)?))).collect();
        Self(ascii, font)
    }

    fn measure(font: &Font, char: char) -> Option<f64> {
        let glyph = font.glyph_for_char(char)?;
        Some(font.advance(glyph)? * font.font_matrix(glyph)[0])
    }

    fn of(&self, char: char) -> f64 {
        let known = self.0.get(&char).copied();
        known.or_else(|| Self::measure(self.1.as_ref()?, char)).unwrap_or(if char.is_ascii() { 0.5 } else { 1.0 })
    }
}

struct Fitting<'a> {
    widths: &'a Widths,
    text: &'a str,
    area: Rect,
}

impl Fitting<'_> {
    /// 这个字号要排几行：汉字之间哪儿都能断，西文只在空格断。
    fn lines(&self, size: f64) -> usize {
        let room = self.area.width().max(8.0) / size + 0.05;
        let mut lines = 0;
        for paragraph in self.text.split('\n') {
            let (mut used, mut word) = (0.0, 0.0);
            lines += 1;
            let mut chars = paragraph.chars().peekable();
            while let Some(char) = chars.next() {
                word += self.widths.of(char);
                let ends = is_wide(char) || char == ' ' || chars.peek().is_none_or(|next| is_wide(*next));
                if ends {
                    if used > 0.0 && used + word > room {
                        lines += 1;
                        used = 0.0;
                    }
                    used += word;
                    word = 0.0;
                }
            }
        }
        lines
    }

    /// 最后一行只算字高，多出来的由 [`Self::squeeze`] 匀掉。
    fn fits(&self, size: f64, step: f64) -> bool {
        (self.lines(size) - 1) as f64 * step + size <= self.area.height().max(8.0) + 0.5
    }

    /// 不超过 `size`、装得下的最大字号。
    fn largest(&self, size: f64) -> f64 {
        if self.fits(size, size * LINE_STEP) {
            return size;
        }
        let (mut low, mut high) = (size * LEAST_SHARE, size);
        for _ in 0..8 {
            let middle = (low + high) / 2.0;
            *if self.fits(middle, middle * LINE_STEP) { &mut low } else { &mut high } = middle;
        }
        low
    }

    /// Word 的固定行距给每一行都留满，PDF 的最后一行只占字那么高；照 PDF 的行距写，单行的块会超框。
    /// 再挤也不小于字号，不然字顶会被切掉。
    fn squeeze(&self, size: f64, step: f64) -> f64 {
        step.min(self.area.height().max(8.0) / self.lines(size) as f64).max(size)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn fitting<'a>(widths: &'a Widths, text: &'a str, width: f64, height: f64) -> Fitting<'a> {
        Fitting { widths, text, area: Rect::new(0.0, 0.0, width, height) }
    }

    #[test]
    fn text_shrinks_until_it_fits_and_lines_never_get_shorter_than_letters() {
        let widths = Widths(HashMap::new(), None);
        let text = "一二三四五六七八九十";
        assert_eq!(fitting(&widths, text, 100.0, 10.0).largest(10.0), 10.0);
        let size = fitting(&widths, text, 80.0, 13.0).largest(10.0);
        assert!(size > 7.8 && size <= 8.05, "{size}");
        assert_eq!(fitting(&widths, text, 100.0, 11.0).squeeze(10.0, 12.9), 11.0);
        assert_eq!(fitting(&widths, text, 100.0, 9.0).squeeze(10.0, 12.9), 10.0);
        // 西文不在词中间断
        assert_eq!(fitting(&widths, "abcd efgh", 24.0, 20.0).lines(10.0), 2);
        assert_eq!(fitting(&widths, "一\n二", 99.0, 20.0).lines(10.0), 2);
    }

    #[test]
    fn formulas_count_as_what_they_look_like() {
        assert_eq!(shown(r"见 $\mathbf{2a}$ 和 $\alpha_{1}$"), "见 2a 和 x_1");
    }

    #[test]
    fn size_and_line_step_are_read_back_from_the_page() {
        let row = |y: f64, size: i64, count: [usize; 2]| Row { area: Rect::new(0.0, y - 9.0, 120.0, y + 3.0), baseline: y, sizes: BTreeMap::from([(size, count)]) };
        let rows = [row(20.0, 1000, [5, 0]), row(33.0, 1000, [5, 0]), row(46.0, 700, [0, 20]), row(200.0, 2000, [9, 0])];
        let area = Rect::new(0.0, 0.0, 100.0, 60.0);
        let found = type_of(&rows, &area, "一二三四五六七八九十").unwrap();
        assert_eq!((found.size, found.step, found.area.x1), (10.0, 13.0, 120.0));
        assert!(type_of(&rows, &area, &"字".repeat(61)).is_none());
    }
}
