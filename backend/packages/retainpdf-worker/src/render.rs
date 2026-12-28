//! 渲染。手机版在 `retainpdf-layout-agent`。学习版、精修、Typst 路线还只有 Python 版会做，整个交给它；渲染完重算翻译 QA 也是它做。
use crate::{failed, say};
use retainpdf_layout_agent as layout;
use retainpdf_render::stage::{self, Spec, Stop};
use retainpdf_stage_base::events::{EventWriter, Events, StdoutSink};
use retainpdf_stage_base::failure::Worker;
use retainpdf_stage_base::paths::JobDir;
use std::path::Path;
use std::process::Command;
use std::sync::Arc;

const WORKER: Worker<'static> = Worker { default_stage: "rendering", provider: "rendering", ocr_vendor: "" };

/// 起 Python 版，输出直接接到自己的标准输出上。它失败时原因已经自己打印了。
fn python(program: &Path, spec: &Path, extra: &[&str]) -> Result<(), String> {
    let status = Command::new(program).args(["-u", "-m", "retainpdf_pipeline.render", "--spec"]).arg(spec).args(extra).status();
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
    let spec = Spec::load(path).map_err(|error| failed(error, &WORKER))?;
    if let Some(what) = spec.unsupported() {
        let Some(program) = fallback else { return Err(format!("render: {what} is not supported")) };
        return python(program, path, &[]);
    }
    let events = EventWriter::new(&spec.job_id, &spec.dir(JobDir::Logs), "", StdoutSink).map_err(|error| failed(error, &WORKER))?;
    match stage::run(&spec, &Events::from(events), &say) {
        Ok(()) => {}
        Err(Stop::Failed(error)) => return Err(failed(error, &WORKER)),
        Err(Stop::Engine(failure)) => {
            let message = format!("rpr_fit 引擎没排成（{}）：{}", failure.code, failure.message);
            let Some(program) = fallback else { return Err(failed(retainpdf_stage_base::Error::runtime(message), &WORKER)) };
            say(&message);
            return python(program, path, &[]);
        }
    }
    if let Some(program) = fallback {
        // QA 只是报告，算不出来不影响渲染
        if let Err(error) = python(program, path, &["--refresh-qa"]) {
            say(&format!("translation qa: post-render refresh skipped: {error}"));
        }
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
}
