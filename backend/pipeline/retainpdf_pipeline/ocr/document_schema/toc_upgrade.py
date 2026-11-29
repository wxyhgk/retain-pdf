"""旧识别结果补拆目录（2026-11-29）：重新翻译复用旧任务的规范化文档时，目录还没按现在的规则拆成条目的，按原 PDF 再拆一遍。

用户在开发栈对旧书点「重新翻译」，新任务的翻译、排版都读原任务 11-25 归一化的 document.v1.json：目录还是一整块
``table_of_contents``，原位替换（``render/output/toc_replace``）没有条目可换，退回整块重排。修法是重翻时自动补拆
（``translate/toc_upgrade_stage.py`` 调这里，结果另存到这次的任务里，不改原任务的文件），记录见
docs/ops/planning/toc-agent/20261129-重翻时补拆目录.md。

两种要补的目录：

- **一整块的目录**（``_is_toc_block``，11-25 以前归一化的）：和归一化时一样，交 ``split_toc_blocks_with_text_layer`` 拆；
- **旧拆法拆出的条目**（11-25 到 11-28 的拆法：有 ``toc_entry``，没有 ``toc_entry_title_lines``，原位替换用不上）：
  按 ``toc_split_parent_block_id`` 把一组条目和页码小块合回一块目录（框用 ``toc_split_parent_bbox``，旧的没有就用条目和页码框合起来的框，
  和认上下文重读时同一个办法 ``_group_region``），再按现在的规则拆。重拆出的条目比原来少（框是合出来的，可能读漏），这一组就不动，
  照旧是旧条目（排版退回重排）。

文字层读不出条目（扫描件等）时什么都不改。只改传进来的文档，不读写文件。
"""
from __future__ import annotations

import copy

from retainpdf_pipeline.ocr.document_schema.toc_pages import ENTRY_STRUCTURE_ROLE
from retainpdf_pipeline.ocr.document_schema.toc_pages import SPLIT_STRUCTURE_ROLES
from retainpdf_pipeline.ocr.document_schema.toc_pages import _group_region
from retainpdf_pipeline.ocr.document_schema.toc_pages import _is_toc_block
from retainpdf_pipeline.ocr.document_schema.toc_pages import split_toc_blocks_with_text_layer

# 现在的拆法每条都记这个字段（原位替换按它擦字写字）；旧拆法的条目没有
TITLE_LINES_KEY = "toc_entry_title_lines"
_TEMP_PARENT_PREFIX = "toc-upgrade-parent-"


def _metadata(block: dict) -> dict:
    metadata = block.get("metadata")
    return metadata if isinstance(metadata, dict) else {}


def _legacy_groups(document: dict) -> dict[tuple[int, str], list[dict]]:
    """旧拆法拆出的条目组：(页序号, 原目录块号) → 这一组的条目和页码小块（按页上的顺序）。"""
    groups: dict[tuple[int, str], list[dict]] = {}
    for page_index, page in enumerate(document.get("pages") or []):
        blocks = page.get("blocks") or []
        legacy_parents = {
            str(_metadata(block).get("toc_split_parent_block_id") or "")
            for block in blocks
            if block.get("structure_role") == ENTRY_STRUCTURE_ROLE and TITLE_LINES_KEY not in _metadata(block)
        }
        legacy_parents.discard("")
        for block in blocks:
            parent_id = str(_metadata(block).get("toc_split_parent_block_id") or "")
            if block.get("structure_role") in SPLIT_STRUCTURE_ROLES and parent_id in legacy_parents:
                groups.setdefault((page_index, parent_id), []).append(block)
    return groups


def toc_upgrade_needs(document: dict) -> dict[str, int]:
    """要不要补拆：一整块的目录有几块、旧拆法的条目有几组。两样都是 0 就不用补。"""
    whole = sum(
        1 for page in document.get("pages") or [] for block in page.get("blocks") or [] if _is_toc_block(block)
    )
    return {"whole_blocks": whole, "legacy_groups": len(_legacy_groups(document))}


