//! 查出处（2026-11-30）：AI 回答里的 `[[p012-b0003#2]]` → 这几句的原文、在页上的框、整段译文。
//! 句号按 [`super::sentences`] 切，和控制树读书时标的 `⟨n⟩` 是同一套。
//! 方案 docs/ops/planning/reader-ask/20261130-回答精确到句的出处.md。

use std::collections::HashSet;
use std::path::Path;

use retainpdf_api_base::error::AppError;
use retainpdf_core::models::domain::JobSnapshot;

use super::reader_regions::{load_block_lines, load_reader_regions_view, BlockLines};
use super::sentences::{split_sentences, SENTENCES_VERSION};
use crate::views::{ReaderCitationView, ReaderCitationsView, ReaderRegionItemView, ReaderSentencesView};

/// 一次最多查几个。
pub const MAX_CITATIONS: usize = 50;
/// 行框超出块框多少点就不信它（老任务的行框可能是服务商的像素）。
const BOX_TOLERANCE: f64 = 6.0;

/// `p012-b0003`、`p012-b0003#2`、`p012-b0003#2-4`。句号从 1 起。
#[derive(Debug, Clone, PartialEq, Eq)]
pub(crate) struct CitationRef {
    pub item_id: String,
    pub sentences: Option<(usize, usize)>,
}

pub(crate) fn parse_ref(raw: &str) -> Option<CitationRef> {
    let raw = raw.trim().trim_start_matches("[[").trim_end_matches("]]").trim();
    let (item_id, tail) = match raw.split_once('#') {
        Some((item_id, tail)) => (item_id.trim(), Some(tail.trim())),
        None => (raw, None),
    };
    if item_id.is_empty() || item_id.len() > 200 || !item_id.chars().all(|ch| ch.is_ascii_alphanumeric() || matches!(ch, '-' | '_' | '.' | ':')) {
        return None;
    }
    let sentences = match tail {
        None => None,
        Some(tail) => {
            let (from, to) = match tail.split_once('-') {
                Some((from, to)) => (from.trim().parse().ok()?, to.trim().parse().ok()?),
                None => {
                    let only: usize = tail.parse().ok()?;
                    (only, only)
                }
            };
            if from == 0 || to < from {
                return None;
            }
            Some((from, to))
        }
    };
    Some(CitationRef { item_id: item_id.to_string(), sentences })
}

/// 字符下标 → UTF-16 下标（JS 字符串）。
fn utf16_offset(chars: &[char], index: usize) -> usize {
    chars[..index].iter().map(|ch| ch.len_utf16()).sum()
}

fn strip(text: &str) -> &str {
    text.trim_matches(|ch: char| ch.is_whitespace() || ('\u{1c}'..='\u{1f}').contains(&ch))
}

/// 原文：和控制树读书时一样，取 `source.text` 去掉首尾空白。
fn source_of(item: &ReaderRegionItemView) -> String {
    strip(item.source.text.as_deref().unwrap_or("")).to_string()
}

/// 译文：跨块段落有本块那份就用本块的，否则整段。
fn translated_of(item: &ReaderRegionItemView) -> String {
    let own = item.translated_block_text.as_deref().map(strip).unwrap_or("");
    if !own.is_empty() {
        return own.to_string();
    }
    strip(item.translated.text.as_deref().unwrap_or("")).to_string()
}

fn within(inner: &[f64], outer: &[f64]) -> bool {
    inner.len() >= 4
        && outer.len() >= 4
        && inner[0] >= outer[0] - BOX_TOLERANCE
        && inner[1] >= outer[1] - BOX_TOLERANCE
        && inner[2] <= outer[2] + BOX_TOLERANCE
        && inner[3] <= outer[3] + BOX_TOLERANCE
}

/// 这几句（原文字符范围 `[a, b)`）盖到的行框。行的字（去掉空白）连起来要和原文（去掉空白）一样才用，
/// 否则整块。一行只占一截的按字数比例截横向，精度记 `line_estimate`。
fn sentence_boxes(source: &[char], range: (usize, usize), lines: Option<&BlockLines>, block_bbox: &[f64]) -> (Vec<Vec<f64>>, &'static str) {
    let whole = || (vec![block_bbox.to_vec()], "block");
    let Some(lines) = lines.filter(|lines| !lines.lines.is_empty()) else { return whole() };
    if !lines.lines.iter().all(|(line_box, _)| within(line_box, &lines.bbox)) {
        return whole();
    }
    let solid = |text: &[char]| text.iter().filter(|ch| !ch.is_whitespace()).count();
    let line_texts: Vec<Vec<char>> = lines.lines.iter().map(|(_, text)| text.chars().filter(|ch| !ch.is_whitespace()).collect()).collect();
    let joined: Vec<char> = line_texts.iter().flatten().copied().collect();
    let source_solid: Vec<char> = source.iter().copied().filter(|ch| !ch.is_whitespace()).collect();
    if joined != source_solid {
        return whole();
    }
    let (from, to) = (solid(&source[..range.0]), solid(&source[..range.1]));
    let mut boxes = Vec::new();
    let mut estimated = false;
    let mut start = 0;
    for ((line_box, _), text) in lines.lines.iter().zip(&line_texts) {
        let end = start + text.len();
        let (a, b) = (from.max(start), to.min(end));
        if a < b && !text.is_empty() {
            let mut piece = line_box.clone();
            if a > start || b < end {
                estimated = true;
                let width = line_box[2] - line_box[0];
                piece[0] = line_box[0] + width * (a - start) as f64 / text.len() as f64;
                piece[2] = line_box[0] + width * (b - start) as f64 / text.len() as f64;
            }
            boxes.push(piece);
        }
        start = end;
    }
    if boxes.is_empty() {
        return whole();
    }
    (boxes, if estimated { "line_estimate" } else { "line" })
}

