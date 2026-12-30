//! 渲染：学习版先换好英文词，要精修的先精修，再排版，最后重算翻译质量报告；手机版交给 `retainpdf-layout-agent`。
use crate::{failed, refine, say};
use retainpdf_layout_agent as layout;
use retainpdf_render::engine::Failure;
use retainpdf_render::stage::{self, Spec, Stop};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_stage_base::events::{EventWriter, Events, StdoutSink};
use retainpdf_stage_base::failure::Worker;
use retainpdf_stage_base::paths::JobDir;
use retainpdf_stage_base::spec::StageSpec;
use retainpdf_translation_services::qa::refresh_after_render;
use std::path::Path;
use std::sync::Arc;

const WORKER: Worker<'static> = Worker { default_stage: "rendering", provider: "rendering", ocr_vendor: "" };

/// 引擎的原因带上失败码。译文还在，只要重新渲染。
fn engine_failure(failure: Failure) -> ErrorInfo {
    let (code, what) = if failure.is_unavailable() { ("render_engine_unavailable", "排版引擎用不了") } else { ("render_engine_failed", "排版引擎没排成") };
    ErrorInfo {
        failure_code: code.into(),
        failure_stage: "render".into(),
        failure_summary: format!("{what}：{}", failure.message),
        ..ErrorInfo::new("RenderEngineError", format!("{}（{}）", failure.message, failure.code))
    }
}

/// 要做手机版就做，返回做成没有；普通渲染是 `None`。没成时原因已经打到标准错误。
pub fn phone(path: &Path) -> Option<bool> {
    let done = layout::Spec::load(path).and_then(|spec| {
        let Some(spec) = spec else { return Ok(None) };
        Ok(Some(layout::run(&spec, Arc::new(retainpdf_http::ModelHttp::default()), &WORKER)))
    });
    done.unwrap_or_else(|error| {
        eprintln!("{}", failed(error, &WORKER));
        Some(false)
    })
}

pub fn run(path: &Path) -> Result<(), String> {
    // 学习版的译文目录这时才有，读渲染说明时要它在
    retainpdf_study::build_for_render(path).map_err(|error| failed(error, &WORKER))?;
    let spec = Spec::load(path).map_err(|error| failed(error, &WORKER))?;
    let params = StageSpec::load(path, "render").map_err(|error| failed(error, &WORKER))?.params;
    let events = EventWriter::new(&spec.job_id, &spec.dir(JobDir::Logs), "", StdoutSink).map_err(|error| failed(error, &WORKER))?;
    let events = Events::from(events);
    refine::run(&spec, &params, &events);
    stage::run_with_report(&spec, &events, &say, || {
        if !spec.is_study() {
            refresh_after_render(&spec.job_root, Some(spec.translations_dir()));
        }
    })
    .map_err(|stop| match stop {
        Stop::Failed(error) => failed(error, &WORKER),
        Stop::Engine(failure) => failed(engine_failure(failure), &WORKER),
    })?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use retainpdf_stage_base::failure::classify;

    #[test]
    fn an_engine_that_cannot_run_is_told_apart_from_one_that_failed() {
        let of = |code, message: &str| classify(&engine_failure(Failure::new(code, message)), &WORKER);
        let missing = of("node_not_found", "找不到 node");
        assert_eq!((&*missing.code, missing.category, missing.is_retryable), ("render_engine_unavailable", "environment", false));
        assert_eq!((&*missing.stage, &*missing.summary), ("render", "排版引擎用不了：找不到 node"));
        // 引擎的话里有什么都不改判
        let failed = of("engine_error", "typst error: Connection refused");
        assert_eq!((&*failed.code, failed.category, failed.is_retryable), ("render_engine_failed", "render", true));
        assert!(failed.detail.ends_with("（engine_error）"));
    }

    #[test]
    fn a_study_version_without_its_source_fails_before_rendering() {
        let dir = std::env::temp_dir().join(format!("retainpdf-worker-study-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let spec = dir.join("render.spec.json");
        let text = format!(
            r#"{{"schema_version":"render.stage.v1","stage":"render","job":{{"job_id":"j","job_root":"{0}","workflow":"render"}},
                "inputs":{{"translations_dir":"{0}/translated"}},"params":{{"study":{{"source_translations_dir":"{0}/gone","level":"cet6"}}}}}}"#,
            dir.display()
        );
        std::fs::write(&spec, text).unwrap();
        // 不能拿没换词的译文充数
        assert!(run(&spec).is_err());
        assert!(!dir.join("rendered").exists());
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
