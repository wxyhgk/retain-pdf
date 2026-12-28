//! 翻译。普通翻译引擎还只有 Python 版，整个交给它。
use crate::failed;
use retainpdf_http::{on_terminate, ModelHttp};
use retainpdf_stage_base::failure::{report_failure, Worker};
use retainpdf_translate::Spec;
use retainpdf_translation_core::artifacts::DispatchGate;
use retainpdf_translation_workflow::shutdown;
use std::path::Path;
use std::process::Command;
use std::sync::Arc;

const WORKER: Worker<'static> = Worker { default_stage: "translation", provider: "translation", ocr_vendor: "" };

pub fn run(path: &Path, fallback: Option<&Path>) -> Result<(), String> {
    let spec = Spec::load(path).map_err(|error| failed(error, &WORKER))?;
    if let Some(what) = spec.unsupported() {
        let Some(program) = fallback else { return Err(format!("translate: {what} is not supported")) };
        return python(program, path);
    }
    let gate = Arc::new(DispatchGate::default());
    let closing = gate.clone();
    let stop = move || {
        shutdown::drain(&closing, shutdown::grace());
        std::process::exit(shutdown::EXIT_CODE);
    };
    on_terminate(stop).map_err(|error| format!("cannot listen for SIGTERM: {error}"))?;
    retainpdf_translate::run(&spec, Arc::new(ModelHttp::keep_alive()), &gate)
        .map_err(|error| format!("{}: {error}\n{}", error.kind(), report_failure(&error.info, &WORKER)))
}

pub fn prewarm(path: &Path) -> bool {
    retainpdf_translate::prewarm_domain(path, Arc::new(ModelHttp::default()));
    true
}

fn command(program: &Path, spec: &Path) -> Command {
    let mut command = Command::new(program);
    command.args(["-u", "-m", "retainpdf_pipeline.translate", "--spec"]).arg(spec);
    command
}

/// 整个进程换成 Python 版：停止信号、退出码都直接是它的，它排空在途请求时不会先被当成已经退了。
#[cfg(unix)]
fn python(program: &Path, spec: &Path) -> Result<(), String> {
    let error = std::os::unix::process::CommandExt::exec(&mut command(program, spec));
    Err(format!("cannot start {}: {error}", program.display()))
}

#[cfg(not(unix))]
fn python(program: &Path, spec: &Path) -> Result<(), String> {
    match command(program, spec).status() {
        Ok(status) if status.success() => Ok(()),
        // 它失败的原因已经自己打印了
        Ok(status) => Err(format!("translate worker (python) failed: {status}")),
        Err(error) => Err(format!("cannot start {}: {error}", program.display())),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_classic_engine_goes_to_python_whole() {
        let command = command(Path::new("/venv/python"), Path::new("/job/translate.spec.json"));
        assert_eq!(command.get_program(), "/venv/python");
        let args: Vec<_> = command.get_args().collect();
        assert_eq!(args, ["-u", "-m", "retainpdf_pipeline.translate", "--spec", "/job/translate.spec.json"]);
    }
}
