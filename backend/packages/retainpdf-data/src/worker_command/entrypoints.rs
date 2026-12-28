use crate::config::WorkerCommandRuntimeConfig;
use std::path::Path;

// Stage workers are independent OS processes: `python -m retainpdf_pipeline.<stage>`.

use super::command_builder::CommandBuilder;

#[cfg(test)]
pub(super) fn provider_case_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let mut cmd = CommandBuilder::new(
        config.python_bin,
        "retainpdf_pipeline.ocr",
        Some("provider-case"),
    );
    cmd.path_arg("--spec", spec_path);
    cmd.finish()
}

pub(super) fn provider_ocr_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let mut cmd = CommandBuilder::new(
        config.python_bin,
        "retainpdf_pipeline.ocr",
        Some("provider-ocr"),
    );
    cmd.path_arg("--spec", spec_path);
    cmd.finish()
}

pub(super) fn translate_only_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let mut cmd = CommandBuilder::new(config.python_bin, "retainpdf_pipeline.translate", None);
    cmd.path_arg("--spec", spec_path);
    cmd.finish()
}

/// 渲染是 Rust 的：`<后端程序> render-only --spec ... --python ...`（`retainpdf-worker`）。学习版、手机版、精修、
/// Typst 路线它还做不了，用后面那个 Python 起 `retainpdf_pipeline.render`；渲染完重算翻译 QA 也用它。
pub(super) fn render_only_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let mut command = worker_command(config, "render-only", spec_path);
    command.extend(["--python".into(), config.python_bin.to_string()]);
    command
}

pub(super) fn domain_prewarm_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let mut cmd = CommandBuilder::new(config.python_bin, "retainpdf_pipeline.translate.entrypoints.domain_prewarm", None);
    cmd.path_arg("--spec", spec_path);
    cmd.finish()
}

/// 归一化已经是 Rust 的：`<后端程序> normalize-ocr --spec ...`（`retainpdf-worker`）。
pub(super) fn normalize_ocr_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    worker_command(config, "normalize-ocr", spec_path)
}

fn worker_command(config: &WorkerCommandRuntimeConfig<'_>, stage: &str, spec_path: &Path) -> Vec<String> {
    let spec_path = spec_path.to_string_lossy().into_owned();
    vec![config.worker_command.to_string(), stage.into(), "--spec".into(), spec_path]
}
