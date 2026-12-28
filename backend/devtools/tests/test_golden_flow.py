from __future__ import annotations

import json

import pytest

from devtools import run_golden_flow


def test_golden_manifest_is_valid() -> None:
    ids = {row["id"] for row in run_golden_flow._check_manifest()}

    assert {"editable-paper-formula", "pseudo-editable"} <= ids


def test_sample_id_resolves_existing_pdf() -> None:
    assert run_golden_flow._sample_pdf("editable-paper-formula").name == "1.pdf"
    assert run_golden_flow._sample_pdf("pseudo-editable").name == "2.pdf"


def test_unresolved_items_fail_the_check(tmp_path) -> None:
    path = tmp_path / "artifacts" / "translation_diagnostics.json"
    path.parent.mkdir()
    path.write_text(json.dumps({"unresolved_translation_count": 0}))
    assert run_golden_flow._verify_unresolved(tmp_path) == {"unresolved_translation_count": 0}

    path.write_text(json.dumps({"unresolved_translation_count": 1, "unresolved_items": [{"item_id": "p001-b001"}]}))
    with pytest.raises(RuntimeError, match="p001-b001"):
        run_golden_flow._verify_unresolved(tmp_path)
