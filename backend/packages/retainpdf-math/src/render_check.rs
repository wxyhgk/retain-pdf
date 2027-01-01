//! 译文质检使用 PDF 排版的同一个 Rust 公式布局器。只检查排版结构，无需加载字体。
use crate::render_prep::prepare_formula_for_render;
use crate::spans::{compact_tex, formula_spans};
use retainpdf_py::Result;
use std::collections::{HashMap, HashSet};
/// TeX（不含 `$`）和是不是行间公式。
pub type Formula = (String, bool);

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct RenderResult {
    pub tex: String,
    pub ok: bool,
    /// 渲染器的报错。
    pub error: String,
}

/// 公式检查接口。生产路径和测试都使用进程内布局器。
pub trait FormulaRenderer: Sync {
    /// 每个公式的结果，顺序对应；用不了时是 `None`，调用方当作「没查」。
    fn check(&self, formulas: &[Formula]) -> Option<Vec<RenderResult>>;
}

pub struct NativeRenderer;
impl NativeRenderer {
    pub fn shared() -> &'static Self {
        &Self
    }
}
impl FormulaRenderer for NativeRenderer {
    fn check(&self, formulas: &[Formula]) -> Option<Vec<RenderResult>> {
        if std::env::var("RETAIN_MATH_RENDER_CHECK").is_ok_and(|v| v.trim() == "0") {
            return None;
        }
        Some(
            formulas
                .iter()
                .map(|(tex, display)| {
                    let error = crate::typeset::layout(tex, *display, &|_| 0.6).err();
                    RenderResult {
                        tex: tex.clone(),
                        ok: error.is_none(),
                        error: error.unwrap_or_default(),
                    }
                })
                .collect(),
        )
    }
}

/// 改写以后真正要排的公式：（原样，改写后），去掉重复的。改写成普通文字的不用问。
fn prepared(text: &str) -> Result<Vec<(&str, Formula)>> {
    let (mut out, mut seen) = (Vec::new(), HashSet::new());
    for (tex, is_display) in formula_spans(text) {
        if !seen.insert((tex, is_display)) {
            continue;
        }
        let (rendered, is_math) = prepare_formula_for_render(tex, is_display)?;
        if is_math {
            out.push((tex, (rendered, is_display)));
        }
    }
    Ok(out)
}

/// 译文里排不出来、而且不是原文带来的公式；`tex` 是模型写的原样。渲染器用不了时是 `None`。
pub fn unrenderable_formulas(
    source: &str,
    translated: &str,
    renderer: &dyn FormulaRenderer,
) -> Result<Option<Vec<RenderResult>>> {
    let translated = prepared(translated)?;
    if translated.is_empty() {
        return Ok(Some(Vec::new()));
    }
    let source = prepared(source)?;
    let mut seen = HashSet::new();
    let all = translated.iter().chain(&source).map(|(_, formula)| formula);
    let keys: Vec<Formula> = all
        .filter(|formula| seen.insert(*formula))
        .cloned()
        .collect();
    let Some(results) = renderer.check(&keys) else {
        return Ok(None);
    };
    let errors: HashMap<&Formula, String> = keys
        .iter()
        .zip(results)
        .filter(|(_, result)| !result.ok)
        .map(|(key, result)| (key, result.error))
        .collect();
    let known: HashSet<String> = source
        .iter()
        .filter(|(_, key)| errors.contains_key(key))
        .map(|(_, key)| compact_tex(&key.0))
        .collect();
    let blamed = translated.iter().filter_map(|(tex, key)| {
        let error = errors
            .get(key)
            .filter(|_| !known.contains(&compact_tex(&key.0)))?;
        Some(RenderResult {
            tex: (*tex).into(),
            ok: false,
            error: error.clone(),
        })
    });
    Ok(Some(blamed.collect()))
}
