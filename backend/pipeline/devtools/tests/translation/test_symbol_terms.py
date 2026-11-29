"""符号表说明的定译和这本书的术语（2026-11-29 用户定）：

- ``translation.toc = agent`` 时目录 agent 的定译函数也翻符号表条目（toc-agent 的 ``symbol_fixed_translations``，假 chat_fn）；
- 翻译底座把「说明原文 → 译名」当这本书的术语（``fixed_translations.book_terms``），正文开翻前就在翻译上下文里，
  正文里同一个词拿到同一个译名；用户术语表优先；不进续跑指纹。
"""
from __future__ import annotations

import json
from pathlib import Path

from retainpdf_translation.core.ocr.json_extractor import extract_text_items
from retainpdf_translation.services.terms import matched_glossary_entries
from retainpdf_translation.workflow.checkpoint.identity import build_translation_identity
from retainpdf_translation.workflow.execution import TranslationExecutionRequest
from retainpdf_translation.workflow.execution_plan import build_translation_execution_plan
from retainpdf_translation.workflow.fixed_translations import book_terms

BODY = "The drag coefficient rises sharply near the vehicle reference area edge."


def _block(index: int, text: str, role: str, metadata: dict | None = None) -> dict:
    bbox = [10, 10 + index * 30, 190, 30 + index * 30]
    return {
        "block_id": f"p001-b{index:04d}", "page_index": 0, "order": index, "type": "text", "sub_type": "",
        "geometry": {"bbox": bbox}, "content": {"kind": "text", "text": text}, "bbox": bbox, "text": text,
        "lines": [], "segments": [], "layout_role": "list_item" if role == "symbol_entry" else "paragraph",
        "semantic_role": "unknown" if role == "symbol_entry" else role, "structure_role": role,
        "policy": {"translate": True, "translate_reason": "test"},
        "provenance": {"provider": "test", "raw_label": "text", "raw_sub_type": "", "raw_bbox": bbox, "raw_path": f"$.b{index}"},
        "continuation_hint": {"source": "", "group_id": "", "role": "", "scope": "", "reading_order": -1, "confidence": 0.0},
        "metadata": dict(metadata or {}), "source": {"provider": "test", "raw_type": "text"},
    }


def _symbol(index: int, symbol: str, description: str, unit: str = "", *, kind: str = "symbol") -> dict:
    metadata = {"symbol_entry_kind": kind, "symbol_entry_symbol": symbol, "symbol_entry_description": description,
                "symbol_entry_unit": unit}
    if kind == "symbol":
        metadata["fixed_translation_term_source"] = description
    return _block(index, description, "symbol_entry", metadata)


def _document(tmp_path: Path) -> Path:
    path = tmp_path / "document.v1.json"
    path.write_text(json.dumps({
        "schema": "normalized_document_v1", "schema_version": "1.1", "document_id": "symbol-test",
        "source": {"provider": "test", "provider_version": "test", "raw_files": {}}, "page_count": 1,
        "pages": [{"page_index": 0, "width": 200.0, "height": 400.0, "unit": "pt", "blocks": [
            _symbol(0, "CD", "drag coefficient"),
            _symbol(1, "A", "vehicle reference area", "m2"),
            _symbol(2, "", "Subscripts", kind="group"),
            _block(3, BODY, "body"),
        ]}],
        "derived": {}, "markers": {},
    }), encoding="utf-8")
    return path


def _chat(seen: list):
    def chat(messages, *, purpose, response_format=None):
        seen.append(purpose)
        entries = json.loads(messages[-1]["content"])["entries"]
        zh = {"drag coefficient": "阻力系数", "vehicle reference area": "飞行器参考面积", "Subscripts": "下标"}
        return json.dumps({"translations": [{"k": entry["k"], "zh": zh[entry["description"]]} for entry in entries]},
                          ensure_ascii=False)

    return chat


