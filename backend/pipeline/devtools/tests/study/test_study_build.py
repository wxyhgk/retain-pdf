"""学习版的译文目录：来源不动、位置对得上、跨页接起来的段落各块和整组一致。"""
from __future__ import annotations

import json
from pathlib import Path

import pytest

from retainpdf_pipeline.runtime.pipeline import render_only_pipeline
from retainpdf_pipeline.study.build import STUDY_REPORT_FILE_NAME
from retainpdf_pipeline.study.build import build_study_translations
from retainpdf_pipeline.study.build import is_study_translations_dir
from retainpdf_pipeline.study.words import Options

OPTIONS = Options(level="cet6")


def _item(item_id: str, page: int, source: str, translated: str, *, role: str = "body", unit: str = "", **extra) -> dict:
    return {
        "item_id": item_id, "page_idx": page, "structure_role": role, "block_type": "text", "block_kind": "text",
        "source_text": source, "protected_source_text": source, "translation_unit_id": unit or item_id,
        "translated_text": translated, "protected_translated_text": translated, "final_status": "translated", **extra,
    }


def _source(tmp_path: Path, pages: list[list[dict]]) -> Path:
    root = tmp_path / "source" / "translated"
    root.mkdir(parents=True)
    rows = []
    for index, items in enumerate(pages):
        name = f"page-{index + 1:03d}-deepseek.json"
        (root / name).write_text(json.dumps(items, ensure_ascii=False), encoding="utf-8")
        rows.append({"page_index": index, "page_number": index + 1, "path": name})
    (root / "translation-manifest.json").write_text(
        json.dumps({"schema": "translation_manifest_v1", "schema_version": 1, "pages": rows}), encoding="utf-8",
    )
    (root / "tables.v1.json").write_text("{}", encoding="utf-8")
    return root


def _snapshot(root: Path) -> dict[str, bytes]:
    return {path.name: path.read_bytes() for path in root.iterdir()}


def _load(root: Path, page: int) -> list[dict]:
    return json.loads((root / f"page-{page:03d}-deepseek.json").read_text(encoding="utf-8"))


def test_body_text_gets_words_and_everything_else_is_copied(tmp_path: Path) -> None:
    source = _source(tmp_path, [[
        _item("t", 0, "The hypothesis", "假设", role="title"),
        _item("a", 0, "This hypothesis is supported by the data.", "这个假设得到了数据的支持。"),
    ]])
    before = _snapshot(source)
    target = tmp_path / "study" / "translated"
    report = build_study_translations(source, target, OPTIONS)

    assert _snapshot(source) == before
    title, body = _load(target, 1)
    assert title["translated_text"] == "假设"
    assert body["translated_text"] == "这个 hypothesis 得到了数据的支持。"
    [word] = body["study_words"]
    assert body["translated_text"][word["start"] : word["end"]] == word["word"] == "hypothesis"
    assert (word["zh"], word["kind"]) == ("假设", "general")
    assert (target / "tables.v1.json").is_file()
    assert is_study_translations_dir(target) and not is_study_translations_dir(source)
    assert report["replaced"] == 1
    assert json.loads((target / STUDY_REPORT_FILE_NAME).read_text(encoding="utf-8")) == report
    # 中途被杀重来一遍，结果一样
    first = _snapshot(target)
    build_study_translations(source, target, OPTIONS)
    assert _snapshot(target) == first


def test_positions_count_restored_formulas(tmp_path: Path) -> None:
    source = _source(tmp_path, [[
        _item("a", 0, "For <f1/> this hypothesis is supported.", "对于 $x^2+y^2$，这个假设得到支持。",
              protected_translated_text="对于 <f1/>，这个假设得到支持。",
              protected_map=[{"token_tag": "<f1/>", "token_type": "formula", "original_text": "x^2+y^2",
                              "restore_text": "$x^2+y^2$", "source_offset": 4, "checksum": ""}]),
    ]])
    target = tmp_path / "study"
    build_study_translations(source, target, OPTIONS)
    [item] = _load(target, 1)
    [word] = item["study_words"]
    assert "x^2+y^2" in item["translated_text"]
    assert item["translated_text"][word["start"] : word["end"]] == "hypothesis"


def test_a_paragraph_across_pages_stays_consistent(tmp_path: Path) -> None:
    whole = "This hypothesis is supported. The eigenvalue is computed first."
    parts = ("这个假设得到支持。", "首先计算特征值。")
    shared = {
        "unit": "g", "translation_unit_protected_source_text": whole,
        "translation_unit_protected_translated_text": "".join(parts), "translation_unit_translated_text": "".join(parts),
        "translation_unit_member_ids": ["a", "b"], "translation_unit_kind": "group", "continuation_group": "g",
    }
    source = _source(tmp_path, [[_item("a", 0, whole, parts[0], **shared)], [_item("b", 1, whole, parts[1], **shared)]])
    target = tmp_path / "study"
    build_study_translations(source, target, OPTIONS)
    [first], [second] = _load(target, 1), _load(target, 2)
    joined = "".join((first["translated_text"] + second["translated_text"]).split())
    for item in (first, second):
        assert "".join(item["translation_unit_protected_translated_text"].split()) == joined
        for word in item.get("study_words", []):
            assert item["translated_text"][word["start"] : word["end"]] == word["word"]
    assert first["study_words"][0]["word"] == "hypothesis"
    assert second["study_words"][0]["word"] == "eigenvalue"


def test_unusable_requests_fail_instead_of_rendering_plain_text(tmp_path: Path) -> None:
    source = _source(tmp_path, [[_item("a", 0, "This hypothesis holds.", "这个假设成立。")]])
    target = tmp_path / "study"
    with pytest.raises(RuntimeError):
        build_study_translations(source, source, OPTIONS)
    with pytest.raises(RuntimeError):
        build_study_translations(source, target, Options(level="cet9"))
    build_study_translations(source, target, OPTIONS)
    with pytest.raises(RuntimeError):
        build_study_translations(target, tmp_path / "again", OPTIONS)


def test_render_worker_builds_the_study_version_before_anything_else(monkeypatch: pytest.MonkeyPatch) -> None:
    order: list[str] = []
    monkeypatch.setattr(render_only_pipeline, "_optional_spec_path_from_argv", lambda: Path("spec.json"))
    monkeypatch.setattr(render_only_pipeline, "_spec_path_from_argv", lambda: Path("spec.json"))
    for name, label in (
        ("build_study_version_for_render_spec", "study"), ("refine_translation_for_render_spec", "refine"),
        ("render_only_main", "render"), ("refresh_translation_qa_for_render_spec", "qa"),
    ):
        monkeypatch.setattr(render_only_pipeline, name, lambda *_args, label=label: order.append(label))
    render_only_pipeline.main()
    assert order == ["study", "refine", "render", "qa"]

    def broken(_spec):
        raise RuntimeError("no dictionary")

    order.clear()
    monkeypatch.setattr(render_only_pipeline, "build_study_version_for_render_spec", broken)
    with pytest.raises(RuntimeError):
        render_only_pipeline.main()
    assert order == []
