//! 和 Python 对照用：标准输入每行一个 `{"fn": 名字, "args": [...]}`，标准输出每行一个 `{"ok": ...}` 或 `{"err": [类名, 文字]}`。
//! 会改参数的函数，结果里带上改过以后的参数。
use retainpdf_json::{array, object, parse, to_string, Style, Value};
use retainpdf_normalize::passes::*;
use retainpdf_normalize::py::{self, Result};
use retainpdf_normalize::tables;
use std::cell::RefCell;
use std::collections::HashMap;
use std::io::{BufRead, Write};

/// Python 那边 `fitz` 对一页给出的东西。
#[derive(Default)]
struct Page {
    size: [f64; 2],
    words: Option<Vec<pdf::Word>>,
    text: Option<Vec<pdf::TextBlock>>,
    clips: HashMap<String, Vec<pdf::TextBlock>>,
    trace: Option<Vec<pdf::TraceSpan>>,
    image: Option<(usize, usize, String)>,
}

fn number_at(value: &Value, at: usize) -> f64 {
    py::float(&value[at]).unwrap()
}

fn numbers<const N: usize>(value: &Value) -> [f64; N] {
    std::array::from_fn(|at| number_at(value, at))
}

fn list(value: &Value) -> &[Value] {
    value.as_array().unwrap()
}

fn integer(value: &Value) -> i64 {
    value.as_i64().unwrap()
}

fn blocks(value: &Value) -> Vec<pdf::TextBlock> {
    let span = |span: &Value| {
        let chars = text(&span[5]);
        let char = |(c, at): (char, &Value)| {
            let [x, y, x0, y0, x1, y1] = numbers(at);
            pdf::TextChar { c, origin: [x, y], bbox: [x0, y0, x1, y1] }
        };
        pdf::TextSpan {
            bbox: numbers(&span[0]),
            size: number_at(span, 1),
            flags: integer(&span[2]),
            font: text(&span[3]),
            origin: numbers(&span[4]),
            chars: chars.chars().zip(list(&span[6])).map(char).collect(),
        }
    };
    let line = |line: &Value| pdf::TextLine {
        bbox: numbers(&line[0]),
        dir: numbers(&line[1]),
        spans: list(&line[2]).iter().map(span).collect(),
    };
    let block = |block: &Value| pdf::TextBlock { kind: integer(&block[0]), lines: list(&block[1]).iter().map(line).collect() };
    list(value).iter().map(block).collect()
}

impl Page {
    fn learn(&mut self, data: &Value) {
        for (key, value) in data.as_object().unwrap().iter() {
            match key {
                "size" => self.size = numbers(value),
                "words" => {
                    let word = |word: &Value| pdf::Word {
                        bbox: numbers(word),
                        text: text(&word[4]),
                        block: integer(&word[5]),
                        line: integer(&word[6]),
                    };
                    self.words = Some(list(value).iter().map(word).collect());
                }
                "text" => self.text = Some(blocks(value)),
                "clip" => {
                    self.clips.insert(text(&value[0]), blocks(&value[1]));
                }
                "trace" => {
                    let span = |span: &Value| pdf::TraceSpan {
                        kind: integer(&span[0]),
                        opacity: number_at(span, 1),
                        bbox: numbers(&span[2]),
                        chars: text(&span[3]).chars().collect(),
                    };
                    self.trace = Some(list(value).iter().map(span).collect());
                }
                "image" => self.image = Some((integer(&value[0]) as usize, integer(&value[1]) as usize, text(&value[2]))),
                other => panic!("{other}"),
            }
        }
    }
}

struct Recorded<'a> {
    pages: &'a HashMap<String, Page>,
    keys: Vec<String>,
}

impl Recorded<'_> {
    fn page(&self, page: usize) -> &Page {
        &self.pages[&self.keys[page]]
    }
}

