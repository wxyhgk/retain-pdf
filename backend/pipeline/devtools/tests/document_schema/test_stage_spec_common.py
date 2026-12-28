from __future__ import annotations

import json
from pathlib import Path


from retainpdf_pipeline.foundation.shared.job_dirs import ensure_job_dirs
from retainpdf_pipeline.foundation.shared.job_dirs import resolve_job_dirs
from retainpdf_pipeline.foundation.shared.stage_specs import build_stage_invocation_metadata
from retainpdf_pipeline.foundation.shared.stage_specs import TranslateStageSpec
from retainpdf_pipeline.foundation.shared.stage_specs import TRANSLATE_STAGE_SCHEMA_VERSION

def test_stage_spec_loader_preserves_zero_end_page(tmp_path: Path) -> None:
    job_root = tmp_path / "20260513-zero-end-page"
    ensure_job_dirs(resolve_job_dirs(job_root))
    source_pdf = tmp_path / "source.pdf"
    source_json = tmp_path / "document.v1.json"
    source_pdf.write_bytes(b"%PDF-1.4\n")
    source_json.write_text("{}", encoding="utf-8")
    specs_dir = job_root / "specs"
    specs_dir.mkdir(parents=True, exist_ok=True)
    job = {
        "job_id": "20260513-zero-end-page",
        "job_root": str(job_root),
        "workflow": "translate",
    }
    translation = {
        "start_page": 0,
        "end_page": 0,
        "batch_size": 1,
        "workers": 1,
        "mode": "sci",
        "math_mode": "direct_typst",
        "skip_title_translation": False,
        "classify_batch_size": 12,
        "rule_profile_name": "general_sci",
        "custom_rules_text": "",
        "glossary_id": "",
        "glossary_name": "",
        "glossary_resource_entry_count": 0,
        "glossary_inline_entry_count": 0,
        "glossary_overridden_entry_count": 0,
        "glossary_entries": [],
        "model": "deepseek-chat",
        "base_url": "https://api.deepseek.com/v1",
        "credential_ref": "",
    }

    translate_path = specs_dir / "translate.spec.json"
    translate_path.write_text(
        json.dumps(
            {
                "schema_version": TRANSLATE_STAGE_SCHEMA_VERSION,
                "stage": "translate",
                "job": job,
                "inputs": {"source_json": str(source_json), "source_pdf": str(source_pdf), "layout_json": ""},
                "params": translation,
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    assert TranslateStageSpec.load(translate_path).params.end_page == 0


def test_build_stage_invocation_metadata_is_always_stage_spec() -> None:
    spec_invocation = build_stage_invocation_metadata(
        stage="translate",
        stage_spec_schema_version=TRANSLATE_STAGE_SCHEMA_VERSION,
    )
    legacy_like_invocation = build_stage_invocation_metadata(
        stage="translate",
    )

    assert spec_invocation == {
        "stage": "translate",
        "input_protocol": "stage_spec",
        "stage_spec_schema_version": TRANSLATE_STAGE_SCHEMA_VERSION,
    }
    assert legacy_like_invocation == {
        "stage": "translate",
        "input_protocol": "stage_spec",
        "stage_spec_schema_version": "",
    }
