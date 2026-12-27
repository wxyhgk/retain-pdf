"""译文和原文一样的块：不重画，也不许擦（2026-12-27，论文第 1 页的作者名擦掉了没画回来）。"""

from __future__ import annotations

import pytest

from retainpdf_pipeline.render.layout.payload.render_item import seed_render_fields
from retainpdf_pipeline.render.source_cleanup.planning.intent_classifier import classify_source_cleanup_intent


def _item(source: str, translated: str, **extra) -> dict:
    return {
        "item_id": "p001-b007",
        "block_kind": "text",
        "block_type": "text",
        "bbox": [47, 664, 518, 712],
        "source_text": source,
        "protected_source_text": source,
        "translated_text": translated,
        "protected_translated_text": translated,
        "final_status": "translated",
        **extra,
    }


def _strips(item: dict) -> bool:
    return classify_source_cleanup_intent(item).should_strip_text


def _draws(item: dict) -> bool:
    probe = dict(item)
    seed_render_fields(probe)
    return bool(probe.get("render_protected_text"))


@pytest.mark.parametrize(
    ("item", "redrawn"),
    [
        (_item("Ann Example, Bob Sample", "Ann Example, Bob Sample"), False),
        (_item("Ann Example,  Bob Sample", "Ann Example, Bob Sample\n"), False),
        (_item("We thank Ann Example.", "感谢 Ann Example。"), True),
        # 目录条目、页码小块：译文和原文一样也擦掉重画
        (_item("References", "References", structure_role="toc_entry"), True),
        (_item("112", "112", structure_role="toc_page_label"), True),
    ],
)
def test_a_block_is_erased_only_when_it_is_redrawn(item: dict, redrawn: bool) -> None:
    assert _draws(item) is redrawn
    assert _strips(item) is redrawn


def test_seeded_items_give_the_same_answer() -> None:
    for translated, redrawn in (("Ann Example", False), ("安", True)):
        item = _item("Ann Example", translated)
        seed_render_fields(item)
        assert _strips(item) is redrawn
