//! 每页的记录换成 agent 的 `PageInput`。
use retainpdf_blocks::Block;
use retainpdf_json::{Object, Value};
use retainpdf_pdf::Document;
use retainpdf_py::unicode::is_alpha;
use retainpdf_py::{float, int, is_digits, squeeze, strip, truthy, Py, Result};
use retainpdf_regex::{regex, Flags, Match};
use retainpdf_translation_agent::{escape_currency, BlockInput, Group, PageInput};
use retainpdf_translation_core::item::{fixed_translation, is_group_unit_id};
use retainpdf_translation_core::payload::formulas_between;
use retainpdf_translation_core::Pages;
use std::collections::{BTreeMap, HashMap, HashSet};

/// 块号 → 换掉的角标：编号 → 原来的公式写法。
pub type Marks = HashMap<String, HashMap<String, String>>;

pub fn should_translate(item: &Value) -> Result<bool> {
    Ok(item.find("should_translate")?.is_none_or(truthy))
}

/// 这一块自己的原文。接续组的每块也只要自己那截，怎么合、怎么切归 agent。
pub fn block_source(item: &Value) -> Result<String> {
    let own = item.text("protected_source_text")?;
    let text = if own.is_empty() { item.text("source_text")? } else { own };
    Ok(strip(&text).to_owned())
}

pub fn is_heading(item: &Value) -> Result<bool> {
    Ok(matches!(&*Block::of(item)?.sub_type()?, "title" | "heading"))
}

fn block_class(item: &Value) -> Result<&'static str> {
    let mut sub_type = Block::of(item)?.sub_type()?;
    if sub_type.is_empty() {
        sub_type = item.text("block_type")?.into_owned();
    }
    Ok(match strip(&sub_type) {
        "body" | "text" => "paragraph",
        "display_formula" => "display_formula",
        "formula_number" => "formula_number",
        "header" => "running_header",
        "footer" => "running_footer",
        "page_number" => "page_number",
        "heading" | "title" => "section_heading",
        "image_body" => "figure",
        "figure_caption" => "figure_caption",
        "table_caption" => "table_caption",
        "image_footnote" | "table_footnote" => "float_note",
        "table_html" => "table",
        "footnote" => "footnote",
        "reference" => "reference_entry",
        "list_item" => "list_item",
        "abstract" => "abstract",
        "code" => "code_block",
        "algorithm" => "algorithm",
        _ => "unknown",
    })
}

/// 按编号有几段算：`2.1` 是 2；没编号的是 3。
fn heading_level(item: &Value, source: &str) -> Result<i64> {
    if Block::of(item)?.sub_type()? == "title" {
        return Ok(1);
    }
    let number = regex!(r"^\s*(\d+(?:\.\d+)*)\s+\S").match_(source)?;
    Ok(number.and_then(|found| found.group(1)).map_or(3, |number| (number.matches('.').count() as i64 + 1).min(6)))
}

/// 页码 → 宽、高。
fn page_sizes(document: &Value) -> Result<HashMap<i64, [f64; 2]>> {
    let mut sizes = HashMap::new();
    for (position, page) in document.children("pages")?.iter().enumerate() {
        if page.as_object().is_none() {
            continue;
        }
        let index = page.field("page_index")?;
        let index = if index.is_null() { Some(position as i64) } else { int(index)?.as_i64() };
        let size = ["width", "height"].map(|key| page[key].as_f64().filter(|side| *side > 0.0));
        if let (Some(index), [Some(width), Some(height)]) = (index, size) {
            sizes.insert(index, [width, height]);
        }
    }
    Ok(sizes)
}

/// 大概在版面哪里，如 `第 170 页，左栏上部`。
fn place(item: &Value, size: Option<&[f64; 2]>, label: &str) -> Result<String> {
    let bbox = item.children("bbox")?;
    let (Some([width, height]), [x0, y0, x1, y1]) = (size, &*bbox) else { return Ok(format!("第 {label} 页")) };
    let (x0, y0, x1, y1) = (float(x0)?, float(y0)?, float(x1)?, float(y1)?);
    let column = if x1 < width * 0.1 || x0 > width * 0.9 {
        "页边"
    } else if x1 - x0 > width * 0.55 {
        "通栏"
    } else if (x0 + x1) / 2.0 < width / 2.0 {
        "左栏"
    } else {
        "右栏"
    };
    let middle = (y0 + y1) / 2.0;
    let row = if middle < height / 3.0 {
        "上部"
    } else if middle < height * 2.0 / 3.0 {
        "中部"
    } else {
        "下部"
    };
    Ok(format!("第 {label} 页，{column}{row}"))
}

