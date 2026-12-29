use super::items::units_of;
use super::{fit, items_of, numbers, omission, references, style, terms, Severity, Violation};
use retainpdf_json::{array, object, Object, Value};
use retainpdf_language::{LEAST_FUNCTION_WORDS, LEAST_SENTENCE_WORDS};
use retainpdf_py::{int, items_or_empty, or_empty, path_text, read_json, round, truthy, Error, Py, Result};
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_stage_base::time::{micros, to_seconds};
use retainpdf_translation_core::payload::load_translation_manifest;
use retainpdf_translation_core::terms::{glossary_from_values, GlossaryEntry};
use retainpdf_translation_core::Pages;
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::path::{Path, PathBuf};
use std::time::SystemTime;

pub const TRANSLATION_QA_FILE_NAME: &str = "translation_qa.v1.json";
/// 设成 `0`、`off`、`false` 就不出报告。
const SWITCH: &str = "RETAIN_TRANSLATION_QA";
/// 风格指南里管首现括注的那条。
const ANNOTATION_RULE: &str = "first_mention_gloss";

const CHECKS: [&str; 9] = [
    numbers::CHECK,
    references::CHECK,
    references::CHECK_PLACEHOLDERS,
    terms::CHECK,
    terms::CHECK_ANNOTATIONS,
    style::CHECK_RESIDUE,
    omission::CHECK,
    style::CHECK_PUNCTUATION,
    fit::CHECK,
];

pub fn is_enabled() -> bool {
    let value = std::env::var(SWITCH).unwrap_or_default();
    !matches!(retainpdf_py::strip(&value).to_lowercase().as_str(), "0" | "off" | "false" | "no" | "disabled")
}

pub struct QaInputs<'a> {
    pub job_root: &'a Path,
    /// 译前术语表、风格指南在这个目录里。
    pub translations_dir: &'a Path,
    pub glossary: &'a [GlossaryEntry],
    /// 逐块审查的结果；没有是 null。
    pub review: &'a Value,
    /// 审查结果从哪来：`inline` 刚审完的，`artifact` 读的文件。
    pub review_source: &'a str,
    /// 什么时候算的：`inline`、`post_render`、`offline`。
    pub mode: &'a str,
}

