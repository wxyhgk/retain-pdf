"""生成学习版的译文目录：抄一份翻好的 ``translated/``，正文里换进英文词。

来源目录只读。新目录里没有 checkpoint（渲染、阅读都认没有 checkpoint 的成品目录），清单最后写，
中途被杀重来一遍就行。每个换过的块多一个 ``study_words``：英文词在这一块 ``translated_text`` 里的位置
（``[start, end)``，按 Unicode 字符数）、原来的中文、原形、类别；阅读接口照它给前端。
"""

from __future__ import annotations

import json
import shutil
from collections import Counter
from collections.abc import Iterable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from retainpdf_base.io import load_json
from retainpdf_base.io import save_json_atomic
from retainpdf_pipeline.study.dictionary import Dictionary
from retainpdf_pipeline.study.dictionary import LEVELS
from retainpdf_pipeline.study.dictionary import load_dictionary
from retainpdf_pipeline.study.words import KIND_GENERAL
from retainpdf_pipeline.study.words import KIND_TERM
from retainpdf_pipeline.study.words import Options
from retainpdf_pipeline.study.words import Swap
from retainpdf_pipeline.study.words import apply
from retainpdf_pipeline.study.words import choose
from retainpdf_translation.public import apply_revised_member_text
from retainpdf_translation.public import apply_revised_unit_text
from retainpdf_translation.public import item_final_status
from retainpdf_translation.public import item_source_text
from retainpdf_translation.public import item_structure_role
from retainpdf_translation.public import join_unit_text
from retainpdf_translation.public import load_translation_manifest
from retainpdf_translation.public import restore_protected_tokens
from retainpdf_translation.public import translation_manifest_path

STUDY_REPORT_FILE_NAME = "study.v1.json"
STUDY_REPORT_SCHEMA = "study_version_v1"
STUDY_WORDS_FIELD = "study_words"
# 和译文放在一起、阅读和渲染要读的：表格译文。其余（checkpoint、请求日志、修订记录）属于来源任务，不抄。
_COPIED_FILES = ("tables.v1.json",)


@dataclass
class _Unit:
    """一段连着的正文：一个块，或跨块、跨页接起来的几块。"""

    items: list[dict]
    source: str
    members: list[str]
    text: str
    swaps: list[Swap] = field(default_factory=list)


def is_study_translations_dir(translations_dir: Path) -> bool:
    return (Path(translations_dir) / STUDY_REPORT_FILE_NAME).is_file()


def build_study_translations(
    source_dir: Path,
    target_dir: Path,
    options: Options,
    *,
    dictionary: Dictionary | None = None,
) -> dict[str, Any]:
    """从 ``source_dir`` 生成 ``target_dir``，返回写进 ``study.v1.json`` 的统计。"""
    source_dir, target_dir = Path(source_dir).resolve(), Path(target_dir).resolve()
    if source_dir == target_dir:
        raise RuntimeError("study version must not overwrite the translation it is made from")
    if options.level not in LEVELS:
        raise RuntimeError(f"unsupported study level: {options.level}")
    if is_study_translations_dir(source_dir):
        raise RuntimeError("study version cannot be made from another study version")
    page_paths = load_translation_manifest(source_dir)
    pages = {index: load_json(path) for index, path in sorted(page_paths.items())}
    units = _body_units(pages.values())
    chosen = choose([(unit.source, unit.text) for unit in units], dictionary or load_dictionary(), options)
    for unit, swaps in zip(units, chosen):
        unit.swaps = _write_unit(unit, swaps)

    target_dir.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(translation_manifest_path(source_dir).read_text(encoding="utf-8"))
    manifest["pages"] = []
    for index, items in pages.items():
        name = page_paths[index].name
        save_json_atomic(target_dir / name, items)
        manifest["pages"].append({"page_index": index, "page_number": index + 1, "path": name})
    for name in _COPIED_FILES:
        if (source_dir / name).is_file():
            shutil.copyfile(source_dir / name, target_dir / name)
    report = _report(units, options, len(pages))
    save_json_atomic(target_dir / STUDY_REPORT_FILE_NAME, report)
    save_json_atomic(translation_manifest_path(target_dir), manifest)
    return report


def _body_units(pages: Iterable[list[dict]]) -> list[_Unit]:
    """能换词的正文段。标题、图注、表格、参考文献、没翻的块都不动。"""
    grouped: dict[str, list[dict]] = {}
    for page in pages:
        for item in page:
            key = str(item.get("translation_unit_id") or item.get("item_id") or "")
            grouped.setdefault(key, []).append(item)
    units = []
    for items in grouped.values():
        if not all(item_structure_role(item) == "body" and item_final_status(item) == "translated" for item in items):
            continue
        members = [str(item.get("protected_translated_text") or item.get("translated_text") or "").strip() for item in items]
        if not all(members):
            continue
        text = join_unit_text(members)
        if len(items) > 1:
            # 整组的译文和各块拼起来对不上：说不清哪一段在哪一块，不动
            whole = str(items[0].get("translation_unit_protected_translated_text") or "")
            if "".join(whole.split()) != "".join(text.split()):
                continue
        units.append(_Unit(items=items, source=item_source_text(items[0]), members=members, text=text))
    return units


def _write_unit(unit: _Unit, swaps: list[Swap]) -> list[Swap]:
    """把这一段的换词落到各块。跨在两块交界上的那个不换。返回真正换了的。"""
    if not swaps:
        return []
    written: list[Swap] = []
    texts: list[str] = []
    cursor = 0
    for item, member in zip(unit.items, unit.members):
        start = unit.text.index(member, cursor)
        cursor = start + len(member)
        own = [
            Swap(swap.start - start, swap.end - start, swap.zh, swap.word, swap.lemma, swap.kind)
            for swap in swaps
            if start <= swap.start and swap.end <= cursor
        ]
        text, placed = apply(member, own)
        texts.append(text)
        if not own:
            continue
        written.extend(own)
        apply_revised_member_text(item, text, single_unit=len(unit.items) == 1)
        tokens = item.get("protected_map") or item.get("formula_map") or []
        item[STUDY_WORDS_FIELD] = [
            {
                "start": (offset := len(restore_protected_tokens(text[:begin], tokens))),
                "end": offset + end - begin,
                "word": swap.word,
                "lemma": swap.lemma,
                "zh": swap.zh,
                "kind": swap.kind,
            }
            for begin, end, swap in placed
        ]
    if written and len(unit.items) > 1:
        apply_revised_unit_text(unit.items, join_unit_text(texts))
    return written


def _report(units: list[_Unit], options: Options, page_count: int) -> dict[str, Any]:
    swaps = [swap for unit in units for swap in unit.swaps]
    kinds = Counter(swap.kind for swap in swaps)
    words: dict[str, dict[str, Any]] = {}
    for swap in swaps:
        entry = words.setdefault(swap.lemma, {"word": swap.lemma, "kind": swap.kind, "count": 0, "zh": []})
        entry["count"] += 1
        if swap.zh not in entry["zh"]:
            entry["zh"].append(swap.zh)
    return {
        "schema": STUDY_REPORT_SCHEMA,
        "schema_version": 1,
        "level": options.level,
        "general": options.general,
        "terms": options.terms,
        "page_count": page_count,
        "replaced": len(swaps),
        "replaced_general": kinds[KIND_GENERAL],
        "replaced_terms": kinds[KIND_TERM],
        "words": sorted(words.values(), key=lambda entry: (-entry["count"], entry["word"])),
    }
