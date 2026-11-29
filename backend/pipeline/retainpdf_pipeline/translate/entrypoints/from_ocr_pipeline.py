from __future__ import annotations

import argparse
from pathlib import Path
from types import SimpleNamespace

from retainpdf_translation.llm.shared.model_wire import register_stage_connections
from retainpdf_pipeline.foundation.shared.stage_specs import DEFAULT_RENDER_ENGINE
from retainpdf_pipeline.foundation.config import layout
from retainpdf_pipeline.foundation.shared.job_dirs import job_dirs_from_explicit_args
from retainpdf_pipeline.foundation.shared.stage_specs import build_stage_invocation_metadata
from retainpdf_pipeline.foundation.shared.stage_specs import BookStageSpec
from retainpdf_base.credentials import resolve_credential_ref
from retainpdf_pipeline.foundation.shared.tee_output import enable_job_log_capture
from retainpdf_pipeline.translate.entrypoints.report_files import DOCUMENT_SCHEMA_REPORT_FILE_NAME
from retainpdf_base.contracts import PIPELINE_SUMMARY_FILE_NAME
from retainpdf_base.contracts import STDOUT_LABEL_EVENTS_JSONL
from retainpdf_base.events import emit_artifact_published
from retainpdf_base.events import emit_stage_transition
from retainpdf_base.events import PipelineEventWriter
from retainpdf_base.events import pipeline_event_writer_scope
from retainpdf_pipeline.services.pipeline_shared.summary import print_pipeline_summary
from retainpdf_pipeline.services.pipeline_shared.summary import write_pipeline_summary
from retainpdf_translation.llm.shared.provider_runtime import DEFAULT_BASE_URL
from retainpdf_translation.llm.shared.provider_runtime import get_api_key
from retainpdf_translation.llm.shared.provider_runtime import normalize_base_url
from retainpdf_pipeline.runtime.pipeline.book_pipeline import run_book_pipeline
from retainpdf_pipeline.translate.translation_stage import prepare_translation_document


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Translate and render from normalized OCR document.v1.json.",
    )
    parser.add_argument("--spec", type=str, required=True, help="Path to book stage spec JSON.")
    return parser.parse_args()


