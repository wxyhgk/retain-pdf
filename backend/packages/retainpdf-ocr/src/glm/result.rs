//! 各片拼成一份同样形状的原始结果，裁图，写 `md/full.md`。
use super::api::MODEL;
use super::chunks::rounded;
use super::repair::split_cross_column_blocks;
use super::{label, side};
use crate::{runtime, Job, Result};
use retainpdf_image::jpeg;
use retainpdf_json::{object, Object, Value};
use retainpdf_normalize::passes::pdf::Pdf;
use retainpdf_normalize::providers::{glm_ocr_image_key, is_glm_ocr_image};
use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_py::{float, is_int, str, str_or_empty, strip, truthy};
use retainpdf_regex::{regex, Match};
use retainpdf_stage_base::Error;

/// 裁图每英寸 200 点。
pub const CROP_SCALE: f64 = 200.0 / 72.0;

/// 图片占位 `![](page=0,bbox=[1, 2, 3, 4])`。
fn sub_placeholders(text: &str, mut replace: impl FnMut(&Match) -> Result<String>) -> Result<String> {
    let placeholder = regex!(
        r"!\[[^\]]*\]\(page=(\d+),bbox=\[\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\]\)"
    );
    let mut failed = None;
    let text = placeholder.sub_with(text, 0, |found| {
        replace(found).unwrap_or_else(|error| {
            failed.get_or_insert(error);
            String::new()
        })
    });
    match failed {
        Some(error) => Err(error),
        None => Ok(text.map_err(|error| runtime(error.to_string()))?),
    }
}

fn numbers(found: &Match) -> Result<[f64; 4]> {
    let mut out = [0.0; 4];
    for (at, out) in out.iter_mut().enumerate() {
        *out = float(&found.group(at + 2).unwrap_or_default().into())?;
    }
    Ok(out)
}

fn page_of(found: &Match) -> usize {
    let page = retainpdf_py::int(&found.group(1).unwrap_or_default().into()).ok();
    page.and_then(|page| page.as_i64()).and_then(|page| page.try_into().ok()).unwrap_or(usize::MAX)
}

/// 单页结果里的占位换成片里的页号，框也换过。
pub fn shift_placeholders(text: &str, page: usize, place: impl Fn([f64; 4]) -> Result<[f64; 4]>) -> Result<String> {
    sub_placeholders(text, |found| {
        let bbox = place(numbers(found)?)?.into_iter().map(|side| Ok(str(&rounded(side)?).into_owned()));
        Ok(format!("![](page={page},bbox=[{}])", bbox.collect::<Result<Vec<_>>>()?.join(", ")))
    })
}

/// 用量里的整数加到一起。
pub fn sum_usage(total: &mut Object, usage: &Value) {
    for (key, value) in usage.as_object().into_iter().flat_map(Object::iter) {
        if is_int(value) {
            let number = |value: &Value| value.as_i64().or(value.as_bool().map(i64::from)).unwrap_or(0);
            let sum = total.get(key).map_or(0, number) + number(value);
            total.insert(key, sum);
        }
    }
}

/// 从头连着做完的片。
pub struct Merged {
    chunk_pages: usize,
    model: Value,
    chunks: Vec<Value>,
    pub layouts: Vec<Value>,
    metas: Vec<Value>,
    markdown: String,
    pub usage: Object,
    pub fallbacks: Vec<Value>,
    splits: Vec<Value>,
    /// `page-<页>/<键>` → 相对 `md/` 的路径。
    pub images: Object,
    /// 前面这么多页已经裁过图。
    cropped: usize,
}

impl Merged {
    pub fn new(chunk_pages: usize) -> Self {
        Self {
            chunk_pages,
            model: MODEL.into(),
            chunks: Vec::new(),
            layouts: Vec::new(),
            metas: Vec::new(),
            markdown: String::new(),
            usage: Object::new(),
            fallbacks: Vec::new(),
            splits: Vec::new(),
            images: Object::new(),
            cropped: 0,
        }
    }

    pub fn extend(&mut self, chunks: Vec<Value>) -> Result<()> {
        let list = |value: &Value| value.as_array().unwrap_or_default().to_vec();
        for chunk in chunks {
            let offset = self.chunks.len() * self.chunk_pages;
            if self.chunks.is_empty() && truthy(&chunk["model"]) {
                self.model = chunk["model"].clone();
            }
            let layouts = list(&chunk["layout_details"]);
            let id = ["request_id", "id"].into_iter().map(|key| &chunk[key]).find(|id| truthy(id));
            let usage = if truthy(&chunk["usage"]) { chunk["usage"].clone() } else { object! {} };
            sum_usage(&mut self.usage, &usage);
            self.chunks.push(object! {
                "start_page" => offset + 1,
                "end_page" => offset + layouts.len(),
                "request_id" => id.cloned().unwrap_or_else(|| "".into()),
                "usage" => usage,
            });
            self.layouts.extend(layouts);
            self.metas.extend(list(&chunk["data_info"]["pages"]));
            self.fallbacks.extend(list(&chunk["_page_fallbacks"]));
            let markdown = sub_placeholders(&str_or_empty(&chunk["md_results"]), |found| {
                let page = found.group(1).unwrap_or_default();
                let shifted = format!("page={},", page_of(found).saturating_add(offset));
                Ok(found.as_str().replacen(&format!("page={page},"), &shifted, 1))
            })?;
            if !strip(&markdown).is_empty() {
                if !self.markdown.is_empty() {
                    self.markdown.push_str("\n\n");
                }
                self.markdown.push_str(&markdown);
            }
        }
        Ok(())
    }

