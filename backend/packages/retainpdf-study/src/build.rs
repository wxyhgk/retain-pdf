//! 生成学习版的译文目录：抄一份翻好的 `translated/`，正文里换进英文词。
//!
//! 来源目录只读。新目录里没有 checkpoint（渲染、阅读都认没有 checkpoint 的成品目录），清单最后写，
//! 中途被杀重来一遍就行。每个换过的块多一个 `study_words`：英文词在这一块 `translated_text` 里的位置
//! （`[start, end)`，按 Unicode 字符数）、原来的中文、原形、类别；阅读接口照它给前端。
use crate::dictionary::{dictionary, LEVELS};
use crate::words::{apply, choose, Kind, Options, Swap};
use retainpdf_json::{object, Value};
use retainpdf_py::{read_json, str_or_empty, strip, Error, Py, Result};
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_stage_base::paths::{is_study_translations_dir, resolve, STUDY_REPORT_FILE_NAME};
use retainpdf_stage_base::spec::{required, StageSpec};
use retainpdf_translation_core::artifacts::item_final_status;
use retainpdf_translation_core::item::source_text;
use retainpdf_translation_core::payload::{
    apply_revised_member_text, apply_revised_unit_text, join_unit_text, load_translation_manifest, restore_protected_tokens,
    translation_manifest_path,
};
use retainpdf_translation_core::value::{first, first_text};
use retainpdf_translation_core::Pages;
use std::cmp::Reverse;
use std::collections::HashMap;
use std::path::Path;

/// 和译文放在一起、阅读和渲染要读的：表格译文。其余（checkpoint、请求日志、修订记录）属于来源任务，不抄。
const COPIED_FILES: [&str; 1] = ["tables.v1.json"];

/// 一段连着的正文：一个块，或跨块、跨页接起来的几块。
struct Unit {
    /// 页、第几块。
    items: Vec<(i64, usize)>,
    source: String,
    members: Vec<String>,
    text: String,
}

/// 渲染任务带 `params.study` 就生成它的译文目录；没带的什么都不做。
pub fn build_for_render(spec: &Path) -> Result<()> {
    let spec = StageSpec::load(spec, "render")?;
    let study = &spec.params["study"];
    if study.as_object().is_none() {
        return Ok(());
    }
    let is_on = |key: &str| study.get(key).is_none_or(retainpdf_py::truthy);
    let options = Options { level: required(study, "level")?, general: is_on("general"), terms: is_on("terms") };
    let source = required(study, "source_translations_dir")?;
    let report = build(Path::new(&source), Path::new(&required(&spec.inputs, "translations_dir")?), &options)?;
    retainpdf_stage_base::log!(
        "study: level={} replaced={} words={} pages={}",
        options.level,
        retainpdf_py::str(&report["replaced"]),
        report["words"].as_array().map_or(0, |words| words.len()),
        retainpdf_py::str(&report["page_count"])
    );
    Ok(())
}

/// 从 `source` 生成 `target`，返回写进 `study.v1.json` 的统计。
pub fn build(source: &Path, target: &Path, options: &Options) -> Result<Value> {
    let (source, target) = (resolve(source), resolve(target));
    if source == target {
        return Err(Error::runtime("study version must not overwrite the translation it is made from"));
    }
    if !LEVELS.contains(&&*options.level) {
        return Err(Error::runtime(format!("unsupported study level: {}", options.level)));
    }
    if is_study_translations_dir(&source) {
        return Err(Error::runtime("study version cannot be made from another study version"));
    }
    let paths = load_translation_manifest(&source)?;
    let mut pages = Pages::new();
    for (page, path) in &paths {
        pages.insert(*page, retainpdf_py::list(&read_json(path)?)?);
    }
    let units = body_units(&pages)?;
    let texts: Vec<_> = units.iter().map(|unit| (&*unit.source, &*unit.text)).collect();
    let mut written = Vec::new();
    for (unit, swaps) in units.iter().zip(choose(&texts, dictionary(), options)?) {
        written.extend(write_unit(&mut pages, unit, &swaps)?);
    }

    std::fs::create_dir_all(&target).map_err(|error| Error::os(&error, &target))?;
    let save = |path: &Path, value: &Value| save_json_atomic(path, value, Layout::Indent(2), true);
    let page_count = pages.len() as i64;
    let mut rows = Vec::new();
    for (page, items) in pages {
        let name = paths[&page].file_name().unwrap_or_default().to_string_lossy().into_owned();
        save(&target.join(&name), &Value::from(items))?;
        rows.push(object! { "page_index" => page, "page_number" => page + 1, "path" => name });
    }
    for name in COPIED_FILES {
        let from = source.join(name);
        if from.is_file() {
            std::fs::copy(&from, target.join(name)).map_err(|error| Error::os(&error, &from))?;
        }
    }
    let report = report(&written, options, page_count);
    save(&target.join(STUDY_REPORT_FILE_NAME), &report)?;
    let mut manifest = read_json(&translation_manifest_path(&source))?;
    manifest.set("pages", rows)?;
    save(&translation_manifest_path(&target), &manifest)?;
    Ok(report)
}

