"""render-only worker：渲染，完成后带上这次的排版 fit 报告重算一次翻译 QA。

render 阶段不能 import translate（阶段解耦），所以跨阶段编排放在 runtime 层。渲染前的精修（``params.refine``）不在这里：
交过来之前 Rust worker 已经做完了（``retainpdf-translation-refine``，2026-12-28）。
手机版（``params.phone``）也不到这里来，同样是 Rust 渲染 worker 直接做（``retainpdf-layout-agent``）。
学习版（自己重新排版时也一样）不算 QA：正文里的英文是有意放的，会当成漏翻。
普通渲染从 2026-12-28 起由后端自己的 Rust worker 做（``retainpdf-worker``），它做不了的才整个交到这里；学习版的译文目录
（``params.study``）交过来之前 Rust 那边已经生成好了（``retainpdf-study``）。
QA 失败只记日志，不影响渲染结果。
"""
from __future__ import annotations

import argparse
from pathlib import Path

from retainpdf_pipeline.foundation.shared.stage_specs import RenderStageSpec
from retainpdf_pipeline.render.workflow.render_only import main as render_only_main
from retainpdf_translation.public import refresh_translation_qa_after_render


def _spec_path_from_argv() -> Path:
    parser = argparse.ArgumentParser(add_help=False)
    parser.add_argument("--spec", type=str, required=True)
    args, _unknown = parser.parse_known_args()
    return Path(args.spec)


def is_study_translations_dir(translations_dir: Path) -> bool:
    """学习版的译文目录里有换词统计（Rust 的 ``retainpdf-study`` 写的）。"""
    return (translations_dir / "study.v1.json").is_file()


def refresh_translation_qa_for_render_spec(spec_path: Path) -> Path | None:
    try:
        spec = RenderStageSpec.load(spec_path)
        job_root = Path(spec.job_dirs.root)
        translations_dir = Path(spec.inputs.translations_dir).resolve()
    except Exception as exc:  # noqa: BLE001 - QA 只是报告，失败不能拖垮渲染
        print(f"translation qa: post-render refresh skipped, cannot read render spec: {exc}", flush=True)
        return None
    if is_study_translations_dir(translations_dir):
        return None
    return refresh_translation_qa_after_render(job_root, translations_dir=translations_dir)


def main() -> None:
    render_only_main()
    refresh_translation_qa_for_render_spec(_spec_path_from_argv())


__all__ = [
    "main",
    "refresh_translation_qa_for_render_spec",
]
