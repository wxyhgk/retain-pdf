"""从 document.v1 取目录条目和正文标题，跑目录 agent，结果存进翻译输出目录。

- 条目：归一化时按文字层拆出来的块（``structure_role = toc_entry``，流水线 ``ocr/document_schema/toc_pages.py``），
  而且这一块要翻（policy.translate）。标题去掉章号（章号在 ``metadata.toc_entry_number``）。
- 标题：``structure_role`` 是 ``heading`` / ``document_title``（GLM-OCR 的章标题）且要翻的块。``skip_titles`` 为真（任务设了不翻标题）时不给标题定译。
- 带公式的不碰（定译是纯文字，会把公式弄丢），交给普通翻译。
- 缓存 ``toc-agent.v1.json``：输入（条目、标题、术语表、模型、提示词版本）一样就直接用上次的结果，续跑不再发请求，
  定译不变。定译不进翻译 checkpoint 的指纹（2026-11-26 起，见 ``retainpdf_translation/workflow/checkpoint/identity.py``）。

符号表（2026-11-29，``symbol_fixed_translations``）：归一化时拆出来的符号表条目（``structure_role = symbol_entry``，
流水线 ``ocr/document_schema/symbol_pages.py``）的说明一次翻完，作为定译；条目块元数据里的 ``fixed_translation_term_source``
让翻译底座把「说明 → 译名」当这本书的术语交给正文。缓存 ``symbol-agent.v1.json``，和目录的缓存分开（互不作废）。
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any, Callable, Iterable

from retainpdf_base.io import save_json_atomic

from retainpdf_toc_agent import PROMPT_VERSION
from retainpdf_toc_agent import GlossaryTerm
from retainpdf_toc_agent import Heading
from retainpdf_toc_agent import SYMBOL_PROMPT_VERSION
from retainpdf_toc_agent import SymbolEntry
from retainpdf_toc_agent import TocEntry
from retainpdf_toc_agent import translate_symbols
from retainpdf_toc_agent import translate_toc

RESULT_FILE_NAME = "toc-agent.v1.json"
SCHEMA = "toc_agent_result_v1"
TOC_ENTRY_ROLE = "toc_entry"
# 正文标题：GLM-OCR 常把章标题标成 document_title（书名也是，书名对不上目录条目，不会误配）
HEADING_ROLES = frozenset({"heading", "document_title"})
_FORMULA_MARKERS = ("$", "\\(", "\\[")


def _block_text(block: dict) -> str:
    content = block.get("content") if isinstance(block.get("content"), dict) else {}
    return " ".join(str(content.get("text") or block.get("text") or "").split())


def _translatable(block: dict) -> bool:
    policy = block.get("policy") if isinstance(block.get("policy"), dict) else {}
    text = _block_text(block)
    return bool(policy.get("translate", True)) and bool(text) and not any(marker in text for marker in _FORMULA_MARKERS)


def collect(document: dict, *, skip_titles: bool = False) -> tuple[list[TocEntry], list[Heading]]:
    entries: list[TocEntry] = []
    headings: list[Heading] = []
    for page in document.get("pages") or []:
        for block in page.get("blocks") or []:
            if not isinstance(block, dict) or not _translatable(block):
                continue
            role = str(block.get("structure_role") or "")
            block_id = str(block.get("block_id") or "")
            text = _block_text(block)
            if role == TOC_ENTRY_ROLE:
                metadata = block.get("metadata") if isinstance(block.get("metadata"), dict) else {}
                number = str(metadata.get("toc_entry_number") or "").strip()
                title = text[len(number):].strip() if number and text.startswith(number) else text
                if title:
                    entries.append(TocEntry(id=block_id, title=title, number=number, level=int(metadata.get("toc_entry_level") or 1)))
            elif role in HEADING_ROLES and not skip_titles:
                headings.append(Heading(id=block_id, text=text))
    return entries, headings


def _input_digest(entries, headings, glossary, model_identity: dict) -> str:
    payload = {
        "prompt_version": PROMPT_VERSION,
        "model": model_identity,
        "entries": [[e.id, e.number, e.level, e.title] for e in entries],
        "headings": [[h.id, h.text] for h in headings],
        "glossary": [[t.source, t.target] for t in glossary],
    }
    return hashlib.sha256(json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()


def _read_cached(path: Path, digest: str) -> dict | None:
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    if not isinstance(payload, dict) or payload.get("input_sha256") != digest:
        return None
    # 请求失败的不缓存成「定局」：下次再试
    return payload if payload.get("status") != "request_failed" else None


def _write(path: Path, payload: dict) -> None:
    save_json_atomic(path, payload)


def glossary_terms(entries: Iterable[Any]) -> list[GlossaryTerm]:
    terms = []
    for entry in entries or []:
        source = str(getattr(entry, "source", "") or (entry.get("source") if isinstance(entry, dict) else "") or "").strip()
        target = str(getattr(entry, "target", "") or (entry.get("target") if isinstance(entry, dict) else "") or "").strip()
        if source and target:
            terms.append(GlossaryTerm(source=source, target=target))
    return terms


def toc_fixed_translations(
    document: dict,
    *,
    output_dir: Path,
    chat_fn: Callable[..., Any],
    model_identity: dict,
    glossary_entries: Iterable[Any] = (),
    skip_titles: bool = False,
) -> dict[str, str]:
    """返回 {块号: 定译}。没有目录条目时不发请求、不写文件，返回空。"""
    entries, headings = collect(document, skip_titles=skip_titles)
    if not entries:
        return {}
    glossary = glossary_terms(glossary_entries)
    digest = _input_digest(entries, headings, glossary, model_identity)
    path = Path(output_dir) / RESULT_FILE_NAME
    cached = _read_cached(path, digest)
    if cached is not None:
        print(f"toc agent: reuse {len(cached.get('fixed_translations') or {})} fixed translations", flush=True)
        return dict(cached.get("fixed_translations") or {})
    result = translate_toc(entries, headings, chat_fn=chat_fn, glossary=glossary)
    record = {"schema": SCHEMA, "input_sha256": digest, "entries": len(entries), **result.to_record()}
    _write(path, record)
    print(
        f"toc agent: status={result.status} entries={len(entries)} titles={len(result.titles)} "
        f"rejected={len(result.rejected)} headings={result.matched_headings} requests={result.requests}",
        flush=True,
    )
    return dict(result.fixed_translations)


SYMBOL_RESULT_FILE_NAME = "symbol-agent.v1.json"
SYMBOL_SCHEMA = "symbol_agent_result_v1"
SYMBOL_ENTRY_ROLE = "symbol_entry"


def collect_symbols(document: dict) -> list[SymbolEntry]:
    """要翻的符号表条目：拆出来的条目块，这一块要翻（说明里夹着公式的归一化时就标了不翻）。组名（Greek、Subscript）也在里面。"""
    entries: list[SymbolEntry] = []
    for page in document.get("pages") or []:
        for block in page.get("blocks") or []:
            if not isinstance(block, dict) or str(block.get("structure_role") or "") != SYMBOL_ENTRY_ROLE or not _translatable(block):
                continue
            metadata = block.get("metadata") if isinstance(block.get("metadata"), dict) else {}
            description = " ".join(str(metadata.get("symbol_entry_description") or _block_text(block)).split())
            if description:
                entries.append(SymbolEntry(id=str(block.get("block_id") or ""), description=description,
                                           symbol=str(metadata.get("symbol_entry_symbol") or ""),
                                           unit=str(metadata.get("symbol_entry_unit") or "")))
    return entries


def symbol_fixed_translations(
    document: dict,
    *,
    output_dir: Path,
    chat_fn: Callable[..., Any],
    model_identity: dict,
    glossary_entries: Iterable[Any] = (),
) -> dict[str, str]:
    """返回 {符号表条目块号: 说明的译文}。没有符号表时不发请求、不写文件，返回空。"""
    entries = collect_symbols(document)
    if not entries:
        return {}
    glossary = glossary_terms(glossary_entries)
    payload = {
        "prompt_version": SYMBOL_PROMPT_VERSION,
        "model": model_identity,
        "entries": [[e.id, e.symbol, e.description, e.unit] for e in entries],
        "glossary": [[t.source, t.target] for t in glossary],
    }
    digest = hashlib.sha256(json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()
    path = Path(output_dir) / SYMBOL_RESULT_FILE_NAME
    cached = _read_cached(path, digest)
    if cached is not None:
        print(f"symbol agent: reuse {len(cached.get('fixed_translations') or {})} fixed translations", flush=True)
        return dict(cached.get("fixed_translations") or {})
    result = translate_symbols(entries, chat_fn=chat_fn, glossary=glossary)
    _write(path, {"schema": SYMBOL_SCHEMA, "input_sha256": digest, "entries": len(entries), **result.to_record()})
    print(
        f"symbol agent: status={result.status} entries={len(entries)} descriptions={len(result.terms)} "
        f"rejected={len(result.rejected)} requests={result.requests}",
        flush=True,
    )
    return dict(result.fixed_translations)


__all__ = [
    "RESULT_FILE_NAME",
    "SYMBOL_RESULT_FILE_NAME",
    "collect",
    "collect_symbols",
    "glossary_terms",
    "symbol_fixed_translations",
    "toc_fixed_translations",
]
