"""手机版：把选的几页排成手机上看的单栏 PDF（渲染任务带 ``params.phone``，2026-12-26）。

让重排 agent（``backend/layout-agent``）写 Typst、看页图、自己改，这里管前后的事：先试模型看不看得了图、给上限、报进度、记用量、
去外链、交成品、删工作目录。会调模型、要花钱，所以一个任务只做一次：``phone/`` 已经在，说明上次开始过，不接着做也不重来。
方案见 docs/ops/planning/layout-agent/20261226-手机版接进后端.md。
"""
from __future__ import annotations

import os
import shutil
import threading
import time
from pathlib import Path
from typing import Any
from typing import Callable
from typing import Iterator

import fitz

from retainpdf_base.contracts import format_stdout_kv
from retainpdf_base.contracts import PIPELINE_SUMMARY_FILE_NAME
from retainpdf_base.contracts import STDOUT_LABEL_EVENTS_JSONL
from retainpdf_base.contracts import STDOUT_LABEL_JOB_ROOT
from retainpdf_base.contracts import STDOUT_LABEL_OUTPUT_PDF
from retainpdf_base.contracts import STDOUT_LABEL_SUMMARY
from retainpdf_base.credentials import resolve_credential_ref
from retainpdf_base.events import emit_artifact_published
from retainpdf_base.events import emit_stage_progress
from retainpdf_base.events import emit_stage_transition
from retainpdf_base.events import PipelineEventWriter
from retainpdf_base.events import pipeline_event_writer_scope
from retainpdf_base.io import save_json
from retainpdf_base.upstream import llm_vendor_for_url
from retainpdf_base.upstream import provider_error_code
from retainpdf_base.upstream import tag_upstream
from retainpdf_base.usage_ledger import record_model_usage
from retainpdf_layout_agent import Limits
from retainpdf_layout_agent import RetryableModelError
from retainpdf_layout_agent import RunResult
from retainpdf_layout_agent import Typst
from retainpdf_layout_agent_engine import can_see
from retainpdf_layout_agent_engine import connect
from retainpdf_layout_agent_engine import Connection
from retainpdf_layout_agent_engine import find_font_dirs
from retainpdf_layout_agent_engine import find_mitex
from retainpdf_layout_agent_engine import JobError
from retainpdf_layout_agent_engine import JobFiles
from retainpdf_layout_agent_engine import run_layout
from retainpdf_pipeline.foundation.config import fonts
from retainpdf_pipeline.foundation.config.external_tools import ExternalToolNotFound
from retainpdf_pipeline.foundation.config.external_tools import resolve_typst_bin
from retainpdf_pipeline.foundation.shared.stage_specs import build_stage_invocation_metadata
from retainpdf_pipeline.foundation.shared.stage_specs import RenderStageSpec
from retainpdf_pipeline.foundation.shared.tee_output import enable_job_log_capture
from retainpdf_pipeline.runtime.pipeline.pdf_links import strip_external_links

# ---- 上限都在这里 ----
MAX_PAGES = 6
LIMITS = Limits(requests=40, tokens=3_000_000, seconds=20 * 60)  # token 是输入加输出，缓存命中也算；试看图也算在里面

TASK = "排成手机上看的单栏：页面窄、字号在手机上不用放大就能读，内容不丢。"
LIMIT_NOTICE = "到了上限，这是最后一个能打开的版本，可能没排完"
WORK_DIR_NAME = "phone"
REPORT_FILE_NAME = "phone-layout.v1.json"
REPORT_SCHEMA = "phone_layout.v1"
# 手机版本来就不放这些：没找到也不用告诉用户，不然每篇论文都提示「可能有内容没排进去」
NOT_CONTENT = frozenset({"header", "footer", "page_number", "aside_text"})
STAGE = "rendering"
SUBSTAGE = "phone_layout"

NO_VISION = "phone_layout_model_no_vision"
NO_RESULT = "phone_layout_no_result"
INTERRUPTED = "phone_layout_interrupted"
_CONFIG_SUGGESTIONS = {
    "upstream_model_unavailable": "模型名写错、这个 API Key 没开通该模型，或接口地址写错：改好或换一个能看图的模型，再从书里做一次。",
    "upstream_region_unsupported": "服务商不向当前网络出口所在的国家或地区提供服务：换网络或换一个服务商，再从书里做一次。",
}


class PhoneLayoutError(RuntimeError):
    """手机版没做成。``code`` 是失败分类（``structured_errors.py`` 读这几个属性）；空的按状态码和文字认。"""

    failure_stage = "render"

    def __init__(self, message: str, code: str = "") -> None:
        super().__init__(message)
        if code:
            self.retain_failure_code = code


