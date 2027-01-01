//! 整本排版：量好原件、把译文交给引擎排、叠到底稿上，再查一遍公式。
//!
//! 没排成公式的块改回原文、重排一次（别的块会让开它），再把原件的那一块盖回来。

use std::collections::{BTreeMap, BTreeSet};
use std::path::{Path, PathBuf};
use std::time::Instant;

use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_pdf::{overlay, restore_regions, Document, Region};
use retainpdf_py::round;
use retainpdf_stage_base::events::Events;

use crate::engine::{Engine, Failure, Run};
use crate::fit_report::{fit_report, short_summary, Formulas};
use crate::formulas::{self, Placed, Reasons};
use crate::measure;
use crate::obstacles::{scan, PageBlocks};
use crate::page::Page;
use crate::parallel;
use crate::payload::{prepared, Payload};
use crate::rect::Rect;
use crate::toc;

/// 限制单个输入文件，避免同时保留多份超大 JSON。
const MAX_INPUT: usize = 400_000_000;
/// 引擎读识别结果里每一块的这几样，别的不给它：六千多页的书整份有 570 MB，它读不了。
const BLOCK_KEYS: [&str; 7] = ["block_id", "type", "sub_type", "bbox", "text", "lines", "metadata"];
/// `metadata` 里它只看这个。
const COLUMN: &str = "provider_column_index_guess";

pub struct Book<'a> {
    pub source: &'a Document,
    /// 去掉原文字的底稿，页和 `source` 一一对应。
    pub base: &'a Document,
    /// 要输出的页，按页号排好；没有译文的页原样留着，不然对照阅读会左右错开。
    pub pages: &'a [Page],
    /// 归一化的识别结果。
    pub ocr: &'a Value,
    pub font: &'a str,
    /// 写进报告的渲染模式；`overlay` 保留原件所有的页，别的只输出 `pages` 里的。
    pub mode: &'a str,
    /// 引擎的输入输出放这里，先清空。
    pub work_dir: &'a Path,
    pub events: &'a Events,
}

pub struct Made {
    pub document: Document,
    /// 最后一遍排版，阅读页的版面从它来。
    pub run: Run,
    /// 改回原文的块：原件第几页、框。
    pub restored: Vec<(usize, Rect)>,
    pub report: Value,
    pub diagnostics: Object,
    /// 原件第几页在译文 PDF 的第几页。
    pub positions: BTreeMap<usize, usize>,
}

fn broken(error: impl std::fmt::Display) -> Failure {
    Failure::new("rpr_render_error", error.to_string())
}

fn write(path: &Path, value: &Value) -> Result<usize, Failure> {
    let text = to_string(value, &Style { separators: Style::COMPACT, ..Style::utf8(None) });
    std::fs::write(path, &text).map_err(|error| broken(format!("{}: {error}", path.display())))?;
    Ok(text.len())
}

/// 识别结果里要排的那几页。
fn for_engine(ocr: &Value, printed: &[usize]) -> Value {
    let is_printed = |page: &&Value| page["page_index"].as_i64().and_then(|index| usize::try_from(index).ok()).is_some_and(|index| printed.binary_search(&index).is_ok());
    object! { "pages" => ocr["pages"].as_array().unwrap_or_default().iter().filter(is_printed).cloned().collect::<Value>() }
}

/// 去掉这一页里引擎不看的。
fn drop_unread(page: &mut Value) {
    if let Some(page) = page.as_object_mut() {
        page.retain(|key, _| key != "metadata");
    }
    for block in page.get_mut("blocks").and_then(Value::as_array_mut).into_iter().flatten().filter_map(Value::as_object_mut) {
        block.retain(|key, _| BLOCK_KEYS.contains(&key));
        if let Some(metadata) = block.get_mut("metadata").and_then(Value::as_object_mut) {
            metadata.retain(|key, _| key == COLUMN);
        }
    }
}

fn since(started: Instant) -> f64 {
    round(started.elapsed().as_secs_f64(), 3)
}

