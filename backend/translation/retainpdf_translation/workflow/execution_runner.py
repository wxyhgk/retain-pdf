from __future__ import annotations

import re
from collections import Counter
from typing import TYPE_CHECKING
from retainpdf_translation.llm.shared.executor_context import raise_if_executor_failed
from retainpdf_base.events import emit_pipeline_event

from retainpdf_translation.artifacts import aggregate_payload_diagnostics
from retainpdf_translation.artifacts import blocking_untranslated_items
from retainpdf_translation.artifacts import translation_run_diagnostics_scope
from retainpdf_translation.artifacts import get_active_translation_run_diagnostics
from retainpdf_translation.services.agents.review_artifact import build_translation_review
from retainpdf_translation.services.quality.qa import write_translation_qa_for_run
from retainpdf_translation.core.payload import write_translation_manifest
from retainpdf_translation.services.terms import summarize_glossary_usage
from retainpdf_translation.workflow.translation_workflow import page_translation_path
from retainpdf_translation.workflow.checkpoint import TranslationCheckpointSession
from retainpdf_translation.workflow.checkpoint import ResumeCandidateFingerprintMismatch
from retainpdf_translation.workflow.checkpoint import NothingTranslatedError
from retainpdf_translation.workflow.checkpoint import discard_copied_resume_candidate
from retainpdf_translation.workflow.checkpoint.store import CheckpointStore

_REQUEST_ID = re.compile(r',?\s*"request_id"\s*:\s*"[^"]*"')
_ITEM_ERROR_KEYS = ("final_recovery_error", "agent_repair_error")


def _item_failure_text(item: dict) -> str:
    diagnostics = item.get("translation_diagnostics") or {}
    for key in _ITEM_ERROR_KEYS:
        text = str(diagnostics.get(key) or "").strip()
        if text:
            return text
    trace = diagnostics.get("error_trace") or []
    if trace and isinstance(trace[-1], dict):
        last = trace[-1]
        return f"{last.get('code', '')}: {last.get('message', '')}".strip(": ")
    return ""


def dominant_failure_cause(translated_pages_map: dict[int, list[dict]]) -> str:
    """失败块里最常见的那种上游错误，附上占比。

    按第一段（` | ` 之前，如 `HTTPError: 401 Client Error: ...`）归类；每次都不同的
    request_id、request_meta 不参与，也不报出来，重复追加的提示只留一份。

    整份文档一块都没译成时，checkpoint 只知道「零产出」；真正的原因（Key 失效、
    欠费、地址写错）散在每个块的诊断里。不带上它，结构化失败只能归成「未识别根因、
    可重试」，用户照着重试只会再失败一次。
    """
    causes: Counter[str] = Counter()
    samples: dict[str, str] = {}
    failed = 0
    for items in translated_pages_map.values():
        for item in items:
            if str(item.get("final_status") or "") != "failed":
                continue
            failed += 1
            text = _item_failure_text(item)
            if not text:
                continue
            parts = [part.strip() for part in text.split(" | ")]
            causes[parts[0]] += 1
            samples.setdefault(parts[0], _clean_sample(parts))
    if not causes:
        return ""
    key, count = causes.most_common(1)[0]
    return f"{samples[key]} ({count}/{failed} failed items)"


def _clean_sample(parts: list[str]) -> str:
    kept: list[str] = []
    for part in parts:
        if not part or part.startswith("request_meta=") or part in kept:
            continue
        kept.append(_REQUEST_ID.sub("", part))
    return " | ".join(kept)


_DISCARD_REASON_TEXT = {
    "document_changed": "原文（规范化文档）变了",
    "source_pdf_changed": "原文 PDF 变了",
    "parameters_changed": "翻译参数变了：模式、规则、术语表、模型、引擎或页范围",
}