fn not_found(reference: &str) -> ReaderCitationView {
    ReaderCitationView {
        reference: reference.to_string(),
        found: false,
        item_id: None,
        sentences: None,
        sentence_count: None,
        page: None,
        block_bbox: None,
        sentence_boxes: None,
        box_precision: None,
        source_text: None,
        source_range: None,
        sentence_text: None,
        translated_text: None,
        translated_range: None,
        translated_page: None,
    }
}

fn resolve(reference: &str, item: &ReaderRegionItemView, wanted: Option<(usize, usize)>, lines: Option<&BlockLines>) -> ReaderCitationView {
    let source = source_of(item);
    let chars: Vec<char> = source.chars().collect();
    let spans = split_sentences(&source);
    let count = spans.len().max(1);
    let (from, to) = wanted.unwrap_or((1, count));
    if to > count {
        return not_found(reference);
    }
    // 没有字的块（图、空块）：整块
    let range = if spans.is_empty() { (0, chars.len()) } else { (spans[from - 1].0, spans[to - 1].1) };
    let (boxes, precision) = sentence_boxes(&chars, range, lines, &item.source.bbox);

    let translated = translated_of(item);
    let translated_range = if translated.is_empty() {
        None
    } else {
        let translated_chars: Vec<char> = translated.chars().collect();
        let translated_spans = split_sentences(&translated);
        if wanted.is_none() {
            Some([0, utf16_offset(&translated_chars, translated_chars.len())])
        } else if translated_spans.len() == spans.len() && !spans.is_empty() {
            let (a, b) = (translated_spans[from - 1].0, translated_spans[to - 1].1);
            Some([utf16_offset(&translated_chars, a), utf16_offset(&translated_chars, b)])
        } else {
            None
        }
    };
    ReaderCitationView {
        reference: reference.to_string(),
        found: true,
        item_id: Some(item.item_id.clone()),
        sentences: Some([from, to]),
        sentence_count: Some(count),
        page: Some(item.source.page),
        block_bbox: Some(item.source.bbox.clone()),
        sentence_boxes: Some(boxes),
        box_precision: Some(precision.to_string()),
        source_range: Some([utf16_offset(&chars, range.0), utf16_offset(&chars, range.1)]),
        sentence_text: Some(chars[range.0..range.1].iter().collect()),
        source_text: Some(source),
        translated_page: (!translated.is_empty()).then_some(item.translated.page),
        translated_text: (!translated.is_empty()).then_some(translated),
        translated_range,
    }
}

/// 每块原文的切句位置（两句以上的块），码点下标。
pub(crate) fn load_reader_sentences_view(data_root: &Path, job: &JobSnapshot) -> Result<ReaderSentencesView, AppError> {
    let regions = load_reader_regions_view(data_root, job)?;
    let items = regions
        .items
        .iter()
        .filter_map(|item| {
            let spans = split_sentences(&source_of(item));
            (spans.len() >= 2).then(|| (item.item_id.clone(), spans.into_iter().map(|(a, b)| [a, b]).collect()))
        })
        .collect();
    Ok(ReaderSentencesView { version: SENTENCES_VERSION.to_string(), items })
}

