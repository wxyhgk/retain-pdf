//! 翻译引擎的口子：底座备好 [`Run`]，引擎翻完整本书交回来。底座不认识任何一个引擎，由调用方传一个 [`Engine`] 进来。
use crate::checkpoint::Session;
use retainpdf_json::{Object, Value};
use retainpdf_model_client::{Client, ControlContext, Error, Result};
use retainpdf_model_wire::openai_base;
use retainpdf_py::strip;
use retainpdf_stage_base::events::{EventSink, Events};
use retainpdf_stage_base::ocr_stream::{wait_for_ocr_stream, OcrStreamState};
use retainpdf_translation_core::artifacts::{DispatchGate, RunDiagnostics};
use retainpdf_translation_core::terms::GlossaryEntry;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::policy::PolicyConfig;
use std::ops::RangeInclusive;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::Duration;

/// 普通翻译的名字。它的断点、清单里不写引擎名，和有别的引擎之前一样。
pub const LEGACY: &str = "legacy";

/// 一个翻译引擎。只有 `name`、`translate` 必须写。
pub trait Engine {
    /// 任务参数里的 `translation.engine`。
    fn name(&self) -> &'static str;

    /// 进断点指纹的几项，如引擎的版本号：变了就不能接着上次的译文翻。普通翻译不许加，不然正在跑的旧任务接不上。
    fn identity(&self) -> Object {
        Object::new()
    }

    /// 改掉这个引擎不认的参数，最先调。
    fn adapt(&self, _request: &mut Request) {}

    /// 能边 OCR 边翻。不能的话 OCR 做完才叫它，[`Run::stream`] 是空的。
    fn follows_ocr(&self) -> bool {
        false
    }

    /// 实际一批几块，写进运行诊断。
    fn batch_size(&self, plan: &Plan, _context: &ControlContext) -> usize {
        plan.request.batch_size.max(1)
    }

    /// 译前准备（全书术语、风格指南）。`mode` 是 `off` 时不叫。
    fn prepare(&self, _plan: &Plan, mode: &str) -> Result<Preparation> {
        let name = self.name();
        Err(Error::value(format!("translation engine '{name}' does not support translation.preparation='{mode}'")))
    }

    /// 翻完整本：译文落盘、断点走到 [`crate::checkpoint::Phase::Validating`]。
    fn translate(&self, run: &mut Run) -> Result<Translated>;
}

/// 翻完的书。
pub struct Translated {
    pub pages: Pages,
    /// 每页一份，见 [`crate::pages::page_summaries`]。
    pub summaries: Vec<Value>,
}

/// 译前准备的结果。只出产物、不注入时前两项是空的。
#[derive(Clone, Debug, Default)]
pub struct Preparation {
    pub style_guidance: String,
    pub term_base: Vec<GlossaryEntry>,
    /// 进断点指纹：产物换了就不能接着上次的译文翻。
    pub identity: Object,
}

/// 模型的连接。
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct Endpoint {
    pub model: String,
    pub base_url: String,
    pub api_key: String,
}

/// 任务要怎么翻。
#[derive(Clone, Debug, Default)]
pub struct Request {
    /// 归一化文档。边 OCR 边翻时可能还没有。
    pub document: PathBuf,
    /// 给了就不等 OCR 做完，跟着它公布的页翻。
    pub ocr_dir: Option<PathBuf>,
    pub source_pdf: Option<PathBuf>,
    /// 译文目录。
    pub output_dir: PathBuf,
    /// 从 0 数；`end_page` 是负数就到最后一页。
    pub start_page: i64,
    pub end_page: i64,
    pub translator: Endpoint,
    /// 用户给审校另配的，没填的项是空的。要用的话看 [`Request::reviewer`]。
    pub reviewer: Endpoint,
    pub workers: usize,
    pub batch_size: usize,
    pub classify_batch_size: usize,
    pub mode: String,
    pub math_mode: String,
    pub skips_titles: bool,
    pub rule_profile_name: String,
    /// 用户自己写的规则。
    pub custom_rules_text: String,
    pub context_mode: String,
    pub glossary_mode: String,
    pub memory_mode: String,
    pub preparation: String,
    pub glossary: Glossary,
    /// 谁发起的，照抄进清单。
    pub invocation: Object,
}

