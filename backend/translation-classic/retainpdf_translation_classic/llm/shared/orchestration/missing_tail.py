"""译文只译了前半段时，带一句提示再翻一次。

2026-12-27 查到的真事（Angew. Chem. 2017, 56, 260 第 1 页）：左栏正文和右栏接着的半段合成一段送去翻，模型译到左栏末尾就停了，
右栏近 700 个字母一句没译。译文有原文的 23% 长，长度检查（``quality.TRUNCATION_MAX_RATIO`` 0.15）抓不到；可原文后半段的
文献引用 [6,7]、[8]、[9,10] 在译文里一个都没有。

所以看引用：译文里出现过的最后一个引用之后，原文还剩一大截、而且那一截里有两处以上引用、编号在译文里一个都找不到，就当成
后半段没译，重翻一次。第二次还是这样就收下，不让这一段失败——半段译文总比没有强。
"""

from __future__ import annotations

import re
import unicodedata

from retainpdf_translation.core.item_reader import item_content_kind
from retainpdf_translation.llm.result_payload import KEEP_ORIGIN_LABEL
from retainpdf_translation.llm.validation.english_residue import unit_source_text

MIN_SOURCE_CHARS = 600
# 没译的那一截至少占原文这么多。
MIN_TAIL_RATIO = 0.2
MIN_TAIL_CITATIONS = 2
# 译文够长时不怀疑：英译中一般是原文字数的 0.3–0.5。
MAX_LENGTH_RATIO = 0.35

RETRY_HINT = "注意：这段原文很长，要从头译到尾，不能只译前半段；原文后面的句子和文献引用（{citations}）都要出现在译文里。"

_CITATION_RE = re.compile(r"\[\s*(\d{1,4}(?:\s*[,，、\-‐-—−]\s*\d{1,4})*)\s*\]")


def _numbers_in(text: str) -> set[str]:
    """译文里出现过的编号，什么写法都算：[6]、⟦6⟧、$^{6,7}$、上标 ³⁻⁶（区间里的 4、5 也算出现过）。"""
    plain = unicodedata.normalize("NFKC", text)
    numbers = set(re.findall(r"\d+", plain))
    for first, last in re.findall(r"(\d{1,4})\s*[\-‐-—−~]\s*(\d{1,4})", plain):
        if 0 < int(last) - int(first) <= 50:
            numbers.update(str(number) for number in range(int(first), int(last) + 1))
    return numbers


def missing_tail_citations(item: dict, result: dict[str, dict[str, str]]) -> list[str]:
    """译文像是漏了后半段时，返回后半段里没出现的引用（``["[6,7]", "[8]"]``）；没漏返回空列表。"""
    payload = result.get(str(item.get("item_id") or "")) or {}
    if str(payload.get("decision") or "") == KEEP_ORIGIN_LABEL or item_content_kind(item) != "text":
        return []
    source = unit_source_text(item)
    translated = str(payload.get("translated_text") or "")
    if len(source) < MIN_SOURCE_CHARS or not translated or len(translated) > len(source) * MAX_LENGTH_RATIO:
        return []
    present = _numbers_in(translated)
    tail_start = 0
    missing: list[str] = []
    for match in _CITATION_RE.finditer(source):
        if present.isdisjoint(re.findall(r"\d+", match.group(1))):
            missing.append(match.group(0))
        else:
            tail_start, missing = match.end(), []
    if len(set(missing)) < MIN_TAIL_CITATIONS or len(source) - tail_start < len(source) * MIN_TAIL_RATIO:
        return []
    return missing


def with_full_text_hint(item: dict, citations: list[str]) -> dict:
    """重翻用的条目副本：风格提示里加一句"译到尾"（风格提示会进请求的 prompt）。"""
    hint = RETRY_HINT.format(citations="、".join(dict.fromkeys(citations)))
    existing = str(item.get("translation_style_hint") or "").strip()
    return {**item, "translation_style_hint": f"{existing}\n{hint}" if existing else hint}


__all__ = ["RETRY_HINT", "missing_tail_citations", "with_full_text_hint"]