/// 能换词的正文段。标题、图注、表格、参考文献、没翻的块都不动。
fn body_units(pages: &Pages) -> Result<Vec<Unit>> {
    let mut grouped: Vec<Vec<(i64, usize)>> = Vec::new();
    let mut places: HashMap<String, usize> = HashMap::new();
    for (page, items) in pages {
        for (index, item) in items.iter().enumerate() {
            let place = *places.entry(first_text(item, &["translation_unit_id", "item_id"])?).or_insert_with(|| {
                grouped.push(Vec::new());
                grouped.len() - 1
            });
            grouped[place].push((*page, index));
        }
    }
    let mut units = Vec::new();
    'units: for places in grouped {
        let items: Vec<_> = places.iter().map(|(page, index)| &pages[page][*index]).collect();
        let mut members = Vec::with_capacity(items.len());
        for item in &items {
            let is_body = item.trimmed("structure_role")?.to_lowercase() == "body";
            if !is_body || item_final_status(item, &Value::Null)? != "translated" {
                continue 'units;
            }
            let text = first_text(item, &["protected_translated_text", "translated_text"])?;
            members.push(strip(&text).to_owned());
        }
        if members.iter().any(String::is_empty) {
            continue;
        }
        let text = join_unit_text(&members);
        if items.len() > 1 {
            // 整组的译文和各块拼起来对不上：说不清哪一段在哪一块，不动
            let whole = str_or_empty(items[0].field("translation_unit_protected_translated_text")?);
            if !retainpdf_py::words(&whole).flat_map(str::chars).eq(retainpdf_py::words(&text).flat_map(str::chars)) {
                continue;
            }
        }
        let source = source_text(items[0])?;
        units.push(Unit { items: places, source, members, text });
    }
    Ok(units)
}

/// 把这一段的换词落到各块。跨在两块交界上的那个不换。返回真正换了的。
fn write_unit(pages: &mut Pages, unit: &Unit, swaps: &[Swap]) -> Result<Vec<Swap>> {
    if swaps.is_empty() {
        return Ok(Vec::new());
    }
    let mut written = Vec::new();
    let mut texts = Vec::with_capacity(unit.members.len());
    let mut at = 0;
    for ((page, index), member) in unit.items.iter().zip(&unit.members) {
        let start = at + unit.text[at..].find(&**member).ok_or_else(|| Error::value("substring not found"))?;
        at = start + member.len();
        let own: Vec<_> = swaps
            .iter()
            .filter(|swap| start <= swap.start && swap.end <= at)
            .map(|swap| Swap { start: swap.start - start, end: swap.end - start, ..swap.clone() })
            .collect();
        let (text, placed) = apply(member, &own);
        if !own.is_empty() {
            let item = &mut pages.get_mut(page).expect("页就是从这里来的")[*index];
            apply_revised_member_text(item, &text, unit.items.len() == 1)?;
            // 占位符换回公式以后，位置按看得见的字数
            let tokens = first(item, &["protected_map", "formula_map"])?.clone();
            let mut words = Vec::with_capacity(placed.len());
            for word in &placed {
                let offset = restore_protected_tokens(&text[..word.start], &tokens)?.chars().count() as i64;
                words.push(object! {
                    "start" => offset,
                    "end" => offset + word.swap.word.chars().count() as i64,
                    "word" => &*word.swap.word,
                    "lemma" => &*word.swap.lemma,
                    "zh" => &*word.swap.zh,
                    "kind" => word.swap.kind.name(),
                });
            }
            item.set("study_words", words)?;
        }
        texts.push(text);
        written.extend(own);
    }
    if !written.is_empty() && unit.items.len() > 1 {
        let whole = join_unit_text(&texts);
        for (page, index) in &unit.items {
            apply_revised_unit_text(&mut pages.get_mut(page).expect("页就是从这里来的")[*index], &whole)?;
        }
    }
    Ok(written)
}

/// 一个词全书换了几次、对着哪几个中文。
struct Count<'a> {
    lemma: &'a str,
    kind: Kind,
    count: i64,
    zh: Vec<&'a str>,
}

fn report(swaps: &[Swap], options: &Options, page_count: i64) -> Value {
    let mut words: Vec<Count> = Vec::new();
    let mut places: HashMap<&str, usize> = HashMap::new();
    for swap in swaps {
        let place = *places.entry(&swap.lemma).or_insert_with(|| {
            words.push(Count { lemma: &swap.lemma, kind: swap.kind, count: 0, zh: Vec::new() });
            words.len() - 1
        });
        let word = &mut words[place];
        word.count += 1;
        if !word.zh.contains(&&*swap.zh) {
            word.zh.push(&swap.zh);
        }
    }
    words.sort_by_key(|word| (Reverse(word.count), word.lemma));
    let of = |kind: Kind| swaps.iter().filter(|swap| swap.kind == kind).count() as i64;
    let words: Vec<Value> = words
        .into_iter()
        .map(|word| {
            let zh: Vec<Value> = word.zh.into_iter().map(Value::from).collect();
            object! { "word" => word.lemma, "kind" => word.kind.name(), "count" => word.count, "zh" => zh }
        })
        .collect();
    object! {
        "schema" => "study_version_v1",
        "schema_version" => 1,
        "level" => &*options.level,
        "general" => options.general,
        "terms" => options.terms,
        "page_count" => page_count,
        "replaced" => swaps.len() as i64,
        "replaced_general" => of(Kind::General),
        "replaced_terms" => of(Kind::Term),
        "words" => words,
    }
}
