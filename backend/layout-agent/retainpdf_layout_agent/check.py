"""事后检查：哪些块的文字没出现在成品里。

只数字，不评判排版：把块的文字和成品 PDF 抽出来的文字都去掉空白、标点、大小写，按 6 个字一段比，找到的不到一半就算没找到。
公式（``$…$``）和图不查——成品里的公式抽不出能比的文字，这一点跟模型也说明白。
"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass

SHINGLE = 6
FOUND_RATIO = 0.5
# 去掉公式和标点以后不到这么多字的块不查（编号、单个符号，在别处撞上也说明不了什么）
MIN_CHARS = 4
_MATH = re.compile(r"\$\$.+?\$\$|(?<!\\)\$[^$]+?(?<!\\)\$", re.S)
_TAG = re.compile(r"</?[A-Za-z][^<>]*>")
_LATEX = re.compile(r"\\[A-Za-z]+|\\.")


@dataclass(frozen=True)
class Block:
    """要排的一块。``text`` 是成品里该出现的文字：有译文是译文，没有（公式、保留原文的）是原文。"""

    id: str
    page: int
    type: str
    text: str


@dataclass(frozen=True)
class Missing:
    block: Block
    found: float


def _letters(text: str) -> str:
    # 识别出来的 3x3 排成 3×3 是对的写法，当同一个字比
    return "".join(char for char in unicodedata.normalize("NFKC", text).lower().replace("×", "x") if char.isalnum())


def missing_blocks(blocks: list[Block], output_text: str) -> list[Missing]:
    haystack = _letters(output_text)
    missing = []
    for block in blocks:
        if block.type == "formula":
            continue
        pieces = [_letters(piece) for piece in _split(block.text)]
        if sum(map(len, pieces)) < MIN_CHARS:
            continue
        shingles = [piece[start:start + SHINGLE] for piece in pieces if piece
                    for start in range(max(1, len(piece) - SHINGLE + 1))]
        found = sum(shingle in haystack for shingle in shingles) / len(shingles)
        if found < FOUND_RATIO:
            missing.append(Missing(block, found))
    return missing


def _split(text: str) -> list[str]:
    """按公式、HTML 标签切开（表格是 HTML，一格一段）。"""
    return [_LATEX.sub("", part) for chunk in _MATH.split(text) for part in _TAG.split(chunk)]


def describe(missing: list[Missing], *, limit: int = 60) -> str:
    lines = [f"- {item.block.id}（第 {item.block.page} 页，{item.block.type}，找到 {item.found:.0%}）：{_excerpt(item.block.text)}"
             for item in missing[:limit]]
    if len(missing) > limit:
        lines.append(f"- ……还有 {len(missing) - limit} 块")
    return "\n".join(lines)


def _excerpt(text: str) -> str:
    flat = " ".join(text.split())
    return flat if len(flat) <= 60 else flat[:60] + "……"


__all__ = ["Block", "Missing", "describe", "missing_blocks"]
