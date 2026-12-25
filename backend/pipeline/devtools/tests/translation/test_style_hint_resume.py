"""续跑会对断点里的块再走一遍页面策略：写法提示不能越加越多，缓存键要和第一次一样。"""

import copy

import pytest

from retainpdf_translation.core.text_rules import TITLE_STYLE_HINT
from retainpdf_translation.services.policy.flow import apply_translation_policies
from retainpdf_translation_classic.llm.shared.cache import cache_key_for_item


def _payload() -> list[dict]:
    title = "2 Results for the second sample set"
    fields = "• Required: yes • Format: JSON • Example: config/train.json"
    return [
        {"item_id": "p001-b001", "block_type": "text", "structure_role": "heading", "layout_role": "heading", "source_text": title, "protected_source_text": title, "should_translate": True, "metadata": {"structure_role": "heading"}},
        {"item_id": "p001-b002", "block_type": "text", "structure_role": "body", "source_text": fields, "protected_source_text": fields, "should_translate": True, "metadata": {"structure_role": "body"}},
    ]


def _apply(payload: list[dict]) -> list[dict]:
    apply_translation_policies(
        payload=payload,
        mode="fast",
        classify_batch_size=1,
        workers=1,
        api_key="",
        model="",
        base_url="",
        skip_title_translation=False,
        page_idx=0,
        sci_cutoff_page_idx=None,
        sci_cutoff_block_idx=None,
    )
    return payload


def _hints(payload: list[dict]) -> list[str]:
    return [item.get("translation_style_hint", "") for item in payload]


def _keys(payload: list[dict]) -> list[str]:
    return [cache_key_for_item(item, model="m", base_url="https://example.com/v1") for item in payload]


def test_policies_applied_again_on_resume_keep_hints_and_cache_keys() -> None:
    first = _apply(_payload())
    assert _hints(first)[0] == TITLE_STYLE_HINT
    assert _hints(first)[1]

    resumed = _apply(copy.deepcopy(first))

    assert _hints(resumed) == _hints(first)
    assert _keys(resumed) == _keys(first)


@pytest.mark.parametrize("repeats", [2, 3])
def test_hints_repeated_by_older_checkpoints_collapse_back(repeats: int) -> None:
    first = _apply(_payload())
    old = copy.deepcopy(first)
    for item in old:
        item["translation_style_hint"] = "\n".join([item["translation_style_hint"]] * repeats)

    assert _keys(_apply(old)) == _keys(first)
