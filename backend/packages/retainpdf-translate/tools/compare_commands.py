"""`translation-revise`、`diagnose-failure` 的 Rust 版和 Python 版对照：真实任务的副本、本机的假模型服务，比输出、退出码、落盘的文件、发出的请求。

    cargo build --release -p retainpdf-worker --example worker
    PYTHONPATH=backend/base:…:backend/translation python compare_commands.py --data <data/jobs> --work <临时目录> [任务号 …]

不给任务号就挑译完的、不大的 40 个。任务只复制 `translated/`，不读 `specs/`。
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler
from http.server import ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
RUST = [str(ROOT / "target/release/examples/worker")]
PYTHON = [sys.executable, "-m", "retainpdf_pipeline.entrypoints.console"]
CHECKPOINT = "translation-checkpoint.v1.json"
# 每次都不一样的：修订编号、时刻
VARYING = re.compile(r'"(revision_id|manual_revision_id|ts|updated_at|revised_at)": "[^"]*"')
HASH = re.compile(r"\b[0-9a-f]{64}\b")


def run(command, stdin="", **env):
    base = {key: value for key, value in os.environ.items() if "API_KEY" not in key}
    done = subprocess.run(command, input=stdin, capture_output=True, text=True, env=base | env, timeout=120)
    return done.returncode, done.stdout, done.stderr


def normalized(text: str) -> str:
    return HASH.sub("<sha256>", VARYING.sub(r'"\1": "…"', text))


def tree(root: Path) -> dict[str, str]:
    files = (path for path in root.rglob("*") if path.is_file() and path.name != ".translation-checkpoint.lock")
    return {str(path.relative_to(root)): normalized(path.read_bytes().decode("utf-8", "replace")) for path in files}


def committed(job: Path) -> bool:
    try:
        checkpoint = json.loads((job / "translated" / CHECKPOINT).read_text())
    except (OSError, ValueError):
        return False
    size = sum(path.stat().st_size for path in (job / "translated").glob("*.json"))
    return checkpoint.get("status") == "complete" and checkpoint.get("phase") == "committed" and size < 8 << 20


def revisions(job: Path) -> list[tuple[str, dict | str]]:
    """（块号，请求）；一个接一个，都改在同一份上。"""
    items = [item for path in sorted((job / "translated").glob("page-*.json")) for item in json.loads(path.read_text())]
    done = [item for item in items if item.get("translated_text")]
    if not done:
        return []
    out: list[tuple[str, dict | str]] = []
    groups = [item for item in done if str(item.get("translation_unit_id", "")).startswith("__cg__")]
    for item in [done[0], done[len(done) // 2], done[-1], *groups[:2]]:
        text = item["translated_text"]
        out += [
            (item["item_id"], {"translated_text": text, "source": "user"}),
            (item["item_id"], {"translated_text": text + "（改）", "source": "agent", "reason": "措辞", "expected_translated_text": text}),
            (item["item_id"], {"translated_text": "x", "source": "user", "expected_translated_text": "别的"}),
            (item["item_id"], {"translated_text": "", "source": "user"}),
            (item["item_id"], {"translated_text": "整段换成这一句。", "source": "refine", "scope": "unit"}),
        ]
    first = done[0]["item_id"]
    out += [("没有这块", {"translated_text": "a", "source": "user"}), (first, {"translated_text": "a", "source": "别人"})]
    out += [(first, {"translated_text": "a", "source": "user", "expected_generation": value}) for value in (1, True, "1")]
    out += [(first, ""), (first, "[]"), (first, {"translated_text": "a", "expected_translated_text": 1})]
    return out


def compare_revise(job: Path, work: Path) -> tuple[int, int]:
    roots = [work / "rust", work / "python"]
    for root in roots:
        shutil.rmtree(root, ignore_errors=True)
        shutil.copytree(job / "translated", root / "translated")
    count = bad = 0
    for item_id, request in revisions(job):
        stdin = request if isinstance(request, str) else json.dumps(request, ensure_ascii=False)
        done = [
            run([*command, "translation-revise", "--job-root", str(root), "--item-id", item_id], stdin)
            for command, root in zip((RUST, PYTHON), roots)
        ]
        count += 1
        if [(code, normalized(out)) for code, out, _ in done] != [(done[1][0], normalized(done[1][1]))] * 2:
            bad += 1
            print(f"  {job.name} {item_id} 输出不一样\n    rust   {done[0]}\n    python {done[1]}"[:1500])
    left, right = map(tree, roots)
    for name in sorted(left.keys() | right.keys()):
        if left.get(name) != right.get(name):
            bad += 1
            print(f"  {job.name} 文件不一样：{name}")
    return count, bad


ANSWERS = {
    "好的": (200, '{"summary": " 内存不够 ", "root_cause": "a", "suggestion": "b", "confidence": "HIGH", "observed_signals": ["x", " ", 3]}'),
    "代码块": (200, '```json\n{"summary": "s", "confidence": "low"}\n```'),
    "不是 JSON": (200, "不知道"),
    "列表不对": (200, '{"summary": "s", "observed_signals": 3}'),
    "Key 不对": (401, "invalid key"),
}


class Model(BaseHTTPRequestHandler):
    answer = (200, "")
    sent: list = []

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        Model.sent.append((self.path, self.headers["Authorization"], body))
        status, text = Model.answer
        reply = {"choices": [{"message": {"content": text}, "finish_reason": "stop"}]} if status == 200 else {"error": {"message": text}}
        data = json.dumps(reply).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *_):
        pass


def compare_diagnose(work: Path) -> tuple[int, int]:
    server = ThreadingHTTPServer(("127.0.0.1", 0), Model)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    local = f"http://127.0.0.1:{server.server_port}/v1"
    context = work / "context.json"
    context.write_text(json.dumps({"job_id": "job", "failure": {"category": "unknown"}, "log_tail": ["出错 \u2028 1.0", 1.5]}, ensure_ascii=False))
    key = {"DEEPSEEK_API_KEY": "sk-fake"}
    cases = [(name, answer, local, key) for name, answer in ANSWERS.items()]
    cases += [("没有 Key", (200, ""), local, {}), ("默认地址没有 Key", (200, ""), "", {})]
    bad = 0
    for name, answer, base_url, env in cases:
        Model.answer = answer
        seen = []
        for command in (RUST, PYTHON):
            Model.sent = []
            args = ["diagnose-failure", "--input-json", str(context), "--model", "m", "--base-url", base_url]
            code, out, _ = run([*command, *args], NO_PROXY="127.0.0.1", OUTPUT_ROOT=str(work), **env)
            seen.append((code, out.splitlines()[-1:] if code == 0 else [], Model.sent))
        if seen[0] != seen[1]:
            bad += 1
            print(f"  诊断「{name}」不一样\n    rust   {seen[0]}\n    python {seen[1]}"[:1500])
    server.shutdown()
    return len(cases), bad


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, required=True)
    parser.add_argument("--work", type=Path, required=True)
    parser.add_argument("jobs", nargs="*")
    args = parser.parse_args()
    args.work.mkdir(parents=True, exist_ok=True)
    jobs = [args.data / name for name in args.jobs] or [job for job in sorted(args.data.iterdir()) if committed(job)][:40]
    results = [compare_revise(job, args.work) for job in jobs]
    print(f"改译文：{len(jobs)} 个任务，{sum(r[0] for r in results)} 次，不一样 {sum(r[1] for r in results)} 处")
    print("诊断：%d 种，不一样 %d 种" % compare_diagnose(args.work))


if __name__ == "__main__":
    main()
