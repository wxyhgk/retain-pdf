"""重翻时补拆目录（2026-11-29 用户定）：翻译开始前，旧识别结果里的目录没按现在的规则拆，就按原 PDF 重新拆一遍、另存到这次的任务里。

用户原话：「是没有合并吗，为什么 … 我重新翻译排版，这个排版不对啊」。重新翻译复用原任务的规范化文档（11-25 归一化的，目录还是一整块），
原位替换没有条目可换，目录退回整块重排。不重做 OCR、不花钱、不改原任务的数据：

- 源文档在别的任务里、有没拆的目录（一整块的，或旧拆法拆的、没有 ``toc_entry_title_lines`` 的，见
  ``ocr/document_schema/toc_upgrade.py``）、有原 PDF 时，读进来补拆；拆出了东西就写到本任务的
  ``ocr/normalized/document.v1.json``（文档里记 ``derived.toc_upgrade``），旁边写刷新过的 ``document.v1.report.json``，
  把原任务的 OCR 图片（``md/images``）硬链接到本任务（Rust 按文档位置往上三级找图片），最后写标记
  ``ocr/normalized/toc-upgrade.v1.json``（``retainpdf_base.toc_upgrade``，渲染看它改用这份）。这次翻译（目录 agent、认上下文）都用补拆后的文档；
- 没拆出东西什么都不写，照旧用原文档；
- 文档本来就在本任务里（第一次翻译、同一任务里续跑）不动；跟着 OCR 翻（``ocr_stream_dir``）不动；
- 同一任务里再跑（续跑、重试）：标记对得上（同一份原文档、内容没变）就直接用上次补拆的那份，不重写——文档变了翻译断点会作废；
- 译文目录里已经有按原文档翻了一半的断点（Rust 从失败的旧任务导入的）：不补拆，免得断点作废、整本重翻花钱；
- 只重新排版、不重翻的任务不经过这里（不跑翻译阶段），照旧用原文档——译文是按原来的块号翻的。

出任何错只打日志，照旧用原文档翻译。记录见 docs/ops/planning/toc-agent/20261129-重翻时补拆目录.md。
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
from datetime import datetime
from datetime import timezone
from pathlib import Path

CHECKPOINT_FILE_NAME = "translation-checkpoint.v1.json"
REPORT_FILE_NAME = "document.v1.report.json"
MD_DIR_NAME = "md"
IMAGES_DIR_NAME = "images"


def _sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def prepare_translation_document(
    *,
    source_json_path: Path,
    source_pdf_path: Path | None,
    output_dir: Path,
    ocr_stream_dir: Path | None = None,
) -> tuple[Path, dict]:
    """回（这次翻译用的规范化文档, 摘要）。摘要的 ``status``：``own_document`` / ``skipped_ocr_stream`` / ``reused`` /
    ``not_needed`` / ``skipped_no_source`` / ``skipped_checkpoint_on_original`` / ``own_document_exists`` / ``no_split`` /
    ``upgraded`` / ``failed``。不抛。"""
    source = Path(source_json_path).resolve()
    job_root = Path(output_dir).resolve().parent
    if source.is_relative_to(job_root):
        return source, {"status": "own_document"}
    if ocr_stream_dir is not None:
        return source, {"status": "skipped_ocr_stream"}
    try:
        return _prepare(source=source, source_pdf_path=source_pdf_path, output_dir=Path(output_dir), job_root=job_root)
    except Exception as error:  # noqa: BLE001 - 补拆失败照旧用原文档翻译
        message = f"{type(error).__name__}: {error}"[:500]
        print(f"toc upgrade: failed, translating the original document ({message})", flush=True)
        return source, {"status": "failed", "error": message}


def _prepare(*, source: Path, source_pdf_path: Path | None, output_dir: Path, job_root: Path) -> tuple[Path, dict]:
    from retainpdf_base.toc_upgrade import own_document_path
    from retainpdf_base.toc_upgrade import read_marker

    if not source.is_file():
        return source, {"status": "skipped_no_source"}
    source_sha256 = _sha256_file(source)
    marker = read_marker(job_root)
    target = own_document_path(job_root)
    if (
        marker is not None
        and str(marker.get("from") or "") == str(source)
        and marker.get("from_sha256") == source_sha256
        and target.is_file()
    ):
        print(f"toc upgrade: reusing {target}", flush=True)
        return target, {"status": "reused", "from": str(source), "document": str(target),
                        "split": int(marker.get("split") or 0)}

    from retainpdf_pipeline.ocr.document_schema.toc_upgrade import toc_upgrade_needs

    document = json.loads(source.read_text(encoding="utf-8"))
    needs = toc_upgrade_needs(document)
    if not needs["whole_blocks"] and not needs["legacy_groups"]:
        return source, {"status": "not_needed"}
    if source_pdf_path is None or not Path(source_pdf_path).is_file():
        return source, {"status": "skipped_no_source", **needs}
    if _checkpoint_on(output_dir, source_sha256):
        print("toc upgrade: skipped, translation checkpoint was made on the original document", flush=True)
        return source, {"status": "skipped_checkpoint_on_original", **needs}
    if target.exists() and marker is None and not _written_by_upgrade(target, source):
        # 本任务里已经有一份不是补拆出来的规范化文档：不覆盖（上次补拆写了文档、没写完标记的照常重写）
        print(f"toc upgrade: skipped, {target} already exists", flush=True)
        return source, {"status": "own_document_exists", **needs}

    import fitz

    from retainpdf_pipeline.ocr.document_schema.toc_upgrade import upgrade_toc_blocks

    with fitz.open(Path(source_pdf_path)) as pdf:
        stats = upgrade_toc_blocks(document, pdf)
    if not stats["split"]:
        print(f"toc upgrade: nothing split ({needs}), translating the original document", flush=True)
        return source, {"status": "no_split", **needs, **stats}
    record = {"from": str(source), **stats}
    document.setdefault("derived", {})["toc_upgrade"] = record
    _write(source=source, source_sha256=source_sha256, document=document, record=record, job_root=job_root, target=target)
    print(f"toc upgrade: split {stats['split']} contents blocks "
          f"(legacy groups re-split {stats['legacy_resplit']}/{stats['legacy_groups']}), wrote {target}", flush=True)
    return target, {"status": "upgraded", "document": str(target), **record}


def _written_by_upgrade(target: Path, source: Path) -> bool:
    try:
        document = json.loads(target.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return False
    record = (document.get("derived") or {}).get("toc_upgrade") if isinstance(document, dict) else None
    return isinstance(record, dict) and str(record.get("from") or "") == str(source)


def _checkpoint_on(output_dir: Path, source_sha256: str) -> bool:
    """译文目录里有按原文档翻过页的断点（翻译断点的指纹含规范化文档的 sha256，文档一换断点整本作废）。"""
    try:
        checkpoint = json.loads((output_dir / CHECKPOINT_FILE_NAME).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return False
    return (
        isinstance(checkpoint, dict)
        and checkpoint.get("normalized_document_sha256") == source_sha256
        and bool(checkpoint.get("pages") or checkpoint.get("committed_pages"))
    )


def _write(*, source: Path, source_sha256: str, document: dict, record: dict, job_root: Path, target: Path) -> None:
    from retainpdf_base.io import save_json_atomic
    from retainpdf_base.toc_upgrade import MARKER_SCHEMA
    from retainpdf_base.toc_upgrade import marker_path

    from retainpdf_pipeline.ocr.document_schema.finalize import refresh_report_for_final_document

    try:
        original_report = json.loads(source.with_name(REPORT_FILE_NAME).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        original_report = {}
    original_report = original_report if isinstance(original_report, dict) else {}
    try:
        report = refresh_report_for_final_document(original_report, document)
    except Exception as error:  # noqa: BLE001 - 报告只给人看（pipeline_summary），重新校验失败就沿用原来的
        report = dict(original_report)
        report["validation_refresh_error"] = f"{type(error).__name__}: {error}"[:500]
    report["toc_upgrade"] = dict(record)
    # 文档里不记时间：同一份原文档再补拆一次要逐字节一样（翻译断点的指纹含文档的 sha256）
    save_json_atomic(target, document, compact=True)
    save_json_atomic(target.with_name(REPORT_FILE_NAME), report)
    _link_ocr_images(source, job_root)
    # 标记最后写：渲染看到标记时文档一定是完整的
    save_json_atomic(
        marker_path(job_root),
        {
            "schema": MARKER_SCHEMA,
            "from": str(source),
            "from_sha256": source_sha256,
            "document": str(target),
            "split": record.get("split", 0),
            "legacy_groups": record.get("legacy_groups", 0),
            "legacy_resplit": record.get("legacy_resplit", 0),
            "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        },
    )


def _link_ocr_images(source: Path, job_root: Path) -> None:
    """原任务的 OCR 图片（``<OCR 任务根>/md/images``）硬链接到本任务：文档里的图片路径相对产出 OCR 的任务根，
    Rust 按规范化文档的位置往上三级找图片目录（``resolve_ocr_markdown_images_dir``），文档换到本任务以后要在这里找得到。
    本任务已经有图片目录就不动；硬链接不了（跨盘）就复制。"""
    images = source.parent.parent.parent / MD_DIR_NAME / IMAGES_DIR_NAME
    target = job_root / MD_DIR_NAME / IMAGES_DIR_NAME
    if not images.is_dir() or target.exists():
        return
    staging = job_root / MD_DIR_NAME / f".{IMAGES_DIR_NAME}.toc-upgrade.tmp"
    shutil.rmtree(staging, ignore_errors=True)
    for path in sorted(images.rglob("*")):
        destination = staging / path.relative_to(images)
        if path.is_dir():
            destination.mkdir(parents=True, exist_ok=True)
            continue
        destination.parent.mkdir(parents=True, exist_ok=True)
        try:
            os.link(path, destination)
        except OSError:
            shutil.copy2(path, destination)
    staging.mkdir(parents=True, exist_ok=True)
    from retainpdf_base.io import replace_file

    replace_file(staging, target)


__all__ = ["prepare_translation_document"]
