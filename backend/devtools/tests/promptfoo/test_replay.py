"""真起 Rust 的 `translation-replay`，模型是本机的假服务。要 `cargo`，见 `devtools/rust_command.py`。"""

from __future__ import annotations

import json
import threading
from http.server import BaseHTTPRequestHandler
from http.server import ThreadingHTTPServer
from pathlib import Path

import pytest

from devtools.promptfoo import provider
from devtools.promptfoo.common import PROMPTFOO_DIR

CASES = PROMPTFOO_DIR / "fixtures" / "cases"
TRANSLATION = "这是一条足够长的中文译文，说的是同一件事。" * 4


@pytest.fixture
def model(monkeypatch: pytest.MonkeyPatch):
    """只会回同一句译文的假模型；`requests` 是收到的请求。"""

    class Handler(BaseHTTPRequestHandler):
        def do_POST(self) -> None:
            server.requests.append(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
            data = json.dumps({"choices": [{"message": {"content": TRANSLATION}, "finish_reason": "stop"}]}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def log_message(self, *_args) -> None:
            pass

    monkeypatch.setenv("RETAIN_TRANSLATION_API_KEY", "sk-fake")
    monkeypatch.setenv("NO_PROXY", "127.0.0.1")
    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        server.requests = []
        threading.Thread(target=server.serve_forever, daemon=True).start()
        yield server
        server.shutdown()


def _call(case: Path, item_id: str) -> dict:
    return provider.call_api("", context={"vars": {"job_root": "no-such-job", "item_id": item_id, "case_artifact": str(case)}})


@pytest.mark.parametrize("name", sorted(path.stem for path in CASES.glob("*.json")))
def test_saved_cases_replay_without_their_job(name: str, model, tmp_path: Path) -> None:
    bundle = json.loads((CASES / f"{name}.json").read_text(encoding="utf-8"))
    saved = bundle["replay_input"]
    saved["spec"]["base_url"] = f"http://127.0.0.1:{model.server_port}/v1"
    case = tmp_path / "case.json"
    case.write_text(json.dumps(bundle, ensure_ascii=False), encoding="utf-8")

    result = _call(case, saved["item_id"])

    replayed = result["metadata"]
    assert (replayed["item_id"], replayed["job_id"], replayed["page_path"]) == (saved["item_id"], saved["job_id"], saved["page_path"])
    assert replayed["saved_item"] == next(item for item in saved["page_payload"] if item["item_id"] == saved["item_id"])
    assert replayed["replay_error"] is None
    if replayed["policy_after"]["should_translate"]:
        assert model.requests and result["output"]
    else:
        assert not model.requests and replayed["replay_result"] is None


def test_a_case_without_replay_input_says_so(tmp_path: Path) -> None:
    case = tmp_path / "case.json"
    case.write_text("{}", encoding="utf-8")
    assert _call(case, "p001-b001")["output"].startswith("__REPLAY_ERROR__ MissingReplayInput")
