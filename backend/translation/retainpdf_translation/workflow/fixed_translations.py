"""定好的译文（2026-11-25 起，目录 agent 给目录条目和对上的正文标题定译）。

翻译开头由请求的 ``fixed_translations_fn`` 算出 {块号: 译文}，这里写进文档块的
``metadata.fixed_translation``；抽取条目时经元数据桥（``core/ocr/json_extractor.py``）带到条目上，
两个引擎各自认：普通翻译当成不发请求的直接结果（``fast_path/fixed_translations.py``），
翻译 agent 当成 ``BlockInput.fixed_translation``。

只给自成一个翻译单元的块：续段组成员、带公式 / 受保护片段的块，引擎照旧自己翻（定译是纯文字）。

这本书的术语（2026-11-29，符号表）：块的元数据里有 ``fixed_translation_term_source``（归一化时写，符号表条目的说明原文，
单位不在里面）而且拿到了定译的，「原文 → 定译」作为这本书的术语交给正文翻译（``book_terms``），正文里同一个词用同一个译名。
用户的术语表优先：同一个原文（不分大小写）用户有的不加。术语是模型产出，不进续跑指纹（只进翻译上下文和 agent 引擎的术语表）。
"""
from __future__ import annotations

import re
from concurrent.futures import Future
from concurrent.futures import ThreadPoolExecutor
from typing import Callable

FIXED_TRANSLATION_KEY = "fixed_translation"
FIXED_TRANSLATION_SOURCE_KEY = "fixed_translation_source"
FIXED_TRANSLATION_TERM_SOURCE_KEY = "fixed_translation_term_source"
BOOK_TERM_NOTE = "book term: symbol table"
# 术语原文最多这么多个词（太长的说明不当术语）
BOOK_TERM_MAX_WORDS = 8
_CJK_RE = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]")


def start_fixed_translations(fn: Callable[[dict], dict[str, str]] | None, data: dict) -> Future | None:
    """在另一个线程里开始算定译（和领域识别、译前准备同时跑）。"""
    if fn is None:
        return None
    pool = ThreadPoolExecutor(max_workers=1, thread_name_prefix="fixed-translations")
    future = pool.submit(fn, data)
    pool.shutdown(wait=False)
    return future


def finish_fixed_translations(future: Future | None) -> dict[str, str]:
    """等定译算完。出错只打日志、返回空：照常翻，不会比没有它差。"""
    if future is None:
        return {}
    try:
        result = future.result()
    except Exception as error:  # noqa: BLE001
        print(f"fixed translations: failed, translating normally ({type(error).__name__}: {error})"[:500], flush=True)
        return {}
    return {str(key): str(value) for key, value in (result or {}).items() if str(key) and str(value).strip()}


def apply_fixed_translations(data: dict, fixed: dict[str, str], *, source: str = "toc_agent") -> int:
    """把定译写进文档块的元数据，返回写了几块。"""
    if not fixed:
        return 0
    applied = 0
    for page in data.get("pages") or []:
        for block in page.get("blocks") or []:
            if not isinstance(block, dict):
                continue
            translation = fixed.get(str(block.get("block_id") or ""))
            if not translation:
                continue
            metadata = block.get("metadata")
            if not isinstance(metadata, dict):
                metadata = {}
                block["metadata"] = metadata
            metadata[FIXED_TRANSLATION_KEY] = translation
            metadata[FIXED_TRANSLATION_SOURCE_KEY] = source
            applied += 1
    return applied


def book_terms(data: dict, glossary_entries: list | None = None) -> list[dict]:
    """拿到定译、标了 ``fixed_translation_term_source`` 的块 → 这本书的术语 ``{source, target, level, match_mode, note}``。
    用户术语表里已有的原文（不分大小写）不加；同一个原文出现几次只取第一次的译名；译名里没有汉字的、原文太长的不要。"""
    taken = {str(getattr(entry, "source", "") or (entry.get("source") if isinstance(entry, dict) else "") or "").strip().casefold()
             for entry in glossary_entries or []}
    terms: list[dict] = []
    for page in data.get("pages") or []:
        for block in page.get("blocks") or []:
            metadata = block.get("metadata") if isinstance(block, dict) else None
            if not isinstance(metadata, dict):
                continue
            source = " ".join(str(metadata.get(FIXED_TRANSLATION_TERM_SOURCE_KEY) or "").split()).rstrip(".")
            target = " ".join(str(metadata.get(FIXED_TRANSLATION_KEY) or "").split()).rstrip("。.")
            if not source or not target or not _CJK_RE.search(target) or len(source.split()) > BOOK_TERM_MAX_WORDS:
                continue
            if sum(ch.isalpha() for ch in source) < 3 or source.casefold() in taken:
                continue
            taken.add(source.casefold())
            terms.append({"source": source, "target": target, "level": "preferred", "match_mode": "case_insensitive",
                          "note": BOOK_TERM_NOTE})
    return terms


__all__ = [
    "BOOK_TERM_NOTE",
    "FIXED_TRANSLATION_KEY",
    "FIXED_TRANSLATION_SOURCE_KEY",
    "FIXED_TRANSLATION_TERM_SOURCE_KEY",
    "book_terms",
    "apply_fixed_translations",
    "finish_fixed_translations",
    "start_fixed_translations",
]