impl Book<'_> {
    pub fn render(&self, engine: &Engine, now: &str) -> Result<Made, Failure> {
        self.render_warm(engine, now, &Default::default())
    }

    pub(crate) fn render_warm(&self, engine: &Engine, now: &str, cache: &crate::incremental::Cache) -> Result<Made, Failure> {
        let started = Instant::now();
        let printed: Vec<usize> = self.pages.iter().filter(|page| !page.items.is_empty()).map(|page| page.index).collect();
        if printed.is_empty() {
            return Err(Failure::new("no_pages", "没有可渲染的页面"));
        }
        if self.work_dir.exists() {
            std::fs::remove_dir_all(self.work_dir).map_err(broken)?;
        }
        std::fs::create_dir_all(self.work_dir).map_err(broken)?;

        let mut diagnostics = Object::new();
        let Payload { mut translations, profile } = prepared(self.source, self.pages, cache).map_err(broken)?;
        let indented = translations.iter().filter(|item| item.contains_key("first_line_indent_pt")).count();
        diagnostics.insert("rpr_fit_indented_blocks", indented as i64);
        let input = self.write_input(&printed, &profile, &mut diagnostics, cache)?;
        let positions: BTreeMap<usize, usize> = match self.mode {
            "overlay" => self.pages.iter().map(|page| (page.index, page.index)).collect(),
            _ => self.pages.iter().enumerate().map(|(position, page)| (page.index, position)).collect(),
        };

        let mut seconds = 0.0;
        let mut pass = |name: &str, translations: &[Object]| -> Result<(Document, Run), Failure> {
            let progress = |step, message: &str, stage: &str| {
                let payload = [("render_stage", stage), ("render_engine", "rpr_fit")].into_iter().collect();
                self.events.render_compile_progress(step, 3, message, payload).map_err(broken)
            };
            progress(1, &format!("正在用 rpr 引擎测量排版（字号由引擎决定），共 {} 页", printed.len()), "rpr_fit_engine_start")?;
            write(&self.work_dir.join("translations.json"), &translations.iter().cloned().map(Value::from).collect())?;
            let run = crate::native::run_warm(engine, &input, &self.work_dir.join(name), false, cache)?;
            progress(2, "rpr 引擎测量排版完成，正在合并到底图", "rpr_fit_engine_done")?;
            let merging = Instant::now();
            let document = self.lay_over(&run, &printed, &positions)?;
            seconds = since(merging);
            Ok((document, run))
        };
        let (mut document, mut run) = pass("out", &translations)?;

        let checking = Instant::now();
        let failed_formulas = run.report["math"]["failed"].as_array().unwrap_or_default().to_vec();
        let mut placed = self.placed(&positions)?;
        let failed = check(&document, &placed, &run)?;
        let mut kept = Vec::new();
        let mut restored = Vec::new();
        let mut remaining = failed.clone();
        if !failed.is_empty() {
            keep_source(&mut translations, &failed);
            (document, run) = pass("out-formula-kept", &translations)?;
            let mut regions = Vec::new();
            for (block, page) in placed.iter_mut().zip(self.pages.iter().flat_map(|page| page.items.iter().map(|_| page.index))) {
                let Some(reasons) = failed.get(&block.id) else { continue };
                block.text.clear();
                if let Some(bbox) = block.bbox {
                    regions.push(Region { page: block.page, source_page: page, bbox: [bbox.x0, bbox.y0, bbox.x1, bbox.y1] });
                    restored.push((page, bbox));
                    kept.push(object! { "item_id" => &*block.id, "page" => page as i64 + 1, "reasons" => names(reasons) });
                }
            }
            restore_regions(&mut document, self.source, &regions).map_err(broken)?;
            remaining = check(&document, &placed, &run)?;
        }
        let visible: Vec<Value> = remaining.iter().map(|(id, reasons)| object! { "item_id" => &**id, "reasons" => names(reasons) }).collect();
        let formulas = Formulas { failed: failed_formulas, kept, visible };
        let formula_check = object! {
            "elapsed_seconds" => since(checking),
            "mathjax_failed" => formulas.failed.len() as i64,
            "kept_origin" => Value::Array(formulas.kept.clone()),
            "remaining" => Value::Array(formulas.visible.clone()),
        };
        if self.mode != "overlay" {
            let pages: Vec<usize> = self.pages.iter().map(|page| page.index).collect();
            // 书签是附带的，坏了不连累译文
            let copied = document.copy_outline(self.source, &pages).unwrap_or_else(|error| {
                println!("rpr_fit outline copy failed: {error}");
                0
            });
            diagnostics.insert("rpr_fit_outline_items", copied as i64);
        }

        let report = fit_report(&run.report, self.mode, run.seconds, &formulas, now);
        let part = |key: &str| run.report[key].as_object().cloned().unwrap_or_default();
        let info = part("engine");
        let named = |key: &str| info.get(key).and_then(Value::as_str).unwrap_or_default().to_owned();
        let version = Some(named("version")).filter(|version| !version.is_empty()).unwrap_or_else(|| engine.version.clone());
        let weight = run.report["font"]["weight"].as_i64().filter(|weight| *weight != 0).unwrap_or(400);
        let more: [(&str, Value); 17] = [
            ("mode", self.mode.into()),
            ("render_engine", "rpr_fit".into()),
            ("rpr_merge_elapsed_seconds", seconds.into()),
            ("rpr_fit_formula_check", formula_check),
            ("rpr_fit_pdf_font_weight", weight.into()),
            ("rpr_engine_version", version.into()),
            ("rpr_engine_commit", named("commit").into()),
            ("rpr_node_version", Value::Null),
            ("rpr_engine_elapsed_seconds", round(run.seconds, 3).into()),
            ("rpr_engine_timings", part("timings").into()),
            ("rpr_fit_invariants", part("invariants").into()),
            ("rpr_fit_body_font", part("body_font").into()),
            ("rpr_work_dir", self.work_dir.display().to_string().into()),
            ("rpr_pages", (printed.len() as i64).into()),
            ("rpr_fit_untranslated_pages", ((self.pages.len() - printed.len()) as i64).into()),
            ("rpr_fit_summary", short_summary(&report).into()),
            ("background_total_elapsed_seconds", since(started).into()),
        ];
        more.into_iter().for_each(|(key, value)| _ = diagnostics.insert(key, value));
        Ok(Made { document, run, restored, report, diagnostics, positions })
    }

    /// 写好引擎的输入，返回 `rpr-fit-input.json` 在哪。
    fn write_input(
        &self,
        printed: &[usize],
        profile: &Value,
        diagnostics: &mut Object,
        cache: &crate::incremental::Cache,
    ) -> Result<PathBuf, Failure> {
        let ids = self.source.page_ids().map_err(broken)?;
        let wanted: Vec<(usize, PageBlocks)> = self.ocr["pages"]
            .as_array()
            .unwrap_or_default()
            .iter()
            .filter_map(|page| Some((usize::try_from(page["page_index"].as_i64()?).ok()?, PageBlocks::of(page))))
            .filter(|(index, _)| printed.binary_search(index).is_ok() && *index < ids.len())
            .collect();
        let mut drawings = Object::new();
        for ((index, _), found) in wanted.iter().zip(parallel::map(&wanted, |(index, blocks)| {
            cache.get(index).map_or_else(|| scan(self.source, ids[*index], blocks), |p| Ok(p.drawings.clone()))
        })) {
            drawings.insert(&*index.to_string(), found.map_err(broken)?);
        }
        for (name, key) in [("rpr_fit_raster_pages", "raster"), ("rpr_fit_dense_pages", "dense")] {
            let pages: Value = wanted.iter().map(|(index, _)| *index).filter(|index| drawings.get(&index.to_string()).is_some_and(|page| retainpdf_py::truthy(&page[key]))).map(|index| Value::from(index as i64)).collect();
            diagnostics.insert(name, pages);
        }
        self.write_part("drawings.json", "障碍物数据", &drawings.into())?;
        write(&self.work_dir.join("visual-profile.json"), profile)?;

        let mut entries = toc::Entries::default();
        for page in self.pages {
            page.items.iter().for_each(|item| entries.add(page.index as i64, item));
        }
        let mut document = for_engine(self.ocr, printed);
        let moved = if entries.is_empty() { 0 } else { toc::keep_last_lines(&mut document, &entries) };
        document.get_mut("pages").and_then(Value::as_array_mut).into_iter().flatten().for_each(drop_unread);
        self.write_part("document.json", "识别结果", &document)?;
        diagnostics.insert("rpr_fit_toc_last_line_entries", moved as i64);
        let input = object! {
            "schema" => "rpr_fit_input_v1",
            "font" => object! { "family" => self.font },
            "document_path" => "document.json",
            "translations_path" => "translations.json",
            "visual_profile_path" => "visual-profile.json",
            "drawings_path" => "drawings.json",
            "pages" => printed.iter().map(|page| Value::from(*page as i64)).collect::<Value>(),
        };
        let path = self.work_dir.join("rpr-fit-input.json");
        write(&path, &input)?;
        Ok(path)
    }

    /// 太大的在这里报错，说清是哪一份；避免读取后再分配。
    fn write_part(&self, name: &str, what: &str, value: &Value) -> Result<(), Failure> {
        match write(&self.work_dir.join(name), value)? {
            size if size > MAX_INPUT => Err(Failure::new("engine_input_too_large", format!("{what} {} MB，超过引擎能读的上限（{} MB），请分页段排版", size / 1_000_000, MAX_INPUT / 1_000_000))),
            _ => Ok(()),
        }
    }

    /// 把引擎排的译文层叠到底稿上。
    fn lay_over(&self, run: &Run, printed: &[usize], positions: &BTreeMap<usize, usize>) -> Result<Document, Failure> {
        let over = Document::open(&run.overlay).map_err(broken)?;
        let count = over.page_ids().map_err(broken)?.len();
        if count != printed.len() {
            return Err(Failure::new("engine_output_invalid", format!("rpr_fit 叠加层页数 {count} 与输入页数 {} 不一致", printed.len())));
        }
        let mut document = match self.mode {
            "overlay" => self.base.clone(),
            _ => self.base.select_pages(&self.pages.iter().map(|page| page.index).collect::<Vec<_>>()).map_err(broken)?,
        };
        let targets: Vec<usize> = printed.iter().map(|page| positions[page]).collect();
        overlay(&mut document, &over, &targets).map_err(broken)?;
        Ok(document)
    }

    /// 交给引擎的每一块在译文 PDF 的哪里，顺序和译文块一样。
    fn placed(&self, positions: &BTreeMap<usize, usize>) -> Result<Vec<Placed>, Failure> {
        let mut placed = Vec::new();
        for page in self.pages {
            for (item, text) in page.items.iter().zip(&page.texts) {
                let bbox = measure::Item::of(item).map_err(broken)?.bbox;
                placed.push(Placed { id: measure::id(item).map_err(broken)?, page: positions[&page.index], bbox, text: text.text.clone() });
            }
        }
        Ok(placed)
    }
}

