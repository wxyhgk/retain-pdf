"""译文只译了前半段时带提示重翻一次（2026-12-27，一段从左栏接到右栏的正文，右栏整段没译）。"""

from __future__ import annotations

import pytest

from retainpdf_translation.llm.result_payload import result_entry
from retainpdf_translation.llm.shared.control_context import build_translation_control_context
from retainpdf_translation_classic.llm.shared.orchestration import direct_typst
from retainpdf_translation_classic.llm.shared.orchestration.batched_plain_cache import split_and_validate_cached_batch
from retainpdf_translation_classic.llm.shared.orchestration.missing_tail import RETRY_HINT
from retainpdf_translation_classic.llm.shared.orchestration.missing_tail import missing_tail_citations

ITEM_ID = "cg-001-001"
FIRST = "The first methods were slow and needed a large amount of material for every single run [1-3]. " * 5
SECOND = "Later work removed that limit with a small flow cell and a much shorter reaction time [6,7]. " * 3
THIRD = "A second group reached the same result with a simple lamp and no special equipment at all [8]. " * 3
SOURCE = FIRST + SECOND + THIRD
HALF = "最早的方法很慢，每次实验都要用掉大量原料[1-3]。" * 5
FULL = HALF + "后来的工作用小型流动池去掉了这个限制，反应时间也短得多[6,7]。" * 3 + "另一个小组只用一盏灯就得到了同样的结果[8]。" * 3


def _item(source: str = SOURCE) -> dict:
    return {
        "item_id": ITEM_ID,
        "block_type": "text",
        "math_mode": "direct_typst",
        "metadata": {"structure_role": "body"},
        "protected_source_text": source,
        "translation_unit_protected_source_text": source,
    }


def _result(text: str) -> dict:
    return {ITEM_ID: result_entry("translate", text)}


def _run(monkeypatch, answers: list) -> tuple[dict, list[dict]]:
    monkeypatch.setattr(direct_typst, "should_split_direct_typst_long_text", lambda _item: False)
    monkeypatch.setattr(direct_typst.time, "sleep", lambda _seconds: None)
    sent: list[dict] = []

    def fake_plain(request_item, **_kwargs):
        sent.append(request_item)
        answer = answers.pop(0)
        if isinstance(answer, Exception):
            raise answer
        return _result(answer)

    result = direct_typst.translate_direct_typst_plain_text_with_retries(
        _item(),
        api_key="",
        model="m",
        base_url="https://example.test/v1",
        request_label="",
        context=build_translation_control_context(mode="sci"),
        diagnostics=None,
        translator=None,
        translate_plain_fn=fake_plain,
    )
    return result[ITEM_ID], sent


def test_a_half_translated_paragraph_is_retried_once_with_a_hint(monkeypatch) -> None:
    payload, sent = _run(monkeypatch, [HALF, FULL])
    assert payload["translated_text"] == FULL
    assert len(sent) == 2 and "translation_style_hint" not in sent[0]
    assert RETRY_HINT.format(citations="[6,7]、[8]") in sent[1]["translation_style_hint"]
    assert "missing_tail_retry" in payload["translation_diagnostics"]["route_path"]


@pytest.mark.parametrize("second", [HALF[:-10], ValueError("bad answer"), TimeoutError("timed out")])
def test_a_failed_retry_keeps_the_first_translation(monkeypatch, second) -> None:
    payload, sent = _run(monkeypatch, [HALF, second])
    assert payload["translated_text"] == HALF
    assert payload["decision"] == "translate" and len(sent) == 2


def test_a_full_translation_is_sent_once(monkeypatch) -> None:
    payload, sent = _run(monkeypatch, [FULL])
    assert payload["translated_text"] == FULL and len(sent) == 1


def test_what_counts_as_a_missing_second_half() -> None:
    assert missing_tail_citations(_item(), _result(HALF)) == ["[6,7]"] * 3 + ["[8]"] * 3
    assert missing_tail_citations(_item(), _result(FULL)) == []
    # 编号换了写法也算在
    assert missing_tail_citations(_item(), _result(HALF + "后来的工作$^{6,7}$，另一组〔8〕。")) == []
    # 原文 [3], [4], [5], [6] 译成上标区间 ³⁻⁶（本地一篇论文真有）
    separate = _item("The modules in one string carry the same output current in every case we looked at. " * 10 + "[3], [4], [5], [6].")
    assert missing_tail_citations(separate, _result("各模块串联，输出电流相同³⁻⁶。")) == []
    assert missing_tail_citations(separate, _result("各模块串联，输出电流相同。")) == ["[3]", "[4]", "[5]", "[6]"]
    # 只少一处引用、短段落、没有引用、保留原文：不管
    assert missing_tail_citations(_item(FIRST + SECOND), _result(HALF)) == []
    assert missing_tail_citations(_item("Short text [1] and [2]."), _result("短文。")) == []
    assert missing_tail_citations(_item("Plain words without any marks at all. " * 30), _result(HALF)) == []
    assert missing_tail_citations(_item(), {ITEM_ID: result_entry("keep_origin", "")}) == []


def test_a_half_translation_in_the_cache_is_not_used() -> None:
    def run(cached: str) -> tuple[dict, list[dict]]:
        return split_and_validate_cached_batch(
            [_item()],
            model="m",
            base_url="https://example.test/v1",
            context=build_translation_control_context(mode="sci"),
            diagnostics=None,
            request_label="",
            split_cached_batch_fn=lambda *_args, **_kwargs: (_result(cached), []),
        )

    assert run(HALF) == ({}, [_item()])
    valid, uncached = run(FULL)
    assert valid[ITEM_ID]["translated_text"] == FULL and uncached == []
