//! 渲染：学习版先换好英文词，要精修的先精修，再排版，最后重算翻译质量报告；手机版交给 `retainpdf-layout-agent`。Typst 路线还只有 Python 版会做，交给它。
use crate::{failed, refine, say};
use retainpdf_layout_agent as layout;
use retainpdf_render::stage::{self, Spec, Stop};
use retainpdf_stage_base::events::{EventWriter, Events, StdoutSink};
use retainpdf_stage_base::failure::Worker;
use retainpdf_stage_base::paths::JobDir;
use retainpdf_stage_base::spec::StageSpec;
use retainpdf_translation_services::qa::refresh_after_render;
use std::path::Path;
use std::process::Command;
use std::sync::Arc;

const WORKER: Worker<'static> = Worker { default_stage: "rendering", provider: "rendering", ocr_vendor: "" };

/// 起 Python 版，输出直接接到自己的标准输出上。它失败时原因已经自己打印了；翻译质量报告它自己重算。
fn python(program: &Path, spec: &Path) -> Result<(), String> {
    let status = Command::new(program).args(["-u", "-m", "retainpdf_pipeline.render", "--spec"]).arg(spec).status();
    match status {
        Ok(status) if status.success() => Ok(()),
        Ok(status) => Err(format!("render worker (python) failed: {status}")),
        Err(error) => Err(format!("cannot start {}: {error}", program.display())),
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

pub fn run(path: &Path, fallback: Option<&Path>) -> Result<(), String> {
    // 学习版的译文目录这时才有，读渲染说明时要它在
    retainpdf_study::build_for_render(path).map_err(|error| failed(error, &WORKER))?;
    let spec = Spec::load(path).map_err(|error| failed(error, &WORKER))?;
    let params = StageSpec::load(path, "render").map_err(|error| failed(error, &WORKER))?.params;
    let events = EventWriter::new(&spec.job_id, &spec.dir(JobDir::Logs), "", StdoutSink).map_err(|error| failed(error, &WORKER))?;
    let events = Events::from(events);
    refine::run(&spec, &params, &events);
    if let Some(what) = spec.unsupported() {
        let Some(program) = fallback else { return Err(format!("render: {what} is not supported")) };
        return python(program, path);
    }
    match stage::run(&spec, &events, &say) {
        Ok(()) => {}
        Err(Stop::Failed(error)) => return Err(failed(error, &WORKER)),
        Err(Stop::Engine(failure)) => {
            let message = format!("rpr_fit 引擎没排成（{}）：{}", failure.code, failure.message);
            let Some(program) = fallback else { return Err(failed(retainpdf_stage_base::Error::runtime(message), &WORKER)) };
            say(&message);
            return python(program, path);
        }
    }
    if !spec.is_study() {
        refresh_after_render(&spec.job_root, Some(spec.translations_dir()));
    }
    Ok(())
}

#[cfg(all(test, unix))]
mod tests {
    use super::*;
    use std::os::unix::fs::PermissionsExt;

    /// 假的 Python 把收到的参数记下来，退出码由用例定。
    fn python_that_exits(dir: &Path, code: i32) -> std::path::PathBuf {
        let script = dir.join("python");
        std::fs::write(&script, format!("#!/bin/sh\necho \"$@\" >> '{}'\nexit {code}\n", dir.join("calls").display())).unwrap();
        std::fs::set_permissions(&script, std::fs::Permissions::from_mode(0o755)).unwrap();
        script
    }

    #[test]
    fn what_rust_cannot_do_goes_to_python_whole() {
        let dir = std::env::temp_dir().join(format!("retainpdf-worker-render-{}", std::process::id()));
        std::fs::create_dir_all(dir.join("translated")).unwrap();
        std::fs::write(dir.join("a.pdf"), "").unwrap();
        let spec = dir.join("render.spec.json");
        let text = format!(
            r#"{{"schema_version":"render.stage.v1","stage":"render","job":{{"job_id":"j","job_root":"{0}","workflow":"book"}},
                "inputs":{{"source_pdf":"{0}/a.pdf","translations_dir":"{0}/translated"}},"params":{{"engine":"typst"}}}}"#,
            dir.display()
        );
        std::fs::write(&spec, text).unwrap();
        let expected = format!("-u -m retainpdf_pipeline.render --spec {}\n", spec.display());
        assert_eq!(run(&spec, Some(&python_that_exits(&dir, 0))), Ok(()));
        assert_eq!(std::fs::read_to_string(dir.join("calls")).unwrap(), expected);
        assert!(run(&spec, Some(&python_that_exits(&dir, 3))).unwrap_err().contains("exit status: 3"));
        assert!(run(&spec, None).unwrap_err().contains("engine \"typst\" is not supported"));
        std::fs::remove_dir_all(&dir).unwrap();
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
        assert!(run(&spec, Some(&python_that_exits(&dir, 0))).is_err());
        assert!(!dir.join("calls").exists());
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