pub fn build_translation_qa(book: &Pages, inputs: QaInputs) -> Result<Value> {
    let style_guide = load_style_guide(&inputs.translations_dir.join("style-guide.v1.json"))?;
    let has_rule = style_guide.children("qa_rules")?.iter().any(|rule| {
        rule.as_object().and_then(|rule| rule.get("id")).and_then(Value::as_str) == Some(ANNOTATION_RULE)
    });
    let items = items_of(book)?;
    let mut units = units_of(&items);
    let unit_count = units.len();
    units.retain(|unit| unit.is_checked);
    let checked: Vec<_> = items.iter().filter(|item| item.is_checked()).collect();

    let mut found: Vec<Violation> = Vec::new();
    let number_count = numbers::check(&units, &mut found)?;
    let (ref_count, ref_labels) = references::check(&units, &mut found)?;
    references::check_placeholders(&units, &mut found)?;
    let term_base = inputs.translations_dir.join("term-base.v1.json");
    let rule = if has_rule { ANNOTATION_RULE } else { "" };
    let terms = terms::check(&units, inputs.glossary, &term_base, rule, &mut found)?;
    omission::check(&units, &mut found)?;
    style::check(&checked, &mut found)?;
    let fit = fit::check(fit::locate(inputs.job_root).as_deref(), &items, &mut found)?;
    found.sort_by(|a, b| a.sort_key().cmp(&b.sort_key()));

    let count = |matches: &dyn Fn(&Violation) -> bool| found.iter().filter(|it| matches(it)).count() as i64;
    let mut checks = Object::new();
    for check in CHECKS {
        let mut entry = object! { "status" => "ok", "violation_count" => count(&|it| it.check == check) };
        let skipped = |reason: Value| object! { "status" => "skipped", "reason" => reason, "violation_count" => 0 };
        if check == references::CHECK_PLACEHOLDERS && !units.is_empty() && units.iter().all(|unit| unit.is_direct_math) {
            entry = skipped("direct_typst 模式不使用占位符".into());
        }
        if let (true, Some(note)) = (check == terms::CHECK, terms.term_base.get("note")) {
            entry.set("note", note.clone())?;
        }
        if check == fit::CHECK && fit.text("status")? == "skipped" {
            entry = skipped(fit.field("reason")?.clone());
        }
        checks.insert(check, entry);
    }

    let blocking: HashSet<&str> = found
        .iter()
        .filter(|it| it.severity != Severity::Minor)
        .filter_map(|it| Some(it.unit_id.as_str()).filter(|id| !id.is_empty()).or(it.item_ids.first().map(String::as_str)))
        .collect();
    let clean = units.iter().filter(|unit| !blocking.contains(&*unit.id)).count();
    let summary = object! {
        "item_count" => items.len() as i64,
        "checked_item_count" => checked.len() as i64,
        "skipped_item_count" => (items.len() - checked.len()) as i64,
        "skipped_by_reason" => tally(items.iter().filter(|item| !item.is_checked()).map(|item| &*item.skip_reason)),
        "unit_count" => unit_count as i64,
        "checked_unit_count" => units.len() as i64,
        "group_unit_count" => units.iter().filter(|unit| unit.is_group).count() as i64,
        "violation_count" => found.len() as i64,
        "by_severity" => Severity::ALL.map(|it| (it.as_str(), count(&|found| found.severity == it))).into_iter().collect::<Object>(),
        "by_check" => CHECKS.map(|check| (check, count(&|it| it.check == check))).into_iter().collect::<Object>(),
        "by_type" => tally(found.iter().map(|it| it.kind)),
        "items_with_violations" => found.iter().flat_map(|it| &it.item_ids).collect::<HashSet<_>>().len() as i64,
        "units_without_critical_or_major" => clean as i64,
        "clean_unit_rate" => (!units.is_empty()).then(|| round(clean as f64 / units.len() as f64, 4)),
        "numbers_checked" => number_count,
        "references_checked" => ref_count,
        "term_consistency" => terms.consistency,
        "first_occurrence_annotation" => terms.annotations,
        "reference_label_variants" => ref_labels,
        "layout_fit" => fit.clone(),
    };
    let review_kinds = review_kinds(inputs.review)?;
    let violations = found.into_iter().enumerate().map(|(at, it)| {
        let kinds: BTreeSet<&str> = it.item_ids.iter().filter_map(|id| review_kinds.get(id)).flatten().map(|kind| &**kind).collect();
        it.into_json(format!("qa-{:05}", at + 1), kinds.into_iter().collect())
    });
    let violations: Vec<Value> = violations.collect();
    let fit_inputs = ["status", "path", "reason"].iter().filter_map(|key| Some((*key, fit.as_object()?.get(key)?.clone())));
    Ok(object! {
        "schema" => "translation_qa.v1",
        "schema_version" => 1,
        "generated_at" => to_seconds(micros(SystemTime::now())).replace('Z', "+00:00"),
        "generator" => object! { "mode" => inputs.mode, "job_root" => path_text(inputs.job_root) },
        "config" => config(),
        "inputs" => object! {
            "term_base" => terms.term_base,
            "glossary_entry_count" => terms.glossary_entries,
            "style_guide" => style_guide,
            "fit_report" => fit_inputs.collect::<Object>(),
            "translation_review" => review_summary(inputs.review, inputs.review_source)?,
            "translation_review_relationship" => review_relationship(),
        },
        "checks" => checks,
        "summary" => summary,
        "terms" => terms.rows,
        "violations" => violations,
    })
}

fn tally<'a>(names: impl Iterator<Item = &'a str>) -> Object {
    let mut counts = BTreeMap::new();
    for name in names {
        *counts.entry(name).or_insert(0_i64) += 1;
    }
    counts.into_iter().collect()
}

/// 风格指南里标了 `"apply": "qa"` 的规则，它们不进提示词，专门留给这里。
fn load_style_guide(path: &Path) -> Result<Value> {
    if !path.is_file() {
        return Ok(object! { "status" => "missing", "path" => path_text(path) });
    }
    let guide = match read_json(path) {
        Ok(guide) => guide,
        Err(error) => return Ok(object! { "status" => "unreadable", "path" => path_text(path), "error" => error.kind }),
    };
    let rules = guide.as_object().and_then(|guide| guide.get("rules")).unwrap_or(&Value::Null);
    let mut kept = Vec::new();
    for rule in items_or_empty(rules)?.iter().filter(|rule| rule.as_object().is_some()) {
        if rule.text("apply")? == "qa" {
            let fields = ["id", "category", "rule"].iter().filter_map(|key| Some((*key, rule.as_object()?.get(key)?.clone())));
            kept.push(Value::from(fields.collect::<Object>()));
        }
    }
    Ok(object! { "status" => "loaded", "path" => path_text(path), "qa_rules" => kept })
}