class _Meter:
    """包住模型请求：数次数、报进度、每次请求记一笔用量。"""

    def __init__(self, stream_fn: Callable[..., Any], connection: Connection) -> None:
        self._stream_fn = stream_fn
        self._connection = connection
        self.requests = 0
        self.tokens = 0
        self._drafts = 0

    def __call__(self, messages: list[dict[str, Any]], cancel: Any, **options: Any) -> Iterator[tuple[str, Any]]:
        self.requests += 1
        self._report()
        usage: dict[str, int] = {}
        answered = False
        try:
            for kind, value in self._stream_fn(messages, cancel, **options):
                answered = True
                if kind == "usage":
                    usage.update(value)
                yield kind, value
        finally:
            if answered:
                self._record(usage)

    def _record(self, usage: dict[str, int]) -> None:
        self.tokens += usage.get("input_tokens", 0) + usage.get("output_tokens", 0)
        record_model_usage(
            {
                "prompt_tokens": usage.get("input_tokens", 0),
                "completion_tokens": usage.get("output_tokens", 0),
                "prompt_cache_hit_tokens": usage.get("cache_read_tokens"),
                "prompt_cache_write_tokens": usage.get("cache_write_tokens"),
                "completion_tokens_details": {"reasoning_tokens": usage.get("reasoning_tokens")},
            } if usage else None,
            model=self._connection.model, base_url=self._connection.base_url, protocol=self._connection.protocol,
            request_label="phone-layout",
        )

    def on_event(self, kind: str, fields: dict[str, Any]) -> None:
        if kind == "compile":
            self._drafts += bool(fields["ok"])
            self._report()

    def _report(self) -> None:
        drafts = f"，已经排出 {self._drafts} 版" if self._drafts else ""
        emit_stage_progress(stage=STAGE, substage=SUBSTAGE, message=f"手机版：第 {self.requests} 次请求{drafts}")


def _model_failure(error: Exception, connection: Connection) -> PhoneLayoutError:
    """模型请求的错误换成能归类的一个：带着状态码和业务码，文字里的密钥抹掉（服务商的报错里可能带着）。"""
    origin = error.__cause__ if isinstance(error, RetryableModelError) and isinstance(error.__cause__, RuntimeError) else error
    message = str(error)
    if connection.api_key:
        message = message.replace(connection.api_key, "[已抹去]")
    code = getattr(origin, "retain_failure_code", "")
    failure = PhoneLayoutError(message, code)
    status = getattr(origin, "status_code", None)
    if status is not None:
        failure.status_code = status  # type: ignore[attr-defined]
        try:
            body = origin.response.json()  # type: ignore[union-attr]
        except (AttributeError, ValueError):
            body = None
        tag_upstream(failure, provider=llm_vendor_for_url(connection.base_url), http_status=status, code=provider_error_code(body))
    if code in _CONFIG_SUGGESTIONS:
        failure.failure_suggestion = _CONFIG_SUGGESTIONS[code]  # type: ignore[attr-defined]
    return failure


def _connection(spec: RenderStageSpec) -> Connection:
    api_key = resolve_credential_ref(spec.params.credential_ref)
    if not api_key:
        raise PhoneLayoutError("没有拿到模型的 API Key", "auth_failed")
    if not spec.params.model:
        raise PhoneLayoutError("没有说用哪个模型")
    return Connection(model=spec.params.model, api_key=api_key, base_url=spec.params.base_url, protocol=spec.params.api_protocol,
                      thinking=spec.params.thinking)


def _check_vision(meter: _Meter, connection: Connection) -> None:
    cancel = threading.Event()
    timer = threading.Timer(LIMITS.seconds, cancel.set)
    timer.daemon = True
    timer.start()
    failure: PhoneLayoutError | None = None
    try:
        if not can_see(meter, cancel):
            failure = PhoneLayoutError(f"模型 {connection.model} 看不了图：发了两张写着数字的图，都没念对", NO_VISION)
    except Exception as error:  # noqa: BLE001 - 都是模型请求的错误，换成抹过密钥的再报
        failure = _model_failure(error, connection)
    finally:
        timer.cancel()
    if failure is not None:  # 在 except 外面抛：不带着原来的异常链
        raise failure


def _layout(spec: RenderStageSpec, connection: Connection, work_dir: Path) -> RunResult:
    phone = spec.params.phone
    assert phone is not None
    try:
        typst_bin = resolve_typst_bin()
    except ExternalToolNotFound as error:  # 开头这几个字是 structured_errors.py 认 typst_runtime_failed 用的
        raise PhoneLayoutError(f"typst runtime failed to start: {error}") from error
    typst = Typst(typst_bin, tuple(dict.fromkeys([*fonts.BACKEND_FONTS_DIRS, *find_font_dirs()])))
    started = time.monotonic()
    meter = _Meter(connect(connection), connection)
    work_dir.mkdir()  # 在第一次请求之前建：留下「开始过」的记号
    _check_vision(meter, connection)
    limits = Limits(LIMITS.requests - meter.requests, LIMITS.tokens - meter.tokens, LIMITS.seconds - (time.monotonic() - started))
    try:
        result = run_layout(
            JobFiles(spec.inputs.source_pdf, spec.inputs.source_json, spec.inputs.translations_dir),
            list(phone.job_pages), work_dir, meter, typst=typst, mitex=find_mitex(), task=TASK, limits=limits,
            secrets=(connection.api_key,), listener=meter.on_event, labels=list(phone.document_pages),
        )
    except JobError as error:
        error.failure_stage = "render"  # type: ignore[attr-defined]
        error.failure_summary = str(error)  # type: ignore[attr-defined]
        raise
    assert result is not None
    result.requests = meter.requests
    if result.error is not None:
        raise _model_failure(result.error, connection)
    if result.status == "refused":
        raise PhoneLayoutError("模型拒绝了这次排版", NO_RESULT)
    if result.pdf is None or result.status not in ("done", "limit"):
        raise PhoneLayoutError(result.note or result.status, NO_RESULT)
    return result