def _restored_parent(group: list[dict], temp_id: str) -> dict | None:
    """把旧拆法的一组条目合回一块目录（拆的时候条目是照原目录块深拷贝的，字段照抄条目、去掉条目自己的）。"""
    region = _group_region(group)
    if region is None:
        return None
    base = next((block for block in group if block.get("structure_role") == ENTRY_STRUCTURE_ROLE), group[0])
    parent = copy.deepcopy({key: value for key, value in base.items() if key not in ("lines", "segments")})
    metadata = {
        key: value
        for key, value in _metadata(base).items()
        if not key.startswith("toc_") and not key.startswith("fixed_translation")
    }
    metadata.update(structure_role="table_of_contents", layout_role="toc", semantic_role="table_of_contents")
    texts = [
        str(block.get("text") or "") for block in group if block.get("structure_role") == ENTRY_STRUCTURE_ROLE
    ]
    text = "\n".join(value for value in texts if value)
    box = [round(float(value), 3) for value in region]
    parent.update(
        block_id=temp_id,
        bbox=list(box),
        geometry={"bbox": list(box)},
        text=text,
        sub_type="table_of_contents",
        structure_role="table_of_contents",
        layout_role="toc",
        semantic_role="table_of_contents",
        tags=["table_of_contents", "toc"],
        content={"kind": "text", "text": text, "line_texts": [value for value in texts if value]},
        metadata=metadata,
    )
    return parent


def _restore_groups(document: dict, groups: dict[tuple[int, str], list[dict]],
                    attempt: set[tuple[int, str]]) -> dict[tuple[int, str], str]:
    """在文档里把要重拆的组换回一整块目录（放在这组第一块的位置），回 组 → 临时块号。"""
    temp_ids: dict[tuple[int, str], str] = {}
    pages = document.get("pages") or []
    for number, key in enumerate(sorted(attempt)):
        page_index, parent_id = key
        page = pages[page_index]
        members = {id(block) for block in groups[key]}
        temp_id = f"{_TEMP_PARENT_PREFIX}{number}"
        parent = _restored_parent(groups[key], temp_id)
        if parent is None:
            continue
        rebuilt: list[dict] = []
        placed = False
        for block in page.get("blocks") or []:
            if id(block) in members:
                if not placed:
                    rebuilt.append(parent)
                    placed = True
                continue
            rebuilt.append(block)
        page["blocks"] = rebuilt
        temp_ids[key] = temp_id
    return temp_ids


def _resplit_entries(document: dict, page_index: int, temp_id: str) -> int:
    page = (document.get("pages") or [])[page_index]
    return sum(
        1
        for block in page.get("blocks") or []
        if block.get("structure_role") == ENTRY_STRUCTURE_ROLE
        and _metadata(block).get("toc_split_parent_block_id") == temp_id
        and TITLE_LINES_KEY in _metadata(block)
    )


def upgrade_toc_blocks(document: dict, pdf) -> dict[str, int]:
    """按原 PDF 的文字层补拆目录，直接改 ``document``。回统计：``split``（拆了几块目录，含重拆的旧组）、
    ``legacy_groups``（旧拆法的组数）、``legacy_resplit``（重拆成功的组数）。``split`` 为 0 时文档一点没动。

    旧组先全部合回去拆一遍；重拆出的条目比原来少的组放回旧条目、剩下的从头再试（块号整页重编，拆坏的组不能单独撤回），
    直到没有失败的组。"""
    groups = _legacy_groups(document)
    old_counts = {
        key: sum(1 for block in blocks if block.get("structure_role") == ENTRY_STRUCTURE_ROLE)
        for key, blocks in groups.items()
    }
    attempt = set(groups)
    while True:
        trial = copy.deepcopy(document)
        trial_groups = _legacy_groups(trial)
        temp_ids = _restore_groups(trial, trial_groups, attempt)
        split = split_toc_blocks_with_text_layer(trial, pdf)
        failed = {
            key for key in attempt
            if key not in temp_ids or _resplit_entries(trial, key[0], temp_ids[key]) < old_counts[key]
        }
        if not failed:
            break
        attempt -= failed
    if not split:
        return {"split": 0, "legacy_groups": len(groups), "legacy_resplit": 0}
    # 临时块号换回原目录块的号（认上下文按它把一页的条目分组）
    for key, temp_id in temp_ids.items():
        page = (trial.get("pages") or [])[key[0]]
        for block in page.get("blocks") or []:
            metadata = _metadata(block)
            if metadata.get("toc_split_parent_block_id") == temp_id:
                metadata["toc_split_parent_block_id"] = key[1]
    document.clear()
    document.update(trial)
    return {"split": split, "legacy_groups": len(groups), "legacy_resplit": len(temp_ids)}


__all__ = ["TITLE_LINES_KEY", "toc_upgrade_needs", "upgrade_toc_blocks"]