def _request(tmp_path: Path, *, glossary=None, chat=None) -> TranslationExecutionRequest:
    from retainpdf_pipeline.translate.toc_stage import toc_fixed_translations_fn

    fn = toc_fixed_translations_fn(mode="agent", output_dir=tmp_path / "translated", api_key="k", model="m", base_url="u",
                                   glossary_entries=glossary, chat_fn=chat) if chat else None
    return TranslationExecutionRequest(source_json_path=_document(tmp_path), output_dir=tmp_path / "translated", api_key="sk-test",
                                       glossary_entries=glossary, fixed_translations_fn=fn)


def test_symbol_descriptions_become_fixed_translations_and_book_terms(tmp_path: Path) -> None:
    seen: list = []
    (tmp_path / "translated").mkdir()
    plan = build_translation_execution_plan(_request(tmp_path, chat=_chat(seen)))
    # 一本书一次：三条说明一个请求（没有目录条目，目录那边不发请求）
    assert seen == ["symbol_translate"]
    assert plan.fixed_translations == {"p001-b0000": "阻力系数", "p001-b0001": "飞行器参考面积", "p001-b0002": "下标"}
    items = extract_text_items(plan.data, 0)
    assert [item.structure_role for item in items[:3]] == ["symbol_entry"] * 3
    # 组名不当术语；说明 → 译名（单位不在里面）
    assert [(term.source, term.target) for term in plan.book_terms] == [("drag coefficient", "阻力系数"),
                                                                         ("vehicle reference area", "飞行器参考面积")]
    # 正文开翻前就在翻译上下文里：正文这一块命中同样的译名
    matched = matched_glossary_entries(plan.translation_context.term_base_entries, BODY)
    assert {(term.source, term.target) for term in matched} == {("drag coefficient", "阻力系数"), ("vehicle reference area", "飞行器参考面积")}
    assert "阻力系数" in plan.translation_context.terms_guidance
    record = json.loads((tmp_path / "translated" / "symbol-agent.v1.json").read_text(encoding="utf-8"))
    assert record["terms"]["drag coefficient"] == "阻力系数"
    # 再跑一次：输入一样直接用缓存，不再发请求
    again: list = []
    build_translation_execution_plan(_request(tmp_path, chat=_chat(again)))
    assert again == []


def test_user_glossary_wins_over_the_symbol_table(tmp_path: Path) -> None:
    (tmp_path / "translated").mkdir()
    glossary = [{"source": "Drag Coefficient", "target": "曳力系数"}]
    plan = build_translation_execution_plan(_request(tmp_path, glossary=glossary, chat=_chat([])))
    assert [term.source for term in plan.book_terms] == ["vehicle reference area"]
    assert [(entry.source, entry.target) for entry in plan.glossary_entries] == [("Drag Coefficient", "曳力系数")]


def test_book_terms_do_not_change_the_fingerprint(tmp_path: Path) -> None:
    (tmp_path / "translated").mkdir()
    plain = _request(tmp_path)
    without = build_translation_identity(plain, build_translation_execution_plan(plain))
    with_terms = _request(tmp_path, chat=_chat([]))
    plan = build_translation_execution_plan(with_terms)
    assert plan.book_terms
    assert build_translation_identity(with_terms, plan) == without


def test_book_terms_rules() -> None:
    def block(source: str, target: str) -> dict:
        return {"metadata": {"fixed_translation_term_source": source, "fixed_translation": target}}

    data = {"pages": [{"blocks": [
        block("drag coefficient", "阻力系数"),
        block("Drag coefficient", "拖曳系数"),  # 同一个原文第二次：取第一次的
        block("Pa", "帕"),  # 太短
        block("Reaction Control System", "Reaction Control System"),  # 译名没有汉字
        block("a very long description that keeps going on and on forever", "很长的说明"),  # 太长
        {"metadata": {"fixed_translation": "没有术语原文"}},
        block("angle of attack", "攻角。"),
    ]}]}
    terms = book_terms(data, [{"source": "angle of attack", "target": "迎角"}])
    assert [(term["source"], term["target"]) for term in terms] == [("drag coefficient", "阻力系数")]
    assert terms[0]["level"] == "preferred" and terms[0]["match_mode"] == "case_insensitive"
