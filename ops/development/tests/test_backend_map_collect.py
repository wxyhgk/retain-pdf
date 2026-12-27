"""RetainPDF 接后端地图的那一段（ops/development/backend-map/collect.py）。"""

import importlib.util
import json
import sqlite3
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]


def load(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


collect = load("backend_map_collect", REPO / "ops/development/backend-map/collect.py")
source = load("backend_map_source", REPO / "tools/backend-map/source.py")


def seed(data: Path) -> None:
    (data / "db").mkdir(parents=True)
    (data / "diagnostics").mkdir()
    (data / "diagnostics/route-usage.json").write_text(json.dumps({
        "since": "2026-12-01T00:00:00Z", "updated_at": "2026-12-02T00:00:00Z", "routes": {"GET /api/v1/jobs": 9},
        "route_stats": {"GET /api/v1/jobs": {"status": {"2xx": 7, "5xx": 1}, "latency_ms": {"le_50": 5, "le_5000": 2, "gt_5000": 1}}},
    }), encoding="utf-8")
    with sqlite3.connect(data / "db/jobs.db") as db:
        db.executescript("""
            CREATE TABLE library_documents (document_id TEXT, title TEXT);
            CREATE TABLE jobs (job_id TEXT, workflow TEXT, status TEXT, created_at TEXT, started_at TEXT, finished_at TEXT, error TEXT, failure_json TEXT, document_id TEXT);
            CREATE TABLE pipeline_stages (job_id TEXT, attempt INTEGER, stage_key TEXT, stage_order INTEGER, status TEXT, created_at TEXT, finished_at TEXT);
            INSERT INTO library_documents VALUES ('d', '一本书');
            INSERT INTO jobs VALUES ('j1', 'book', 'failed', '2026-12-01T00:00:00Z', '2026-12-01T00:00:01Z', '2026-12-01T00:01:01Z', 'x',
                '{"failure_code": "auth_failed", "summary": "鉴权失败", "root_cause": "密钥过期"}', 'd'),
                ('j2', 'render', 'succeeded', '2026-12-02T00:00:00Z', NULL, NULL, NULL, NULL, NULL);
            INSERT INTO pipeline_stages VALUES ('j1', 1, 'ocr', 0, 'completed', '2026-12-01T00:00:01Z', '2026-12-01T00:00:31Z'),
                ('j1', 1, 'translate', 1, 'failed', '2026-12-01T00:00:31Z', '2026-12-01T00:01:01Z'),
                ('j1', 2, 'translate', 1, 'failed', NULL, NULL);
        """)


def test_everything_comes_out_in_the_map_format(tmp_path):
    seed(tmp_path)
    data = source.checked(collect.collect(REPO, tmp_path))
    listed = next(row for row in data["endpoints"] if (row["method"], row["path"]) == ("GET", "/api/v1/jobs"))
    assert [listed[key] for key in ("calls", "measured", "errors", "slow")] == [9, 8, 1, 3]
    assert "网页" in listed["callers"] and listed["code"].startswith("backend/api/src/routes/jobs/lifecycle.rs ")

    assert any("从 2026-12-01 起累计，更早" in note for note in data["notes"])
    newest, failed = data["runs"]
    assert (newest["id"], newest["title"], newest["status"], newest["seconds"]) == ("j2", "j2", "ok", None)
    assert (failed["title"], failed["kind"], failed["seconds"]) == ("一本书", "翻译整本", 60)
    assert failed["error"] == {"code": "鉴权失败（auth_failed）", "message": "密钥过期\nx"}
    assert [step["name"] for step in failed["steps"]] == ["识别", "翻译", "翻译（第 2 次）"]
    steps = {step["id"]: step for step in data["flow"]}
    assert (steps["ocr"]["ok"], steps["translate"]["failed"]) == (1, 2)
    assert (tmp_path / "db/jobs.db").exists() and not list((tmp_path / "db").glob("*-wal"))


def test_every_endpoint_is_described_and_the_flow_points_at_real_things(tmp_path):
    data = collect.collect(REPO, tmp_path)
    assert [row["path"] for row in data["endpoints"] if not (row["summary"] and row["group"] and row["module"])] == []
    known = {f"{row['method']} {row['path']}" for row in data["endpoints"]}
    for step in data["flow"]:
        assert step["endpoints"] and set(step["endpoints"]) <= known, step["name"]
        assert [path for path in step["code"] if not (REPO / path).exists()] == [], step["name"]
    # 加了领域要给中文名
    assert {module["id"] for module in data["modules"]} == set(collect.MODULES)
    assert len(data["notes"]) == 2  # 空目录：没有用量、没有库，照样出接口和结构


def test_an_unreadable_database_leaves_a_note(tmp_path):
    seed(tmp_path)
    with sqlite3.connect(tmp_path / "db/jobs.db") as db:
        db.execute("DROP TABLE pipeline_stages")
    data = collect.collect(REPO, tmp_path)
    assert data["runs"] == [] and any("读不出来" in note for note in data["notes"])
