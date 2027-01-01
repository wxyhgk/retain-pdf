//! 翻译。
use crate::{failed, say, small_ocr};
use retainpdf_http::{on_terminate, ModelHttp};
use retainpdf_json::{to_string, Style, Value};
use retainpdf_stage_base::failure::{report_failure, Worker};
use retainpdf_translate::Spec;
use retainpdf_translation_core::artifacts::DispatchGate;
use retainpdf_translation_workflow::shutdown;
use std::ffi::OsString;
use std::io::Read;
use std::path::Path;
use std::process::ExitCode;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

const WORKER: Worker<'static> = Worker { default_stage: "translation", provider: "translation", ocr_vendor: "" };

pub fn pipeline(path: &Path, next: &Path) -> Result<(), String> {
    use retainpdf_stage_base::spec::StageSpec;
    let first = StageSpec::load(path, "translate").map_err(|error| failed(error, &WORKER))?;
    let second = StageSpec::load(next, "render").map_err(|error| failed(error, &WORKER))?;
    if first.job_id != second.job_id || first.job_root != second.job_root || first.inputs["source_pdf"] != second.inputs["source_pdf"] {
        return Err("translate and render must belong to the same job and source".into());
    }
    retainpdf_render::incremental::resident(|| {
        run_stage(path, true)?;
        say("incremental: resident_handoff");
        let result = crate::render::run(next);
        if result.is_err() {
            retainpdf_translation_services::qa::refresh_after_render(&first.job_root, None);
        }
        result
    })
}

pub fn run(path: &Path) -> Result<(), String> {
    run_stage(path, false)
}

fn run_stage(path: &Path, chained: bool) -> Result<(), String> {
    let spec = Spec::load(path).map_err(|error| failed(error, &WORKER))?;
    let gate = Arc::new(DispatchGate::default());
    let closing = gate.clone();
    let stop = move || {
        shutdown::drain(&closing, shutdown::grace());
        std::process::exit(shutdown::EXIT_CODE);
    };
    on_terminate(stop).map_err(|error| format!("cannot listen for SIGTERM: {error}"))?;
    retainpdf_translate::run_stage(&spec, Arc::new(ModelHttp::keep_alive()), &gate, &small_ocr, chained)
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