fn names(reasons: &Reasons) -> Value {
    reasons.names().into_iter().map(Value::from).collect()
}

fn check(document: &Document, placed: &[Placed], run: &Run) -> Result<BTreeMap<String, Reasons>, Failure> {
    let failed: Vec<&str> = run.report["math"]["failed"].as_array().unwrap_or_default().iter().filter_map(|formula| formula["tex"].as_str()).collect();
    formulas::failed(document, placed, &failed).map_err(broken)
}

/// 这些块不排了，留着原文。和它们接成一段的别的块改排各自切好的那份，不然引擎会把整段（连同坏公式）重新铺进来。
fn keep_source(translations: &mut [Object], failed: &BTreeMap<String, Reasons>) {
    let is_failed = |item: &Object| item.get("item_id").and_then(Value::as_str).is_some_and(|id| failed.contains_key(id));
    let group = |item: &Object| Some(item.get("flow")?["group"].as_str()?.to_owned());
    let cut: BTreeSet<String> = translations.iter().filter(|item| is_failed(item)).filter_map(group).collect();
    for item in translations {
        if group(item).is_some_and(|group| cut.contains(&group)) {
            item.remove("flow");
        }
        if is_failed(item) {
            item.insert("translated_text", "");
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_engine_gets_only_the_pages_and_fields_it_reads() {
        let page = |index: i64| {
            object! {
                "page_index" => index, "width" => 600, "height" => 800, "metadata" => object! { "raw" => "很大" },
                "blocks" => Value::from(vec![object! {
                    "block_id" => "p001-b001", "type" => "text", "bbox" => Value::from(vec![Value::from(1); 4]), "text" => "a", "lines" => Value::from(Vec::<Value>::new()),
                    "metadata" => object! { COLUMN => "left", "raw" => "很大" }, "provenance" => "很大", "segments" => "很大"
                }])
            }
        };
        let ocr = object! { "derived" => "很大", "pages" => Value::from(vec![page(0), page(1), page(2)]) };
        let mut given = for_engine(&ocr, &[0, 2]);
        given.get_mut("pages").and_then(Value::as_array_mut).into_iter().flatten().for_each(drop_unread);
        let text = to_string(&given, &Style::utf8(None));
        assert!(!text.contains("很大"), "{text}");
        assert_eq!(given["pages"].as_array().unwrap().len(), 2);
        let block = &given["pages"][1]["blocks"][0];
        assert_eq!((block["text"].as_str(), block["metadata"][COLUMN].as_str()), (Some("a"), Some("left")));
    }
}
