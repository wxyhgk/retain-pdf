//! 后端写的 `translate.spec.json`。
use retainpdf_json::{to_string, Object, Style, Value};
use retainpdf_model_client::Connection;
use retainpdf_py::{self as py, str_or_empty, strip, truthy, Error, Py, Result};
use retainpdf_stage_base::paths::JobDir;
use retainpdf_stage_base::secrets::resolve_credential_ref;
use retainpdf_stage_base::spec::{existing_path, optional_path, required, StageSpec};
use retainpdf_translation_core::terms::parse_glossary_json;
use retainpdf_translation_workflow::engine::{Endpoint, Glossary, Request, LEGACY};
use std::path::{Path, PathBuf};

pub struct Spec {
    pub job_id: String,
    pub job_root: PathBuf,
    pub(crate) source_pdf: PathBuf,
    /// 没给就用归一化文档。
    pub(crate) layout_json: Option<PathBuf>,
    /// 审校的 Key 已经在里面；翻译的要等阶段开始了再定。
    pub(crate) request: Request,
    /// 翻译的 Key 在哪，如 `env:RETAIN_TRANSLATION_API_KEY`。
    pub(crate) credential_ref: String,
    pub(crate) translates_tables: bool,
    /// 目录、符号表一次翻完；不是的话照普通段落翻。
    pub(crate) translates_toc: bool,
    engine: String,
    /// 翻译、审校各自的接口协议和思考深度。
    settings: [[String; 2]; 2],
}

fn number(params: &Value, key: &str, default: i64) -> Result<i64> {
    let value = &params[key];
    if value.is_null() || value.as_str() == Some("") {
        return Ok(default);
    }
    py::int(value)?.as_i64().ok_or_else(|| Error::value(format!("stage spec field '{key}' is too large")))
}

/// 空的、0 都用默认。
fn count(params: &Value, key: &str, default: i64) -> Result<usize> {
    let value = if truthy(&params[key]) { number(params, key, default)? } else { default };
    Ok(usize::try_from(value).unwrap_or(0))
}

fn text(params: &Value, key: &str, default: &str) -> String {
    let value = str_or_empty(&params[key]);
    if value.is_empty() { default.into() } else { value.into_owned() }
}

fn choice(params: &Value, key: &str, default: &str) -> String {
    strip(&text(params, key, default)).to_lowercase()
}

