from __future__ import annotations

"""MinerU 压缩包解开以后的文件：找版面 JSON，把图片放到阅读页按页取图的目录。

提交、下载、解包在 Rust（`retainpdf-runner` 的 `ocr_flow/mineru*.rs`）。
"""

import os
import shutil
import tempfile
from pathlib import Path

from retainpdf_pipeline.ocr.document_schema.provider_adapters.mineru.assets import (
    normalize_mineru_image_path,
)
from retainpdf_pipeline.ocr.mineru_provider.contracts import MINERU_LAYOUT_JSON_FILE_NAME
from retainpdf_base.io import replace_file


def resolve_layout_json_path(unpack_dir: Path) -> Path:
    layout_json_path = unpack_dir / MINERU_LAYOUT_JSON_FILE_NAME
    if layout_json_path.is_file():
        return layout_json_path

    # MinerU's current public output names this file
    # ``{original_filename}_middle.json``. Older RetainPDF bundles used the
    # canonical ``layout.json`` name, so accept both at the transport edge and
    # let normalize_pipeline materialize the canonical copy.
    candidates = sorted(
        {
            *unpack_dir.rglob("*_middle.json"),
            *unpack_dir.rglob("middle.json"),
        }
    )
    candidates = [candidate for candidate in candidates if candidate.is_file()]
    if len(candidates) == 1:
        return candidates[0]
    if len(candidates) > 1:
        joined = ", ".join(str(candidate) for candidate in candidates[:8])
        raise RuntimeError(
            "MinerU bundle contains multiple middle.json candidates; "
            f"cannot choose the authoritative layout input: {joined}"
        )
    raise RuntimeError(
        "MinerU middle/layout JSON not found after unpack: "
        f"expected {layout_json_path} or a single *_middle.json under {unpack_dir}"
    )


def _find_mineru_image_source(
    *,
    provider_raw_dir: Path,
    layout_json_path: Path,
    relative_path: str,
) -> Path | None:
    raw_root = provider_raw_dir.resolve()

    def is_safe_file(candidate: Path) -> bool:
        try:
            candidate.resolve().relative_to(raw_root)
        except (OSError, ValueError):
            return False
        return candidate.is_file()

    direct_candidates = (
        layout_json_path.parent / "images" / relative_path,
        provider_raw_dir / "images" / relative_path,
    )
    for candidate in direct_candidates:
        if is_safe_file(candidate):
            return candidate

    suffix = Path("images") / Path(relative_path)
    matches = [
        candidate
        for candidate in provider_raw_dir.rglob(Path(relative_path).name)
        if is_safe_file(candidate)
        and len(candidate.parts) >= len(suffix.parts)
        and candidate.parts[-len(suffix.parts) :] == suffix.parts
    ]
    return matches[0] if len(matches) == 1 else None


def _hardlink_or_copy(source: Path, target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists():
        return
    try:
        os.link(source, target)
    except OSError:
        temp_path: Path | None = None
        try:
            with tempfile.NamedTemporaryFile(
                dir=target.parent,
                prefix=f".{target.name}.",
                suffix=".tmp",
                delete=False,
            ) as handle:
                temp_path = Path(handle.name)
            shutil.copy2(source, temp_path)
            replace_file(temp_path, target)
        finally:
            if temp_path is not None:
                temp_path.unlink(missing_ok=True)


def materialize_mineru_page_assets(
    *,
    document: dict,
    provider_raw_dir: Path,
    layout_json_path: Path,
    markdown_images_dir: Path,
) -> dict[str, int]:
    """Expose MinerU bundle images through Reader's page-scoped asset root."""

    requested: set[tuple[int, str]] = set()
    resolved: set[tuple[int, str]] = set()
    source_cache: dict[str, Path | None] = {}

    for fallback_page_index, page in enumerate(document.get("pages", []) or []):
        raw_page_index = page.get("page_index")
        page_index = (
            int(raw_page_index)
            if raw_page_index is not None
            else fallback_page_index
        )
        for block in page.get("blocks", []) or []:
            metadata = block.get("metadata", {}) or {}
            raw_paths = metadata.get("provider_image_paths", [])
            if (
                not raw_paths
                and str(metadata.get("asset_kind", "") or "") == "markdown_image"
            ):
                raw_paths = metadata.get("asset_paths", [])
            if not isinstance(raw_paths, list):
                continue
            block_requested: list[str] = []
            block_resolved = 0
            for raw_path in raw_paths:
                relative = normalize_mineru_image_path(raw_path)
                if not relative:
                    continue
                block_requested.append(relative)
                key = (page_index, relative)
                requested.add(key)
                if relative not in source_cache:
                    source_cache[relative] = _find_mineru_image_source(
                        provider_raw_dir=provider_raw_dir,
                        layout_json_path=layout_json_path,
                        relative_path=relative,
                    )
                source = source_cache[relative]
                if source is None:
                    continue
                target = markdown_images_dir / f"page-{page_index + 1}" / relative
                _hardlink_or_copy(source, target)
                resolved.add(key)
                block_resolved += 1
            if block_requested:
                metadata["asset_resolved_count"] = block_resolved
                metadata["asset_resolved"] = block_resolved == len(block_requested)

    signals = document.setdefault("derived", {}).setdefault("provider_signals", {})
    signals["bundle_image_reference_count"] = len(requested)
    signals["materialized_page_asset_count"] = len(resolved)
    signals["missing_page_asset_count"] = len(requested - resolved)
    return {
        "requested": len(requested),
        "materialized": len(resolved),
        "missing": len(requested - resolved),
    }


__all__ = [
    "materialize_mineru_page_assets",
    "resolve_layout_json_path",
]
