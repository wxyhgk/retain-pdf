"""规范化文档（`ocr/normalized/document.v1.json`）和它的报告一律原子写（2026-11-26，状态管理 Z5 / S33、A-N10）。

以前有的写法直接 `open("w")`，写到一半崩溃会留下截断的文件。
"""

from __future__ import annotations

import ast
from pathlib import Path

PACKAGE_ROOT = Path(__file__).resolve().parents[3] / "retainpdf_pipeline"
WRITERS = (
    "ocr/document_schema/normalize_pipeline.py",
)
NORMALIZED_PATH_NAMES = {"normalized_json_path", "normalized_report_json_path"}


def _callee_name(call: ast.Call) -> str:
    if isinstance(call.func, ast.Name):
        return call.func.id
    if isinstance(call.func, ast.Attribute):
        return call.func.attr
    return ""


def test_every_normalized_document_write_is_atomic() -> None:
    offenders: list[str] = []
    seen = 0
    for relative in WRITERS:
        tree = ast.parse((PACKAGE_ROOT / relative).read_text(encoding="utf-8"))
        for node in ast.walk(tree):
            if not isinstance(node, ast.Call) or not node.args:
                continue
            first = node.args[0]
            if not (isinstance(first, ast.Name) and first.id in NORMALIZED_PATH_NAMES):
                continue
            name = _callee_name(node)
            if not name.startswith("save_json"):
                continue
            seen += 1
            if name not in {"save_json_atomic", "save_json_file"}:
                offenders.append(f"{relative}:{node.lineno} {name}({first.id}, ...)")
    assert seen >= 2 * len(WRITERS), f"只找到 {seen} 处写规范化文档和报告，写法变了要更新这个测试"
    assert not offenders, "规范化文档、报告要用 save_json_atomic：\n" + "\n".join(offenders)
