use serde::{Deserialize, Serialize};

use crate::models::defaults::*;

pub const DEFAULT_SOURCE_CLEANUP_STRATEGY: &str = "pikepdf_text_strip";
pub const SOURCE_CLEANUP_STRATEGIES: &[&str] = &[
    DEFAULT_SOURCE_CLEANUP_STRATEGY,
    "pikepdf_text_strip",
    "bbox_text_strip",
    "legacy",
    "redact_restore_formulas",
];

/// 渲染引擎：`typst` = 旧路线（Typst 排版 + 内部缩字），`rpr` = 自研排版引擎
/// retain-pdf-rendering（字号用 retain-pdf 自己的规则），`rpr_fit` = 同一引擎，但字号也由
/// 引擎按测量决定（fit-model 的 retain 规则）。后两者都是实验、可选；不支持时 Python 侧
/// 回退 typst 并记 warning。
/// 默认排版路线：自研引擎测量定字号、直接写 PDF；引擎不可用或失败时 pipeline 回退 typst。
/// 与 Python foundation/shared/stage_specs.DEFAULT_RENDER_ENGINE 一致。
pub const DEFAULT_RENDER_ENGINE: &str = "rpr_fit";
pub const RENDER_ENGINES: &[&str] = &["typst", "rpr", "rpr_fit"];

/// 学习版（英语学习，2026-12-25）的难度，从低到高：用这一档和更难的词。
/// 与 Python `study/dictionary.py` 的 `LEVELS`、`DEFAULT_LEVEL` 一致。
pub const STUDY_LEVELS: &[&str] = &["cet4", "cet6", "ielts"];
pub const DEFAULT_STUDY_LEVEL: &str = "cet6";
/// 学习版的译文版本在 `translation_versions.origin` 里的写法。
pub const TRANSLATION_VERSION_ORIGIN_STUDY: &str = "study";

/// 学习版：渲染前先把来源任务的译文抄一份，按词典把一部分中文词换成英文（不调模型）。
/// 只有 `workflow=render` 的任务用；经 `POST /documents/:document_id/study-version` 建。
#[derive(Debug, Serialize, Deserialize, Clone, PartialEq, Eq)]
#[serde(deny_unknown_fields)]
pub struct StudyInput {
    #[serde(default = "default_study_level")]
    pub level: String,
    /// 通用词（四六级、雅思这些考试的词）。
    #[serde(default = "enabled")]
    pub general: bool,
    /// 专业词。
    #[serde(default = "enabled")]
    pub terms: bool,
}

impl Default for StudyInput {
    fn default() -> Self {
        Self { level: default_study_level(), general: true, terms: true }
    }
}

fn default_study_level() -> String {
    DEFAULT_STUDY_LEVEL.to_string()
}

fn enabled() -> bool {
    true
}

/// 手机版一次最多选几页；和 Python `runtime/pipeline/phone_layout.py` 的 `MAX_PAGES` 一致。
pub const PHONE_LAYOUT_MAX_PAGES: usize = 6;

/// 手机版（2026-12-26）：把来源任务里选的几页交给重排 agent，排成手机上看的单栏 PDF。**会调模型、花用户自己 key 的钱。**
/// 只有 `workflow=render` 的任务用，由书库的入口建，`POST /jobs` 自己带的回 400。成品不是译文版本，也不能续跑、重试、原地重排，
/// 要再做就从书里再点一次。两份页码一一对应，都从 1 开始：只翻了一部分页的书，这两个对不上。
#[derive(Debug, Serialize, Deserialize, Clone, Default, PartialEq, Eq)]
#[serde(deny_unknown_fields)]
pub struct PhoneInput {
    /// 书的第几页，给人看。
    pub document_pages: Vec<u32>,
    /// 来源任务里的第几页，给流水线取译文和原页。
    pub job_pages: Vec<u32>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(deny_unknown_fields)]
pub struct RenderInput {
    #[serde(default = "default_render_mode")]
    pub render_mode: String,
    #[serde(default)]
    pub compile_workers: i64,
    #[serde(default = "default_typst_font_family")]
    pub typst_font_family: String,
    #[serde(default = "default_pdf_compress_dpi")]
    pub pdf_compress_dpi: i64,
    #[serde(default)]
    pub translated_pdf_name: String,
    #[serde(default = "default_body_font_size_factor")]
    pub body_font_size_factor: f64,
    #[serde(default = "default_body_leading_factor")]
    pub body_leading_factor: f64,
    #[serde(default = "default_inner_bbox_shrink_x")]
    pub inner_bbox_shrink_x: f64,
    #[serde(default = "default_inner_bbox_shrink_y")]
    pub inner_bbox_shrink_y: f64,
    #[serde(default = "default_inner_bbox_dense_shrink_x")]
    pub inner_bbox_dense_shrink_x: f64,
    #[serde(default = "default_inner_bbox_dense_shrink_y")]
    pub inner_bbox_dense_shrink_y: f64,
    #[serde(default = "default_font_unify_mode")]
    pub font_unify_mode: String,
    #[serde(default = "default_source_cleanup_strategy")]
    pub source_cleanup_strategy: String,
    #[serde(default = "default_render_engine")]
    pub engine: String,
    /// 学习版的设置；普通任务没有。
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub study: Option<StudyInput>,
    /// 手机版选了哪几页；普通任务没有。
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub phone: Option<PhoneInput>,
}

