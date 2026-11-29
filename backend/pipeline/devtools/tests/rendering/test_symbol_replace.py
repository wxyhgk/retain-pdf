"""符号表原位替换（2026-11-29 用户定）：和目录同一套 render/output/toc_replace，只擦说明的字、在原位置原基线写中文，
符号、分隔符、单位留在原图上。合成 PDF 现造，按归一化（ocr/document_schema/symbol_pages.py）拆好的条目造译文条目。"""

from __future__ import annotations

import json
import unicodedata
from pathlib import Path

import fitz
import pytest

from retainpdf_pipeline.ocr.document_schema.symbol_pages import split_symbol_blocks_with_text_layer
from retainpdf_pipeline.render.output.toc_replace import apply_toc_replace
from retainpdf_pipeline.render.output.toc_replace import plan_toc_replace
from retainpdf_pipeline.render.output.toc_replace.plan import HELD_FLAG
from retainpdf_pipeline.render.output.toc_replace.text import page_chars
from retainpdf_pipeline.render.output.toc_replace.text import resolve_font_file

REPO = Path(__file__).resolve().parents[5]
FONT = resolve_font_file([REPO / "resources" / "fonts"])
pytestmark = pytest.mark.skipif(FONT is None, reason="resources/fonts 里没有思源宋体")

ROWS = [  # （符号, 说明, 单位上标）
    ("A", "vehicle reference area, m", "2"),
    ("C", "drag coefficient", ""),
    ("ρ", "reference density, kg/m", "3"),
    ("α", "angle of attack, deg", ""),
    ("δ", "Kronecker delta (δ = 1 for i = j)", ""),
]
TRANSLATIONS = {
    "vehicle reference area": "A = 飞行器参考面积，m²",  # 模型带上了符号和单位：剪掉
    "drag coefficient": "阻力系数",
    "reference density": "参考密度",
    "angle of attack": "攻角。",
}


def _pdf(tmp_path: Path) -> tuple[Path, Path, dict]:
    pdf = fitz.open()
    page = pdf.new_page(width=420, height=400)
    font = fitz.Font(fontfile=str(FONT))

    def text(x, y, value, size=10.0):
        page.insert_text((x, y), value, fontsize=size, fontname="F0", fontfile=str(FONT))
        return x + font.text_length(value, fontsize=size)

    text(170, 60, "Nomenclature", 12)
    y = 90.0
    for symbol, description, sup in ROWS:
        text(60, y, symbol)
        text(110, y, "=")
        end = text(125, y, description)
        if sup:
            text(end + 0.3, y - 3.8, sup, 6.5)
        y += 14
    source = tmp_path / "src.pdf"
    pdf.save(source)
    document = {"pages": [{"page_index": 0, "blocks": [
        {"block_id": "p001-b0000", "type": "text", "sub_type": "heading", "bbox": [165, 48, 250, 64], "text": "Nomenclature",
         "structure_role": "heading", "layout_role": "heading", "policy": {"translate": True}, "metadata": {}},
        {"block_id": "p001-b0001", "type": "text", "sub_type": "body", "bbox": [55, 78, 390, y - 10], "text": "list",
         "structure_role": "body", "layout_role": "paragraph", "policy": {"translate": True}, "metadata": {}},
    ]}]}
    with fitz.open(source) as reopened:
        assert split_symbol_blocks_with_text_layer(document, reopened) == len(ROWS)
    document_path = tmp_path / "document.v1.json"
    document_path.write_text(json.dumps(document), encoding="utf-8")
    items = []
    for index, block in enumerate(document["pages"][0]["blocks"]):
        # 和真实译文条目一样：条目号是三位块号（翻译包 json_extractor），元数据只有桥过来的几项（2026-11-29 发现原位替换
        # 以前只按块号找文档里的块，真实任务里对不上）
        item = {"item_id": f"p001-b{index:03d}", "block_idx": index, "page_idx": 0, "structure_role": block["structure_role"],
                "source_text": block["text"], "bbox": block["bbox"], "metadata": {},
                "final_status": "translated", "translated_text": TRANSLATIONS.get(block["text"], "")}
        if not item["translated_text"]:
            item["final_status"] = "kept_origin"
        items.append(item)
    return source, document_path, {0: items}


