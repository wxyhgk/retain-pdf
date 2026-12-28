//! 智谱 GLM-OCR。标签和 Paddle 是同一套，所以把每页的 `layout_details` 改成 Paddle 的样子，走 Paddle 的读法，
//! 最后把来源改回来。
//!
//! 和 Paddle 不一样的：文字带 Markdown 排版，先洗成纯文字；没有分组号，不出接续提示；图片块没有内容，按框起一个 Paddle 那样的
//! 图片名，好按坐标找回来。
use super::common::{document_record, sub_dict};
use super::paddle::{add_provider_info, captions, columns, page};
use super::Source;
use crate::py::{
    dict, float, greater, int, is_space, item, items_or_empty, len, less, or_empty, sort, squeeze, str, str_or_empty,
    strip, truthy, words, Py, Result,
};
use retainpdf_json::{array, object, Object, Value};
use retainpdf_regex::{regex, Flags};

pub(super) const NAME: &str = "glm_ocr";

pub(super) fn detect(payload: &Value) -> Result<bool> {
    Ok(payload["layout_details"].as_array().is_some() && payload["data_info"]["pages"].as_array().is_some())
}

/// 没有文字、要从原文裁图的块。
pub fn is_image(label: &str) -> bool {
    matches!(label, "image" | "chart" | "header_image" | "footer_image" | "seal")
}

fn is_heading(label: &str) -> bool {
    matches!(label, "doc_title" | "paragraph_title")
}

fn label(block: &Value) -> Result<String> {
    let native = block.field("native_label")?;
    let label = if truthy(native) { native } else { block.field("label")? };
    Ok(strip(&str_or_empty(label)).to_owned())
}

fn bbox(block: &Value) -> Value {
    let bbox = &block["bbox_2d"];
    if bbox.as_array().is_some_and(|items| items.len() == 4) {
        bbox.clone()
    } else {
        array![0, 0, 0, 0]
    }
}

/// 图片名里写着框，Paddle 那边按它把图片对回块。
pub fn image_key(label: &str, bbox: &Value) -> Result<String> {
    let mut key = format!("imgs/img_in_{label}_box");
    for side in bbox.as_array().unwrap_or_default() {
        let side = int(&Value::Float(float(side)?.round_ties_even()))?;
        key.push('_');
        key.push_str(&str(&side));
    }
    Ok(key + ".jpg")
}

/// 洗掉 GLM 加的排版：`<div>`、标题的 `#`、表格的属性。
fn clean_content(label: &str, content: &str) -> Result<String> {
    if is_image(label) {
        return Ok(String::new());
    }
    let mut text = regex!(r"</?div\b[^>]*>", Flags::IGNORECASE).sub("", content)?;
    if label == "table" {
        text = regex!(r"<table\b[^>]*>", Flags::IGNORECASE).sub("<table>", &text)?;
    }
    if is_heading(label) {
        text = regex!(r"^[ \t]*#{1,6}[ \t]+", Flags::MULTILINE).sub("", &text)?;
    }
    Ok(strip(&regex!(r"\n{3,}").sub("\n\n", &text)?).to_owned())
}

fn overlaps(a: &Value, b: &Value) -> Result<bool> {
    let side = |low: usize, high: usize| -> Result<bool> {
        let end = if less(&b[high], &a[high])? { &b[high] } else { &a[high] };
        let start = if greater(&b[low], &a[low])? { &b[low] } else { &a[low] };
        greater(end, start)
    };
    Ok(side(0, 2)? && side(1, 3)?)
}

/// 去掉开头 `count` 个词和后面的空白；没有更多的词就原样。
fn skip_words(text: &str, count: usize) -> &str {
    if words(text).nth(count).is_none() {
        return text;
    }
    let mut rest = text.trim_start_matches(is_space);
    for _ in 0..count {
        rest = rest.trim_start_matches(|char| !is_space(char)).trim_start_matches(is_space);
    }
    rest
}

/// GLM 偶尔把标题单独出一块，又算进压着它的正文开头：去掉正文里的那份。
fn drop_repeated_headings(blocks: &mut [Value]) -> Result<()> {
    let of = |block: &Value| (block["block_label"].as_str().unwrap_or_default().to_owned(), block["block_bbox"].clone());
    let mut headings = Vec::new();
    for block in blocks.iter() {
        let (label, bbox) = of(block);
        let title = squeeze(block["block_content"].as_str().unwrap_or_default());
        if is_heading(&label) && !title.is_empty() {
            headings.push((title, bbox));
        }
    }
    for block in blocks {
        let (label, bbox) = of(block);
        if !matches!(label.as_str(), "text" | "abstract") {
            continue;
        }
        let text = block["block_content"].as_str().unwrap_or_default().to_owned();
        let squeezed = squeeze(&text);
        for (title, heading_bbox) in &headings {
            if overlaps(heading_bbox, &bbox)? && squeezed.starts_with(title.as_str()) {
                block.set("block_content", skip_words(&text, words(title).count()))?;
                break;
            }
        }
    }
    Ok(())
}

