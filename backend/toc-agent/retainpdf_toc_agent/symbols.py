"""符号表 agent（2026-11-29 用户定）：一本书的符号表说明一次翻完，逐条检查，作为定译交给翻译引擎；译名同时是这本书的术语。

和目录 agent 同一个做法、同一个开关（``translation.toc = agent``）：翻译一开头和领域识别同时跑，结果作为「定好的译文」
（符号表条目块不再发请求），翻译底座再把「说明原文 → 译名」当这本书的术语交给正文翻译。没翻成的条目不给定译，照旧普通翻译。

一轮：把还没定的说明（同样的说明只问一次）连同符号、单位（只作参考）发给模型，模型回 ``{"translations": [{"k", "zh"}]}``；
代码逐条检查（``validate.check_title``：是中文、数字没丢没多、不太长、按术语表），没过的连原因退回重交，最多 ``MAX_ROUNDS`` 轮。
"""
from __future__ import annotations

import json
from dataclasses import dataclass
from dataclasses import field
from typing import Any

from retainpdf_toc_agent.agent import MAX_ROUNDS
from retainpdf_toc_agent.agent import RESPONSE_FORMAT
from retainpdf_toc_agent.agent import ChatFn
from retainpdf_toc_agent.agent import _add_usage
from retainpdf_toc_agent.agent import _parse
from retainpdf_toc_agent.contract import ChatResult
from retainpdf_toc_agent.contract import GlossaryTerm
from retainpdf_toc_agent.contract import SymbolEntry
from retainpdf_toc_agent.match import title_key
from retainpdf_toc_agent.prompts import load_prompt
from retainpdf_toc_agent.validate import REASON_HINTS
from retainpdf_toc_agent.validate import check_title
from retainpdf_toc_agent.validate import glossary_for
from retainpdf_toc_agent.validate import tidy

SYMBOL_SYSTEM_PROMPT = "symbol_translate_system.txt"
SYMBOL_PROMPT_VERSION = "symbol_translate.v1"
MAX_DESCRIPTIONS_PER_REQUEST = 80
SYMBOL_PURPOSE = "symbol_translate"

STATUS_TRANSLATED = "translated"
STATUS_PARTIAL = "partial"
STATUS_EMPTY = "no_entries"
STATUS_FAILED = "request_failed"


@dataclass
class SymbolResult:
    status: str
    fixed_translations: dict[str, str] = field(default_factory=dict)  # 条目块号 → 说明的译文
    terms: dict[str, str] = field(default_factory=dict)  # 说明原文 → 译名
    rejected: dict[str, str] = field(default_factory=dict)
    requests: int = 0
    rounds: int = 0
    usage: dict[str, int] = field(default_factory=dict)
    error: str = ""

    def to_record(self) -> dict[str, Any]:
        return {
            "status": self.status,
            "prompt_version": SYMBOL_PROMPT_VERSION,
            "fixed_translations": dict(self.fixed_translations),
            "terms": dict(self.terms),
            "rejected": dict(self.rejected),
            "requests": self.requests,
            "rounds": self.rounds,
            "usage": dict(self.usage),
            **({"error": self.error} if self.error else {}),
        }


@dataclass
class _Description:
    key: str
    source: str
    symbol: str
    unit: str
    glossary: tuple[GlossaryTerm, ...]


def _unique(entries: list[SymbolEntry], glossary: tuple[GlossaryTerm, ...]) -> list[_Description]:
    seen: dict[str, _Description] = {}
    for entry in entries:
        key = title_key(entry.description)
        if key and key not in seen:
            source = " ".join(entry.description.split())
            seen[key] = _Description(key, source, entry.symbol, entry.unit, glossary_for(source, glossary))
    return list(seen.values())


def _translate_chunk(chunk: list[_Description], *, chat_fn: ChatFn, context: str, result: SymbolResult) -> None:
    terms = sorted({(term.source, term.target) for item in chunk for term in item.glossary})
    payload = {
        "entries": [{"k": index, "symbol": item.symbol, "description": item.source, "unit": item.unit}
                    for index, item in enumerate(chunk)],
        "glossary": [{"source": source, "target": target} for source, target in terms],
    }
    user = json.dumps(payload, ensure_ascii=False)
    if context:
        user = f"{context}\n\n{user}"
    messages: list[dict[str, str]] = [
        {"role": "system", "content": load_prompt(SYMBOL_SYSTEM_PROMPT)},
        {"role": "user", "content": user},
    ]
    pending = set(range(len(chunk)))
    reasons: dict[int, str] = {}
    for _ in range(MAX_ROUNDS):
        result.rounds += 1
        result.requests += 1
        reply = chat_fn(messages, purpose=SYMBOL_PURPOSE, response_format=RESPONSE_FORMAT)
        content = reply.content if isinstance(reply, ChatResult) else str(reply or "")
        _add_usage(result.usage, reply.usage if isinstance(reply, ChatResult) else None)
        answers = _parse(content)
        reasons = {}
        for index in sorted(pending):
            item = chunk[index]
            translated = tidy(answers.get(index, ""))
            reason = check_title(item.source, translated, glossary=item.glossary)
            if reason:
                reasons[index] = reason
                continue
            result.terms[item.source] = translated
            pending.discard(index)
        if not pending:
            return
        retry = [{"k": index, "description": chunk[index].source, "problem": REASON_HINTS[reasons[index]]} for index in sorted(pending)]
        messages = [
            *messages,
            {"role": "assistant", "content": content},
            {"role": "user", "content": "这几条没过检查，只重交这几条：\n" + json.dumps(retry, ensure_ascii=False)},
        ]
    for index in pending:
        result.rejected[chunk[index].source] = reasons.get(index, "")


def translate_symbols(
    entries: list[SymbolEntry],
    *,
    chat_fn: ChatFn,
    glossary: list[GlossaryTerm] | tuple[GlossaryTerm, ...] = (),
    context: str = "",
) -> SymbolResult:
    """翻符号表的说明，返回定译和术语。请求失败不抛：结果是 ``request_failed``，已经定了的照样给。"""
    if not entries:
        return SymbolResult(status=STATUS_EMPTY)
    descriptions = _unique(entries, tuple(glossary))
    result = SymbolResult(status=STATUS_TRANSLATED)
    try:
        for start in range(0, len(descriptions), MAX_DESCRIPTIONS_PER_REQUEST):
            _translate_chunk(descriptions[start : start + MAX_DESCRIPTIONS_PER_REQUEST], chat_fn=chat_fn, context=context, result=result)
    except Exception as error:  # noqa: BLE001 - 失败只是退回普通翻译，不挡整本书
        result.status = STATUS_FAILED
        result.error = f"{type(error).__name__}: {error}"[:500]
    by_key = {title_key(source): translated for source, translated in result.terms.items()}
    for entry in entries:
        translated = by_key.get(title_key(entry.description))
        if translated:
            result.fixed_translations[entry.id] = translated
    if result.status == STATUS_TRANSLATED and result.rejected:
        result.status = STATUS_PARTIAL
    return result


__all__ = ["MAX_DESCRIPTIONS_PER_REQUEST", "SYMBOL_PROMPT_VERSION", "SymbolResult", "translate_symbols"]