/// 交给 agent 的原文，和换掉的角标。
///
/// OCR 把引用角标写成公式 `$ ^{48-50} $`，换成脚注标记 `{{fn:48-50}}`：受保护，丢了查得出。只认正整数、列表、范围；
/// 负数是单位的指数，紧跟在数字、单位后面的是乘方，都留着当公式。
pub fn agent_text(source: &str, class: &str) -> Result<(String, HashMap<String, String>)> {
    let text = escape_currency(source);
    let mut marks = HashMap::new();
    if matches!(class, "display_formula" | "formula_number") {
        return Ok((text, marks));
    }
    // OCR 有时在多位数中间加空格，`$ ^{1 1} $` 是 11
    let citation = regex!(r"\$\s*\^\s*\{\s*([1-9](?: ?\d)*(?:\s*[,–-]\s*[1-9](?: ?\d)*)*)\s*\}\s*\$");
    let (mut out, mut last) = (String::new(), 0);
    for found in citation.finditer(&text) {
        let found = found?;
        let number = found.group(1).unwrap_or_default();
        if is_exponent(&text[..found.start()])? || is_nuclide(&text, &found, number)? {
            continue;
        }
        let number: String = number.chars().filter(|char| !char.is_whitespace()).collect();
        out += &text[last..found.start()];
        out += &format!("{{{{fn:{number}}}}}");
        last = found.end();
        marks.entry(number).or_insert_with(|| found.as_str().to_owned());
    }
    out += &text[last..];
    Ok((out, marks))
}

/// 前面是数字、单位：`10 $ ^{5} $`、`mm $ ^{3} $`。
fn is_exponent(before: &str) -> Result<bool> {
    let near = before.char_indices().rev().nth(7).map_or(before, |(at, _)| &before[at..]);
    let unit = regex!(
        r"(?:\d|(?<![A-Za-z])(?:[kcmnpµμ]?m|[mµμ]?L|[mµμk]?g|mol|[mµμn]?M|s|min|h|Hz|Pa|cm|nm|K|°C|Å))\s*\$?\s*$"
    );
    Ok(unit.search(near)?.is_some())
}

/// 上标写在后面那个符号的左上角：核素 `$ ^{21} $ Sc`、光谱项 `$ ^{2} $ S`。符号同时是常用词的（In、He、As……），
/// 前面是字母才认。认错了只是少一道保护，照样是上标公式。
fn is_nuclide(text: &str, found: &Match, number: &str) -> Result<bool> {
    let symbol = regex!(concat!(
        r"\s?(?:(?P<word>He|In|As|At|No|Be|Am|I)|A[cglru]|B[aehikr]?|C[adelorsu]?|D[by]?|E[rsu]|F[er]?|G[ade]?|H[fgo]?|Ir|K[r]?|",
        r"L[airu]|M[dgnot]|N[abdeip]?|O[s]?|P[abdmortu]?|R[abefhnu]|S[bceimnr]?|T[abcehilm]|U|V|W|Xe|Y[b]?|Z[nr])(?![A-Za-z])"
    ));
    let before = text[..found.start()].trim_end().chars().next_back();
    let is_after_sentence = before.is_some_and(|char| ".!?;:)]”’\"".contains(char));
    let Some(after) = symbol.match_at(text, found.end())? else { return Ok(false) };
    if is_after_sentence || !is_digits(&number.replace(' ', "")) {
        return Ok(false);
    }
    Ok(after.name("word").is_none() || before.is_some_and(is_alpha))
}

