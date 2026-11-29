"""和后端 AI 控制树一字一样（2026-11-29）：`backend/packages/retainpdf-library/tests/fixtures/ai_control/book_cases.json` 是这份工具的输出，
Rust 的 `retainpdf-library` `ai_control` 读同一份对照。这边改了给模型的字（读页、找字、目录、工具说明），两边要一起改、重录这份用例。
第二期三类 agent 都换成转发控制树以后，这份工具和这条测试一起删。"""
from __future__ import annotations

import json
from pathlib import Path

from retainpdf_ask_agent import memory
from retainpdf_ask_agent import tools

FIXTURE = Path(__file__).resolve().parents[2] / "packages/retainpdf-library/tests/fixtures/ai_control/book_cases.json"


def _book(regions):
    payload = json.dumps({"data": regions}).encode()
    return tools.BookTools(job_id="job-1", document_id="doc-1", http_get=lambda path, timeout: (200, "application/json", payload))


def test_book_tools_match_the_control_tree_fixture():
    data = json.loads(FIXTURE.read_text(encoding="utf-8"))
    book = _book(data["regions"])
    assert book.overview() == data["overview"]
    assert len(data["cases"]) >= 30
    for case in data["cases"]:
        args = case["args"]
        try:
            if case["op"] == "read_pages":
                result = book.read_pages(tools._pages(args), str(args.get("side") or "both"))
            else:
                result = book.search_book(str(args.get("query") or ""), args.get("limit"))
        except tools.ToolInputError as error:
            result = tools.tool_error(str(error))
        assert (result.text, result.is_error) == (case["text"], case["is_error"]), (case["op"], args)
        if not result.is_error:
            assert result.summary == case["summary"], (case["op"], args)


def test_tool_specs_match_the_control_tree_shortcuts():
    data = json.loads(FIXTURE.read_text(encoding="utf-8"))
    specs = [{"name": spec["name"], "description": spec["description"], "parameters": spec["parameters"]}
             for spec in tools.TOOL_SPECS + memory.TOOL_SPECS]
    assert specs == data["shortcuts"]
