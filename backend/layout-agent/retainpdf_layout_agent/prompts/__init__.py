"""提示词：和代码分开放，随包装进去。"""
from __future__ import annotations

from importlib import resources


def load_prompt(name: str) -> str:
    return resources.files(__name__).joinpath(name).read_text(encoding="utf-8").strip()


__all__ = ["load_prompt"]