def _warn_resume_checkpoint_discarded(mismatch: ResumeCandidateFingerprintMismatch) -> None:
    """跨任务续跑时上一个任务的断点对不上、已译的页被丢掉：发一条警告事件，带上原因（审查一级第 2 条）。

    以前只往 stdout 打一行，用户在任务页上看不到，只看到进度从 0 重新开始。走阶段观察（stage_progress）：
    只有这一类事件会经 stdout 交给 Rust 记进任务事件；level=warning 记在 pipeline-events.jsonl 里，
    Rust 的阶段观察不带 level，所以原因同时写在 message 和 payload 的 `resume_checkpoint_discarded` 上。"""
    reason_text = _DISCARD_REASON_TEXT.get(mismatch.reason, "断点指纹对不上")
    emit_pipeline_event(
        level="warning",
        stage="translating",
        substage="checkpoint_resume",
        event_type="stage_progress",
        message=f"上一个任务的翻译断点不能接着用（{reason_text}），已译的页作废，这次从头翻",
        payload={
            "user_stage": "translation",
            "resume_checkpoint_discarded": {
                "source_attempt_id": mismatch.source_attempt_id,
                "reason": mismatch.reason,
            },
        },
    )


def _record_committed_pages(pages):
    diagnostics = get_active_translation_run_diagnostics()
    if diagnostics is not None:
        diagnostics.record_committed_pages(pages)


if TYPE_CHECKING:
    from retainpdf_translation.workflow.execution import TranslationExecutionRequest
    from retainpdf_translation.workflow.execution_plan import TranslationExecutionPlan