/// 查一批出处。`version` 不写是当前的；别的版本 400（现在只有 v1）。
pub(crate) fn load_reader_citations_view(
    data_root: &Path,
    job: &JobSnapshot,
    refs: &[String],
    version: Option<&str>,
) -> Result<ReaderCitationsView, AppError> {
    if let Some(version) = version.map(str::trim).filter(|version| !version.is_empty()) {
        if version != SENTENCES_VERSION {
            return Err(AppError::bad_request(format!("unknown citation version {version}; supported: {SENTENCES_VERSION}")));
        }
    }
    if refs.is_empty() {
        return Err(AppError::bad_request("refs must not be empty"));
    }
    if refs.len() > MAX_CITATIONS {
        return Err(AppError::bad_request(format!("at most {MAX_CITATIONS} refs per request")));
    }
    let regions = load_reader_regions_view(data_root, job)?;
    let parsed: Vec<Option<CitationRef>> = refs.iter().map(|raw| parse_ref(raw)).collect();
    let wanted: HashSet<String> = parsed.iter().flatten().map(|reference| reference.item_id.clone()).collect();
    let lines = load_block_lines(data_root, job, &wanted);
    let citations = refs
        .iter()
        .zip(parsed)
        .map(|(raw, parsed)| {
            let Some(parsed) = parsed else { return not_found(raw) };
            match regions.items.iter().find(|item| item.item_id == parsed.item_id) {
                Some(item) => resolve(raw, item, parsed.sentences, lines.get(&parsed.item_id)),
                None => not_found(raw),
            }
        })
        .collect();
    Ok(ReaderCitationsView { version: SENTENCES_VERSION.to_string(), citations })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::views::ReaderRegionBoxView;

    fn item(source: &str, translated: &str) -> ReaderRegionItemView {
        let region = |text: &str, page: i64| ReaderRegionBoxView {
            page,
            bbox: vec![100.0, 100.0, 300.0, 140.0],
            unit: "pdf_point".into(),
            origin: "top_left".into(),
            text: Some(text.into()),
        };
        ReaderRegionItemView {
            item_id: "p001-b0002".into(),
            source: region(source, 1),
            translated: region(translated, 2),
            markdown: None,
            region_type: "text".into(),
            status: "translated".into(),
            asset_ids: vec![],
            asset_urls: vec![],
            reading_order: None,
            sub_type: Some("body".into()),
            heading_level: None,
            continuation_group_id: None,
            translated_block_text: None,
            study_words: Vec::new(),
        }
    }

    #[test]
    fn refs_parse_with_and_without_sentences() {
        assert_eq!(parse_ref("[[p012-b0003#2-4]]"), Some(CitationRef { item_id: "p012-b0003".into(), sentences: Some((2, 4)) }));
        assert_eq!(parse_ref("p012-b0003#2"), Some(CitationRef { item_id: "p012-b0003".into(), sentences: Some((2, 2)) }));
        assert_eq!(parse_ref("p012-b0003"), Some(CitationRef { item_id: "p012-b0003".into(), sentences: None }));
        for bad in ["", "#2", "p1#0", "p1#3-2", "p1#x", "a/b#1"] {
            assert_eq!(parse_ref(bad), None, "{bad}");
        }
    }

    #[test]
    fn a_sentence_maps_to_its_lines_and_the_aligned_translation() {
        let item = item("Waves interfere strongly. Particles do not.", "波会强烈干涉。粒子不会。");
        let lines = BlockLines {
            bbox: vec![100.0, 100.0, 300.0, 140.0],
            lines: vec![
                (vec![100.0, 100.0, 300.0, 118.0], "Waves interfere strongly. Partic".into()),
                (vec![100.0, 120.0, 200.0, 138.0], "les do not.".into()),
            ],
        };
        let second = resolve("p001-b0002#2", &item, Some((2, 2)), Some(&lines));
        assert!(second.found);
        assert_eq!(second.sentence_text.as_deref(), Some("Particles do not."));
        assert_eq!(second.source_range, Some([26, 43]));
        assert_eq!(second.translated_range, Some([7, 12]));
        assert_eq!(second.box_precision.as_deref(), Some("line_estimate"));
        let boxes = second.sentence_boxes.unwrap();
        assert_eq!(boxes.len(), 2);
        assert!(boxes[0][0] > 250.0 && boxes[0][2] == 300.0, "第一行只占末尾一截：{boxes:?}");
        assert_eq!(boxes[1], vec![100.0, 120.0, 200.0, 138.0]);

        let whole = resolve("p001-b0002", &item, None, None);
        assert_eq!(whole.sentences, Some([1, 2]));
        assert_eq!(whole.box_precision.as_deref(), Some("block"));
        assert_eq!(whole.translated_range, Some([0, 12]));
        assert!(!resolve("p001-b0002#3", &item, Some((3, 3)), None).found);
    }

    #[test]
    fn mismatched_lines_and_odd_translations_fall_back() {
        let item = item("One sentence here. Another sentence there.", "合在一起的一句译文。");
        let stale = BlockLines { bbox: vec![100.0, 100.0, 300.0, 140.0], lines: vec![(vec![100.0, 100.0, 300.0, 118.0], "something else".into())] };
        let cited = resolve("x", &item, Some((1, 1)), Some(&stale));
        assert_eq!(cited.box_precision.as_deref(), Some("block"));
        assert_eq!(cited.translated_range, None, "句数对不上不硬配");
        let pixels = BlockLines {
            bbox: vec![100.0, 100.0, 300.0, 140.0],
            lines: vec![(vec![900.0, 900.0, 1800.0, 1000.0], "One sentence here. Another sentence there.".into())],
        };
        assert_eq!(resolve("x", &item, Some((1, 1)), Some(&pixels)).box_precision.as_deref(), Some("block"));
    }

    #[test]
    fn ranges_count_utf16_units() {
        let item = item("𝑥 is a variable here. It grows.", "");
        let cited = resolve("x", &item, Some((2, 2)), None);
        assert_eq!(cited.sentence_text.as_deref(), Some("It grows."));
        // 𝑥 在 JS 里占两个码元
        assert_eq!(cited.source_range, Some([23, 32]));
        assert_eq!(cited.translated_text, None);
    }
}