/// 按 `index` 排好的块，和各自在 `layout_details` 里的下标。没有 `index` 的放最后。
fn sorted_blocks(page_blocks: &[Value]) -> Result<Vec<(usize, &Value)>> {
    let blocks = page_blocks.iter().enumerate().filter(|(_, block)| block.as_object().is_some());
    let mut keyed: Vec<_> = blocks
        .map(|(at, block)| {
            let index = &block["index"];
            let order = if truthy(index) { index.clone() } else { Value::Int(0) };
            (array![index.is_null(), order], (at, block))
        })
        .collect();
    sort(&mut keyed, |a, b| less(&a.0, &b.0))?;
    Ok(keyed.into_iter().map(|(_, block)| block).collect())
}

/// 一页改成 Paddle 的 `layoutParsingResults[i]`。
fn paddle_page(blocks: &[(usize, &Value)], page_meta: &Value, images: &Object, page_index: usize) -> Result<Value> {
    let mut page_images = Object::new();
    for (_, block) in blocks {
        let label = label(block)?;
        if is_image(&label) {
            let key = image_key(&label, &bbox(block))?;
            let uri = images.get(&format!("page-{}/{key}", page_index + 1)).map(str_or_empty).unwrap_or_default();
            page_images.insert(key, &*uri);
        }
    }
    let mut parsing = Vec::with_capacity(blocks.len());
    for (position, (_, block)) in blocks.iter().enumerate() {
        let label = label(block)?;
        parsing.push(object! {
            "block_bbox" => bbox(block),
            "block_content" => clean_content(&label, &block.text("content")?)?,
            "block_label" => label,
            "block_id" => block.get("index").cloned().unwrap_or_else(|| position.into()),
            "block_order" => position + 1,
        });
    }
    drop_repeated_headings(&mut parsing)?;
    let side = |key: &str| page_meta.get(key).cloned().unwrap_or(Value::Int(0));
    Ok(object! {
        "prunedResult" => object! {
            "width" => side("width"),
            "height" => side("height"),
            "parsing_res_list" => parsing,
        },
        "markdown" => object! { "images" => page_images },
    })
}

pub(super) fn build(source: Source) -> Result<Value> {
    let payload = source.payload;
    let details = payload.field("layout_details")?;
    let pages_meta = payload.child("data_info")?.child("pages")?;
    let images = dict(payload.field("_images")?)?;
    let empty = Value::from(Object::new());
    let mut pages = Vec::new();
    for (page_index, page_blocks) in items_or_empty(details)?.iter().enumerate() {
        let meta = if page_index < len(pages_meta)? { item(pages_meta, page_index)? } else { Value::Null };
        let meta = if meta.as_object().is_some() { &meta } else { &empty };
        let blocks = sorted_blocks(page_blocks.as_array().unwrap_or_default())?;
        let paddle_page = paddle_page(&blocks, meta, &images, page_index)?;
        let mut page = page::read(or_empty(&paddle_page), page_index, meta, &Value::Null)?;
        let records = page.get_mut("blocks").and_then(Value::as_array_mut).into_iter().flatten();
        for (record, (at, _)) in records.zip(blocks) {
            for key in ["source", "provenance"] {
                let origin = sub_dict(record, key)?;
                origin.insert("provider", NAME);
                origin.insert("raw_path", format!("/layout_details/{page_index}/{at}"));
            }
        }
        pages.push(page);
    }
    captions::attach_adjacent(&mut pages)?;
    let signals = columns::summarize(&pages, NAME)?;
    let model = payload.text("model")?;
    let provider_version = if source.provider_version.is_empty() { &*model } else { source.provider_version };
    let notes = "Adapted from GLM-OCR layout_parsing layout_details (via the PaddleOCR-VL block reader).";
    let source = Source { provider_version, ..source };
    let mut document = document_record(&source, NAME, "source_json", pages, notes);
    add_provider_info(&mut document, payload, signals, "data_info")?;
    Ok(document)
}
