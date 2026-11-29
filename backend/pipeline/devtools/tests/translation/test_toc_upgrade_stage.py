"""重翻时补拆目录（2026-11-29）：重新翻译复用旧任务的规范化文档、目录还是一整块（或旧拆法拆的）时，按原 PDF 补拆一份存进新任务，
翻译和排版都用它；原任务的文件一个字节不动。不调模型。"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import fitz

from retainpdf_base.toc_upgrade import DOCUMENT_FILE_NAME
from retainpdf_base.toc_upgrade import MARKER_FILE_NAME
from retainpdf_base.toc_upgrade import upgraded_document_for
from retainpdf_pipeline.ocr.document_schema.toc_pages import split_toc_blocks_with_text_layer
from retainpdf_pipeline.ocr.document_schema.toc_upgrade import toc_upgrade_needs
from retainpdf_pipeline.ocr.document_schema.version import DOCUMENT_SCHEMA_FILE_NAME
from retainpdf_pipeline.render.workflow.prepare_stage import document_path_for_render
from retainpdf_pipeline.translate.toc_upgrade_stage import prepare_translation_document

ROWS = [
    ("1", "Analyzing the Audience", "1"),
    ("", "Analyze who your audience is", "3"),
    ("", "References", "13"),
    ("2", "Balancing Precision and Clarity", "15"),
    ("", "Choose the right word", "15"),
    ("", "References", "35"),
]
TOC_BBOX = [50, 80, 380, 240]


def _toc_pdf(path: Path, *, text_layer: bool = True) -> None:
    pdf = fitz.open()
    page = pdf.new_page(width=420, height=600)
    if text_layer:
        y = 100
        for number, title, label in ROWS:
            if number:
                page.insert_text((60, y), number, fontsize=11)
            page.insert_text((90, y), title, fontsize=11)
            page.insert_text((350, y), label, fontsize=11)
            y += 22
    else:
        page.draw_rect(fitz.Rect(60, 90, 360, 220), color=(0, 0, 0))
    pdf.save(path)
    pdf.close()


def _block(block_id, text, box, **roles):
    return {"block_id": block_id, "type": "text", "sub_type": roles.get("sub_type", "body"), "bbox": box,
            "text": text, "layout_role": roles.get("layout_role", "body"),
            "semantic_role": roles.get("semantic_role", "body"),
            "structure_role": roles.get("structure_role", "body"), "metadata": {}, "policy": {"translate": True},
            "lines": [], "segments": [], "content": {"kind": "text", "text": text}}


def _document() -> dict:
    return {
        "schema": "normalized_document_v1",
        "pages": [{
            "width": 420, "height": 600, "unit": "pt",
            "blocks": [
                _block("p001-b0000", "Contents", [60, 50, 200, 70], structure_role="heading", layout_role="heading"),
                _block("p001-b0001", "whole toc", TOC_BBOX, sub_type="table_of_contents", layout_role="toc",
                       semantic_role="table_of_contents", structure_role="table_of_contents"),
                _block("p001-b0002", "after", [60, 500, 300, 520]),
            ],
        }],
        "derived": {},
    }


def _old_job(tmp_path: Path, *, document: dict | None = None, text_layer: bool = True) -> tuple[Path, Path]:
    """原任务：11-25 归一化的文档（目录一整块）、原 PDF、OCR 图片。"""
    root = tmp_path / "jobs" / "old-job"
    normalized = root / "ocr" / "normalized"
    normalized.mkdir(parents=True)
    (root / "source").mkdir()
    doc_path = normalized / DOCUMENT_SCHEMA_FILE_NAME
    doc_path.write_text(json.dumps(document or _document(), ensure_ascii=False), encoding="utf-8")
    (normalized / "document.v1.report.json").write_text(json.dumps({"defaults": {"pages_seen": 1}}), encoding="utf-8")
    images = root / "md" / "images" / "page-1"
    images.mkdir(parents=True)
    (images / "fig.png").write_bytes(b"png")
    pdf_path = root / "source" / "book.pdf"
    _toc_pdf(pdf_path, text_layer=text_layer)
    return doc_path, pdf_path


def _new_job(tmp_path: Path) -> Path:
    translated = tmp_path / "jobs" / "new-job" / "translated"
    translated.mkdir(parents=True)
    (translated.parent / "ocr").mkdir()
    (translated.parent / "md").mkdir()
    return translated


def _snapshot(root: Path) -> dict[str, bytes]:
    return {str(path.relative_to(root)): path.read_bytes() for path in sorted(root.rglob("*")) if path.is_file()}


def _entries(document: dict) -> list[dict]:
    return [block for page in document["pages"] for block in page["blocks"] if block.get("structure_role") == "toc_entry"]


def test_whole_toc_is_split_into_the_new_job_and_the_old_job_is_untouched(tmp_path):
    source, pdf = _old_job(tmp_path)
    translated = _new_job(tmp_path)
    before = _snapshot(source.parents[2])

    used, summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated)

    job_root = translated.parent
    assert summary["status"] == "upgraded"
    assert used == (job_root / "ocr" / "normalized" / DOCUMENT_FILE_NAME).resolve()
    document = json.loads(used.read_text(encoding="utf-8"))
    entries = _entries(document)
    assert len(entries) == 6
    assert all(entry["metadata"].get("toc_entry_title_lines") for entry in entries)
    assert document["derived"]["toc_upgrade"] == {"from": str(source.resolve()), "split": 1, "legacy_groups": 0,
                                                 "legacy_resplit": 0}
    # 翻译要读的报告在旁边，OCR 图片硬链接过来（Rust 按文档位置往上三级找图片）
    report = json.loads(used.with_name("document.v1.report.json").read_text(encoding="utf-8"))
    assert report["toc_upgrade"]["split"] == 1 and report["defaults"]["pages_seen"] == 1
    assert (job_root / "md" / "images" / "page-1" / "fig.png").read_bytes() == b"png"
    marker = json.loads((used.parent / MARKER_FILE_NAME).read_text(encoding="utf-8"))
    assert marker["from"] == str(source.resolve()) and marker["split"] == 1
    # 原任务一个字节不动
    assert _snapshot(source.parents[2]) == before


def test_render_picks_the_upgraded_document_only_when_the_marker_matches(tmp_path):
    source, pdf = _old_job(tmp_path)
    translated = _new_job(tmp_path)
    # 补拆之前（渲染准备和翻译同时起）：照旧用 spec 给的原文档
    assert document_path_for_render(translated, explicit=source) == source
    used, _summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated)
    assert document_path_for_render(translated, explicit=source) == used
    # Rust 换了 spec 指着本任务的这份时直接用它；指着别的文档时不改
    assert document_path_for_render(translated, explicit=used) == used
    other = tmp_path / "other.json"
    other.write_text("{}", encoding="utf-8")
    assert document_path_for_render(translated, explicit=other) == other
    # 没给 explicit 时照老约定推算，也落到这份
    assert document_path_for_render(translated) == translated.parent / "ocr" / "normalized" / DOCUMENT_FILE_NAME


def test_rerender_without_retranslation_keeps_the_original_document(tmp_path):
    """只重新排版、不重翻：不跑翻译阶段就没有标记，照旧用原文档（译文是按原来的块号翻的）。"""
    source, _pdf = _old_job(tmp_path)
    translated = _new_job(tmp_path)
    assert upgraded_document_for(translated.parent, source) is None
    assert document_path_for_render(translated, explicit=source) == source


def test_nothing_is_written_when_nothing_splits(tmp_path):
    source, pdf = _old_job(tmp_path, text_layer=False)
    translated = _new_job(tmp_path)
    used, summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated)
    assert summary["status"] == "no_split"
    assert used == source.resolve()
    assert not (translated.parent / "ocr" / "normalized").exists()
    assert not (translated.parent / "md" / "images").exists()


def test_document_already_in_this_job_is_left_alone(tmp_path):
    translated = _new_job(tmp_path)
    own = translated.parent / "ocr" / "normalized" / DOCUMENT_SCHEMA_FILE_NAME
    own.parent.mkdir(parents=True)
    own.write_text(json.dumps(_document()), encoding="utf-8")
    pdf = translated.parent / "book.pdf"
    _toc_pdf(pdf)
    before = own.read_bytes()
    used, summary = prepare_translation_document(source_json_path=own, source_pdf_path=pdf, output_dir=translated)
    assert summary == {"status": "own_document"} and used == own.resolve()
    assert own.read_bytes() == before


def test_already_split_document_is_not_copied(tmp_path):
    document = _document()
    source, pdf = _old_job(tmp_path, document=document)
    with fitz.open(pdf) as opened:
        split_toc_blocks_with_text_layer(document, opened)
    source.write_text(json.dumps(document), encoding="utf-8")
    translated = _new_job(tmp_path)
    used, summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated)
    assert summary["status"] == "not_needed" and used == source.resolve()
    assert not (translated.parent / "ocr" / "normalized").exists()


def test_following_the_ocr_stream_is_left_alone(tmp_path):
    source, pdf = _old_job(tmp_path)
    translated = _new_job(tmp_path)
    used, summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated,
                                                 ocr_stream_dir=tmp_path / "stream")
    assert summary["status"] == "skipped_ocr_stream" and used == source.resolve()


def test_second_run_reuses_the_upgrade_byte_for_byte(tmp_path):
    """同一任务里再跑（续跑、重试）直接用上次补拆的那份；另一个新任务从同一份原文档补拆出来的逐字节一样（断点指纹含文档 sha256）。"""
    source, pdf = _old_job(tmp_path)
    translated = _new_job(tmp_path)
    used, _ = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated)
    first = used.read_bytes()
    again, summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated)
    assert summary["status"] == "reused" and again == used and again.read_bytes() == first

    other = tmp_path / "jobs" / "retry-job" / "translated"
    other.mkdir(parents=True)
    copy, summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=other)
    assert summary["status"] == "upgraded" and copy.read_bytes() == first


def test_checkpoint_made_on_the_original_document_is_kept(tmp_path):
    """Rust 从失败的旧任务导入了按原文档翻了一半的断点：不补拆，免得断点作废、整本重翻。"""
    import hashlib

    source, pdf = _old_job(tmp_path)
    translated = _new_job(tmp_path)
    (translated / "translation-checkpoint.v1.json").write_text(json.dumps({
        "normalized_document_sha256": hashlib.sha256(source.read_bytes()).hexdigest(),
        "pages": [{"page_index": 0}],
    }), encoding="utf-8")
    used, summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated)
    assert summary["status"] == "skipped_checkpoint_on_original" and used == source.resolve()


def test_existing_own_document_without_marker_is_not_overwritten(tmp_path):
    source, pdf = _old_job(tmp_path)
    translated = _new_job(tmp_path)
    own = translated.parent / "ocr" / "normalized" / DOCUMENT_FILE_NAME
    own.parent.mkdir(parents=True)
    own.write_text("{}", encoding="utf-8")
    used, summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated)
    assert summary["status"] == "own_document_exists" and used == source.resolve()
    assert own.read_text(encoding="utf-8") == "{}"


def _legacy(document: dict) -> dict:
    """现在的拆法拆出的条目去掉 11-28 以后才有的字段，就是 11-25 拆法的样子。"""
    for entry in _entries(document):
        for key in ("toc_entry_title_lines", "toc_split_parent_bbox", "toc_entry_title", "toc_entry_number_bbox",
                    "toc_entry_label", "toc_entry_label_bbox"):
            entry["metadata"].pop(key, None)
    return document


def test_legacy_split_entries_are_split_again(tmp_path):
    document = _document()
    source, pdf = _old_job(tmp_path, document=document)
    with fitz.open(pdf) as opened:
        split_toc_blocks_with_text_layer(document, opened)
    source.write_text(json.dumps(_legacy(document)), encoding="utf-8")
    assert toc_upgrade_needs(json.loads(source.read_text(encoding="utf-8"))) == {"whole_blocks": 0, "legacy_groups": 1}
    translated = _new_job(tmp_path)

    used, summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated)

    assert summary["status"] == "upgraded" and summary["legacy_resplit"] == 1
    upgraded = json.loads(used.read_text(encoding="utf-8"))
    entries = _entries(upgraded)
    assert len(entries) == 6 and all(entry["metadata"].get("toc_entry_title_lines") for entry in entries)
    assert {entry["metadata"]["toc_split_parent_block_id"] for entry in entries} == {"p001-b0001"}
    blocks = upgraded["pages"][0]["blocks"]
    assert [block["block_id"] for block in blocks] == [f"p001-b{index:04d}" for index in range(len(blocks))]
    assert blocks[0]["text"] == "Contents" and blocks[-1]["text"] == "after"


def test_legacy_group_that_reads_fewer_entries_is_kept(tmp_path, monkeypatch):
    """重拆出的条目比原来少（合出来的框读漏了）：这一组照旧，没别的可拆就什么都不写。"""
    document = _document()
    source, pdf = _old_job(tmp_path, document=document)
    with fitz.open(pdf) as opened:
        split_toc_blocks_with_text_layer(document, opened)
    legacy = _legacy(document)
    # 旧拆法多拆了一条（假的），重拆读不出这么多
    extra = json.loads(json.dumps(_entries(legacy)[0]))
    legacy["pages"][0]["blocks"].insert(1, extra)
    source.write_text(json.dumps(legacy), encoding="utf-8")
    translated = _new_job(tmp_path)
    used, summary = prepare_translation_document(source_json_path=source, source_pdf_path=pdf, output_dir=translated)
    assert summary["status"] == "no_split" and summary["legacy_resplit"] == 0
    assert used == source.resolve()


def test_translate_only_worker_translates_and_reports_the_upgraded_document(tmp_path, monkeypatch, capsys):
    from retainpdf_pipeline.translate.entrypoints import translate_only_pipeline as worker

    source, pdf = _old_job(tmp_path)
    translated = _new_job(tmp_path)
    job_root = translated.parent
    for name in ("source", "rendered", "artifacts", "logs"):
        (job_root / name).mkdir()
    spec = job_root / "translate.spec.json"
    spec.write_text(json.dumps({
        "schema_version": "translate.stage.v1",
        "stage": "translate",
        "job": {"job_id": "new-job", "job_root": str(job_root), "workflow": "book"},
        "inputs": {"source_json": str(source), "source_pdf": str(pdf), "layout_json": None},
        "params": {"model": "fake-model", "base_url": "https://example.invalid/v1", "credential_ref": ""},
    }), encoding="utf-8")
    seen = {}

    def fake_translate(**kwargs):
        seen["source_json_path"] = kwargs["source_json_path"]
        return {"output_dir": translated, "page_count": 1, "translated_items": 0, "translated_pages_map": {},
                "translation_run_diagnostics": None, "glossary": {}, "translation_review": {}}

    monkeypatch.setattr(worker, "translate_book_pipeline", fake_translate)
    monkeypatch.setattr(worker, "enable_job_log_capture", lambda *args, **kwargs: None)
    monkeypatch.setattr(worker, "write_translation_diagnostics", lambda *args, **kwargs: {})
    monkeypatch.setattr(sys, "argv", ["translate", "--spec", str(spec)])
    worker.main()

    upgraded = (job_root / "ocr" / "normalized" / DOCUMENT_FILE_NAME).resolve()
    assert seen["source_json_path"] == upgraded
    out = capsys.readouterr().out
    # Rust 按这一行更新任务记录：阅读页、实时译文、导出都按补拆后的块号配译文
    assert f"normalized document json: {upgraded}" in out
    summary = json.loads((job_root / "artifacts" / "pipeline_summary.json").read_text(encoding="utf-8"))
    assert summary["toc_upgrade"]["status"] == "upgraded"
    assert summary["source_json_used"] == str(upgraded)


def test_base_package_names_the_same_document_file():
    """底座包（只依赖标准库）自己写着文件名，和文档结构的常量钉在一起。"""
    assert DOCUMENT_FILE_NAME == DOCUMENT_SCHEMA_FILE_NAME