impl pdf::Pdf for Recorded<'_> {
    fn page_count(&self) -> usize {
        self.keys.len()
    }
    fn page_size(&self, page: usize) -> Result<[f64; 2]> {
        Ok(self.page(page).size)
    }
    fn words(&self, page: usize) -> Result<Vec<pdf::Word>> {
        Ok(self.page(page).words.clone().expect("Python 没要过这一页的词"))
    }
    fn text(&self, page: usize, clip: Option<[f64; 4]>) -> Result<Vec<pdf::TextBlock>> {
        let page = self.page(page);
        Ok(match clip {
            None => page.text.clone().expect("Python 没要过这一页的字"),
            Some(clip) => {
                let key = clip.map(py::float_repr).join(" ");
                page.clips.get(&key).cloned().unwrap_or_else(|| panic!("Python 没要过 {key}"))
            }
        })
    }
    fn trace(&self, page: usize) -> Result<Vec<pdf::TraceSpan>> {
        Ok(self.page(page).trace.clone().expect("Python 没要过这一页的绘字"))
    }
    fn render_gray(&self, page: usize, _zoom: f64) -> Result<retainpdf_image::Image> {
        let (width, height, path) = self.page(page).image.clone().expect("Python 没画过这一页");
        Ok(retainpdf_image::Image { width, height, channels: 1, data: std::fs::read(path).unwrap() })
    }
}

/// Python 那边的假模型按小图的内容给结果；这里按同样的内容（尺寸和 CRC）查。
struct Model(HashMap<String, Value>);

impl Model {
    fn look_up(&self, kind: &str, image: &retainpdf_image::Image) -> std::result::Result<Value, String> {
        let mut crc = !0_u32;
        for byte in &image.data {
            crc ^= u32::from(*byte);
            for _ in 0..8 {
                crc = if crc & 1 == 1 { crc >> 1 ^ 0xedb8_8320 } else { crc >> 1 };
            }
        }
        let key = format!("{kind} {}x{} {}", image.width, image.height, !crc);
        let found = self.0.get(&key).unwrap_or_else(|| panic!("Python 没认过 {key}"));
        if found.is_null() { Err("坏了".into()) } else { Ok(found.clone()) }
    }
}

impl ocr_model::OcrModel for Model {
    fn detect(&self, image: &retainpdf_image::Image) -> std::result::Result<Vec<Vec<[f64; 2]>>, String> {
        let found = self.look_up("det", image)?;
        Ok(list(&found).iter().map(|polygon| list(polygon).iter().map(numbers).collect()).collect())
    }
    fn recognize(&self, image: &retainpdf_image::Image) -> std::result::Result<Vec<(String, f64)>, String> {
        let found = self.look_up("rec", image)?;
        Ok(list(&found).iter().map(|part| (text(&part[0]), number_at(part, 1))).collect())
    }
}

fn text(value: &Value) -> String {
    py::str(value).into_owned()
}

fn number(value: Option<formula_numbers::Number>) -> Value {
    value.map(|number| array![number.text, number.label]).into()
}

fn grid_value(grid: &tables::HtmlGrid) -> Value {
    let cell = |cell: &tables::GridCell| array![cell.row, cell.col, cell.rowspan, cell.colspan, cell.ocr_text.as_str()];
    array![grid.cells.iter().map(cell).collect::<Value>(), grid.n_rows, grid.n_cols]
}

