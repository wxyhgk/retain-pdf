from __future__ import annotations

from retainpdf_translation.core.item_reader import item_is_title_like
from retainpdf_translation.core.text_rules import TITLE_STYLE_HINT
from retainpdf_translation.services.policy.hints import append_style_hint


def is_title_translation_candidate(item: dict | None) -> bool:
    return item_is_title_like(item)


def apply_title_translation_rule(payload: list[dict]) -> int:
    applied = 0
    for item in payload:
        if not is_title_translation_candidate(item):
            continue
        item["translation_style_hint"] = append_style_hint(item.get("translation_style_hint"), TITLE_STYLE_HINT)
        metadata = item.setdefault("metadata", {})
        if isinstance(metadata, dict):
            metadata["translation_style_hint"] = item["translation_style_hint"]
        applied += 1
    return applied


__all__ = [
    "TITLE_STYLE_HINT",
    "apply_title_translation_rule",
    "is_title_translation_candidate",
]
