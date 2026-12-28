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

/// 归一化已经是 Rust 的：`<后端程序> normalize-ocr --spec ...`（`retainpdf-worker`）。
pub(super) fn normalize_ocr_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let spec_path = spec_path.to_string_lossy().into_owned();
    vec![config.worker_command.to_string(), "normalize-ocr".into(), "--spec".into(), spec_path]
}
