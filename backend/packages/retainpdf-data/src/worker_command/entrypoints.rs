use crate::config::WorkerCommandRuntimeConfig;
use std::path::Path;

// Stage workers are independent OS processes: `python -m retainpdf_pipeline.<stage>`, or this program itself.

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
    worker_command(config, "provider-ocr", spec_path)
}

pub(super) fn translate_only_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let mut cmd = CommandBuilder::new(config.python_bin, "retainpdf_pipeline.translate", None);
    cmd.path_arg("--spec", spec_path);
    cmd.finish()
}

pub(super) fn render_only_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let mut cmd = CommandBuilder::new(config.python_bin, "retainpdf_pipeline.render", None);
    cmd.path_arg("--spec", spec_path);
    cmd.finish()
}

/// 渲染准备阶段：`python -m retainpdf_pipeline.render.workflow.prepare_stage --spec ...`。
pub(super) fn domain_prewarm_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let mut cmd = CommandBuilder::new(config.python_bin, "retainpdf_pipeline.translate.entrypoints.domain_prewarm", None);
    cmd.path_arg("--spec", spec_path);
    cmd.finish()
}

pub(super) fn render_prepare_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let mut cmd = CommandBuilder::new(
        config.python_bin,
        "retainpdf_pipeline.render.workflow.prepare_stage",
        None,
    );
    cmd.path_arg("--spec", spec_path);
    cmd.finish()
}

/// 已经是 Rust 的阶段：`<后端程序> <阶段> --spec ...`（`retainpdf-worker`）。
fn worker_command(config: &WorkerCommandRuntimeConfig<'_>, stage: &str, spec_path: &Path) -> Vec<String> {
    let spec_path = spec_path.to_string_lossy().into_owned();
    vec![config.worker_command.to_string(), stage.into(), "--spec".into(), spec_path]
}

pub(super) fn normalize_ocr_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    worker_command(config, "normalize-ocr", spec_path)
}