impl Spec {
    pub fn load(path: &Path) -> Result<Self> {
        let StageSpec { job_id, job_root, inputs, params, .. } = StageSpec::load(path, "translate")?;
        if params.as_object().is_none() {
            return Err(Error::runtime("stage spec field 'params' must be an object"));
        }
        let ocr_dir = optional_path(&inputs, "ocr_stream_dir");
        let document = match &ocr_dir {
            // OCR 做完才写整份文档
            Some(_) => retainpdf_stage_base::paths::resolve(Path::new(&required(&inputs, "source_json")?)),
            None => existing_path(&inputs, "source_json", "source json")?,
        };
        let source_pdf = existing_path(&inputs, "source_pdf", "source pdf")?;
        let glossary = params.children("glossary_entries")?;
        let entries = to_string(&Value::Array(glossary.into_owned()), &Style::utf8(None));
        let endpoint = |prefix: &str| {
            let text = |key: &str| text(&params, &format!("{prefix}{key}"), "");
            Endpoint { model: text("model"), base_url: text("base_url"), api_key: String::new() }
        };
        let mut reviewer = endpoint("reviewer_");
        reviewer.model = strip(&reviewer.model).into();
        reviewer.base_url = strip(&reviewer.base_url).into();
        reviewer.api_key = resolve_credential_ref(&text(&params, "reviewer_credential_ref", ""))?;
        let invocation: Object =
            [("stage", "translate"), ("input_protocol", "stage_spec"), ("stage_spec_schema_version", "translate.stage.v1")]
                .into_iter()
                .collect();
        let entry_count = |key: &str| Ok::<_, Error>(count(&params, key, 0)? as i64);
        let request = Request {
            document,
            ocr_dir,
            source_pdf: Some(source_pdf.clone()),
            output_dir: job_root.join(JobDir::Translated.name()),
            start_page: number(&params, "start_page", 0)?,
            end_page: number(&params, "end_page", -1)?,
            translator: endpoint(""),
            reviewer,
            workers: count(&params, "workers", 1)?,
            batch_size: usize::try_from(number(&params, "batch_size", 8)?).unwrap_or(0),
            classify_batch_size: count(&params, "classify_batch_size", 12)?,
            mode: text(&params, "mode", "sci"),
            math_mode: text(&params, "math_mode", "direct_typst"),
            skips_titles: truthy(&params["skip_title_translation"]),
            rule_profile_name: text(&params, "rule_profile_name", "general_sci"),
            custom_rules_text: text(&params, "custom_rules_text", ""),
            context_mode: choice(&params, "context_mode", "needed"),
            glossary_mode: choice(&params, "glossary_mode", "matched"),
            memory_mode: choice(&params, "memory_mode", "matched"),
            preparation: choice(&params, "preparation", "off"),
            glossary: Glossary {
                entries: parse_glossary_json(&entries)?,
                id: text(&params, "glossary_id", ""),
                name: text(&params, "glossary_name", ""),
                resource_entries: entry_count("glossary_resource_entry_count")?,
                inline_entries: entry_count("glossary_inline_entry_count")?,
                overridden_entries: entry_count("glossary_overridden_entry_count")?,
            },
            invocation,
        };
        Ok(Self {
            job_id,
            job_root,
            source_pdf,
            layout_json: optional_path(&inputs, "layout_json"),
            request,
            credential_ref: text(&params, "credential_ref", ""),
            translates_tables: choice(&params, "tables", "keep") == "translate",
            translates_toc: choice(&params, "toc", "agent") != "translate",
            engine: choice(&params, "engine", LEGACY),
            settings: [
                [choice(&params, "api_protocol", "openai"), choice(&params, "thinking", "auto")],
                [choice(&params, "reviewer_api_protocol", ""), choice(&params, "reviewer_thinking", "")],
            ],
        })
    }

    /// 这一版还做不了的，说明是什么。
    pub fn unsupported(&self) -> Option<String> {
        if self.engine != "agent" {
            return Some(format!("engine {:?}", self.engine));
        }
        // 实验开关，默认关着；认上下文要在目录页截图上写行号，还没搬
        let context = std::env::var("RETAINPDF_TOC_CONTEXT").unwrap_or_default().trim().to_lowercase();
        (self.translates_toc && matches!(&*context, "rules" | "model")).then(|| "RETAINPDF_TOC_CONTEXT".into())
    }

    /// 翻译、审校的连接，登记以后各处按「地址 + 模型」查协议。
    pub(crate) fn connections(&self) -> [Connection<'_>; 2] {
        fn connect<'a>(endpoint: &'a Endpoint, [protocol, thinking]: &'a [String; 2]) -> Connection<'a> {
            Connection { base_url: &endpoint.base_url, model: &endpoint.model, protocol, thinking }
        }
        let [translator, reviewer] = &self.settings;
        [connect(&self.request.translator, translator), connect(&self.request.reviewer, reviewer)]
    }

    pub(crate) fn dir(&self, dir: JobDir) -> PathBuf {
        self.job_root.join(dir.name())
    }

    /// 后端建任务时就建好了各子目录，少了哪个是任务目录不对。
    pub(crate) fn check_dirs(&self) -> Result<()> {
        use JobDir::{Artifacts, Logs, Ocr, Rendered, Source, Translated};
        let dirs = [Source, Ocr, Translated, Rendered, Artifacts, Logs].map(|dir| self.dir(dir));
        match std::iter::once(&self.job_root).chain(&dirs).find(|dir| !dir.exists()) {
            Some(missing) => Err(Error::runtime(format!("job directory does not exist: {}", missing.display()))),
            None => Ok(()),
        }
    }
}
