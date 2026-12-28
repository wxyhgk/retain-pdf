"""测试读一份译文：按清单读页文件，有断点的再核对每页的哈希。

渲染自己的那份是 Rust 的（`retainpdf-render` 的 `translations.rs`），它的规则在那边测。
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

from retainpdf_translation.core.payload.manifest import load_translation_manifest
from retainpdf_translation.core.payload.translations import load_translations


def load_translated_pages(translations_dir: Path) -> dict[int, list[dict]]:
    manifest = translations_dir / "translation-manifest.json"
    if not manifest.exists():
        raise RuntimeError(f"Translation manifest not found: {manifest}")
    paths = load_translation_manifest(translations_dir)
    if not paths:
        raise RuntimeError(f"No translation pages listed in {manifest}")
    checkpoint = translations_dir / "translation-checkpoint.v1.json"
    if checkpoint.exists():
        state = json.loads(checkpoint.read_text(encoding="utf-8"))
        written = {index: hashlib.sha256(path.read_bytes()).hexdigest() for index, path in paths.items()}
        committed = {page["page_index"]: page["page_hash"] for page in state["pages"]}
        if (state["status"], state["phase"]) != ("complete", "committed") or committed != written:
            raise RuntimeError(f"Translation publication is not committed or consistent: {manifest}")
    return {index: load_translations(path) for index, path in sorted(paths.items())}