def run_translation_execution_plan(
    request: TranslationExecutionRequest,
    plan: TranslationExecutionPlan,
    *,
    checkpoint_store: CheckpointStore | None = None,
) -> dict:
    # 引擎按任务的 translation.engine 从登记表延迟加载（workflow/engines.py），底座不 import 引擎（2026-11-20 拆包）
    from retainpdf_translation.workflow import engines

    engine = engines.engine_spec(request.engine)
    glossary_entries = plan.glossary_entries

    try:
        checkpoint_session = TranslationCheckpointSession.acquire(request, plan, store=checkpoint_store)
    except ResumeCandidateFingerprintMismatch as mismatch:
        discard_copied_resume_candidate(
            request.output_dir,
            source_attempt_id=mismatch.source_attempt_id,
            store=checkpoint_store,
        )
        print(
            "book: copied translation checkpoint fingerprint mismatch "
            f"(reason={mismatch.reason}, source_attempt={mismatch.source_attempt_id}); starting a fresh attempt",
            flush=True,
        )
        _warn_resume_checkpoint_discarded(mismatch)
        checkpoint_session = TranslationCheckpointSession.acquire(request, plan, store=checkpoint_store)

    plan.run_diagnostics.set_checkpoint_metrics_provider(checkpoint_session.metrics)
    with checkpoint_session as checkpoint:
        checkpoint.on_pages_committed = _record_committed_pages
        with translation_run_diagnostics_scope(plan.run_diagnostics):
            translate_book = engines.load(engine.translate_book)
            engine_kwargs = {"batch_size": request.batch_size, "domain_guidance": plan.policy_config.domain_guidance}
            if request.engine == "agent":
                from retainpdf_translation.workflow.execution import resolve_reviewer_connection

                # 这本书的术语（符号表说明的定译）跟在用户术语表后面，用户的优先（fixed_translations.book_terms 已去重）
                engine_kwargs = {"glossary_entries": [*glossary_entries, *getattr(plan, "book_terms", ())],
                                 "reviewer": resolve_reviewer_connection(request), "source_pdf_path": request.source_pdf_path,
                                 "instructions": plan.policy_config.custom_rules_text}
            elif getattr(plan, "ocr_stream", None) is not None and engine.translate_book_streaming:
                translate_book = engines.load(engine.translate_book_streaming)
                engine_kwargs = {
                    **engine_kwargs,
                    "stream": plan.ocr_stream,
                    "ocr_dir": request.ocr_stream_dir,
                }
            translated_pages_map, summaries = translate_book(
                data=plan.data,
                output_dir=request.output_dir,
                page_indices=plan.page_indices,
                api_key=request.api_key,
                workers=max(1, request.workers),
                model=request.model,
                base_url=request.base_url,
                mode=request.mode,
                classify_batch_size=max(1, request.classify_batch_size),
                skip_title_translation=request.skip_title_translation,
                sci_cutoff_page_idx=plan.policy_config.sci_cutoff_page_idx,
                sci_cutoff_block_idx=plan.policy_config.sci_cutoff_block_idx,
                policy_config=plan.policy_config,
                translation_context=plan.translation_context,
                run_diagnostics=plan.run_diagnostics,
                checkpoint=checkpoint,
                **engine_kwargs,
            )
        raise_if_executor_failed()
        total_items = sum(item["total_items"] for item in summaries)
        translated_items = sum(item["translated_items"] for item in summaries)
        glossary_summary = summarize_glossary_usage(
            entries=glossary_entries,
            translated_pages_map=translated_pages_map,
            glossary_id=request.glossary_id,
            glossary_name=request.glossary_name,
            resource_entry_count=request.glossary_resource_entry_count,
            inline_entry_count=request.glossary_inline_entry_count,
            overridden_entry_count=request.glossary_overridden_entry_count,
        )
        _, diagnostics_summary = aggregate_payload_diagnostics(translated_pages_map)
        review_summary = build_translation_review(
            translated_pages_map=translated_pages_map,
            translation_context=plan.translation_context,
        )
        blocking = blocking_untranslated_items(translated_pages_map)
        if blocking:
            preview = ", ".join(
                f"p{int(item['page_idx']) + 1}:{item['item_id']}:{item['reason']}"
                for item in blocking[:8]
            )
            raise RuntimeError(
                "translation export gate blocked: "
                f"unresolved_translation_count={len(blocking)} preview={preview}"
            )
        # 先确认 checkpoint 收得了尾，再发布 manifest。顺序反过来的话，一次
        # 收尾失败会把 status="complete" 的 manifest 留在输出目录里——渲染阶段
        # 的 load_translated_pages 只认这个文件，会把一份没翻译完的文档当成
        # 完整结果渲染出去。
        try:
            checkpoint.assert_committable()
        except NothingTranslatedError as exc:
            cause = dominant_failure_cause(translated_pages_map)
            if not cause:
                raise
            raise NothingTranslatedError(f"{exc}; most common upstream error: {cause}") from exc
        manifest_path = write_translation_manifest(
            request.output_dir,
            {
                page_idx: page_translation_path(request.output_dir, page_idx)
                for page_idx in translated_pages_map
            },
            glossary=glossary_summary,
            summary={
                "math_mode": request.math_mode,
                **({"engine": request.engine} if request.engine != "legacy" else {}),
                **diagnostics_summary,
                "review_issue_count": review_summary.get("issue_count", 0),
                "review_has_errors": review_summary.get("has_errors", False),
                **({"invocation": request.invocation} if request.invocation else {}),
            },
        )
        checkpoint.complete(manifest_path)
    # 确定性 QA 报告：零 LLM 成本、只出报告；开关与异常兜底都在函数内部，失败只记日志。
    write_translation_qa_for_run(
        translations_dir=request.output_dir,
        translated_pages_map=translated_pages_map,
        glossary_entries=glossary_entries,
        translation_review=review_summary,
    )
    return {
        "output_dir": request.output_dir,
        "start_page": plan.start,
        "end_page": plan.stop,
        "page_count": len(summaries),
        "total_items": total_items,
        "translated_items": translated_items,
        "translated_pages_map": translated_pages_map,
        "summaries": summaries,
        "domain_context": plan.policy_config.domain_context,
        "rule_profile_name": plan.policy_config.rule_profile_name,
        "custom_rules_text": plan.policy_config.custom_rules_text,
        "glossary": glossary_summary,
        "diagnostics_summary": diagnostics_summary,
        "translation_review": review_summary,
        "invocation": request.invocation or {},
        "math_mode": request.math_mode,
        "translation_context": plan.translation_context,
        "translation_run_diagnostics": plan.run_diagnostics,
    }
