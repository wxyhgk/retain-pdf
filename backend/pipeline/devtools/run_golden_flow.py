from __future__ import annotations

import argparse
import csv
import json
import subprocess
import sys
from pathlib import Path
from typing import Any

import fitz


REPO_ROOT = Path(__file__).resolve().parents[3]
PIPELINE_ROOT = Path(__file__).resolve().parents[1]
if str(PIPELINE_ROOT) not in sys.path:
    sys.path.insert(0, str(PIPELINE_ROOT))

from devtools.render_worker import render_command
from retainpdf_translation.artifacts.io import aggregate_payload_diagnostics


DEFAULT_SAMPLE = REPO_ROOT / "tests" / "fixtures" / "pdfs" / "1.pdf"
GOLDEN_SAMPLE_ROOT = REPO_ROOT / "tests" / "fixtures" / "pdfs"
GOLDEN_MANIFEST = GOLDEN_SAMPLE_ROOT / "manifest.csv"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Verify a finished golden job, optionally rendering it again. Run the job itself with `retainpdf translate`.",
    )
    parser.add_argument("--pdf", type=str, default=str(DEFAULT_SAMPLE), help="Source PDF path.")
    parser.add_argument("--sample-id", type=str, default="", help="Golden sample id from tests/fixtures/pdfs/manifest.csv.")
    parser.add_argument("--list-samples", action="store_true", help="List configured golden PDF samples and exit.")
    parser.add_argument("--check-manifest", action="store_true", help="Validate the golden PDF manifest and exit.")
    parser.add_argument("--job-root", type=str, default="", help="Job root to verify or render.")
    parser.add_argument("--render-mode", type=str, default="auto")
    parser.add_argument("--render-only", action="store_true", help="Render an existing translated job, then verify.")
    return parser.parse_args()


def _load_manifest() -> list[dict[str, str]]:
    if not GOLDEN_MANIFEST.exists():
        raise RuntimeError(f"golden manifest not found: {GOLDEN_MANIFEST}")
    with GOLDEN_MANIFEST.open("r", encoding="utf-8", newline="") as handle:
        rows = list(csv.DictReader(handle))
    return rows


def _manifest_sample_rows(*, existing_only: bool = False) -> list[dict[str, str]]:
    rows = _load_manifest()
    if existing_only:
        rows = [row for row in rows if str(row.get("file", "") or "").strip()]
    return rows


def _sample_pdf(sample_id: str) -> Path:
    target = sample_id.strip()
    if not target:
        raise RuntimeError("--sample-id cannot be empty")
    matches = [row for row in _manifest_sample_rows(existing_only=True) if row.get("id") == target]
    if not matches:
        known = ", ".join(row.get("id", "") for row in _manifest_sample_rows(existing_only=True))
        raise RuntimeError(f"unknown golden sample id: {target}; known samples: {known}")
    sample_file = str(matches[0].get("file", "") or "").strip()
    path = GOLDEN_SAMPLE_ROOT / sample_file
    if not path.exists():
        raise RuntimeError(f"golden sample file does not exist: {path}")
    return path.resolve()


def _check_manifest() -> list[dict[str, str]]:
    rows = _load_manifest()
    seen: set[str] = set()
    errors: list[str] = []
    required = ("id", "file", "category", "pages", "focus", "notes")
    for idx, row in enumerate(rows, start=2):
        missing_columns = [key for key in required if key not in row]
        if missing_columns:
            errors.append(f"manifest row {idx}: missing columns {missing_columns}")
            continue
        sample_id = str(row.get("id", "") or "").strip()
        sample_file = str(row.get("file", "") or "").strip()
        if not sample_id:
            errors.append(f"manifest row {idx}: missing id")
        elif sample_id in seen:
            errors.append(f"manifest row {idx}: duplicate id '{sample_id}'")
        seen.add(sample_id)
        if sample_file:
            path = GOLDEN_SAMPLE_ROOT / sample_file
            if not path.exists():
                errors.append(f"manifest row {idx}: file not found: {sample_file}")
            elif path.suffix.lower() != ".pdf":
                errors.append(f"manifest row {idx}: file is not a PDF: {sample_file}")
    if errors:
        raise RuntimeError("golden manifest check failed:\n- " + "\n- ".join(errors))
    return rows


def _print_samples() -> None:
    rows = _check_manifest()
    available = [
        {
            "id": row.get("id", ""),
            "file": row.get("file", ""),
            "category": row.get("category", ""),
            "focus": row.get("focus", ""),
            "available": bool(str(row.get("file", "") or "").strip() and (GOLDEN_SAMPLE_ROOT / str(row.get("file", "") or "")).exists()),
        }
        for row in rows
    ]
    print(json.dumps(available, ensure_ascii=False, indent=2))