def remove_work_dir(job_root: Path) -> bool:
    """删掉这个任务自己的 ``phone/``。它是符号链接、解析以后不在任务目录里，就不删。"""
    root = job_root.resolve()
    work_dir = root / WORK_DIR_NAME
    if work_dir.is_symlink() or not work_dir.is_dir() or work_dir.resolve() != work_dir:
        print(f"phone layout: work dir is not a plain directory inside the job, left alone: {work_dir}", flush=True)
        return False
    try:
        shutil.rmtree(work_dir)
    except OSError as error:
        print(f"phone layout: cannot remove work dir: {type(error).__name__}: {error}", flush=True)
        return False
    return True


def run_phone_layout(spec: RenderStageSpec) -> None:
    phone = spec.params.phone
    if phone is None:
        raise RuntimeError("render spec has no params.phone")
    job_dirs = spec.job_dirs
    enable_job_log_capture(job_dirs.logs_dir, prefix="phone-layout")
    writer = PipelineEventWriter(job_id=spec.job.job_id, job_root=job_dirs.root, logs_dir=job_dirs.logs_dir, workflow=spec.job.workflow)
    work_dir = job_dirs.root / WORK_DIR_NAME
    with pipeline_event_writer_scope(writer):
        print(format_stdout_kv(STDOUT_LABEL_EVENTS_JSONL, writer.path), flush=True)
        if len(phone.document_pages) > MAX_PAGES:
            raise PhoneLayoutError(f"选了 {len(phone.document_pages)} 页，一次最多 {MAX_PAGES} 页")
        if os.path.lexists(work_dir):
            raise PhoneLayoutError("任务目录里已经有 phone/：上次开始过，没有做完", INTERRUPTED)
        connection = _connection(spec)
        emit_stage_transition(stage=STAGE, substage=SUBSTAGE, message="手机版：开始，先看模型能不能看图")
        started = time.monotonic()
        result = _layout(spec, connection, work_dir)
        elapsed = round(time.monotonic() - started, 1)

        output_pdf = job_dirs.rendered_dir / (Path(spec.params.translated_pdf_name).name or "phone-layout.pdf")
        links_removed = strip_external_links(result.pdf, output_pdf)
        with fitz.open(output_pdf) as document:
            page_count = document.page_count
        limit_reached = result.status == "limit"
        report_path = job_dirs.artifacts_dir / REPORT_FILE_NAME
        save_json(report_path, {
            "schema": REPORT_SCHEMA,
            "document_pages": list(phone.document_pages),
            "job_pages": list(phone.job_pages),
            "model": connection.model,
            "limit_reached": limit_reached,
            "notice": LIMIT_NOTICE if limit_reached else None,
            "limit_detail": result.note if limit_reached else "",
            "missing": [{"page": item.block.page, "block_id": item.block.id, "found": round(item.found, 2)}
                        for item in result.missing if item.block.type not in NOT_CONTENT],
            "page_count": page_count,
            "requests": result.requests,
            "tool_calls": result.tool_calls,
            "seconds": elapsed,
            "external_links_removed": links_removed,
        })
        summary_path = job_dirs.artifacts_dir / PIPELINE_SUMMARY_FILE_NAME
        save_json(summary_path, {
            "job_root": str(job_dirs.root),
            "source_pdf": str(spec.inputs.source_pdf),
            "output_pdf": str(output_pdf),
            "pages_processed": len(phone.document_pages),
            "render_elapsed": elapsed,
            "total_elapsed": elapsed,
            "phone_layout": str(report_path),
            "events_jsonl": str(writer.path),
            "invocation": build_stage_invocation_metadata(stage="render", stage_spec_schema_version=spec.schema_version),
        })
        # 成品登记过，后端重启时就算做成了；工作目录在这之后才删
        emit_artifact_published(artifact_key="output_pdf", path=output_pdf, stage="saving", message="手机版 PDF 已发布")
        remove_work_dir(job_dirs.root)
        emit_stage_transition(stage="finished", message=LIMIT_NOTICE if limit_reached else "手机版做好了")
        # 不打 translations dir、source pdf：都是来源任务的，登记到这个任务名下会被当成一份新译文、一份对照原文
        print(format_stdout_kv(STDOUT_LABEL_JOB_ROOT, job_dirs.root))
        print(format_stdout_kv(STDOUT_LABEL_OUTPUT_PDF, output_pdf))
        print(format_stdout_kv(STDOUT_LABEL_SUMMARY, summary_path), flush=True)


__all__ = ["LIMITS", "MAX_PAGES", "PhoneLayoutError", "remove_work_dir", "run_phone_layout"]
