"""按现在的策略重翻一块，只算不写：起 Rust 的 `translation-replay`，和后端 `POST …/translations/:item_id/replay` 同一份代码。

要环境变量 `RETAIN_TRANSLATION_API_KEY`（任务说明里的凭据就指着它）。
"""

from __future__ import annotations

import json
import tempfile
from pathlib import Path

from devtools import rust_command

# 任务里的译文每块都有这几项，缺了 Rust 当坏文件；2026-04 存的用例还没有。补成空的，和没有一样。
BLOCK_FIELDS = (
    "block_kind", "layout_role", "semantic_role", "structure_role", "policy_translate",
    "asset_id", "reading_order", "raw_block_type", "normalized_sub_type",
)


def replay_translation_item(job_root: Path, item_id: str) -> dict[str, object]:
    job_root = Path(job_root).resolve()
    return rust_command.run("retainpdf-worker", "worker", "translation-replay", "--job-root", str(job_root), "--item-id", item_id)


def replay_translation_case_artifact(case_artifact_path: Path, item_id: str | None = None) -> dict[str, object]:
    """用例里存着那一页的译文和翻译参数：摆成一个临时任务目录再重翻。"""
    case_artifact_path = Path(case_artifact_path).resolve()
    bundle = json.loads(case_artifact_path.read_text(encoding="utf-8"))
    saved = dict(bundle.get("replay_input") or {})
    if not saved:
        return _missing_input(bundle, case_artifact_path, item_id)
    item_id = str(item_id or saved.get("item_id") or "").strip()
    saved_item = next(item for item in saved["page_payload"] if item.get("item_id") == item_id)
    with tempfile.TemporaryDirectory(prefix="retainpdf-promptfoo-") as folder:
        job_root = Path(folder).resolve()
        _write_job(job_root, saved)
        replayed = replay_translation_item(job_root, item_id)
    return {
        **replayed,
        "job_root": str(saved.get("job_root") or ""),
        "job_id": str(saved.get("job_id") or saved.get("job_root") or ""),
        "page_path": str(saved.get("page_path") or case_artifact_path.name),
        "saved_item": saved_item,
    }


def _write_job(job_root: Path, saved: dict) -> None:
    def write(name: str, payload: object) -> str:
        path = job_root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        return str(path)

    page_payload = [dict.fromkeys(BLOCK_FIELDS) | item for item in saved["page_payload"]]
    page_idx = int(saved.get("page_idx") or page_payload[0].get("page_idx") or 0)
    write("translated/page.json", page_payload)
    pages = [{"page_index": page_idx, "page_number": page_idx + 1, "path": "page.json"}]
    write("translated/translation-manifest.json", {"schema": "translation_manifest_v1", "schema_version": 1, "pages": pages})
    # 重翻不看这两个文件，只要求在
    document = write("source/document.json", {"pages": []})
    params = {
        "mode": "sci",
        "math_mode": "direct_typst",
        "model": "deepseek-flash",
        "base_url": "https://api.deepseek.com/v1",
        **{key: value for key, value in dict(saved.get("spec") or {}).items() if value not in (None, "")},
    }
    write(
        "specs/translate.spec.json",
        {
            "schema_version": "translate.stage.v1",
            "stage": "translate",
            "job": {"job_id": str(saved.get("job_id") or ""), "job_root": str(job_root), "workflow": "translate"},
            "inputs": {"source_json": document, "source_pdf": document},
            "params": params,
        },
    )


def _missing_input(bundle: dict, path: Path, item_id: str | None) -> dict[str, object]:
    fixture = dict(bundle.get("fixture") or {})
    replayed = dict(bundle.get("replay") or {})
    saved_item = dict(replayed.get("saved_item") or {})
    return {
        "job_root": str(fixture.get("job_root") or ""),
        "job_id": str(fixture.get("job_root") or ""),
        "item_id": str(item_id or fixture.get("item_id") or saved_item.get("item_id") or "").strip(),
        "saved_item": saved_item,
        "policy_before": dict(replayed.get("policy_before") or {}),
        "policy_after": {},
        "replay_result": None,
        "replay_error": {"type": "MissingReplayInput", "message": f"case artifact missing replay_input: {path}"},
    }
