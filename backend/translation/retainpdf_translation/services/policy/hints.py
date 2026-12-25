from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class TranslationPolicyHint:
    """A non-destructive policy hint attached before model translation."""

    item_id: str
    structure_kind: str
    style_hint: str


def append_style_hint(existing: object, hint: str) -> str:
    """把一条写法提示接在已有的后面，同样的行只留一份。

    续跑从断点读回来的块已经带着上一次加的提示。再加一遍，提示词和缓存键都会变：
    译好的标题对不上缓存，要重新问模型，走订阅时原本免费的重新翻译也会照整篇扣。
    按行去重，以前的断点里已经写重复的也一起变回一份。
    """
    return "\n".join(dict.fromkeys(f"{existing or ''}\n{hint}".strip().splitlines()))


def apply_policy_hints(payload: list[dict], hints: list[TranslationPolicyHint]) -> int:
    if not hints:
        return 0

    hints_by_item_id = {hint.item_id: hint for hint in hints if hint.item_id}
    applied = 0
    for item in payload:
        item_id = str(item.get("item_id", "") or "")
        hint = hints_by_item_id.get(item_id)
        if hint is None:
            continue

        item["translation_style_hint"] = append_style_hint(item.get("translation_style_hint"), hint.style_hint)
        item["translation_structure_kind"] = hint.structure_kind

        metadata = dict(item.get("metadata", {}) or {})
        metadata["translation_structure_kind"] = hint.structure_kind
        metadata["translation_style_hint"] = item["translation_style_hint"]
        item["metadata"] = metadata
        applied += 1
    return applied


__all__ = ["TranslationPolicyHint", "append_style_hint", "apply_policy_hints"]
