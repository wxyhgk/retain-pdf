"""核心只用标准库；接线不依赖流水线（以后是流水线用它）；工具就这五样。"""
from __future__ import annotations

import ast
import sys
from pathlib import Path

import retainpdf_layout_agent
import retainpdf_layout_agent_engine
from retainpdf_layout_agent import SPECS


def _imports(package) -> dict[str, set[str]]:
    found: dict[str, set[str]] = {}
    for path in Path(package.__file__).resolve().parent.rglob("*.py"):
        names = found.setdefault(path.name, set())
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            if isinstance(node, ast.Import):
                names |= {alias.name.split(".")[0] for alias in node.names}
            elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
                names.add(node.module.split(".")[0])
    return found


def test_core_imports_only_the_standard_library() -> None:
    allowed = set(sys.stdlib_module_names) | {"retainpdf_layout_agent", "__future__"}
    assert {name: used - allowed for name, used in _imports(retainpdf_layout_agent).items() if used - allowed} == {}


def test_engine_does_not_depend_on_the_pipeline() -> None:
    assert all("retainpdf_pipeline" not in used for used in _imports(retainpdf_layout_agent_engine).values())


def test_the_model_gets_five_general_tools() -> None:
    """2026-12-26 用户定：只给简单的工具，免得模型变强了受限于 harness。要加第六样，先看决定文档。"""
    assert [spec["name"] for spec in SPECS] == ["list_files", "read_file", "write_file", "edit_file", "render"]