def _args_from_spec(spec: BookStageSpec) -> SimpleNamespace:
    register_stage_connections(
        model=spec.translation.model,
        base_url=spec.translation.base_url,
        api_protocol=spec.translation.api_protocol,
        thinking=spec.translation.thinking,
        reviewer_model=spec.translation.reviewer_model,
        reviewer_base_url=spec.translation.reviewer_base_url,
        reviewer_api_protocol=spec.translation.reviewer_api_protocol,
        reviewer_thinking=spec.translation.reviewer_thinking,
    )
    job_dirs = spec.job_dirs
    return SimpleNamespace(
        job_root=str(job_dirs.root),
        source_dir=str(job_dirs.source_dir),
        ocr_dir=str(job_dirs.ocr_dir),
        translated_dir=str(job_dirs.translated_dir),
        rendered_dir=str(job_dirs.rendered_dir),
        artifacts_dir=str(job_dirs.artifacts_dir),
        logs_dir=str(job_dirs.logs_dir),
        source_json=str(spec.inputs.source_json),
        source_pdf=str(spec.inputs.source_pdf),
        layout_json=str(spec.inputs.layout_json or ""),
        start_page=spec.translation.start_page,
        end_page=spec.translation.end_page,
        batch_size=spec.translation.batch_size,
        workers=spec.translation.workers,
        mode=spec.translation.mode,
        math_mode=spec.translation.math_mode,
        skip_title_translation=spec.translation.skip_title_translation,
        classify_batch_size=spec.translation.classify_batch_size,
        rule_profile_name=spec.translation.rule_profile_name,
        custom_rules_text=spec.translation.custom_rules_text,
        glossary_id=spec.translation.glossary_id,
        glossary_name=spec.translation.glossary_name,
        glossary_resource_entry_count=spec.translation.glossary_resource_entry_count,
        glossary_inline_entry_count=spec.translation.glossary_inline_entry_count,
        glossary_overridden_entry_count=spec.translation.glossary_overridden_entry_count,
        context_mode=spec.translation.context_mode,
        glossary_mode=spec.translation.glossary_mode,
        memory_mode=spec.translation.memory_mode,
        api_key=resolve_credential_ref(spec.translation.credential_ref),
        model=spec.translation.model,
        base_url=spec.translation.base_url,
        preparation=spec.translation.preparation,
        reviewer_model=spec.translation.reviewer_model,
        reviewer_base_url=spec.translation.reviewer_base_url,
        reviewer_api_key=resolve_credential_ref(spec.translation.reviewer_credential_ref),
        engine=spec.translation.engine,
        tables=spec.translation.tables,
        toc=spec.translation.toc,
        render_mode=spec.render.render_mode,
        compile_workers=spec.render.compile_workers,
        typst_font_family=spec.render.typst_font_family,
        pdf_compress_dpi=spec.render.pdf_compress_dpi,
        translated_pdf_name=spec.render.translated_pdf_name,
        body_font_size_factor=spec.render.body_font_size_factor,
        body_leading_factor=spec.render.body_leading_factor,
        inner_bbox_shrink_x=spec.render.inner_bbox_shrink_x,
        inner_bbox_shrink_y=spec.render.inner_bbox_shrink_y,
        inner_bbox_dense_shrink_x=spec.render.inner_bbox_dense_shrink_x,
        inner_bbox_dense_shrink_y=spec.render.inner_bbox_dense_shrink_y,
        font_unify_mode=spec.render.font_unify_mode,
        source_cleanup_strategy=spec.render.source_cleanup_strategy,
        render_engine=spec.render.engine,
    )