fn run(name: &str, args: &mut [Value], pdf: &Recorded<'_>, model: Option<&Model>) -> Result<Value> {
    let logs = RefCell::new(Vec::new());
    let log = |line: &str| logs.borrow_mut().push(Value::from(line));
    let load = || match model {
        Some(model) => Ok(model as &dyn ocr_model::OcrModel),
        None => ocr_model::no_model(),
    };
    let mut args: Vec<Value> = args.iter_mut().map(Value::take).collect();
    args.resize(6, Value::Null);
    let [a, b, c, d, e, f] = &mut args[..] else { unreachable!() };
    Ok(match name {
        "nfc" => unicode::nfc(&text(a)).into_owned().into(),
        "nfkc" => unicode::nfkc(&text(a)).into_owned().into(),
        "isalpha" => text(a).chars().map(unicode::is_alpha).collect(),
        "normalize_bbox" => normalize::normalize_bbox(a)?,
        "normalize_polygon" => normalize::normalize_polygon(a)?,
        "build_text_segments" => normalize::build_text_segments(&text(a), &text(b), &text(c)).into(),
        "build_line_records" => normalize::build_line_records(a, b.as_array().unwrap())?.into(),
        "inherit_missing_segment_bboxes" => {
            normalize::inherit_missing_segment_bboxes(a, b.as_array_mut().unwrap(), c.as_array_mut().unwrap())?;
            array![b.take(), c.take()]
        }
        "parse_toc_line" => toc::parse_toc_line(&text(a))?.into(),
        "build_toc_entries" => {
            let texts: Vec<String> = b.as_array().unwrap().iter().map(text).collect();
            toc::build_toc_entries(a, &texts)?.into()
        }
        "unescape" => tables::unescape(&text(a))?.into(),
        "content_kind" => tables::content_kind(&text(a))?.into(),
        "fix_symbol_char" => {
            text(b).chars().map(|char| tables::fix_symbol_char(&text(a), char)).collect::<String>().into()
        }
        "html_grid" => {
            let mut grid = tables::parse_html_grid(&text(a))?;
            let whole = grid_value(&grid);
            let removed = tables::drop_caption_rows(&mut grid)?;
            array![whole, removed, grid_value(&grid)]
        }
        "table_lines" => {
            let word = |word: &tables::Word| array![Value::from_iter(word.bbox), word.text.as_str(), word.size];
            let lines = tables::table_text_lines(pdf, 0, a)?;
            lines.iter().map(|line| line.words.iter().map(word).collect::<Value>()).collect()
        }
        "table_model" => tables::build_table_model(a, pdf, 0)?,
        // 初稿、按初稿重建、按 `b` 里改过的几份初稿重建。
        "table_structure" => {
            let Some(structure) = tables::table_structure(a, pdf, 0)? else { return Ok(Value::Null) };
            let outcome = |draft: &Value| match structure.rebuild(draft) {
                Ok(model) => model,
                Err(error) => array![error.kind],
            };
            let draft = structure.draft();
            let own = outcome(&draft);
            let edited: Value = list(b).iter().map(outcome).collect();
            array![structure.line_texts(), draft, own, edited]
        }
        "clamp_page_overflow" => array![page_bounds::clamp_page_overflow(a)?, a.take()],
        "collapse_repeated_text" => {
            let (text, runs) = repeated_text::collapse_repeated_text(&text(a))?;
            let runs: Value = runs.into_iter().map(|run| object! { "text" => run.text, "count" => run.count }).collect();
            array![text, runs]
        }
        "collapse_repeated_blocks" => {
            let (blocks, collapsed) = repeated_text::collapse_repeated_blocks(a)?;
            let collapsed: Value = collapsed.into_iter().map(|(key, value)| array![key, value]).collect();
            array![blocks, collapsed]
        }
        "record_repeated_text" => array![repeated_text::record_repeated_text(a)?, a.take()],
        "parse_number_text" => number(formula_numbers::parse_number_text(&text(a), py::truthy(b))?),
        "latex_tag_number" => number(formula_numbers::latex_tag_number(&text(a))?),
        "attach_formula_numbers" => array![formula_numbers::attach_formula_numbers(a)?, a.take()],
        "repair_formula_number_separators" => {
            let (repaired, dropped) = formula_numbers::repair_formula_number_separators(a)?;
            array![array![repaired, dropped], a.take()]
        }
        "protect_inline_formulas" => {
            let (text, tokens) = formula_tokens::protect_inline_formulas(&text(a))?;
            let tokens: Value = tokens
                .into_iter()
                .map(|token| object! { "placeholder" => token.placeholder, "formula_text" => token.formula })
                .collect();
            array![text, tokens]
        }
        "build_segments" => estimated_lines::build_segments(&text(a), &text(b))?.into(),
        "tighten_text_bbox" => estimated_lines::tighten_text_bbox(a, &text(b), &text(c), &text(d))?,
        "build_lines" => {
            estimated_lines::build_lines(a, b.as_array().unwrap(), &text(c), &text(d), &text(e), &text(f))?.into()
        }
        "align" => {
            geometry::align_document_to_pdf(a, pdf, &load, &log)?;
            array![a.take(), logs.take()]
        }
        "rescale" => {
            geometry::rescale_document_geometry_to_pdf(a, pdf, &load, &log)?;
            array![a.take(), logs.take()]
        }
        "rebuild" => {
            geometry::rebuild_estimated_text_geometry(a)?;
            a.take()
        }
        "recover" => array![pdf_text_recovery::recover_corrupted_pdf_text(a, pdf)?, a.take()],
        "pdf_text_numbers" => array![formula_numbers::attach_formula_numbers_from_pdf_text(a, pdf)?, a.take()],
        "page_image_numbers" => {
            let count = formula_number_ocr::attach_formula_numbers_from_page_images(a, pdf, &load, &log)?;
            array![count, a.take(), logs.take()]
        }
        "split_toc" => array![toc_pages::split_toc_blocks_with_text_layer(a, pdf)?, a.take()],
        "split_symbols" => array![symbol_pages::split_symbol_blocks_with_text_layer(a, pdf)?, a.take()],
        "upgrade" => {
            let needs = toc_upgrade::toc_upgrade_needs(a)?;
            let done = toc_upgrade::upgrade_toc_blocks(a, pdf)?;
            array![
                array![needs.whole_blocks, needs.legacy_groups],
                array![done.split, done.legacy_groups, done.legacy_resplit],
                a.take()
            ]
        }
        "context_drafts" => {
            let scan = |page: usize, region: &[f64; 4]| toc_scan_lines::detect_scan_lines(pdf, page, region, &load);
            let (drafts, skipped) = toc_pages::context_drafts(a, pdf, py::truthy(b).then_some(&scan as _))?;
            array![drafts, skipped]
        }
        "apply_context" => array![toc_pages::apply_toc_context(a, b.as_array().unwrap())?, a.take()],
        "parse_ocr_number" => number(formula_number_ocr::parse_ocr_number(&text(a))?),
        other => panic!("没有 {other}"),
    })
}

