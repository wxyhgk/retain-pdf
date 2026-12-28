//! 翻译。还做不了的整个交给 Python 版。
use crate::{failed, say};
use retainpdf_http::{on_terminate, ModelHttp};
use retainpdf_json::{to_string, Style, Value};
use retainpdf_stage_base::failure::{report_failure, Worker};
use retainpdf_translate::Spec;
use retainpdf_translation_core::artifacts::DispatchGate;
use retainpdf_translation_workflow::shutdown;
use std::ffi::OsString;
use std::io::Read;
use std::path::Path;
use std::process::{Command, ExitCode};
use std::sync::atomic::{AtomicBool, Ordering};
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

/// `translation-replay --job-root <目录> --item-id <块号>`；请求的日志也在标准输出，结果是最后一行。
pub fn replay(args: &[OsString]) -> Option<ExitCode> {
    let (job_root, item_id) = one_item(args)?;
    let done = retainpdf_translate::replay(job_root, item_id, Arc::new(ModelHttp::default()));
    Some(answer(done.map_err(|error| format!("{}: {error}", error.kind()))))
}

/// `--job-root <目录> --item-id <块号>`
fn one_item(args: &[OsString]) -> Option<(&Path, &str)> {
    let [root, job_root, item, item_id] = args else { return None };
    (root == "--job-root" && item == "--item-id").then_some((Path::new(job_root), item_id.to_str()?))
}

/// `translation-revise --job-root <目录> --item-id <块号>`，要改成什么从标准输入读。
///
/// 收到停止信号就把写了一半的退回去再退出；来不及退就被杀的，下一次改的时候收拾。
pub fn revise(args: &[OsString]) -> Option<ExitCode> {
    let (job_root, item_id) = one_item(args)?;
    let run = || -> Result<Value, String> {
        let stopped = Arc::new(AtomicBool::new(false));
        let stop = stopped.clone();
        on_terminate(move || stop.store(true, Ordering::SeqCst)).map_err(|error| format!("cannot listen for SIGTERM: {error}"))?;
        let mut request = String::new();
        std::io::stdin().read_to_string(&mut request).map_err(|error| format!("cannot read the request: {error}"))?;
        retainpdf_translate::revise(job_root, item_id, &request, &|| stopped.load(Ordering::SeqCst))
            .map_err(|error| format!("{}: {error}", error.kind))
    };
    Some(answer(run()))
}

/// `diagnose-failure --input-json <文件> --model <模型> --base-url <地址>`；请求的日志也在标准输出，结果是最后一行。
pub fn diagnose(args: &[OsString]) -> Option<ExitCode> {
    let [input, context, model_flag, model, url_flag, base_url] = args else { return None };
    if input != "--input-json" || model_flag != "--model" || url_flag != "--base-url" {
        return None;
    }
    let (model, base_url) = (model.to_str()?, base_url.to_str()?);
    let done = retainpdf_translate::diagnose_failure(Path::new(context), model, base_url, Arc::new(ModelHttp::default()));
    Some(answer(done.map_err(|error| format!("{}: {error}", error.kind()))))
}

/// 结果是标准输出的一行 JSON。
fn answer(result: Result<Value, String>) -> ExitCode {
    match result {
        Ok(result) => {
            say(&to_string(&result, &Style::utf8(None)));
            ExitCode::SUCCESS
        }
        Err(error) => {
            eprintln!("{error}");
            ExitCode::FAILURE
        }
    }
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
    fn what_it_cannot_do_goes_to_python_whole() {
        let command = command(Path::new("/venv/python"), Path::new("/job/translate.spec.json"));
        assert_eq!(command.get_program(), "/venv/python");
        let args: Vec<_> = command.get_args().collect();
        assert_eq!(args, ["-u", "-m", "retainpdf_pipeline.translate", "--spec", "/job/translate.spec.json"]);
    }
}