def main() -> None:
    args = parse_args()
    spec = BookStageSpec.load(Path(args.spec))
    stage_spec_schema_version = spec.schema_version
    args = _args_from_spec(spec)
    layout.apply_layout_tuning(
        body_font_size_factor=args.body_font_size_factor,
        body_leading_factor=args.body_leading_factor,
        inner_bbox_shrink_x=args.inner_bbox_shrink_x,
        inner_bbox_shrink_y=args.inner_bbox_shrink_y,
        inner_bbox_dense_shrink_x=args.inner_bbox_dense_shrink_x,
        inner_bbox_dense_shrink_y=args.inner_bbox_dense_shrink_y,
        font_unify_mode=args.font_unify_mode,
        source_cleanup_strategy=args.source_cleanup_strategy,
        toc_mode=spec.render.toc_mode,
    )

    job_dirs = job_dirs_from_explicit_args(args)
    enable_job_log_capture(job_dirs.logs_dir, prefix="translate-from-ocr")
    event_writer = PipelineEventWriter(
        job_id=spec.job.job_id,
        job_root=job_dirs.root,
        logs_dir=job_dirs.logs_dir,
        workflow=spec.job.workflow,
    )
    source_json_path = Path(args.source_json).resolve()
    source_pdf_path = Path(args.source_pdf).resolve()
    layout_json_path = Path(args.layout_json).resolve() if args.layout_json.strip() else source_json_path
    normalization_report_path = source_json_path.with_name(DOCUMENT_SCHEMA_REPORT_FILE_NAME)
    translations_dir = job_dirs.translated_dir
    translated_pdf_name = args.translated_pdf_name.strip() or f"{source_pdf_path.stem}-translated.pdf"
    output_pdf_path = job_dirs.rendered_dir / translated_pdf_name

    with pipeline_event_writer_scope(event_writer):
        emit_stage_transition(
            stage="startup",
            message="translate-from-ocr worker 已启动",
        )
        print(f"{STDOUT_LABEL_EVENTS_JSONL}: {event_writer.path}", flush=True)
        api_key = get_api_key(
            args.api_key,
            required=normalize_base_url(args.base_url) == normalize_base_url(DEFAULT_BASE_URL),
        )
        emit_stage_transition(
            stage="translating",
            substage="translation_batches",
            message="开始准备翻译和渲染阶段",
        )
        # 重翻时补拆目录（2026-11-29）：文档在别的任务里、目录没拆，补拆一份存进本任务；渲染按译文目录推算也落到这份
        source_json_path, _toc_upgrade = prepare_translation_document(
            source_json_path=source_json_path,
            source_pdf_path=source_pdf_path,
            output_dir=translations_dir,
        )
        normalization_report_path = source_json_path.with_name(DOCUMENT_SCHEMA_REPORT_FILE_NAME)
        result = run_book_pipeline(
            source_json_path=source_json_path,
            source_pdf_path=source_pdf_path,
            output_dir=translations_dir,
            output_pdf_path=output_pdf_path,
            api_key=api_key,
            start_page=args.start_page,
            end_page=args.end_page,
            batch_size=args.batch_size,
            workers=args.workers,
            model=args.model,
            base_url=args.base_url,
            mode=args.mode,
            math_mode=args.math_mode,
            classify_batch_size=args.classify_batch_size,
            skip_title_translation=args.skip_title_translation,
            render_mode=args.render_mode,
            rule_profile_name=args.rule_profile_name,
            custom_rules_text=args.custom_rules_text,
            glossary_id=args.glossary_id,
            glossary_name=args.glossary_name,
            glossary_resource_entry_count=args.glossary_resource_entry_count,
            glossary_inline_entry_count=args.glossary_inline_entry_count,
            glossary_overridden_entry_count=args.glossary_overridden_entry_count,
            glossary_entries=spec.translation.glossary_entries,
            context_mode=args.context_mode,
            glossary_mode=args.glossary_mode,
            memory_mode=args.memory_mode,
            preparation=args.preparation,
            reviewer_model=args.reviewer_model,
            reviewer_base_url=args.reviewer_base_url,
            reviewer_api_key=args.reviewer_api_key,
            engine=getattr(args, "engine", "legacy"),
            tables=getattr(args, "tables", "keep"),
            toc=getattr(args, "toc", "agent"),
            compile_workers=args.compile_workers or None,
            typst_font_family=args.typst_font_family,
            pdf_compress_dpi=args.pdf_compress_dpi,
            source_cleanup_strategy=args.source_cleanup_strategy,
            render_engine=getattr(args, "render_engine", DEFAULT_RENDER_ENGINE),
            invocation=build_stage_invocation_metadata(
                stage="book",
                stage_spec_schema_version=stage_spec_schema_version,
            ),
        )

        summary_path = job_dirs.artifacts_dir / PIPELINE_SUMMARY_FILE_NAME
        write_pipeline_summary(
            summary_path=summary_path,
            job_root=job_dirs.root,
            source_pdf_path=source_pdf_path,
            layout_json_path=layout_json_path,
            normalized_json_path=source_json_path,
            normalization_report_path=normalization_report_path,
            source_json_path=source_json_path,
            result=result,
            mode=args.mode,
            model=args.model,
            base_url=args.base_url,
            render_mode=args.render_mode,
            pdf_compress_dpi=args.pdf_compress_dpi,
            invocation=build_stage_invocation_metadata(
                stage="book",
                stage_spec_schema_version=stage_spec_schema_version,
            ),
        )
        emit_artifact_published(
            artifact_key="pipeline_events_jsonl",
            path=event_writer.path,
            stage="saving",
            message="统一事件流已写出",
        )
        emit_stage_transition(
            stage="finished",
            message="translate-from-ocr 全流程完成",
        )
        print_pipeline_summary(
            job_root=job_dirs.root,
            source_pdf_path=source_pdf_path,
            layout_json_path=layout_json_path,
            normalized_json_path=source_json_path,
            normalization_report_path=normalization_report_path,
            source_json_path=source_json_path,
            summary_path=summary_path,
            result=result,
        )


if __name__ == "__main__":
    main()
