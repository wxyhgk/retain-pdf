"""``python -m retainpdf_layout_agent_engine``：给一个任务目录和页码，排出 PDF。

模型从环境变量读：``RETAIN_LAYOUT_MODEL``、``RETAIN_LAYOUT_API_KEY`` 必须有；``RETAIN_LAYOUT_BASE_URL``、
``RETAIN_LAYOUT_API_PROTOCOL``（``openai`` / ``openai_responses`` / ``anthropic``）、``RETAIN_LAYOUT_THINKING``、
``RETAIN_LAYOUT_MAX_OUTPUT_TOKENS`` 可选。
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path
from typing import Any

from retainpdf_layout_agent import Limits
from retainpdf_layout_agent import Replay
from retainpdf_layout_agent import Typst
from retainpdf_layout_agent_engine.book import JobError
from retainpdf_layout_agent_engine.book import find_job_files
from retainpdf_layout_agent_engine.book import parse_pages
from retainpdf_layout_agent_engine.model import Connection
from retainpdf_layout_agent_engine.model import ModelConfigError
from retainpdf_layout_agent_engine.model import connect
from retainpdf_layout_agent_engine.run import run_layout
from retainpdf_layout_agent_engine.typst_setup import find_font_dirs
from retainpdf_layout_agent_engine.typst_setup import find_mitex
from retainpdf_layout_agent_engine.typst_setup import find_typst


def _arguments(argv: list[str] | None) -> argparse.Namespace:
    defaults = Limits()
    parser = argparse.ArgumentParser(prog="python -m retainpdf_layout_agent_engine", description="让模型把译好的几页重新排版（会调模型、要花钱）")
    parser.add_argument("--job", type=Path, required=True, help="任务目录（data/jobs/<任务>），只读")
    parser.add_argument("--pages", required=True, help="书里的页码，例如 3-5,8")
    parser.add_argument("--out", type=Path, required=True, help="放工作目录、记录和成品的空目录")
    task = parser.add_mutually_exclusive_group()
    task.add_argument("--task", help="排成什么样；不给就照原书的版式")
    task.add_argument("--task-file", type=Path, help="同上，从文件读")
    parser.add_argument("--source-pdf", type=Path, help="原文 PDF，任务目录里找不到时给")
    parser.add_argument("--max-requests", type=int, default=defaults.requests)
    parser.add_argument("--max-tokens", type=int, default=defaults.tokens, help="输入加输出的总和")
    parser.add_argument("--max-minutes", type=float, default=defaults.seconds / 60)
    offline = parser.add_mutually_exclusive_group()
    offline.add_argument("--prepare-only", action="store_true", help="只准备工作目录，不调模型")
    offline.add_argument("--replay", type=Path, help="用以前录下的 run/model.jsonl 当模型，不联网、不花钱")
    return parser.parse_args(argv)


def _progress(kind: str, fields: dict[str, Any]) -> None:
    if kind == "model":
        usage = fields["usage"]
        print(f"[{fields['request']}] 输入 {usage.get('input_tokens', 0)}（缓存 {usage.get('cache_read_tokens', 0)}）"
              f" 输出 {usage.get('output_tokens', 0)}  {fields['text'][:100]}", flush=True)
    elif kind == "tool":
        arguments = fields["arguments"] if isinstance(fields["arguments"], dict) else {}
        print(f"    {fields['name']} {arguments.get('path', '')}  {fields['result'].splitlines()[0][:100]}", flush=True)
    elif kind in ("model_error", "harness"):
        print(f"    {(fields.get('error') or fields.get('text') or '')[:200]}", flush=True)


def main(argv: list[str] | None = None) -> int:
    options = _arguments(argv)
    try:
        files = find_job_files(options.job, options.source_pdf)
        secrets: tuple[str, ...] = ()
        if options.prepare_only:
            stream_fn = None
        elif options.replay:
            stream_fn = Replay(options.replay)
        else:
            connection = Connection.from_env()
            stream_fn, secrets = connect(connection), (connection.api_key,)
        task = options.task_file.read_text(encoding="utf-8") if options.task_file else options.task
        result = run_layout(files, parse_pages(options.pages), options.out, stream_fn, typst=Typst(find_typst(), find_font_dirs()),
                            mitex=find_mitex(), task=task, secrets=secrets, listener=_progress,
                            limits=Limits(options.max_requests, options.max_tokens, options.max_minutes * 60))
    except (JobError, ModelConfigError, OSError) as error:
        print(f"没有开始：{error}", file=sys.stderr)
        return 2
    if result is None:
        print(f"工作目录：{options.out / 'workspace'}")
        return 0
    print(f"\n{result.status}：{result.message or result.note}")
    if result.message and result.note:
        print(result.note)
    print(f"{result.requests} 次请求，{result.tool_calls} 次工具，{result.seconds:g} 秒，用量 {result.usage}")
    if result.missing:
        print("成品里没找到文字的块：" + "、".join(item.block.id for item in result.missing))
    print(f"成品：{options.out / 'result.pdf'}" if result.pdf else "没有成品")
    return 0 if result.status == "done" and result.pdf else 1


if __name__ == "__main__":
    raise SystemExit(main())