fn main() {
    let mut out = std::io::BufWriter::new(std::io::stdout().lock());
    let mut spent = std::collections::BTreeMap::<String, f64>::new();
    let mut pages: HashMap<String, Page> = HashMap::new();
    for line in std::io::stdin().lock().lines() {
        let mut case = parse(&line.unwrap()).unwrap();
        if let Some(key) = case.get("page") {
            pages.entry(text(key)).or_default().learn(&case["data"]);
            continue;
        }
        let keys = case.get("pdf").map(|keys| list(keys).iter().map(text).collect()).unwrap_or_default();
        let pdf = Recorded { pages: &pages, keys };
        let model = case.get("model").and_then(Value::as_object);
        let model = model.map(|model| Model(model.iter().map(|(key, value)| (key.to_owned(), value.clone())).collect()));
        let name = text(&case["fn"]);
        let started = std::time::Instant::now();
        let result = run(&name, case.get_mut("args").unwrap().as_array_mut().unwrap(), &pdf, model.as_ref());
        *spent.entry(name).or_default() += started.elapsed().as_secs_f64();
        let result = match result {
            Ok(value) => object! { "ok" => value },
            Err(error) => object! { "err" => array![error.kind, error.message] },
        };
        writeln!(out, "{}", to_string(&result, &Style::default())).unwrap();
    }
    for (name, seconds) in spent {
        eprintln!("{name}\t{seconds:.4}");
    }
}
