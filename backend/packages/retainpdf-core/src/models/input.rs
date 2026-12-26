#[path = "input/ocr.rs"]
mod ocr;
#[path = "input/page_ranges.rs"]
mod page_ranges;
#[path = "input/render.rs"]
mod render;
#[path = "input/request.rs"]
mod request;
#[path = "input/resolved.rs"]
mod resolved;
#[path = "input/runtime.rs"]
mod runtime;
#[path = "input/source.rs"]
mod source;
#[cfg(test)]
#[path = "input/tests.rs"]
mod tests;
#[path = "input/translation.rs"]
mod translation;

pub use ocr::OcrInput;
pub use page_ranges::parse_page_ranges;
pub use render::{
    RenderInput, DEFAULT_RENDER_ENGINE, DEFAULT_SOURCE_CLEANUP_STRATEGY, RENDER_ENGINES,
    SOURCE_CLEANUP_STRATEGIES, PhoneInput, PHONE_LAYOUT_MAX_PAGES, StudyInput, DEFAULT_STUDY_LEVEL, STUDY_LEVELS, TRANSLATION_VERSION_ORIGIN_STUDY,
};
pub use request::CreateJobInput;
pub use resolved::ResolvedJobSpec;
pub use runtime::RuntimeInput;
pub use source::{JobSourceInput, ResolvedSourceSpec};
pub use translation::{
    normalize_translation_refine_mode, GlossaryEntryInput, RefineOverride, TranslationInput,
};
pub use translation::{
    TRANSLATION_CONTEXT_MODES, TRANSLATION_GLOSSARY_MODES, TRANSLATION_MATH_MODES,
    TRANSLATION_MEMORY_MODES, TRANSLATION_PREPARATION_MODES, TRANSLATION_REFINE_MODES,
    TRANSLATION_API_PROTOCOLS, TRANSLATION_THINKING_LEVELS, TRANSLATION_ENGINES, TRANSLATION_TABLE_MODES, TRANSLATION_TOC_MODES,
    DEFAULT_TRANSLATION_REFINE_MAX_ITEMS, DEFAULT_TRANSLATION_REFINE_MAX_TOKENS,
};