/// 页按页序。接续组的块都放在组头那一页。
pub fn build_pages(book: &Pages, document: &Value, title: &str) -> Result<(Vec<PageInput>, Marks)> {
    let sizes = page_sizes(document)?;
    let mut labels = BTreeMap::new();
    for (page, items) in book {
        let mut label = (page + 1).to_string();
        for item in items {
            let source = block_source(item)?;
            if !source.is_empty() && Block::of(item)?.sub_type()? == "page_number" {
                label = source;
                break;
            }
        }
        labels.insert(*page, label);
    }

    let items: Vec<(i64, &Value)> = book.iter().flat_map(|(page, items)| items.iter().map(|item| (*page, item))).collect();
    let mut places = HashMap::new();
    for (at, (_, item)) in items.iter().enumerate() {
        places.insert(item.text("item_id")?.into_owned(), at);
    }
    let flat: Vec<&Value> = items.iter().map(|(_, item)| *item).collect();
    // 块号 → （属于哪组，组头在哪一页，前面夹着的公式）
    let mut grouped = HashMap::new();
    let mut seen = HashSet::new();
    for item in &flat {
        let id = item.text("translation_unit_id")?;
        if !is_group_unit_id(&id) || !seen.insert(id.clone()) {
            continue;
        }
        // 只算要翻的，两块以上才算组
        let mut members = Vec::new();
        for member in item.children("translation_unit_member_ids")?.iter() {
            let Some(at) = member.as_str().and_then(|id| places.get(id)) else { continue };
            if should_translate(flat[*at])? {
                members.push(*at);
            }
        }
        if members.len() < 2 {
            continue;
        }
        let formulas = formulas_between(&flat, &members)?;
        for (index, (at, formula)) in members.iter().zip(formulas).enumerate() {
            let group = Group { id: id.clone().into_owned(), index: index as i64 + 1, of: members.len() as i64 };
            grouped.insert(*at, (group, items[members[0]].0, formula));
        }
    }

    let mut marks = Marks::new();
    let mut blocks: BTreeMap<i64, Vec<BlockInput>> = book.keys().map(|page| (*page, Vec::new())).collect();
    for (at, (page, item)) in items.iter().enumerate() {
        let id = item.text("item_id")?.into_owned();
        let (source, class) = (block_source(item)?, block_class(item)?);
        let (text, own_marks) = agent_text(&source, class)?;
        if !own_marks.is_empty() {
            marks.insert(id.clone(), own_marks);
        }
        let mut attributes = Object::new();
        if class == "section_heading" {
            attributes.insert("level", heading_level(item, &source)?);
        }
        let (group, home, formula_before) = match grouped.remove(&at) {
            Some((group, home, formula)) => (Some(group), home, formula),
            None => (None, *page, String::new()),
        };
        // 组里的整段翻，不用单块的定译
        let fixed = if group.is_none() { fixed_translation(item)? } else { String::new() };
        blocks.entry(home).or_default().push(BlockInput {
            id,
            class: class.into(),
            translate: should_translate(item)? && !text.is_empty(),
            text,
            place: place(item, sizes.get(page), &labels[page])?,
            group,
            attributes,
            formula_before,
            fixed_translation: Some(fixed).filter(|text| !text.is_empty()),
            ..Default::default()
        });
    }

    let info: Object = [("title", title), ("source_lang", "en"), ("target_lang", "zh-CN")].into_iter().collect();
    let (mut pages, mut section, mut chapter) = (Vec::new(), Vec::new(), String::new());
    for (page, blocks) in blocks {
        let level = |block: &BlockInput| block.attributes.get("level").and_then(Value::as_i64).filter(|_| block.translate);
        let headings: Vec<_> = blocks.iter().filter_map(|block| Some((level(block)?, block.id.clone(), block.text.clone()))).collect();
        if let Some((_, id, _)) = headings.iter().find(|(level, ..)| *level == 1) {
            chapter = id.clone();
        }
        pages.push(PageInput {
            label: labels[&page].clone(),
            blocks,
            section_path: section.clone(),
            document: info.clone(),
            chapter: chapter.clone(),
            ..Default::default()
        });
        for (level, _, text) in headings {
            section.truncate(level as usize - 1);
            section.push(text);
        }
    }
    Ok((pages, marks))
}

/// 书名：PDF 元数据里的，不像样（文件名、排版软件写的、纯数字）就用头一个标题块。封面是图的书，头一个标题块是第一章的。
pub fn document_title(book: &Pages, pdf: Option<&Document>) -> Result<String> {
    let title = squeeze(&pdf.map(Document::title).unwrap_or_default());
    let junk = regex!(
        r"^(untitled|microsoft word|microsoft powerpoint|document\d*|book\d*|layout \d+)\b|\.(pdf|docx?|indd|tex|qxd|ps)$",
        Flags::IGNORECASE
    );
    if title.chars().count() >= 3 && !is_digits(&title) && junk.search(&title)?.is_none() {
        return Ok(title);
    }
    for item in book.values().flatten() {
        let source = block_source(item)?;
        if !source.is_empty() && Block::of(item)?.sub_type()? == "title" {
            return Ok(source);
        }
    }
    Ok(String::new())
}
