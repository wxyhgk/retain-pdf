"""render-only worker：渲染，完成后带上这次的排版 fit 报告重算一次翻译 QA。

render 阶段不能 import translate（阶段解耦），所以跨阶段编排放在 runtime 层。渲染前的精修（``params.refine``）不在这里：
交过来之前 Rust worker 已经做完了（``retainpdf-translation-refine``，2026-12-28）。
有 ``params.phone``（手机版，2026-12-26）时上面几步都不做，整个交给 ``phone_layout.py``：让模型把选的几页排成单栏。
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


def _optional_spec_path_from_argv() -> Path | None:
    # 看是不是手机版时不能因为参数问题先于 render-only 报错：缺 --spec 时交给 render-only 自己的参数解析去报。
    parser = argparse.ArgumentParser(add_help=False)
    parser.add_argument("--spec", type=str, default="")
    args, _unknown = parser.parse_known_args()
    return Path(args.spec) if args.spec else None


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


def make_phone_layout_for_render_spec(spec_path: Path | None) -> bool:
    """这个 spec 是手机版就做完它、返回 True；普通渲染和学习版返回 False，什么都不做。"""
    if spec_path is None or not spec_path.is_file():
        return False  # spec 不在由后面的步骤报，和以前一样
    spec = RenderStageSpec.load(spec_path)
    if spec.params.phone is None:
        return False
    # 用到才 import：普通渲染不用带上模型请求和重排 agent
    from retainpdf_pipeline.runtime.pipeline.phone_layout import run_phone_layout

    run_phone_layout(spec)
    return True


def main() -> None:
    if make_phone_layout_for_render_spec(_optional_spec_path_from_argv()):
        return
    render_only_main()
    refresh_translation_qa_for_render_spec(_spec_path_from_argv())


__all__ = [
    "main",
    "make_phone_layout_for_render_spec",
    "refresh_translation_qa_for_render_spec",
]
