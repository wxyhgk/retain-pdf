"""符号表 agent（2026-11-29）：说明一次翻完、逐条检查、同样的说明只问一次；定译按条目块号给；请求失败已定的照样给。"""
from __future__ import annotations

import json

from retainpdf_toc_agent import GlossaryTerm
from retainpdf_toc_agent import SymbolEntry
from retainpdf_toc_agent import translate_symbols

ENTRIES = [
    SymbolEntry(id="b1", description="drag coefficient", symbol="CD"),
    SymbolEntry(id="b2", description="vehicle reference area", symbol="A", unit="m2"),
    SymbolEntry(id="b3", description="Drag coefficient", symbol="C_D"),  # 同一个说明（不分大小写）只问一次
]


def _chat(answers_per_round):
    calls = []

    def chat(messages, *, purpose, response_format=None):
        calls.append({"purpose": purpose, "messages": messages})
        answers = answers_per_round[min(len(calls), len(answers_per_round)) - 1]
        return json.dumps({"translations": [{"k": k, "zh": zh} for k, zh in answers.items()]}, ensure_ascii=False)

    return chat, calls


def test_descriptions_are_translated_once_and_given_per_block():
    chat, calls = _chat([{0: "阻力系数", 1: "飞行器参考面积"}])
    result = translate_symbols(ENTRIES, chat_fn=chat)
    assert result.status == "translated" and len(calls) == 1 and calls[0]["purpose"] == "symbol_translate"
    payload = json.loads(calls[0]["messages"][-1]["content"])
    assert payload["entries"][1] == {"k": 1, "symbol": "A", "description": "vehicle reference area", "unit": "m2"}
    assert result.fixed_translations == {"b1": "阻力系数", "b2": "飞行器参考面积", "b3": "阻力系数"}
    assert result.terms == {"drag coefficient": "阻力系数", "vehicle reference area": "飞行器参考面积"}


def test_rejected_descriptions_are_sent_back_and_glossary_is_enforced():
    glossary = [GlossaryTerm("drag coefficient", "曳力系数")]
    chat, calls = _chat([{0: "阻力系数", 1: "vehicle reference area"}, {0: "曳力系数", 1: "飞行器参考面积"}])
    result = translate_symbols(ENTRIES[:2], chat_fn=chat, glossary=glossary)
    assert len(calls) == 2 and "没过检查" in calls[1]["messages"][-1]["content"]
    assert json.loads(calls[0]["messages"][-1]["content"])["glossary"] == [{"source": "drag coefficient", "target": "曳力系数"}]
    assert result.fixed_translations == {"b1": "曳力系数", "b2": "飞行器参考面积"}


def test_request_failure_keeps_what_was_settled():
    calls = []

    def chat(messages, *, purpose, response_format=None):
        calls.append(1)
        if len(calls) > 1:
            raise RuntimeError("network down")
        return json.dumps({"translations": [{"k": 0, "zh": "阻力系数"}]}, ensure_ascii=False)

    result = translate_symbols(ENTRIES[:2], chat_fn=chat)
    assert result.status == "request_failed" and result.fixed_translations == {"b1": "阻力系数"}


def test_no_entries_sends_nothing():
    chat, calls = _chat([{}])
    assert translate_symbols([], chat_fn=chat).status == "no_entries" and calls == []