    /// 拆开横跨两栏的块，裁新到的页的图。
    pub fn repair(&mut self, job: &Job, pdf: &SourcePdf) -> Result<()> {
        self.splits = split_cross_column_blocks(job, &mut self.layouts, &self.metas, pdf)?;
        self.crop(job, pdf)
    }

    pub fn payload(&self) -> Value {
        let mut meta = object! {
            "chunks" => self.chunks.clone(),
            "chunk_pages" => self.chunk_pages,
            "page_fallbacks" => self.fallbacks.clone(),
        };
        if let (false, Some(meta)) = (self.splits.is_empty(), meta.as_object_mut()) {
            meta.insert("cross_column_splits", self.splits.clone());
        }
        object! {
            "model" => self.model.clone(),
            "data_info" => object! { "num_pages" => self.metas.len(), "pages" => self.metas.clone() },
            "layout_details" => self.layouts.clone(),
            "md_results" => self.markdown.as_str(),
            "usage" => self.usage.clone(),
            "_meta" => meta,
            "_images" => self.images.clone(),
        }
    }

    fn crop(&mut self, job: &Job, pdf: &SourcePdf) -> Result<()> {
        let mut skipped = 0;
        for at in self.cropped..self.layouts.len().min(self.metas.len()).min(pdf.page_count()) {
            let [width, height] = [side(&self.metas[at], "width")?, side(&self.metas[at], "height")?];
            let size = pdf.page_size(at)?;
            for block in self.layouts[at].as_array().unwrap_or_default() {
                let label = label(block);
                if !is_glm_ocr_image(&label) {
                    continue;
                }
                let bbox = &block["bbox_2d"];
                let Some([x1, y1, x2, y2]) = clamp(bbox, width, height)? else {
                    skipped += 1;
                    continue;
                };
                let relative = format!("page-{}/{}", at + 1, glm_ocr_image_key(&label, bbox)?);
                let target = job.dirs.images().join(&relative);
                let clip = [x1 / width * size[0], y1 / height * size[1], x2 / width * size[0], y2 / height * size[1]];
                let image = pdf.render(at, CROP_SCALE, Some(clip))?;
                let picture = jpeg::encode(&image, 95, false).map_err(|error| runtime(error.to_string()))?;
                if let Some(dir) = target.parent() {
                    std::fs::create_dir_all(dir).map_err(|error| Error::os(&error, dir))?;
                }
                std::fs::write(&target, picture).map_err(|error| Error::os(&error, &target))?;
                self.images.insert(relative.as_str(), format!("images/{relative}"));
            }
        }
        self.cropped = self.layouts.len();
        if skipped > 0 {
            job.log.say(&format!("glm-ocr: skipped {skipped} image blocks with empty bbox"));
        }
        Ok(())
    }

    /// GLM 自己的整份 Markdown，占位换成裁好的图；没有内容就不写。
    pub fn write_markdown(&self, job: &Job) -> Result<()> {
        if strip(&self.markdown).is_empty() {
            return Ok(());
        }
        let text = sub_placeholders(&self.markdown, |found| {
            let page = page_of(found);
            let wanted = numbers(found)?.map(f64::round_ties_even);
            for block in self.layouts.get(page).and_then(Value::as_array).unwrap_or_default() {
                let (label, bbox) = (label(block), &block["bbox_2d"]);
                if !is_glm_ocr_image(&label) || bbox.as_array().map(<[_]>::len) != Some(4) {
                    continue;
                }
                if super::bbox(block)?.map(f64::round_ties_even) == wanted {
                    let key = format!("page-{}/{}", page + 1, glm_ocr_image_key(&label, bbox)?);
                    if let Some(path) = self.images.get(&key) {
                        return Ok(format!("![]({})", str(path)));
                    }
                }
            }
            Ok(found.as_str().to_owned())
        })?;
        let path = job.dirs.markdown();
        if let Some(dir) = path.parent() {
            std::fs::create_dir_all(dir).map_err(|error| Error::os(&error, dir))?;
        }
        Ok(std::fs::write(&path, format!("{}\n", strip(&text))).map_err(|error| Error::os(&error, &path))?)
    }
}

/// 夹回页里；空的框返回 `None`。
fn clamp(bbox: &Value, width: f64, height: f64) -> Result<Option<[f64; 4]>> {
    let Some([x1, y1, x2, y2]) = bbox.as_array().filter(|_| width > 0.0 && height > 0.0) else { return Ok(None) };
    let x = |value: &Value| Ok::<_, Error>(float(value)?.min(width).max(0.0));
    let y = |value: &Value| Ok::<_, Error>(float(value)?.min(height).max(0.0));
    let [x1, y1, x2, y2] = [x(x1)?, y(y1)?, x(x2)?, y(y2)?];
    Ok((x2 > x1 && y2 > y1).then_some([x1, y1, x2, y2]))
}