def _load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def _save_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def _render_params(args: argparse.Namespace, translated_pdf_name: str) -> dict:
    return {
        "render_mode": args.render_mode,
        "translated_pdf_name": translated_pdf_name,
        "body_font_size_factor": 0.95,
        "body_leading_factor": 1.08,
        "inner_bbox_shrink_x": 0.0,
        "inner_bbox_shrink_y": 0.0,
        "inner_bbox_dense_shrink_x": 0.0,
        "inner_bbox_dense_shrink_y": 0.0,
    }


def _render_spec(args: argparse.Namespace, job_root: Path) -> dict:
    source_pdf = _single_pdf(job_root / "source")
    return {
        "schema_version": "render.stage.v1",
        "stage": "render",
        "job": {
            "job_id": job_root.name,
            "job_root": str(job_root),
            "workflow": "book",
        },
        "inputs": {
            "source_pdf": str(source_pdf),
            "translations_dir": str(job_root / "translated"),
            "translation_manifest": str(job_root / "translated" / "translation-manifest.json"),
        },
        "params": {
            **_render_params(args, "golden-fullflow-translated.pdf"),
            "start_page": 0,
            "end_page": -1,
        },
    }


def _single_pdf(path: Path) -> Path:
    pdfs = sorted(path.glob("*.pdf"))
    if len(pdfs) != 1:
        raise RuntimeError(f"expected exactly one PDF in {path}, found {len(pdfs)}")
    return pdfs[0].resolve()


def _run(cmd: list[str]) -> None:
    print("+ " + " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True)


def _translated_pages(job_root: Path) -> dict[int, list[dict]]:
    manifest = _load_json(job_root / "translated" / "translation-manifest.json")
    pages: dict[int, list[dict]] = {}
    for page in manifest.get("pages", []):
        rel = str(page.get("path", "") or "").strip()
        if not rel:
            continue
        page_idx = int(page.get("page_index", len(pages)) or 0)
        pages[page_idx] = _load_json(job_root / "translated" / rel)
    return pages


def _verify_unresolved(job_root: Path) -> dict:
    _items, summary = aggregate_payload_diagnostics(_translated_pages(job_root))
    unresolved = int(summary.get("unresolved_translation_count", 0) or 0)
    if unresolved:
        preview = summary.get("unresolved_items", [])[:8]
        raise RuntimeError(f"unresolved translations remain: {unresolved}: {preview}")
    return summary


def _verify_pdf(job_root: Path, source_pdf: Path) -> Path:
    rendered = sorted((job_root / "rendered").glob("*.pdf"))
    rendered = [path for path in rendered if path.name != "book-background-cleaned.pdf"]
    if not rendered:
        raise RuntimeError(f"no rendered PDF found under {job_root / 'rendered'}")
    output_pdf = max(rendered, key=lambda path: path.stat().st_mtime)
    with fitz.open(source_pdf) as src_doc, fitz.open(output_pdf) as out_doc:
        if out_doc.page_count != src_doc.page_count:
            raise RuntimeError(f"page count mismatch: source={src_doc.page_count} output={out_doc.page_count}")
    return output_pdf


def main() -> None:
    args = parse_args()
    if args.check_manifest:
        rows = _check_manifest()
        print(json.dumps({"status": "ok", "sample_count": len(rows)}, ensure_ascii=False, indent=2))
        return
    if args.list_samples:
        _print_samples()
        return

    if not args.job_root:
        raise SystemExit("--job-root is required: translate the sample with `retainpdf translate`, then point here")
    job_root = Path(args.job_root).resolve()
    specs_dir = job_root / "specs"
    specs_dir.mkdir(parents=True, exist_ok=True)
    source_pdf = _sample_pdf(args.sample_id) if args.sample_id else Path(args.pdf).resolve()

    if args.render_only:
        render_spec = specs_dir / "render.golden.spec.json"
        _save_json(render_spec, _render_spec(args, job_root))
        _run(render_command(render_spec))

    summary = _verify_unresolved(job_root)
    source_for_check = _single_pdf(job_root / "source") if (job_root / "source").exists() else source_pdf
    output_pdf = _verify_pdf(job_root, source_for_check)

    result = {
        "job_root": str(job_root),
        "output_pdf": str(output_pdf),
        "status_summary": summary.get("status_summary", {}),
        "unresolved_translation_count": summary.get("unresolved_translation_count", 0),
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
