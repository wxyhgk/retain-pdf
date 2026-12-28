use crate::config::WorkerCommandRuntimeConfig;
use std::path::Path;

// Stage workers are independent OS processes: `python -m retainpdf_pipeline.<stage>`, or this program itself.

use super::command_builder::CommandBuilder;

pub(super) fn provider_ocr_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    worker_command(config, "provider-ocr", spec_path)
}

/// 翻译的 agent 引擎是 Rust 的：`<后端程序> translate-only --spec ... --python ...`（`retainpdf-worker`）；
/// 普通引擎还没搬，用后面那个 Python 起 `retainpdf_pipeline.translate`。
pub(super) fn translate_only_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    with_python(config, worker_command(config, "translate-only", spec_path))
}

/// 渲染是 Rust 的：`<后端程序> render-only --spec ... --python ...`（`retainpdf-worker`）。学习版、手机版、精修、
/// Typst 路线它还做不了，用后面那个 Python 起 `retainpdf_pipeline.render`；渲染完重算翻译 QA 也用它。
pub(super) fn render_only_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    with_python(config, worker_command(config, "render-only", spec_path))
}

/// 和这个任务的翻译用同一种语言的版本：缓存按原文开头两页的文字认，两边取出来的字偶尔差几个空格，混着用会白问一次。
pub(super) fn domain_prewarm_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    engine: &str,
    spec_path: &Path,
) -> Vec<String> {
    if engine == "agent" {
        return worker_command(config, "prewarm-domain", spec_path);
    }
    let mut cmd = CommandBuilder::new(config.python_bin, "retainpdf_pipeline.translate.entrypoints.domain_prewarm", None);
    cmd.path_arg("--spec", spec_path);
    cmd.finish()
}

/// 已经是 Rust 的阶段：`<后端程序> <阶段> --spec ...`（`retainpdf-worker`）。
fn worker_command(config: &WorkerCommandRuntimeConfig<'_>, stage: &str, spec_path: &Path) -> Vec<String> {
    let spec_path = spec_path.to_string_lossy().into_owned();
    vec![config.worker_command.to_string(), stage.into(), "--spec".into(), spec_path]
}

fn with_python(config: &WorkerCommandRuntimeConfig<'_>, mut command: Vec<String>) -> Vec<String> {
    command.extend(["--python".into(), config.python_bin.to_string()]);
    command
}

pub(super) fn normalize_ocr_command(
    config: &WorkerCommandRuntimeConfig<'_>,
    spec_path: &Path,
) -> Vec<String> {
    worker_command(config, "normalize-ocr", spec_path)
}
