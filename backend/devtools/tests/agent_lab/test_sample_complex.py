"""分类表、复杂样例 PDF 的标准答案。"""

from __future__ import annotations

import json
from pathlib import Path

import fitz
import pytest

from devtools.agent_lab.complex_sample import build
from devtools.agent_lab.taxonomy import BLOCK_CLASSES
from devtools.agent_lab.taxonomy import GROUPS
from devtools.agent_lab.taxonomy import RELATIONS
from devtools.agent_lab.taxonomy import taxonomy_payload

# 样例里故意没有的类别：未知留给真实 OCR。
NOT_IN_SAMPLE = {"unknown"}

# 样例特意放进去的几种难认的东西（对照 Paddle、MinerU 的标签补的）。
HARD_CASES = {"algorithm", "seal", "margin_note", "float_note"}


def check_taxonomy() -> list[str]:
    """分类表自己的一致性：大类、关系两端都要存在。"""
    errors: list[str] = []
    for name, spec in BLOCK_CLASSES.items():
        if spec["group"] not in GROUPS:
            errors.append(f"{name}: unknown group {spec['group']}")
        if spec["translate"] is None and not spec.get("question"):
            errors.append(f"{name}: translate is undecided but no question is recorded")
    for name, spec in RELATIONS.items():
        for end in ("from", "to"):
            for cls in spec[end]:
                if cls not in BLOCK_CLASSES:
                    errors.append(f"relation {name}.{end}: unknown class {cls}")
    return errors


def check_truth(truth: dict) -> list[str]:
    """标准答案里的类别、属性、关系都得在分类表里，关系指向的块得存在。"""
    taxonomy = taxonomy_payload()
    ids = {element["id"] for element in truth["elements"]}
    errors: list[str] = []
    for element in truth["elements"]:
        name = element["id"]
        cls = element["class"]
        if cls not in taxonomy["block_classes"]:
            errors.append(f"{name}: unknown class {cls}")
            continue
        for relation, targets in (element.get("relations") or {}).items():
            spec = taxonomy["relations"].get(relation)
            if spec is None:
                errors.append(f"{name}: unknown relation {relation}")
                continue
            if cls not in spec["from"]:
                errors.append(f"{name}: class {cls} cannot have relation {relation}")
            for target in targets if isinstance(targets, list) else [targets]:
                if target not in ids:
                    errors.append(f"{name}: {relation} points to missing block {target}")
        for attribute, value in (element.get("attributes") or {}).items():
            spec = taxonomy["attributes"].get(attribute)
            if attribute == "latex":
                continue
            if spec is None:
                errors.append(f"{name}: unknown attribute {attribute}")
            elif spec["values"] is not None and str(value) not in spec["values"]:
                errors.append(f"{name}: attribute {attribute} has unknown value {value!r}")
        for part in element.get("inlines") or []:
            if part["class"] not in taxonomy["inline_classes"]:
                errors.append(f"{name}: unknown inline class {part['class']}")
    return errors


def _sample(tmp_path: Path) -> tuple[Path, dict]:
    pdf_path, truth_path = build().save(tmp_path)
    return pdf_path, json.loads(truth_path.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def built(tmp_path_factory):
    """样例排一次要几秒：同一个文件里的测试共用一份（都只读）。"""
    return _sample(tmp_path_factory.mktemp("complex"))


def test_taxonomy_is_consistent() -> None:
    assert check_taxonomy() == []


def test_sample_uses_every_class_and_passes_truth_check(built) -> None:
    _, truth = built
    assert check_truth(truth) == []
    used = {element["class"] for element in truth["elements"]}
    assert used == set(BLOCK_CLASSES) - NOT_IN_SAMPLE
    assert len({element["id"] for element in truth["elements"]}) == len(truth["elements"])
    assert HARD_CASES <= used
    assert any((e.get("attributes") or {}).get("writing_mode") == "vertical" for e in truth["elements"])
    algorithm_captions = [e for e in truth["elements"] if e["class"] == "code_caption" and e["relations"]["caption_of"] == ["algo1"]]
    assert len(algorithm_captions) == 1


def test_sample_has_column_and_page_continuations(built) -> None:
    _, truth = built
    by_id = {element["id"]: element for element in truth["elements"]}
    continued = [(by_id[e["relations"]["continues"]], e) for e in truth["elements"] if "continues" in e.get("relations", {})]
    assert any(head["page"] != tail["page"] for head, tail in continued), "no cross-page continuation"
    assert any(head["page"] == tail["page"] and head["bbox"][0] != tail["bbox"][0] for head, tail in continued), "no cross-column continuation"


def test_toc_entries_point_to_headings_on_the_printed_page(built) -> None:
    _, truth = built
    by_id = {element["id"]: element for element in truth["elements"]}
    entries = [e for e in truth["elements"] if e["class"] == "toc_entry"]
    assert {e["attributes"]["level"] for e in entries} == {1, 2, 3}
    assert any(len(e["lines"]) > 1 for e in entries), "no wrapped TOC entry"
    for entry in entries:
        heading = by_id[entry["relations"]["toc_target"]]
        assert heading["class"] == "section_heading"
        assert entry["attributes"]["level"] == heading["attributes"]["level"]
        printed = {1: "1", 2: "2"}[heading["page"]]
        assert entry["lines"][-1]["text"].endswith(" " + printed), entry["id"]


def test_truth_boxes_sit_on_the_rendered_text(built) -> None:
    pdf_path, truth = built
    with fitz.open(pdf_path) as pdf:
        assert pdf.page_count == len(truth["pages"])
        for element in truth["elements"]:
            page = pdf[element["page"]]
            words = page.get_text("words")
            for line in element["lines"]:
                rect = fitz.Rect(line["bbox"])
                assert rect.is_valid and not rect.is_empty, (element["id"], line)
                assert fitz.Rect(element["bbox"]).contains(rect) or fitz.Rect(element["bbox"]).intersects(rect), element["id"]
                assert any(fitz.Rect(w[:4]).intersects(rect) for w in words), (element["id"], line["text"])


def test_sample_is_deterministic(tmp_path: Path) -> None:
    _, first = _sample(tmp_path / "a")
    _, second = _sample(tmp_path / "b")
    assert first == second
