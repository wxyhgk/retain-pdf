"""翻译阶段的 Rust 版和 Python 版对照：真实任务的副本、本机的假模型服务，整个阶段各跑一遍，比发出的请求、落盘的每个文件和标准输出。

    cargo build --release -p retainpdf-worker --example worker && cargo build --release -p retainpdf-pdf --example pdf
    PYTHONPATH=backend/base:…:backend/toc-agent python compare.py --data <data/jobs> --work <临时目录> 任务号[:选项,选项] …

选项：`openai`、`responses`（默认 Anthropic）、`tables`、`symbols`（造几条符号表）、`other`（文档放在别的任务里，要补拆目录）、`stream`（跟着 OCR）、
`resume`（停在半路再接着跑）、`cross`（同上，接着跑的换成另一版）、`reviewer`、`glossary`、`classic`（普通引擎；另可加 `placeholder` 公式换成占位符、`prepared` 译前准备）、`bad`（假模型多出错）、`context-rules`、`context-model`（翻译前核对目录页的实验开关）、`fast`（多路并发，只比产物有没有）。

目录和领域识别同时跑时，Python 版两个线程打印的行偶尔粘在一起（文字和换行分两次写），标准输出会报不一样；加 `--full` 看整行。
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import os
import random
import re
import shutil
import signal
import subprocess
import sys
import threading
import time
from collections import Counter
from http.server import BaseHTTPRequestHandler
from http.server import ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
PACKAGES = ROOT / "backend/packages"
WORKER = ROOT / "target/release/examples/worker"
# 认领域用的原文开头两页，两边的 PDF 引擎在空格上有零星出入；Python 也用 Rust 取的，后面的才比得下去
PYTHON = '''
import subprocess
import retainpdf_translation.llm.domain_context as domain
from retainpdf_pipeline.foundation.shared.structured_errors import run_imported_main

def preview(path, max_pages=2):
    pages = subprocess.run(["%s", "plain", str(path)], capture_output=True, check=True).stdout.decode().split("\\f")[:-1][:max_pages]
    return "\\n\\n".join(f"[Page {number}]\\n{text.strip()}" for number, text in enumerate(pages, 1) if text.strip()).strip()

domain.extract_pdf_preview_text = preview
run_imported_main("retainpdf_pipeline.translate.entrypoints.translate_only_pipeline", default_stage="translation", provider="translation")
''' % (ROOT / "target/release/examples/pdf")
# 每次都不一样的字段
TIMES = re.compile(r"(^|_)(at|ts|elapsed|ms|s|time|seconds|duration|secs|timestamp|timings|updated|created|until)$|elapsed|latency|_ms$|_ms_")
IDS = re.compile(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{32}(?![0-9a-f])")


def load(name: str, file: str = "compare"):
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), PACKAGES / f"retainpdf-{name}/tools/{file}.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


AGENT, TOC, TABLE = load("translation-agent"), load("toc-agent"), load("table-agent")
CLASSIC, REFINE = load("translation-classic"), load("translation-refine", "compare_refine")


class Model:
    """回答只看请求内容：两边发一样的就得到一样的。"""

    def __init__(self, seed: int, mood: float, classic: bool = False) -> None:
        self.mood, self.classic = mood, classic
        self.agent = AGENT.Fake(seed, mood, 0.0, None)
        self.toc, self.table = TOC.Fake(seed, mood), TABLE.Fake(seed, mood)
        self.reset()

    def reset(self) -> None:
        self.sent: list[tuple[str, str]] = []
        self.tries: dict[str, int] = {}
        self.hang_after = None
        self.lock = threading.Lock()

    def reply(self, path: str, raw: bytes) -> tuple[int, dict]:
        body = json.loads(raw)
        plain = re.sub(r"(data:image/png;base64,|\"data\": ?\")[A-Za-z0-9+/=]{99,}", r"\1图", raw.decode())
        plain = near(plain)
        if r'\"frags\"' in plain:
            # 坐标、字号只有一位小数，两边偶尔舍入到两头；差多少在 toc-context.v1.json 里比
            plain = re.sub(r'(\\"[xs]\\": )[\d.]+', r"\1…", plain)
        key = hashlib.sha256(plain.encode()).hexdigest()
        with self.lock:
            self.sent.append((path, plain))
            count = self.tries[key] = self.tries.get(key, 0) + 1
            order = len(self.sent)
        if self.hang_after is not None and order > self.hang_after:
            time.sleep(600)
        rng = random.Random(f"{key}{count}")
        if rng.random() < 0.03 * self.mood and count == 1:
            return rng.choice([500, 429, 503]), {"error": {"message": "假的上游错误", "type": "server_error"}}
        messages = self.messages(path, body)
        system = messages[0]["content"] if messages and messages[0]["role"] == "system" else ""
        for start, make in (
            ("你在翻译一本书的目录", self.toc.titles), ("你在翻译一篇论文或一本书的符号表", self.toc.titles),
            ("你在核对一页书的目录", self.toc.context),
            ("你核对、修正科技文献里一张表格", self.table.structure), ("你把科技文献里的一张表格", self.table.cells),
        ):
            if system.startswith(start):
                content = json.dumps(make(messages, rng), ensure_ascii=False)
                return 200, self.wrap(path, content, rng)
        if system.startswith("你需要根据 PDF 前两页"):
            content = json.dumps({"domain": "凝聚态物理", "summary": "讲固体", "translation_guidance": "术语照通行译法"}, ensure_ascii=False)
            return 200, self.wrap(path, content, rng)
        if system.startswith("你判断两个相邻的 OCR 文本块"):
            pairs = re.findall(r'"pair_id": ?"([^"]+)"', messages[-1]["content"].split('"decisions"')[-1])
            content = json.dumps({"decisions": [{"pair_id": pair, "decision": rng.choice(["join", "break"])} for pair in pairs]}, ensure_ascii=False)
            return 200, self.wrap(path, content, rng)
        if self.classic:
            return 200, self.wrap(path, self.plain(messages, rng), rng)
        if path.endswith("/messages"):
            answer = self.agent.answer(body, rng)
            return 200, {"id": "m", "type": "message", "role": "assistant", "model": body["model"], **answer}
        form = body.get("response_format") or (body.get("text") or {}).get("format") or {}
        name = (form.get("json_schema") or form).get("name")
        asked = {"messages": [m for m in messages if m["role"] != "system"]}
        if name:
            asked["tool_choice"] = {"name": name}
        parts = self.agent.answer(asked, rng)
        content = "".join(p.get("text") or (json.dumps(p["input"], ensure_ascii=False) if "input" in p else "") for p in parts["content"] or [])
        return 200, self.wrap(path, content, rng, parts["stop_reason"])

    def plain(self, messages: list[dict], rng: random.Random) -> str:
        """普通引擎的译文；用户消息是 JSON 的是译前准备、收尾修复。"""
        if "segment_id" not in messages[0]["content"] and messages[-1]["content"].startswith("{"):
            made = REFINE.answer(rng, messages)
            return made if isinstance(made, str) else json.dumps(made, ensure_ascii=False)
        ailment = CLASSIC.ailment_of(messages, 1, 0.1 * self.mood)
        return CLASSIC.answer(messages, rng, rng.random() < 0.2 * self.mood, ailment)

    @staticmethod
    def messages(path: str, body: dict) -> list[dict]:
        """都换成 OpenAI Chat 的写法。"""
        if path.endswith("/chat/completions"):
            return body["messages"]
        system = body.get("system") or body.get("instructions") or ""
        system = system if isinstance(system, str) else "\n\n".join(part["text"] for part in system)
        out = [{"role": "system", "content": system}]
        for message in body.get("messages") or body.get("input"):
            content = message["content"]
            if isinstance(content, list):
                texts = [part.get("text") for part in content]
                content = texts[0] if len(texts) == 1 else [{"type": "text", "text": text} for text in texts]
            out.append({"role": message["role"], "content": content})
        if not out[0]["content"] and out[1:] and out[1]["role"] in ("system", "developer"):
            del out[0]
        # Responses 给 JSON 模式多加的那句提醒
        return [{**m, "role": "system"} if i == 0 else m for i, m in enumerate(out) if i == 0 or m["role"] != "developer"]

    @staticmethod
    def wrap(path: str, content: str, rng: random.Random, stop: str = "end_turn") -> dict:
        used, made = rng.randrange(1, 9000), rng.randrange(1, 3000)
        if path.endswith("/messages"):
            return {"content": [{"type": "text", "text": content}], "stop_reason": stop, "usage": {"input_tokens": used, "output_tokens": made}}
        if path.endswith("/responses"):
            text = [{"type": "message", "role": "assistant", "content": [{"type": "output_text", "text": content}]}]
            state = {"status": "completed"} if stop == "end_turn" else {"status": "incomplete", "incomplete_details": {"reason": "max_output_tokens"}}
            return {**state, "output": text, "usage": {"input_tokens": used, "output_tokens": made, "total_tokens": used + made}}
        finish = "stop" if stop == "end_turn" else "length"
        usage = {"prompt_tokens": used, "completion_tokens": made, "total_tokens": used + made, "prompt_cache_hit_tokens": used // 3}
        return {"choices": [{"message": {"role": "assistant", "content": content}, "finish_reason": finish}], "usage": usage}


def serve(model: Model) -> int:
    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def do_POST(self) -> None:  # noqa: N802
            raw = self.rfile.read(int(self.headers["Content-Length"]))
            try:
                status, answer = model.reply(self.path, raw)
            except Exception as error:  # noqa: BLE001
                print("假模型出错", self.path, repr(error), raw[:300].decode("utf8", "replace"))
                status, answer = 400, {"error": {"message": repr(error)}}
            data = json.dumps(answer, ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def log_message(self, *_args) -> None:
            pass

    class Server(ThreadingHTTPServer):
        daemon_threads = True

        def handle_error(self, *_args) -> None:
            pass

    server = Server(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server.server_address[1]


def prepare(data: Path, job: str, options: set[str], base: Path, port: int) -> Path:
    """建一个新任务目录，说明自己写，不看原任务的。"""
    old, root = data / job, base / "jobs" / "job-new"
    for name in ("source", "ocr", "translated", "rendered", "artifacts", "logs", "specs"):
        (root / name).mkdir(parents=True)
    pdf = next((old / "source").glob("*.pdf"))
    shutil.copy(pdf, root / "source/a.pdf")
    home = base / "jobs" / "job-old" if "other" in options else root
    shutil.copytree(old / "ocr/normalized", home / "ocr/normalized")
    if (old / "md/images").is_dir():
        shutil.copytree(old / "md/images", home / "md/images")
    path = home / "ocr/normalized/document.v1.json"
    if "symbols" in options:
        document = json.loads(path.read_text())
        plain = [b for p in document["pages"][:3] for b in p["blocks"] if b.get("type") == "text" and "$" not in b.get("text", "$")]
        for number, block in enumerate(plain[:6]):
            block["structure_role"] = "symbol_entry"
            block["metadata"] = {**(block.get("metadata") or {}), "symbol_entry_symbol": f"x{number}", "symbol_entry_unit": "m",
                                 "symbol_entry_description": " ".join(block["text"].split()[:4]), "fixed_translation_term_source": " ".join(block["text"].split()[:4])}
        path.write_text(json.dumps(document, ensure_ascii=False))
    url = f"http://127.0.0.1:{port}/v1"
    glossary = [{"source": "phonon", "target": "声子"}, {"source": "Mott", "target": "Mott", "level": "preserve"}, {"source": "energy", "target": "能量"}]
    spec = {
        "schema_version": "translate.stage.v1", "stage": "translate",
        "job": {"job_id": "job-new", "job_root": str(root), "workflow": "translate"},
        "inputs": {"source_json": str(path), "source_pdf": str(root / "source/a.pdf"), "layout_json": None},
        "params": {
            "start_page": 0, "end_page": -1, "batch_size": 8, "workers": 24 if "fast" in options else 1, "mode": "sci", "math_mode": "placeholder" if "placeholder" in options else "direct_typst",
            "classify_batch_size": 12, "rule_profile_name": "general_sci", "custom_rules_text": "人名不译" if "glossary" in options else "",
            "glossary_id": "g1" if "glossary" in options else "", "glossary_name": "词表" if "glossary" in options else "",
            "glossary_inline_entry_count": 3 if "glossary" in options else 0, "glossary_entries": glossary if "glossary" in options else [],
            "model": "claude-haiku-5-5", "base_url": url, "credential_ref": "env:RETAIN_TRANSLATION_API_KEY",
            "api_protocol": next((name for name in ("openai", "responses") if name in options), "anthropic").replace("responses", "openai_responses"),
            "thinking": "auto", "engine": "legacy" if "classic" in options else "agent", "preparation": "editorial" if "prepared" in options else "off", "tables": "translate" if "tables" in options else "keep",
            **({"reviewer_model": "claude-sonnet-5", "reviewer_thinking": "low"} if "reviewer" in options else {}),
        },
    }
    if "stream" in options:
        spec["inputs"]["ocr_stream_dir"] = str(root / "ocr")
    spec_path = root / "specs/translate.spec.json"
    spec_path.write_text(json.dumps(spec, ensure_ascii=False))
    return spec_path


def publish_stream(root: Path) -> None:
    """OCR 那边分几次公布。"""
    from retainpdf_base.ocr_stream import OcrStreamWriter

    document = json.loads((root / "ocr/normalized/document.v1.json").read_text())
    writer = OcrStreamWriter(root / "ocr", provider="fake", total_pages=len(document["pages"]))
    half = {**document, "pages": document["pages"][: max(1, len(document["pages"]) // 2)]}
    writer.publish(half, done=False)
    time.sleep(1.5)
    writer.publish(document, done=True)


def run(which: str, spec: Path, base: Path, model: Model, stop_after: int | None = None, context: str = "") -> tuple[int, str, str, float]:
    root = spec.parent.parent
    env = {
        **os.environ, "OUTPUT_ROOT": str(base / "out"), "RETAIN_TRANSLATION_API_KEY": "sk-fake", "PYTHONUNBUFFERED": "1",
        "RETAIN_USAGE_LEDGER": str(base / "ledger.jsonl"), "RETAIN_USAGE_JOB_ID": "job-new", "NO_PROXY": "127.0.0.1", "no_proxy": "127.0.0.1",
        "RETAINPDF_TOC_CONTEXT": context,
    }
    command = [sys.executable, "-u", "-c", PYTHON, "--spec", str(spec)]
    if which == "rust":
        command = [str(WORKER), "translate-only", "--spec", str(spec)]
    model.hang_after = stop_after
    started = time.time()
    process = subprocess.Popen(command, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    streaming = json.loads(spec.read_text())["inputs"].get("ocr_stream_dir")
    if streaming and not (root / "ocr/stream/manifest.json").exists():
        threading.Thread(target=publish_stream, args=(root,)).start()
    if stop_after is not None:
        while len(model.sent) <= stop_after and process.poll() is None:
            time.sleep(0.05)
        time.sleep(0.3)
        process.send_signal(signal.SIGTERM)
    out, err = process.communicate(timeout=1800)
    return process.returncode, out, err, time.time() - started


def near(text: str) -> str:
    """两边的 PDF 引擎坐标差在单精度的末几位。"""
    return re.sub(r"\d+\.\d{5,}", lambda found: str(round(float(found[0]), 1)), text)


def scrub(value):
    if isinstance(value, dict):
        return {key: "…" if TIMES.search(key) and not isinstance(item, list) else scrub(item) for key, item in value.items()}
    if isinstance(value, list):
        slow = value and isinstance(value[0], dict) and "elapsed_ms" in value[0]  # 按耗时排的
        return sorted(map(scrub, value), key=str) if slow else [scrub(item) for item in value]
    return IDS.sub("编号", re.sub(r"\d+\.\d+s\b|(?<=，约 )\d+(?= 秒后重试)", "…s", value)) if isinstance(value, str) else value


def loosen(files: dict) -> dict:
    """文档里有新取的坐标时，坐标、按内容算的哈希（请求缓存的文件名也是）都不比。"""
    clean = lambda text: re.sub(r"[0-9a-f]{24,}(编号)?", "编号", near(text))  # noqa: E731
    return {clean(name): [clean(x) for x in value] if isinstance(value, list) else clean(value) for name, value in files.items()}


def same(name: str, a, b) -> bool:
    """目录页的坐标差百分之几、字体名 PyMuPDF 只留 31 个字，都算一样。"""
    if a == b or not isinstance(a, str) or not isinstance(b, str) or not re.search(r"(toc-context\.v1|document\.v1|/page-\d+)\.json$", name):
        return a == b
    a, b = (re.sub(r'("font": "[^"]{31})[^"]*', r"\1", text) for text in (a, b))
    number = r"-?\d+(?:\.\d+)?"
    pairs = zip(re.findall(number, a), re.findall(number, b))
    return re.sub(number, "", a) == re.sub(number, "", b) and all(abs(float(x) - float(y)) < 0.11 for x, y in pairs)


POOL = re.compile(r'"http_pool_(?:size|cap)": \d+, ')


def unpooled(files: dict) -> dict:
    """开头已经建好了连接时，Python 版不记连接池大小。"""
    return {name: POOL.sub("", value) if name.endswith("translation_diagnostics.json") else value for name, value in files.items()}


def calm(files: dict) -> dict:
    """普通引擎的进度按时间限频、断点按时间落盘，次数和中间的进度都不比；最慢的几个请求是哪几个也不比。
    译前准备的产物里写着时间，断点认它的哈希，也不比。"""
    out = {}
    for name, value in files.items():
        if isinstance(value, list):
            value = [re.sub(r'"seq": \d+', '"seq": …', row) for row in value if '"stage_transition"' in row
                     or not re.search(r'"translation_batches"|"translation_tail_retry"|"pipeline_checkpoint"|^book: (?:final )?flush', row)]
        elif name.endswith("translation_diagnostics.json"):
            value = re.sub(r'"(?:result_flush|writeback|checkpoint_timing)[a-z_]*": \{.*?\}|"slow_request_samples": \[.*?\]|' + POOL.pattern, "…", value).replace("…", "")
        elif "checkpoint" in name:
            value = re.sub(r'(generation(?:-|": ))\d+|"changed_item_ids": \[[^]]*\]|"(?:parameters_sha256|fingerprint)": "[^"]*"', r"\1…", value)
        out[re.sub(r"generation-\d+", "generation-…", name)] = value
    return out


def snapshot(base: Path) -> dict[str, object]:
    out: dict[str, object] = {}
    for path in sorted(base.rglob("*")):
        name = str(path.relative_to(base))
        if path.is_file() and not re.search(r"specs/|translate-only\.std|\.pdf$|\.lock$", name):
            raw = path.read_bytes()
            if path.suffix == ".jsonl":
                rows = [json.dumps(scrub(json.loads(line)), ensure_ascii=False) for line in raw.decode().splitlines()]
                # 目录译名和领域识别同时发，谁先记账不定
                out[name] = sorted(rows) if name == "ledger.jsonl" else rows
            elif path.suffix == ".json":
                value = json.loads(raw)
                clean = scrub(value)
                # 没有时间的文件逐字节比
                out[name] = raw.decode() if clean == value else json.dumps(clean, ensure_ascii=False)
            else:
                out[name] = hashlib.sha256(raw).hexdigest()
    return out


def first_difference(a, b) -> str:
    if isinstance(a, list) and isinstance(b, list):
        for index, (x, y) in enumerate(zip(a, b)):
            if x != y:
                return f"第 {index} 条（{len(a)}/{len(b)} 条） " + first_difference(x, y)
        return f"{len(a)}/{len(b)} 条 多出 {str((a[len(b):] or b[len(a):])[0])[:300]}"
    if isinstance(a, str) and isinstance(b, str):
        at = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
        return f"@{at}\n      py   {a[max(0, at - 90):at + 130]!r}\n      rust {b[max(0, at - 90):at + 130]!r}"
    return f"{str(a)[:200]} / {str(b)[:200]}"


def lines(text: str) -> list[str]:
    out = []
    for line in text.splitlines():
        line = re.sub(r"\d+(\.\d+)?(e-\d+)? ?(m?s)\b", "…", IDS.sub("编号", line))
        line = re.sub(r"((?:elapsed|time|_ms|_s|_at|ts|until)[a-z_]*\"?[:=] ?)\"?[\d.TZ:+-]+\"?", r"\1…", line)
        out.append(line)
    return out


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, required=True)
    parser.add_argument("--work", type=Path, required=True)
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--show", type=int, default=6)
    parser.add_argument("--full", action="store_true", help="标准输出不一样的行整行打出来")
    parser.add_argument("jobs", nargs="+")
    args = parser.parse_args()
    failures = 0
    for one in args.jobs:
        job, _, options = one.partition(":")
        options = set(filter(None, options.split(",")))
        model = Model(args.seed, 1.0 if "bad" in options else 0.15, "classic" in options)
        port = serve(model)
        context = next((name.split("-")[1] for name in options if name.startswith("context-")), "")
        results = {}
        for which in ("py", "rust"):
            base = args.work / "run"  # 两边在同一个位置跑，路径也逐字节比
            shutil.rmtree(base, ignore_errors=True)
            base.mkdir(parents=True)
            spec = prepare(args.data, job, options, base, port)
            model.reset()
            legs = []
            if options & {"resume", "cross"}:
                legs.append(run(which, spec, base, model, 5, context))
            second = {"py": "rust", "rust": "py"}[which] if "cross" in options else which
            legs.append(run(second, spec, base, model, context=context))
            results[which] = (legs, list(model.sent), snapshot(base))
        (py_legs, py_sent, py_files), (rust_legs, rust_sent, rust_files) = results["py"], results["rust"]
        if options & {"tables", "other"} or context:
            py_files, rust_files = loosen(py_files), loosen(rust_files)
        if context:
            py_files, rust_files = unpooled(py_files), unpooled(rust_files)
        if "classic" in options:
            py_files, rust_files = calm(py_files), calm(rust_files)
        problems = []
        codes = [leg[0] for leg in py_legs], [leg[0] for leg in rust_legs]
        if codes[0] != codes[1]:
            problems.append(f"退出码 {codes}\n{py_legs[-1][2][-1500:]}\n----\n{rust_legs[-1][2][-1500:]}")
        if "fast" not in options:
            # 目录和领域识别同时发，先后不定
            for name, (a, b) in {"请求": (sorted(py_sent), sorted(rust_sent))}.items():
                if a != b:
                    odd = [x for x in a if x not in b], [x for x in b if x not in a]
                    problems.append(f"{name} {len(a)}/{len(b)}，只有一边有的 {len(odd[0])}/{len(odd[1])} " + (first_difference(odd[0][0][1], odd[1][0][1]) if all(odd) else ""))
            for name in sorted(set(py_files) | set(rust_files)):
                if not same(name, py_files.get(name), rust_files.get(name)):
                    problems.append(f"文件 {name} " + first_difference(py_files.get(name), rust_files.get(name)))
            for leg, (a, b) in enumerate(zip(py_legs, rust_legs)):
                a, b = sorted(lines(a[1])), sorted(lines(b[1]))
                if options & {"tables", "other"} or context:
                    a, b = loosen({"": a})[""], loosen({"": b})[""]
                if "classic" in options:
                    a, b = sorted(calm({"": a})[""]), sorted(calm({"": b})[""])
                if a != b:
                    only = list((Counter(a) - Counter(b)).elements()), list((Counter(b) - Counter(a)).elements())
                    problems.append(f"标准输出 第 {leg + 1} 次 {len(a)}/{len(b)} 行\n      " + "\n      ".join([f"py   {x if args.full else x[:260]}" for x in only[0][:5]] + [f"rust {x if args.full else x[:260]}" for x in only[1][:5]]))
        failures += bool(problems)
        seconds = [round(sum(leg[3] for leg in legs), 1) for legs in (py_legs, rust_legs)]
        print(f"{one}: {'不一样' if problems else '一样'} 退出码 {codes} 请求 {len(py_sent)}/{len(rust_sent)} 文件 {len(py_files)}/{len(rust_files)} 用时 {seconds}", flush=True)
        for problem in problems[: args.show]:
            print("   ", problem)
    return failures


if __name__ == "__main__":
    sys.exit(main())
