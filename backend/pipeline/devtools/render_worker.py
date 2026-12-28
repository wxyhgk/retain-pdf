"""开发工具重新渲染一个任务：渲染只在 Rust 程序里（`rust_api render-only --spec`）。"""

from __future__ import annotations

import os
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]


def render_command(spec_path: Path) -> list[str]:
    """程序取 `RETAINPDF_RUST_API`，没设就取仓库里编译出来的。"""
    configured = os.environ.get("RETAINPDF_RUST_API", "").strip()
    built = [REPO_ROOT / "target" / profile / "rust_api" for profile in ("release", "debug")]
    program = Path(configured) if configured else next((path for path in built if path.is_file()), None)
    if program is None or not program.is_file():
        raise RuntimeError("没有编译好的 rust_api：先跑 cargo build -p retainpdf-api，或用 RETAINPDF_RUST_API 指定")
    return [str(program), "render-only", "--spec", str(spec_path)]