/// 用户的术语表。
#[derive(Clone, Debug, Default)]
pub struct Glossary {
    pub entries: Vec<GlossaryEntry>,
    pub id: String,
    pub name: String,
    /// 从术语表资源来的、随任务写的、被盖掉的各几条。
    pub resource_entries: i64,
    pub inline_entries: i64,
    pub overridden_entries: i64,
}

impl Request {
    /// 审校用的连接，没另配的项跟翻译一样；一项都没配是 `None`。
    ///
    /// 换了地址又没给 Key 时 Key 是空的：不能把一家的 Key 发给另一家。
    pub fn reviewer(&self) -> Option<Endpoint> {
        let Endpoint { model, base_url, api_key } = &self.reviewer;
        let [model, base_url, api_key] = [model, base_url, api_key].map(|text| strip(text));
        if model.is_empty() && base_url.is_empty() && api_key.is_empty() {
            return None;
        }
        let or = |own: &str, other: &str| if own.is_empty() { other.to_owned() } else { own.to_owned() };
        let is_same_host = base_url.is_empty() || openai_base(base_url) == openai_base(&self.translator.base_url);
        Some(Endpoint {
            model: or(model, &self.translator.model),
            base_url: or(base_url, &self.translator.base_url),
            api_key: or(api_key, if is_same_host { &self.translator.api_key } else { "" }),
        })
    }
}

/// 一个进程里各处共用的。
#[derive(Clone, Copy)]
pub struct Shared<'a> {
    pub client: &'a Arc<Client>,
    pub events: &'a Events,
    /// 断点提交往哪报。
    pub sink: &'a dyn EventSink,
    /// 被要求停下时关上，见 [`crate::shutdown::drain`]。
    pub gate: &'a Arc<DispatchGate>,
}

/// 开翻前定好的。
pub struct Plan<'a> {
    pub request: &'a Request,
    pub shared: Shared<'a>,
    pub diagnostics: Arc<RunDiagnostics>,
    /// 归一化文档；边 OCR 边翻时只有已经到的页。
    pub document: Value,
    /// 翻哪几页，从 0 数。
    pub pages: RangeInclusive<usize>,
    pub policy: PolicyConfig,
    /// 目录定的译文，块号 → 译文，已经写进 `document`。
    pub fixed_translations: Object,
    /// 这本书的术语（符号表的说明定的译），用户术语表里有的不在里面。
    pub book_terms: Vec<GlossaryEntry>,
}

/// 引擎翻一本书要用的。
pub struct Run<'a> {
    pub plan: &'a Plan<'a>,
    /// 每次请求带着的说明、术语。
    pub context: &'a ControlContext,
    /// 建计划时等到的那一版 OCR 清单，至少有一页；整本翻时是 `None`。后面的用 [`Run::wait_for_ocr`] 等。
    pub stream: Option<&'a OcrStreamState>,
    pub checkpoint: Session<'a>,
}

impl Run<'_> {
    /// 等比 `after_seq` 新的一版 OCR 清单。
    pub fn wait_for_ocr(&self, after_seq: i64) -> Result<OcrStreamState> {
        let Some(dir) = &self.plan.request.ocr_dir else { return Err(Error::value("没有边 OCR 边翻")) };
        wait_for_ocr(dir, after_seq)
    }
}

pub(crate) fn wait_for_ocr(dir: &Path, after_seq: i64) -> Result<OcrStreamState> {
    let pause = || {
        std::thread::sleep(Duration::from_millis(500));
        Ok(())
    };
    Ok(wait_for_ocr_stream(dir, after_seq, pause)?)
}
