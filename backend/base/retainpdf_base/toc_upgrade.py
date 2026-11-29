"""重翻时补拆目录（2026-11-29）的标记文件：翻译阶段写、渲染阶段读，两边都认这一份。

重新翻译复用别的任务的规范化文档、目录又没按现在的规则拆时，翻译阶段（``retainpdf_pipeline.translate.toc_upgrade_stage``）
把补拆后的文档另存到这次任务的 ``ocr/normalized/document.v1.json``，最后写这个标记（``ocr/normalized/toc-upgrade.v1.json``），
记着它是从哪份文档补拆来的。渲染（``render/workflow/prepare_stage.document_path_for_render``）拿到的 spec 还指着原来那份时，
看标记的 ``from`` 对得上就改用本任务的这份——译文是按补拆后的块号翻的。只依赖标准库。
"""
from __future__ import annotations

import json
from pathlib import Path

from retainpdf_base.output_layout import OCR_DIR_NAME

NORMALIZED_DIR_NAME = "normalized"
DOCUMENT_FILE_NAME = "document.v1.json"
MARKER_FILE_NAME = "toc-upgrade.v1.json"
MARKER_SCHEMA = "retainpdf.toc_upgrade.v1"


def own_document_path(job_root: Path | str) -> Path:
    """任务自己的规范化文档位置（补拆后的文档写在这里）。"""
    return Path(job_root) / OCR_DIR_NAME / NORMALIZED_DIR_NAME / DOCUMENT_FILE_NAME


def marker_path(job_root: Path | str) -> Path:
    return Path(job_root) / OCR_DIR_NAME / NORMALIZED_DIR_NAME / MARKER_FILE_NAME


def read_marker(job_root: Path | str) -> dict | None:
    """读标记；没有、读不了、格式不对都回 None。"""
    try:
        payload = json.loads(marker_path(job_root).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    if not isinstance(payload, dict) or payload.get("schema") != MARKER_SCHEMA:
        return None
    return payload


def upgraded_document_for(job_root: Path | str, original: Path | str) -> Path | None:
    """``original`` 在这个任务里补拆过、补拆后的文档还在，就回它；否则回 None。"""
    marker = read_marker(job_root)
    if marker is None or str(marker.get("from") or "") != str(Path(original).resolve()):
        return None
    document = own_document_path(job_root)
    return document if document.is_file() else None


__all__ = [
    "DOCUMENT_FILE_NAME",
    "MARKER_FILE_NAME",
    "MARKER_SCHEMA",
    "NORMALIZED_DIR_NAME",
    "marker_path",
    "own_document_path",
    "read_marker",
    "upgraded_document_for",
]
