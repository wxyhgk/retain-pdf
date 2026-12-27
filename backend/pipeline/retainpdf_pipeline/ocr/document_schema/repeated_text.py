"""识别打转：同一句话连着重复很多遍时只留一遍（2026-12-27 起）。

看图认字的模型（PaddleOCR-VL、GLM-OCR）偶尔会在一块上停不下来，把同一句话一直写下去。真遇到过的一页：一句话连着 533 遍、
另一句连着 98 遍，原文里都只有一次。这些字会照样送去翻译、照样花钱，译文也没法看。

规则定得很窄，宁可漏掉也不动正常内容：

- 只看正文、标题、注释这类文字块（`PROSE_LABELS`）；表格、代码、公式、目录不看，那里整行重复是正常的。
- 连着 `MIN_REPEATS` 遍以上才算。本机 128 份识别结果、约 14.8 万个正文块里，正常内容整行连着重复最多 3 遍、行内最多 9 遍。
- 重复的那一段要像句话（去掉 LaTeX 命令后还有几个不同的字），点线、占位符 `XXXX` 不算。

分两遍：先按整行找（一行，或者几行一组轮着来），再在每一行里面找。OCR 的原始结果不改；去掉了多少记在块的
`metadata.repeated_text_collapsed`，哪几页记在文档的 `derived.repeated_text` 和归一化报告里。
"""

from __future__ import annotations

import re

MIN_REPEATS = 10
# 几行一组轮着重复时，一组最多几行。
MAX_CYCLE_LINES = 8
METADATA_KEY = "repeated_text_collapsed"

PROSE_LABELS = frozenset(
    {
        "abstract",
        "aside_text",
        "chart_title",
        "doc_title",
        "figure_title",
        "footer",
        "footnote",
        "header",
        "paragraph_title",
        "reference",
        "reference_content",
        "table_title",
        "text",
        "vertical_text",
        "vision_footnote",
    }
)

_INLINE_RE = re.compile(r"(\S.{3,199}?)\1{%d,}" % (MIN_REPEATS - 1))
_LATEX_COMMAND_RE = re.compile(r"\\[A-Za-z]+")
_EXCERPT_CHARS = 80


def _reads_like_words(unit: str) -> bool:
    letters = [char for char in _LATEX_COMMAND_RE.sub(" ", unit) if char.isalpha()]
    # 一个汉字、假名顶两个字母。
    weight = sum(2 if ord(char) >= 0x2E80 else 1 for char in letters)
    return weight >= 6 and len(set(letters)) >= 4


def _collapse_lines(lines: list[str], runs: list[dict]) -> list[str]:
    # 比较时不看空行和行首行尾空白；留下来的行原样保留。
    filled = [(index, line.strip()) for index, line in enumerate(lines) if line.strip()]
    keys = [key for _index, key in filled]
    dropped: set[int] = set()
    start = 0
    while start < len(keys):
        for size in range(1, MAX_CYCLE_LINES + 1):
            unit = keys[start : start + size]
            end = start + size
            while len(unit) == size and keys[end : end + size] == unit:
                end += size
            count = (end - start) // size
            if count >= MIN_REPEATS and _reads_like_words(" ".join(unit)):
                runs.append({"text": " ".join(unit)[:_EXCERPT_CHARS], "count": count})
                # 去掉的几遍中间夹着的空行一起去掉。
                dropped.update(range(filled[start + size - 1][0] + 1, filled[end - 1][0] + 1))
                start = end
                break
        else:
            start += 1
    return [line for index, line in enumerate(lines) if index not in dropped]


def _collapse_inline(line: str, runs: list[dict]) -> str:
    def keep_one(match: re.Match) -> str:
        unit = match.group(1)
        if not _reads_like_words(unit):
            return match.group(0)
        runs.append({"text": unit.strip()[:_EXCERPT_CHARS], "count": len(match.group(0)) // len(unit)})
        return unit

    return _INLINE_RE.sub(keep_one, line)


def collapse_repeated_text(text: str) -> tuple[str, list[dict]]:
    """返回去掉重复之后的文字，和去掉了哪些：`[{"text": 那句话的开头, "count": 原来连着几遍}]`。没有就原样返回、空列表。"""
    runs: list[dict] = []
    lines = _collapse_lines(text.split("\n"), runs)
    lines = [_collapse_inline(line, runs) for line in lines]
    return ("\n".join(lines), runs) if runs else (text, runs)


def collapse_repeated_blocks(parsing_res_list: list) -> tuple[list, dict[int, dict]]:
    """一页 Paddle 样子的块：去掉文字块里的重复。返回新的列表（传进来的不改）和 `{块的序号: 要并进块 metadata 的内容}`。"""
    blocks = list(parsing_res_list)
    collapsed: dict[int, dict] = {}
    for order, block in enumerate(blocks):
        if not isinstance(block, dict) or str(block.get("block_label") or "").strip().lower() not in PROSE_LABELS:
            continue
        text, runs = collapse_repeated_text(str(block.get("block_content") or ""))
        if not runs:
            continue
        blocks[order] = {**block, "block_content": text}
        collapsed[order] = {
            METADATA_KEY: {"removed_count": sum(run["count"] - 1 for run in runs), "runs": runs},
        }
    return blocks, collapsed


def record_repeated_text(document: dict) -> dict:
    """把各块的记录汇总到 `derived.repeated_text`：哪几页（从 1 数）、几个块、一共去掉几遍。没有就什么都不写，返回空字典。"""
    pages: list[int] = []
    block_count = removed_count = 0
    for page in document.get("pages") or []:
        records = [
            record
            for block in page.get("blocks") or []
            if isinstance(record := (block.get("metadata") or {}).get(METADATA_KEY), dict)
        ]
        if records:
            pages.append(int(page.get("page_index", 0) or 0) + 1)
            block_count += len(records)
            removed_count += sum(int(record.get("removed_count", 0) or 0) for record in records)
    if not pages:
        return {}
    summary = {"pages": pages, "block_count": block_count, "removed_count": removed_count}
    document.setdefault("derived", {})["repeated_text"] = summary
    return summary


__all__ = [
    "METADATA_KEY",
    "MIN_REPEATS",
    "PROSE_LABELS",
    "collapse_repeated_blocks",
    "collapse_repeated_text",
    "record_repeated_text",
]
