use crate::config::WorkerCommandRuntimeConfig;
use std::path::Path;

// Stage workers are independent OS processes: this program itself, started with the stage as its subcommand.

pub(super) fn provider_ocr_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    worker_command(config, "provider-ocr", spec_path)
}

/// 翻译是 Rust 的：`<后端程序> translate-only --spec ... --python ...`（`retainpdf-worker`）。
/// 只有打开了实验开关 `RETAINPDF_TOC_CONTEXT` 时才用后面那个 Python 起 `retainpdf_pipeline.translate`。
pub(super) fn translate_only_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    let mut command = worker_command(config, "translate-only", spec_path);
    command.extend(["--python".into(), config.python_bin.to_string()]);
    command
}

/// 渲染只有 Rust 版：`<后端程序> render-only --spec ...`（`retainpdf-worker`），学习版、手机版、精修也走它。
pub(super) fn render_only_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    worker_command(config, "render-only", spec_path)
}

pub(super) fn domain_prewarm_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    worker_command(config, "prewarm-domain", spec_path)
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