impl Default for RenderInput {
    fn default() -> Self {
        Self {
            render_mode: default_render_mode(),
            compile_workers: 0,
            typst_font_family: default_typst_font_family(),
            pdf_compress_dpi: default_pdf_compress_dpi(),
            translated_pdf_name: String::new(),
            body_font_size_factor: default_body_font_size_factor(),
            body_leading_factor: default_body_leading_factor(),
            inner_bbox_shrink_x: default_inner_bbox_shrink_x(),
            inner_bbox_shrink_y: default_inner_bbox_shrink_y(),
            inner_bbox_dense_shrink_x: default_inner_bbox_dense_shrink_x(),
            inner_bbox_dense_shrink_y: default_inner_bbox_dense_shrink_y(),
            font_unify_mode: default_font_unify_mode(),
            source_cleanup_strategy: default_source_cleanup_strategy(),
            engine: default_render_engine(),
            study: None,
            phone: None,
        }
    }
}

#[cfg(test)]
mod contract_tests {
    use super::*;

    /// `RENDER_OPTIONS_CONTRACT.md` 的表格是这些字段的对外契约,文档开头就写着
    /// 「Rust API 是参数契约入口,负责默认值」。代码和文档漂了就是对外撒谎。
    ///
    /// 这条曾经真漂过:文档写 auto,代码返回 typst。而 resolve_effective_render_mode()
    /// 对非 auto 一律原样返回,于是省略 render 段的客户端拿到固定 typst、不做文档分析,
    /// 同一本书从上传弹窗和从详情页翻,走的是两条渲染管线。
    const CONTRACT_DOC: &str = include_str!("../../../../../api/RENDER_OPTIONS_CONTRACT.md");

    fn documented_default(field: &str) -> String {
        let needle = format!("| `render.{field}` |");
        let line = CONTRACT_DOC
            .lines()
            .find(|line| line.starts_with(&needle))
            .unwrap_or_else(|| panic!("契约文档里没有 render.{field} 这一行 —— 文档表格的写法变了,这条测试已经失效"));
        let cell = line
            .split('|')
            .nth(3)
            .unwrap_or_else(|| panic!("render.{field} 那一行列数不对"))
            .trim()
            .trim_matches('`')
            .to_string();
        assert!(!cell.is_empty(), "render.{field} 的默认值单元格是空的");
        cell
    }

    #[test]
    fn render_mode_default_matches_the_contract_doc() {
        let input = RenderInput::default();
        assert_eq!(
            input.render_mode,
            documented_default("render_mode"),
            "render_mode 的实际默认值和 RENDER_OPTIONS_CONTRACT.md 写的不一致"
        );
    }

    #[test]
    fn string_and_number_defaults_match_the_contract_doc() {
        let input = RenderInput::default();
        assert_eq!(input.font_unify_mode, documented_default("font_unify_mode"));
        assert_eq!(
            input.source_cleanup_strategy,
            documented_default("source_cleanup_strategy")
        );
        assert_eq!(input.engine, documented_default("engine"));
        assert_eq!(
            input.body_font_size_factor.to_string(),
            documented_default("body_font_size_factor")
        );
        assert_eq!(
            input.body_leading_factor.to_string(),
            documented_default("body_leading_factor")
        );
        assert_eq!(
            input.pdf_compress_dpi.to_string(),
            documented_default("pdf_compress_dpi")
        );
        assert_eq!(
            input.compile_workers.to_string(),
            documented_default("compile_workers")
        );
    }

    /// 手机版的页数上限两边各有一份（worker 自己也查），要一样。
    #[test]
    fn phone_layout_page_limit_matches_the_worker() {
        const WORKER: &str = include_str!("../../../../../pipeline/retainpdf_pipeline/runtime/pipeline/phone_layout.py");
        let limit = WORKER
            .lines()
            .find_map(|line| line.strip_prefix("MAX_PAGES = "))
            .expect("phone_layout.py 里没有 MAX_PAGES 这一行");
        assert_eq!(limit.trim(), PHONE_LAYOUT_MAX_PAGES.to_string());
    }

    /// 自保:解析不出文档就报错,而不是静默变成空操作。
    #[test]
    fn the_contract_doc_is_still_parseable() {
        assert!(
            CONTRACT_DOC.contains("| `render.render_mode` |"),
            "契约文档的表格写法变了,上面几条测试已经挡不住漂移"
        );
    }
}
