"""Console-script adapters for the RetainPDF Python worker entrypoints."""

from __future__ import annotations

from collections.abc import Callable
import sys

from retainpdf_pipeline.foundation.shared.structured_errors import run_imported_main


def _run_structured(
    module: str,
    *,
    default_stage: str,
    provider: str,
) -> int:
    # worker 模块在结构化失败的包装里面才 import：import 期崩溃（缺模块、安装包缺文件）也有结构化失败
    run_imported_main(module, default_stage=default_stage, provider=provider)
    return 0


def run_book() -> int:
    return _run_structured(
        "retainpdf_pipeline.translate.entrypoints.from_ocr_pipeline",
        default_stage="translation",
        provider="translation",
    )


def run_provider_ocr() -> int:
    return _run_structured(
        "retainpdf_pipeline.ocr.ocr_provider.provider_pipeline",
        default_stage="provider",
        provider="ocr",
    )


def run_provider_case() -> int:
    return _run_structured(
        "retainpdf_pipeline.ocr.ocr_provider.provider_pipeline",
        default_stage="provider",
        provider="ocr",
    )


def run_normalize_ocr() -> int:
    return _run_structured(
        "retainpdf_pipeline.ocr.document_schema.normalize_pipeline",
        default_stage="normalization",
        provider="ocr",
    )


def run_translate_from_ocr() -> int:
    return _run_structured(
        "retainpdf_pipeline.translate.entrypoints.from_ocr_pipeline",
        default_stage="translation",
        provider="translation",
    )


def run_translate_only() -> int:
    return _run_structured(
        "retainpdf_pipeline.translate.entrypoints.translate_only_pipeline",
        default_stage="translation",
        provider="translation",
    )


def run_render_only() -> int:
    return _run_structured(
        "retainpdf_pipeline.runtime.pipeline.render_only_pipeline",
        default_stage="rendering",
        provider="rendering",
    )


def run_revise_translation_item() -> int:
    from retainpdf_pipeline.entrypoints.revise_translation_item import main

    return main()


def run_replay_translation_item() -> int:
    from retainpdf_pipeline.entrypoints.replay_translation_item import main

    return main()


def run_merge_translated_artifacts() -> int:
    from retainpdf_pipeline.render.tools.merge_translated_artifacts import main

    main()
    return 0


def run_merge_translated_pdf() -> int:
    from retainpdf_pipeline.render.tools.merge_translated_pdf import main

    main()
    return 0


def run_side_by_side_pdf() -> int:
    from retainpdf_pipeline.render.tools.side_by_side_pdf import main

    main()
    return 0


def run_watermark_pdf() -> int:
    from retainpdf_pipeline.render.output.watermark.pdf import main

    main()
    return 0


def run_diagnose_failure() -> int:
    from retainpdf_pipeline.entrypoints.diagnose_failure_with_ai import main

    main()
    return 0


def run_layout_docx() -> int:
    return _run_structured(
        "retainpdf_pipeline.render.output.word.cli",
        default_stage="rendering",
        provider="rendering",
    )


COMMANDS: dict[str, tuple[Callable[[], int], str]] = {
    "book": (run_book, "normalize, translate, and render a document"),
    "provider-ocr": (run_provider_ocr, "run the configured OCR provider only"),
    "provider-case": (run_provider_case, "run the provider-backed full workflow"),
    "normalize-ocr": (run_normalize_ocr, "normalize an OCR provider payload"),
    "translate-from-ocr": (
        run_translate_from_ocr,
        "translate and render from normalized OCR artifacts",
    ),
    "translate-only": (run_translate_only, "translate normalized OCR artifacts"),
    "render-only": (run_render_only, "render existing translation artifacts"),
    "translation-revise": (
        run_revise_translation_item,
        "validate and write back one translated item (stdin JSON request)",
    ),
    "translation-replay": (
        run_replay_translation_item,
        "translate one item again and print the candidate (writes nothing without --commit)",
    ),
    "merge-translated-artifacts": (
        run_merge_translated_artifacts,
        "merge per-range translation JSON, OCR pages and images into one job-shaped directory",
    ),
    "merge-translated-pdf": (
        run_merge_translated_pdf,
        "stitch per-range translated PDFs into one full-length PDF",
    ),
    "side-by-side-pdf": (
        run_side_by_side_pdf,
        "build a left/right source-vs-translated PDF",
    ),
    "watermark-pdf": (
        run_watermark_pdf,
        "stamp the RetainPDF watermark on every page of a PDF",
    ),
    "layout-docx": (
        run_layout_docx,
        "export the layout-preserving translation as a DOCX",
    ),
    "diagnose-failure": (
        run_diagnose_failure,
        "run best-effort AI diagnosis for a failed job",
    ),
}


def _usage() -> str:
    rows = ["usage: retainpdf-pipeline <command> [args]", "", "commands:"]
    width = max(len(name) for name in COMMANDS)
    rows.extend(
        f"  {name:<{width}}  {description}"
        for name, (_runner, description) in COMMANDS.items()
    )
    return "\n".join(rows)


def main(argv: list[str] | None = None) -> int:
    """Dispatch one stable package command while preserving worker CLI arguments."""

    args = list(sys.argv[1:] if argv is None else argv)
    if not args or args[0] in {"-h", "--help", "help"}:
        print(_usage())
        return 0

    command = args.pop(0)
    command_entry = COMMANDS.get(command)
    if command_entry is None:
        print(f"unknown command: {command}\n", file=sys.stderr)
        print(_usage(), file=sys.stderr)
        return 2

    runner, _description = command_entry
    original_argv = sys.argv
    try:
        sys.argv = [f"retainpdf-pipeline {command}", *args]
        return runner()
    finally:
        sys.argv = original_argv


if __name__ == "__main__":
    raise SystemExit(main())