def _text(path: Path) -> str:
    with fitz.open(path) as doc:
        return unicodedata.normalize("NFKC", doc[0].get_text())


def test_symbol_entries_are_replaced_in_place_and_symbols_units_stay(tmp_path):
    source, document_path, pages = _pdf(tmp_path)
    plan = plan_toc_replace(pages, source_pdf_path=source, document_path=document_path, font_path=FONT)
    assert plan.reflow_pages == {}
    page_plan = plan.pages[0]
    statuses = {entry.source_title: entry.status for entry in page_plan.entries}
    assert {entry.role for entry in page_plan.entries} == {"symbol_entry"}
    assert statuses["vehicle reference area"] == "placed" and statuses["drag coefficient"] == "placed"
    assert [entry for entry in page_plan.entries if entry.status == "kept_original"][0].detail == "math_in_description"
    by_title = {entry.source_title: entry for entry in page_plan.entries}
    assert by_title["vehicle reference area"].title == "飞行器参考面积"  # 符号、等号、单位剪掉
    assert by_title["angle of attack"].title == "攻角"
    # 译文写在原说明首字的 x、原基线上
    line = by_title["drag coefficient"].lines[0]
    assert line.x == pytest.approx(125.0, abs=0.6) and line.size == pytest.approx(10.0)
    # 正文排版里这些条目当保留原文（排完再换字）
    held = plan.hold(pages)[0]
    assert all(item.get(HELD_FLAG) for item in held if item["structure_role"] == "symbol_entry")
    with fitz.open(source) as doc:
        before = [c for c in page_chars(doc[0])]
    out = tmp_path / "out.pdf"
    out.write_bytes(source.read_bytes())
    result = apply_toc_replace(output_pdf_path=out, source_pdf_path=source, plan=plan, page_indices=[0])
    text = _text(out)
    for gone in ("vehicle reference area", "drag coefficient", "reference density", "angle of attack"):
        assert gone not in text
    for written in ("飞行器参考面积", "阻力系数", "参考密度", "攻角"):
        assert written in text
    assert "Kronecker delta" in text  # 夹着公式的那条原样不动
    with fitz.open(out) as doc:
        after = page_chars(doc[0])
    kept = lambda chars: sorted(c.c for c in chars if c.c in "AρCα=δ,23mkgde/" and not c.c.isspace())  # noqa: E731
    # 符号、等号、逗号、单位（m、kg/m、deg 和上标）一个不少
    assert kept([c for c in after if c.x0 < 124 or c.c in ",/23"]) == kept([c for c in before if c.x0 < 124 or c.c in ",/23"])
    assert "deg" in text and "kg/m" in text
    totals = result["totals"]
    assert totals["R1_title_chars_left"] == 0 and totals["R2_other_chars_lost"] == 0 and totals["R3_overlap_chars"] == 0
    assert totals["R7_text_mismatch"] == 0 and totals["R8_markup"] == 0
    assert result["roles"]["symbol_entry"]["placed"] == 4


def test_translation_written_up_to_the_unit(tmp_path):
    """说明后面有逗号和单位时，译文最多写到逗号前 0.3 个字；放不下缩字号（最低 0.8），再不行保留原文。"""
    source, document_path, pages = _pdf(tmp_path)
    plan = plan_toc_replace(pages, source_pdf_path=source, document_path=document_path, font_path=FONT)
    entry = next(entry for entry in plan.pages[0].entries if entry.source_title == "reference density")
    with fitz.open(source) as doc:
        comma = next(c for c in page_chars(doc[0]) if c.c == "," and abs(c.base - entry.lines[0].baseline) < 0.1)
    assert entry.lines[0].x + entry.lines[0].width <= comma.x0 - 0.3 * 10 + 0.01