fn review_summary(review: &Value, source: &str) -> Result<Value> {
    if !matches!(review, Value::Object(review) if !review.is_empty()) {
        return Ok(object! { "status" => "missing" });
    }
    let count = review.field("issue_count")?;
    Ok(object! {
        "status" => source,
        "schema" => review.find("schema")?.cloned().unwrap_or_else(|| "".into()),
        "issue_count" => if truthy(count) { int(count)? } else { 0.into() },
        "has_errors" => truthy(review.field("has_errors")?),
        "issue_summary" => retainpdf_py::dict(review.child("issue_summary")?)?,
        "severity_summary" => retainpdf_py::dict(review.child("severity_summary")?)?,
    })
}

/// 块号 → 逐块审查在它上面报过什么。
fn review_kinds(review: &Value) -> Result<HashMap<String, BTreeSet<String>>> {
    let mut kinds: HashMap<String, BTreeSet<String>> = HashMap::new();
    let issues = review.as_object().and_then(|review| review.get("issues")).unwrap_or(&Value::Null);
    for issue in items_or_empty(issues)?.iter().filter(|issue| issue.as_object().is_some()) {
        let (id, kind) = (issue.text("item_id")?, issue.text("kind")?);
        if !id.is_empty() && !kind.is_empty() {
            kinds.entry(id.into_owned()).or_default().insert(kind.into_owned());
        }
    }
    Ok(kinds)
}

fn config() -> Value {
    let rules: Value = style::PUNCTUATION.iter().map(|(name, _, _)| *name).collect();
    object! {
        "switch_env" => SWITCH,
        "severity_definitions" => object! {
            "critical" => "改变数值、结论或逻辑方向；漏了整句或整段；公式或数值被改",
            "major" => "违反锁定术语；意思偏差；指代错误；引用编号错误",
            "minor" => "欧化句式、冗余、标点、空格、体例问题",
        },
        "thresholds" => object! {
            omission::CHECK => omission::thresholds(),
            style::CHECK_RESIDUE => object! {
                "min_words" => LEAST_SENTENCE_WORDS as i64,
                "major_words" => style::MAJOR_WORDS as i64,
                "min_function_words" => LEAST_FUNCTION_WORDS as i64,
            },
            references::CHECK => object! { "label_inconsistent_minority_share" => references::MINORITY_SHARE },
            style::CHECK_PUNCTUATION => object! { "rules" => rules },
        },
        "continuation_groups" => "内容保真类检查按整组比较（成员自己的原文、译文按顺序拼接），标点与残留英文按块检查",
    }
}

/// 和逐块审查怎么分工，写给看报告的人。
fn review_relationship() -> Value {
    object! {
        "reused_functions" => object! {
            references::CHECK_PLACEHOLDERS => "llm.validation.quality.review_placeholders（同一函数，按整组比较）",
            terms::CHECK => "core.terms.matched_glossary_entries（与 glossary_term_missing 同口径，按整组比较）",
        },
        "parallel_checks" => object! {
            style::CHECK_RESIDUE => "review 的 english_residue / mixed_english_residue 判整块；QA 只抓整句级残留",
            omission::CHECK => "review 的 truncated_translation 是极端短译；QA 是按整组比较的保守粗筛",
        },
        "referenced_only" => array![
            "empty_translation",
            "formula_commands_dropped",
            "math_delimiter_unbalanced",
            "protocol_shell_output",
            "context_bleed",
            "context_borrow",
            "keep_origin_degraded",
            "missing_result",
            "unexpected_result",
        ],
    }
}

// ── 出报告 ──────────────────────────────────────────────────────────────────

