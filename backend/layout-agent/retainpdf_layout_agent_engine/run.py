"""跑一次：准备工作目录 → 循环 → 交出 ``result.pdf`` 和 ``result.json``。

``out`` 目录::

    workspace/     模型看得到、能写的（Typst 的 --root）
    run/           全过程记录，模型碰不到（见 retainpdf_layout_agent.record）
    result.pdf     成品；一版都没编译过就没有
    result.json    结局、用量、没找到文字的块
"""
from __future__ import annotations

import json
import shutil
from pathlib import Path
from typing import Any, Callable, Iterable

from retainpdf_layout_agent import LayoutAgent
from retainpdf_layout_agent import Limits
from retainpdf_layout_agent import RunLog
from retainpdf_layout_agent import RunResult
from retainpdf_layout_agent import ToolBox
from retainpdf_layout_agent import Typst
from retainpdf_layout_agent import Workspace
from retainpdf_layout_agent_engine.book import JobError
from retainpdf_layout_agent_engine.book import JobFiles
from retainpdf_layout_agent_engine.book import prepare_workspace
from retainpdf_layout_agent_engine.viewer import PdfViewer


def run_layout(files: JobFiles, pages: list[int], out: Path, stream_fn: Callable[..., Any] | None, *, typst: Typst, mitex: Path | None = None,
               task: str | None = None, limits: Limits = Limits(), secrets: Iterable[str] = (),
               listener: Callable[[str, dict[str, Any]], None] | None = None, labels: list[int] | None = None) -> RunResult | None:
    """``stream_fn`` 是 None 就只准备工作目录，返回 None。``labels`` 是 ``pages`` 在书里的页码（见 ``prepare_workspace``）。"""
    out = Path(out).resolve()
    # 用户的任务目录只读：成品不许写进去
    if out.is_relative_to(files.translated.resolve().parent):
        raise JobError("out 不能在任务目录里，换个地方")
    if out.exists() and (not out.is_dir() or any(out.iterdir())):
        raise JobError(f"{out} 不是空目录")
    root = out / "workspace"
    root.mkdir(parents=True)
    blocks = prepare_workspace(files, pages, root, typst=typst, mitex=mitex, labels=labels)
    if stream_fn is None:
        return None
    log = RunLog(out / "run", secrets=secrets, listener=listener)
    toolbox = ToolBox(Workspace(root), typst, PdfViewer(), log)
    result = LayoutAgent(stream_fn, toolbox, blocks=blocks, limits=limits).run(task)
    if result.pdf is not None:
        shutil.copyfile(result.pdf, out / "result.pdf")
    summary = {"status": result.status, "note": result.note, "message": result.message, "pages": labels or pages,
               "version": result.version.number if result.version else None, "requests": result.requests, "tool_calls": result.tool_calls,
               "usage": result.usage, "seconds": result.seconds,
               "missing": [{"id": item.block.id, "page": item.block.page, "found": round(item.found, 2)} for item in result.missing]}
    (out / "result.json").write_text(log.redact(json.dumps(summary, ensure_ascii=False, indent=2)) + "\n", encoding="utf-8")
    return result


__all__ = ["run_layout"]
