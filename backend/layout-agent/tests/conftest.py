"""自己造的一本小书（两页）和它的任务目录；假模型按写好的回合回答。不联网、不花钱，Typst 是真的。"""
from __future__ import annotations

import json
import os
import shutil
from pathlib import Path

import fitz
import pytest

from retainpdf_layout_agent import Block
from retainpdf_layout_agent import RunLog
from retainpdf_layout_agent import ToolBox
from retainpdf_layout_agent import Typst
from retainpdf_layout_agent import Workspace
from retainpdf_layout_agent_engine import PdfViewer

PAGES = {
    1: [("heading", [60, 60, 400, 80], "The Little Boat", "小船"),
        ("body", [60, 90, 540, 130], "A paper boat floats down the stream.", "一只纸船顺着溪水慢慢漂下去，谁也不知道它要去哪里。"),
        ("image", [60, 150, 260, 250], "", ""),
        ("formula", [60, 270, 300, 290], "$$ a^{2} + b^{2} = c^{2} $$", "")],
    2: [("body", [60, 60, 540, 100], "The speed is $v = 3$ metres.", "水流的速度是 $v = 3$ 米，比岸上散步的人还要快一点。"),
        ("table", [60, 120, 300, 180], "<table><tr><td>Name</td><td>Length</td></tr></table>", ""),
        ("reference_entry", [60, 700, 540, 720], "[1] Smith, Paper Boats, 1999.", "")],
}


@pytest.fixture(scope="session")
def typst_bin() -> str:
    found = shutil.which(os.environ.get("TYPST_BIN") or "typst")
    if not found:
        # CI 上这一组排在装 Typst 之后，缺了就是步骤顺序坏了，不能悄悄跳过
        (pytest.fail if os.environ.get("CI") else pytest.skip)("没有 typst")
    return found


@pytest.fixture
def job(tmp_path: Path) -> Path:
    root = tmp_path / "jobs" / "synthetic"
    for name in ("source", "translated", "ocr/normalized"):
        (root / name).mkdir(parents=True)
    document = fitz.open()
    pages = []
    for number, blocks in PAGES.items():
        page = document.new_page(width=600, height=800)
        normalized, translated = [], []
        for index, (kind, bbox, source, translation) in enumerate(blocks):
            if kind == "image":
                page.draw_rect(fitz.Rect(bbox), color=(1, 0, 0), fill=(1, 0.6, 0.6))
            elif kind != "table":
                page.insert_text((bbox[0], bbox[1] + 12), source, fontsize=11)
            text_kind = kind in ("heading", "body", "reference_entry")
            normalized.append({"block_id": f"p{number:03d}-b{index:04d}", "order": index, "reading_order": index, "bbox": bbox, "text": source,
                               "type": "text" if text_kind else kind, "sub_type": kind if text_kind else ""})
            if kind in ("heading", "body", "formula"):
                translated.append({"block_idx": index, "page_idx": number - 1, "bbox": bbox, "block_type": "text" if text_kind else kind,
                                   "source_text": source, "translated_text": translation, "continuation_group": "g1" if kind == "body" else ""})
        pages.append({"page_index": number - 1, "blocks": normalized})
        (root / f"translated/page-{number:03d}.json").write_text(json.dumps(translated, ensure_ascii=False), encoding="utf-8")
    document.save(root / "source/book.pdf")
    (root / "ocr/normalized/document.v1.json").write_text(json.dumps({"pages": pages}), encoding="utf-8")
    (root / "translated/tables.v1.json").write_text(json.dumps({"tables": [
        {"block_id": "p002-b0001", "translated_html": "<table><tr><td>船的名字</td><td>船的长度</td></tr></table>"}]}, ensure_ascii=False), encoding="utf-8")
    return root


@pytest.fixture
def workspace(tmp_path: Path) -> Workspace:
    root = tmp_path / "out" / "workspace"
    root.mkdir(parents=True)
    (root / "input.txt").write_text("第一行\n第二行\n第三行\n", encoding="utf-8")
    return Workspace(root)


@pytest.fixture
def toolbox(workspace: Workspace, tmp_path: Path, typst_bin: str) -> ToolBox:
    return ToolBox(workspace, Typst(typst_bin), PdfViewer(), RunLog(tmp_path / "out" / "run"))


@pytest.fixture
def blocks() -> list[Block]:
    return [Block("p001-b000", 1, "body", "the quick brown fox jumps over the lazy dog")]


class ScriptedModel:
    """第 N 次请求做 ``turns[N]``：字符串是说完了的话，(工具, 参数) 的列表是工具调用，异常就抛，别的当事件列表。"""

    def __init__(self, *turns) -> None:
        self.turns = list(turns)
        self.seen: list[list[dict]] = []

    def __call__(self, messages, cancel, **options):
        self.seen.append(json.loads(json.dumps(messages)))
        turn = self.turns.pop(0)
        if isinstance(turn, BaseException):
            raise turn
        if isinstance(turn, str):
            yield "text", turn
        elif isinstance(turn[0][1], dict) and turn[0][0] != "tool_call":
            for index, (name, arguments) in enumerate(turn):
                yield "tool_call", {"id": f"call-{len(self.seen)}-{index}", "name": name, "arguments": arguments}
        else:
            yield from turn
        yield "usage", {"input_tokens": 100, "output_tokens": 10}


def results(messages: list[dict]) -> list[dict]:
    """最后一次请求里，模型看到的工具结果。"""
    return [message for message in messages if message["role"] == "tool"]