/// 翻译收尾时调，返回写到哪。报告是附带的，出错只打日志。
pub fn write_for_run(book: &Pages, translations_dir: &Path, glossary: &[GlossaryEntry], review: &Value) -> Option<PathBuf> {
    write_report("skipped after error", || {
        let job_root = translations_dir.parent().unwrap_or(translations_dir);
        let inputs = QaInputs { job_root, translations_dir, glossary, review, review_source: "inline", mode: "inline" };
        Ok((job_root.to_owned(), build_translation_qa(book, inputs)?))
    })
}

/// 渲染收尾时调：带上这次的溢出情况重算一遍，盖掉翻译时写的那份。出错只打日志。
pub fn refresh_after_render(job_root: &Path, translations_dir: Option<&Path>) -> Option<PathBuf> {
    write_report("post-render refresh skipped after error", || {
        Ok((job_root.to_owned(), build_for_job(job_root, translations_dir, "post_render")?))
    })
}

fn write_report(on_error: &str, build: impl FnOnce() -> Result<(PathBuf, Value)>) -> Option<PathBuf> {
    if !is_enabled() {
        retainpdf_stage_base::log!("translation qa: disabled by {SWITCH}");
        return None;
    }
    let written = build().and_then(|(job_root, report)| {
        let path = job_root.join("artifacts").join(TRANSLATION_QA_FILE_NAME);
        save_json_atomic(&path, &report, Layout::Indent(2), true)?;
        let summary = report.field("summary")?;
        let severities = summary.field("by_severity")?;
        retainpdf_stage_base::log!(
            "translation qa: units={} violations={} critical={} major={} minor={} -> {}",
            retainpdf_py::str(summary.field("checked_unit_count")?),
            retainpdf_py::str(summary.field("violation_count")?),
            retainpdf_py::str(severities.field("critical")?),
            retainpdf_py::str(severities.field("major")?),
            retainpdf_py::str(severities.field("minor")?),
            path_text(&path)
        );
        Ok(path)
    });
    written.map_err(|error| retainpdf_stage_base::log!("translation qa: {on_error} {}: {}", error.kind, error.message)).ok()
}

/// 用任务目录里的文件算，不存。`translations_dir` 不给是 `translated/`。
pub fn build_for_job(job_root: &Path, translations_dir: Option<&Path>, mode: &str) -> Result<Value> {
    let default = job_root.join("translated");
    let translations_dir = translations_dir.unwrap_or(&default);
    let review = job_root.join("artifacts/translation_review.json");
    let review = if review.is_file() { read_json(&review)? } else { Value::Null };
    let glossary = job_glossary(job_root);
    let inputs = QaInputs { job_root, translations_dir, glossary: &glossary, review: &review, review_source: "artifact", mode };
    build_translation_qa(&load_pages(translations_dir)?, inputs)
}

/// 任务里译好的页。没有清单就按文件名的先后数。
pub fn load_pages(translations_dir: &Path) -> Result<Pages> {
    let paths = match load_translation_manifest(translations_dir) {
        Ok(paths) => paths,
        Err(error) if is_expected(&error) => {
            let entries = translations_dir.read_dir().into_iter().flatten().flatten().map(|entry| entry.path());
            let is_page = |path: &PathBuf| {
                let name = path.file_name().unwrap_or_default().to_string_lossy().into_owned();
                name.starts_with("page-") && name.ends_with(".json")
            };
            let pages: BTreeSet<PathBuf> = entries.filter(is_page).collect();
            (0..).zip(pages).collect()
        }
        Err(error) => return Err(error),
    };
    let mut pages = Pages::new();
    for (page, path) in paths {
        let items = match read_json(&path)? {
            Value::Array(items) => items,
            other => retainpdf_py::list(or_empty(other.field("items")?))?,
        };
        pages.insert(page, items);
    }
    Ok(pages)
}

/// 读不到、写坏了：`OSError`、`RuntimeError`、`ValueError` 和它们的子类。
fn is_expected(error: &Error) -> bool {
    !matches!(error.kind, "TypeError" | "AttributeError" | "KeyError" | "IndexError" | "OverflowError")
}

/// 建任务时填的术语表。
pub fn job_glossary(job_root: &Path) -> Vec<GlossaryEntry> {
    let spec = read_json(&job_root.join("specs/translate.spec.json")).unwrap_or_default();
    let entries = spec.as_object().and_then(|spec| spec.get("params")?.as_object()?.get("glossary_entries")?.as_array());
    glossary_from_values(entries.unwrap_or_default())
}

