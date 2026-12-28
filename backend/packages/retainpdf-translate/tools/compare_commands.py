"""`translation-replay`、`translation-revise`、`diagnose-failure` 的 Rust 版和 Python 版对照：真实任务的副本、本机的假模型服务，比输出、退出码、落盘的文件、发出的请求。

    cargo build --release -p retainpdf-worker --example worker
    PYTHONPATH=backend/base:…:backend/translation python compare_commands.py --data <data/jobs> --work <临时目录> [任务号 …]

不给任务号就挑译完的、不大的 40 个。任务只复制 `translated/`，不读 `specs/`，重翻要的说明自己写一份。
只比哪几样用 `--only replay,revise,diagnose`。Python 版接上 Rust 版以后就删了，要再比得取删掉以前的提交。
"""
from __future__ import annotations

import argparse
import collections
import concurrent.futures
import importlib.util
import json
import os
import random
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
# 该等的只等百分之一；Rust 那边照等
REPLAY = """import time
sleep = time.sleep
time.sleep = lambda seconds: sleep(seconds / 100)
from devtools.replay_translation_item import main
raise SystemExit(main())"""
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


def fake_model():
    """整本对照用的假模型：回答只看请求内容和第几次问，有一部分是坏的。"""
    path = ROOT / "backend/packages/retainpdf-translation-classic/tools/compare.py"
    spec = importlib.util.spec_from_file_location("compare_book", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.Handler


def replay_cases(job: Path, seed: int) -> list[tuple[str, dict, float, float]]:
    """（块号，翻译参数，坏回答的比例，怎么问都坏的比例）。"""
    items = [item for path in sorted((job / "translated").glob("page-*.json")) for item in json.loads(path.read_text())]
    if not items:
        return []
    groups = [item for item in items if len(item.get("translation_unit_member_ids") or []) > 1]
    skipped = [item for item in items if not item.get("should_translate", True)]
    formulas = [item for item in items if item.get("should_translate", True) and "$" in str(item.get("source_text"))]
    plain = [item for item in items if item.get("should_translate", True)]
    dice = random.Random(f"{job.name}/{seed}")
    picked = [item for kind, count in ((groups, 2), (skipped, 1), (formulas, 2), (plain, 3)) for item in dice.sample(kind, min(count, len(kind)))]
    out = [("没有这块", {}, 0, 0)]
    for index, item in enumerate(picked):
        words = [word for word in str(item.get("source_text") or "").split() if word.isalpha() and len(word) > 5][:2]
        params = {
            "mode": dice.choice(["sci", "fast"]),
            "math_mode": dice.choice(["direct_typst", "placeholder"]),
            "skip_title_translation": dice.random() < 0.3,
            "rule_profile_name": "general_sci",
            "custom_rules_text": dice.choice(["", "口语一点。"]),
            "glossary_entries": [{"source": word, "target": "某词", "level": dice.choice(["preserve", "canonical", "preferred"])} for word in words],
            "credential_ref": dice.choice(["env:RETAIN_TRANSLATION_API_KEY", ""]),
        }
        rate, sick = [(0, 0), (0.5, 0), (0.2, 0.7)][index % 3]
        out.append((item["item_id"], params, rate, sick))
    return out


def around(rust: str, python: str) -> str:
    """只给不同的地方前后一小段：里面是真实文件的内容。"""
    at = next((at for at, (a, b) in enumerate(zip(rust, python)) if a != b), min(len(rust), len(python)))
    return "\n".join(f"    {name:6} …{text[max(0, at - 60):at + 60]}" for name, text in (("rust", rust), ("python", python)))


def compare_replay(job: Path, work: Path, seed: int) -> tuple[int, int, collections.Counter]:
    server = ThreadingHTTPServer(("127.0.0.1", 0), fake_model())
    server.lock, server.seed, server.last = threading.Lock(), seed, 0
    threading.Thread(target=server.serve_forever, daemon=True).start()
    root = work / "replay" / f"{job.name}-{seed}"
    shutil.rmtree(root, ignore_errors=True)
    shutil.copytree(job / "translated", root / "job/translated")
    (root / "job/specs").mkdir()
    for name in ("source.pdf", "document.v1.json"):
        (root / "job" / name).write_text("{}")
    before = tree(root / "job/translated")
    count = bad = 0
    ends: collections.Counter = collections.Counter()
    for item_id, params, server.rate, server.sick in replay_cases(job, seed):
        spec = {
            "schema_version": "translate.stage.v1", "stage": "translate",
            "job": {"job_id": "j", "job_root": str(root / "job"), "workflow": "translate"},
            "inputs": {"source_json": str(root / "job/document.v1.json"), "source_pdf": str(root / "job/source.pdf")},
            "params": {"model": "m", "base_url": f"http://127.0.0.1:{server.server_port}/v1", "api_protocol": "openai", **params},
        }
        (root / "job/specs/translate.spec.json").write_text(json.dumps(spec, ensure_ascii=False))
        seen = []
        for side, command in (("rust", [*RUST, "translation-replay"]), ("python", [sys.executable, "-c", REPLAY])):
            server.seen = collections.Counter()
            output = root / side
            shutil.rmtree(output, ignore_errors=True)
            env = {"NO_PROXY": "127.0.0.1", "OUTPUT_ROOT": str(output), "RETAIN_TRANSLATION_API_KEY": "sk-fake"}
            code, out, err = run([*command, "--job-root", str(root / "job"), "--item-id", item_id], **env)
            result = json.loads(out.splitlines()[-1]) if code == 0 else re.findall(r"translation item not found.*", err)[-1:]
            cache = tree(output) if output.exists() else {}
            seen.append({"退出码": code, "结果": json.dumps(result, ensure_ascii=False), "请求": sorted(f"{body.decode()} ×{times}" for body, times in server.seen.items()), "缓存": cache})
        count += 1
        result = json.loads(seen[0]["结果"])
        deferred = isinstance(result, dict) and (result["replay_error"] or {}).get("type", "").startswith("Deferred")
        if deferred:
            # Python 把它放进没人取的队列，返回空的结果，也不说为什么
            result |= {"replay_result": {}, "replay_error": None}
            seen[0]["结果"] = json.dumps(result, ensure_ascii=False)
        for side in seen:
            # Python 按原文存命中的术语，换过占位符再查会拿错条数；只进诊断
            side["结果"] = re.sub(r'"term_scope": {[^}]*}', '"term_scope": "…"', side["结果"])
        if isinstance(result, dict):
            error, done = result["replay_error"], result["replay_result"]
            ends["说了为什么没翻成"] += deferred
            ends[error["type"] if error else "不翻译" if done is None else done.get("final_status") or "没有结果"] += 1
            ends["整段"] += bool(result["unit"])
        for name in seen[0]:
            if seen[0][name] != seen[1][name]:
                bad += 1
                print(f"  {job.name} {seed} {item_id} {name}不一样\n{around(*(str(side[name]) for side in seen))}")
    if tree(root / "job/translated") != before:
        bad += 1
        print(f"  {job.name} 重翻动了译文文件")
    server.shutdown()
    shutil.rmtree(root)
    return count, bad, ends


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
    parser.add_argument("--only", default="replay,revise,diagnose")
    parser.add_argument("--seeds", type=int, default=2)
    parser.add_argument("jobs", nargs="*")
    args = parser.parse_args()
    args.work.mkdir(parents=True, exist_ok=True)
    jobs = [args.data / name for name in args.jobs] or [job for job in sorted(args.data.iterdir()) if committed(job)][:40]
    if "replay" in args.only:
        with concurrent.futures.ThreadPoolExecutor(4) as pool:
            tasks = [pool.submit(compare_replay, job, args.work, seed) for job in jobs for seed in range(args.seeds)]
            results = [task.result() for task in tasks]
        ends = sum((r[2] for r in results), collections.Counter())
        print(f"重翻：{len(jobs)} 个任务，{sum(r[0] for r in results)} 次，不一样 {sum(r[1] for r in results)} 处；{dict(ends)}")
    if "revise" in args.only:
        results = [compare_revise(job, args.work) for job in jobs]
        print(f"改译文：{len(jobs)} 个任务，{sum(r[0] for r in results)} 次，不一样 {sum(r[1] for r in results)} 处")
    if "diagnose" in args.only:
        print("诊断：%d 种，不一样 %d 种" % compare_diagnose(args.work))


if __name__ == "__main__":
    main()
