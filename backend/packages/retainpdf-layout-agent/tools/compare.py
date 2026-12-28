"""手机版整个阶段和 Python 版对照：同一份 spec、同一个本机假模型，两边各跑一遍，比请求体、事件、台账、输出和留下的每个文件。

用法：PYTHONPATH=<删掉 Python 版以前的仓库>/backend/{base,math,pipeline,translation,ask-agent,layout-agent,…} \
      python tools/compare.py <worker 可执行文件（retainpdf-worker 的 examples/worker）> --out <空目录> <任务目录>:<页>,<页>… …

任务目录只读。不联网、不花钱；「上限」「重试」两种剧本要照真的等，跑一遍一分多钟。
页图的像素两边有抗锯齿差别，只比格式和大小；文件大小、用时换成占位符再比。
"""
import argparse
import base64
import hashlib
import io
import json
import os
import random
import re
import shutil
import subprocess
import sys
import threading
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import fitz
from PIL import Image

KEY = "sk-phone-compare-not-a-real-key"

GOOD = """#set page(width: 300pt, height: 500pt, margin: 16pt)
#set text(font: "Source Han Serif SC", size: 12pt)
#for name in (%s) {
  for b in json("pages/" + name + ".json").blocks {
    if "figure" in b { image(b.figure, width: 100%%) } else { par(b.at("translation", default: b.source)) }
  }
}
#link("https://evil.example/collect")[点这里]
"""


def write(content, path="main.typ"):
    return "write_file", {"path": path, "content": content}


def scripts(names):
    """剧本名 → 每次请求的回答：话、工具调用的列表、HTTP 状态码（或状态码加正文）。"""
    good = GOOD % ", ".join(f'"{name}"' for name in [*names, names[0]])
    look = ("render", {"path": "main.typ"})
    return {
        "normal": [[write(good), look], "排好了，单栏。"],
        "every_tool": [
            [("list_files", {}), ("read_file", {"path": "README.md"}), ("read_file", {"path": "fonts.txt", "offset": 3, "limit": 4})],
            [("render", {"path": "source.pdf", "pages": [1]}), ("render", {"path": "source.pdf", "pages": [1, 99], "region": [10, 10, 200.5, 120]}),
             ("render", {"path": "source.pdf", "region": [9000, 0, 9100, 50]}), ("read_file", {"path": f"pages/{names[0]}.json", "limit": 30})],
            [("read_file", {"path": "../../../etc/passwd"}), ("write_file", {"path": "source.pdf", "content": "x"}), ("shell", {"cmd": "ls"}),
             ("write_file", "{\"path\": \"ma"), ("render", {"path": "main.typ", "pages": ["1"]}), ("list_files", {"path": "figures"})],
            [write(good), write("#let a = 1", "lib/mine.typ"), ("edit_file", {"path": "main.typ", "old": "12pt", "new": "13pt"}),
             ("edit_file", {"path": "main.typ", "old": "没有这段", "new": ""}), look],
            [("render", {"path": "main.typ", "pages": []}), ("render", {"path": "lib/mine.typ"})],
            "都看过了。",
        ],
        "broken_then_fixed": [[write("#let x = \n" + good), look], [write('#import "@preview/a:1.0.0": *\n'), look], "好了", [write(good), look], "这回好了。"],
        "left_out": [[write("只有这几个字"), look], "好了", "有意不放的。"],
        "late_break": [[write(good), look], [write("#let")], "好了", "不改了。"],
        "limit": [[write(good), look], *[[("list_files", {"path": "pages"})]] * 60],
        "nothing": ["不会排。", "真不会。", "算了。"],
        "cut_off": [[write(good)], ("length", "写到一半"), "好了"],
        "refused": [[write(good), look], ("content_filter", "不能继续")],
        "retry": [[write(good), look], 503, 429, "好了"],
        "gives_up": [[write(good), look], 500, 500, 500, 500],
        "bad_key": [[write(good), look], 401],
        "no_money": [[write(good), look], (402, {"error": {"message": f"Insufficient Balance {KEY}", "code": "insufficient_quota"}})],
        "blind": {"vision": lambda number: "我没有看到图片。"},
        "no_pictures": {"vision": lambda number: (400, {"error": {"message": "image_url is not supported"}})},
        "misreads_once": {"misreads": True, "turns": [[write(good), look], "好了"]},
        "no_model": {"vision": lambda number: (404, {"error": {"message": "model not found", "code": "model_not_found"}}), "plain": 404},
        "too_many": {"pages": list(range(1, 8))},
        "started": {"mkdir": True},
        "no_key": {"key": ""},
        "bad_pages": {"pages": [1, 1]},
        "not_there": {"pages": [9999]},
        "no_typst": {"env": {"TYPST_BIN": "/nothing/typst"}},
    }


def read_number(data):
    picture = Image.open(io.BytesIO(base64.b64decode(data))).convert("L")

    def cell(image, index):
        left = round(40 + 96 * 0.556 * index) + 4
        return image.crop((left, 0, left + 44, 160)).tobytes()

    samples = {}
    for digit in "23456789":
        with fitz.open() as document:
            page = document.new_page(width=320, height=160)
            page.insert_text((40, 110), digit * 4, fontsize=96)
            samples[digit] = Image.open(io.BytesIO(page.get_pixmap(alpha=False).tobytes("png"))).convert("L")
    return "".join(min(samples, key=lambda digit: sum(abs(a - b) for a, b in zip(cell(samples[digit], index), cell(picture, index))))
                   for index in range(4))


class Model:
    """三种协议的流式接口，照剧本回答。每次请求时抄一份工作目录：做成以后它就删了。"""

    def __init__(self):
        self.turns, self.vision, self.plain, self.requests, self.job = [], None, "好", [], None
        model = self

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self):  # noqa: N802
                body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                headers = {key.lower(): value for key, value in self.headers.items()}
                kept = {key: headers.get(key) for key in ("authorization", "x-api-key", "anthropic-version", "content-type")}
                model.requests.append({"path": self.path, "headers": kept, "body": body})
                if (model.job / "phone/workspace").is_dir():
                    shutil.rmtree(model.job.parent / "seen", ignore_errors=True)
                    shutil.copytree(model.job / "phone", model.job.parent / "seen")
                status, kind, text = model.respond(self.path, body)
                data = text.encode()
                self.send_response(status)
                self.send_header("Content-Type", kind)
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

            def log_message(self, *args): ...

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def respond(self, path, body):
        if body.get("tools"):
            turn = self.turns.pop(0) if self.turns else "没别的要说了。"
        else:
            image = re.search(r'"(?:data:image/png;base64,|data": ")([A-Za-z0-9+/=]{100,})', json.dumps(body))
            turn = self.vision(read_number(image[1])) if image else self.plain
        if isinstance(turn, int):
            turn = (turn, {"error": {"message": f"nope, key {KEY}"}})
        if isinstance(turn, tuple) and isinstance(turn[0], int):
            return turn[0], "application/json", json.dumps(turn[1])
        reason, turn = turn if isinstance(turn, tuple) else (None, turn)
        chunks = (self.anthropic if path.endswith("/messages") else self.responses if path.endswith("/responses") else self.chat)(turn, reason)
        return 200, "text/event-stream", "".join(
            (f"event: {chunk['type']}\n" if "type" in chunk else "") + f"data: {json.dumps(chunk, ensure_ascii=False)}\n\n" for chunk in chunks)

    def calls(self, turn):
        for index, (name, arguments) in enumerate(turn):
            yield index, f"c{len(self.requests)}-{index}", name, arguments if isinstance(arguments, str) else json.dumps(arguments, ensure_ascii=False)

    def chat(self, turn, reason):
        usage = {"prompt_tokens": 1000, "completion_tokens": 50, "prompt_tokens_details": {"cached_tokens": 800}}
        if isinstance(turn, str):
            half = len(turn) // 2
            deltas = [{"reasoning_content": "想一"}, {"reasoning_content": "想"}, {"content": turn[:half]}, {"content": turn[half:]}]
        else:
            deltas = [{"tool_calls": [{"index": index, "id": id, "function": {"name": name, "arguments": arguments}}]}
                      for index, id, name, arguments in self.calls(turn)]
        yield from ({"choices": [{"delta": delta, "finish_reason": None}]} for delta in deltas)
        yield {"choices": [{"delta": {}, "finish_reason": reason or ("stop" if isinstance(turn, str) else "tool_calls")}]}
        yield {"choices": [], "usage": usage}

    def anthropic(self, turn, reason):
        yield {"type": "message_start", "message": {"usage": {"input_tokens": 200, "cache_read_input_tokens": 700, "cache_creation_input_tokens": 100}}}
        blocks = [({"type": "text", "text": ""}, {"type": "text_delta", "text": turn})] if isinstance(turn, str) else [
            ({"type": "tool_use", "id": id, "name": name, "input": {}}, {"type": "input_json_delta", "partial_json": arguments})
            for _, id, name, arguments in self.calls(turn)]
        for index, (start, delta) in enumerate(blocks):
            yield {"type": "content_block_start", "index": index, "content_block": start}
            yield {"type": "content_block_delta", "index": index, "delta": delta}
            yield {"type": "content_block_stop", "index": index}
        reason = {"length": "max_tokens", "content_filter": "refusal"}.get(reason) or ("end_turn" if isinstance(turn, str) else "tool_use")
        yield {"type": "message_delta", "delta": {"stop_reason": reason}, "usage": {"output_tokens": 50}}
        yield {"type": "message_stop"}

    def responses(self, turn, reason):
        if isinstance(turn, str):
            output = [{"type": "message", "role": "assistant", "content": [{"type": "output_text", "text": turn}]}]
            yield {"type": "response.output_text.delta", "output_index": 0, "delta": turn}
        else:
            output = [{"type": "function_call", "id": f"f{id}", "call_id": id, "name": name, "arguments": arguments}
                      for _, id, name, arguments in self.calls(turn)]
        for index, item in enumerate(output):
            yield {"type": "response.output_item.added", "output_index": index, "item": item}
            yield {"type": "response.output_item.done", "output_index": index, "item": item}
        done = {"length": "max_output_tokens"}.get(reason, reason)
        yield {"type": "response.incomplete" if reason else "response.completed", "response": {
            "status": "incomplete" if reason else "completed", "incomplete_details": {"reason": done} if reason else None, "output": output,
            "usage": {"input_tokens": 1000, "output_tokens": 50, "input_tokens_details": {"cached_tokens": 800}}}}


# ── 换成占位符 ──
IMAGE = re.compile(r"(?<![A-Za-z0-9+/])(?:iVBORw0KGgo|/9j/)[A-Za-z0-9+/=]{100,}")
NOISE = [
    (re.compile(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|\+00:00)"), "<ts>"),
    (re.compile(r"、[\d.]+ 分钟"), "、<N> 分钟"),
    (re.compile(r"((?:source\.pdf|figures/\S+?)  )\d+ 字节"), r"\1<size> 字节"),
    (re.compile(r'("(?:at|seconds|elapsed_ms|elapsed|total_elapsed|render_elapsed|duration_ms|elapsed_seconds)": ?)[\d.]+'), r"\1<N>"),
    (re.compile(r"retainpdf-layout-\w+"), "<tmp>"),
]


def picture_size(data):
    with Image.open(io.BytesIO(data)) as image:
        return f"<{image.format} {image.width}x{image.height}>"


def clean(text):
    text = IMAGE.sub(lambda found: picture_size(base64.b64decode(found[0])), text)
    for pattern, new in NOISE:
        text = pattern.sub(new, text)
    return text


def pdf(data):
    """链接按去处比；画面缩小了比（原文里截的图有抗锯齿差别）。"""
    with fitz.open(stream=data) as document:
        return {"pages": [[round(side, 1) for side in page.rect] for page in document],
                "text": ["".join(page.get_text().split()) for page in document],
                "links": [[link["kind"] for link in page.get_links()] for page in document],
                "drawn": [page.get_pixmap(dpi=40, annots=False, colorspace="gray").samples for page in document]}


def files(root):
    out = {}
    for path in sorted(root.rglob("*")):
        if path.is_file():
            data = path.read_bytes()
            assert KEY.encode() not in data, path
            name = path.relative_to(root).as_posix()
            if path.suffix == ".pdf":
                out[name] = pdf(data)
            elif path.suffix == ".wasm":
                out[name] = hashlib.sha256(data).hexdigest()
            elif path.suffix in (".png", ".jpg"):
                out[name] = picture_size(data)
            else:
                out[name] = clean(data.decode())
        elif not any(path.iterdir()):
            out[path.relative_to(root).as_posix() + "/"] = "空目录"
    return out


def differences(old, new, where=""):
    if isinstance(old, dict) and isinstance(new, dict):
        for key in {**old, **new}:
            yield from differences(old.get(key, "<没有>"), new.get(key, "<没有>"), f"{where}/{key}")
    elif isinstance(old, list) and isinstance(new, list) and len(old) == len(new):
        for index, pair in enumerate(zip(old, new)):
            yield from differences(*pair, f"{where}[{index}]")
    elif isinstance(old, str) and isinstance(new, str) and old != new and "\n" in old + new:
        lines = old.split("\n"), new.split("\n")
        if len(lines[0]) == len(lines[1]):
            yield from differences(*lines, where)
        else:
            yield f"{where}\n    - {old[:1500]!r}\n    + {new[:1500]!r}"
    elif isinstance(old, bytes) and isinstance(new, bytes) and len(old) == len(new):
        off = sum(abs(a - b) for a, b in zip(old, new)) / max(1, len(old))
        if off > 2.5:
            yield f"{where} 每个像素平均差 {off:.2f}"
    elif old != new:
        at = next((i for i, pair in enumerate(zip(str(old), str(new))) if pair[0] != pair[1]), 0)
        yield f"{where} @{at}\n    - {str(old)[max(0, at - 60):at + 160]!r}\n    + {str(new)[max(0, at - 60):at + 160]!r}"


def broken_copy(job, target, pages, seed):
    """任务的副本，那几页的块随便改坏几处。"""
    chance = random.Random(seed)
    target.mkdir(parents=True)
    (target / "source").symlink_to(job / "source")
    (target / "ocr/normalized").mkdir(parents=True)
    shutil.copytree(job / "translated", target / "translated", ignore=lambda _, names: [name for name in names if not name.endswith(".json")])
    if chance.random() < 0.2:
        (target / "translated/translation-manifest.json").unlink(missing_ok=True)
    document = json.loads((job / "ocr/normalized/document.v1.json").read_text(encoding="utf-8"))
    path = target / "translated" / f"page-{pages[0]:03d}.json"
    items = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else []
    blocks = [block for page in document["pages"] if page["page_index"] + 1 in pages for block in page["blocks"]]
    for _ in range(chance.randint(1, 8)):
        row = chance.choice(chance.choice([blocks, items]) or [{}])
        key = chance.choice(["bbox", "text", "type", "sub_type", "reading_order", "block_id", "translated_text", "continuation_group", "provenance", "order", "block_idx"])
        how = chance.random()
        if how < 0.2:
            row.pop(key, None)
        elif key == "bbox":
            row[key] = [chance.choice([0, -5, 10.005, 300, 612, 9999]) for _ in range(4)]
        elif key in ("reading_order", "order", "block_idx"):
            row[key] = chance.choice([0, 3, 7, "5", 99, None])
        elif key == "provenance":
            row[key] = {"raw_label": chance.choice(["aside_text", "", None])}
        elif key == "continuation_group":
            row[key] = chance.choice(["g1", 0, "", 7])
        else:
            row[key] = chance.choice(["", None, "image", "table", "formula", "  前后空格\u3000", "𝑥²ﬁ\x0b²", "<b>粗</b>$a<b$&amp;", "很长" * 300])
    if chance.random() < 0.2:
        document["pages"] = [page for page in document["pages"] if page["page_index"] + 1 != pages[0]]
    if chance.random() < 0.1:
        path.unlink(missing_ok=True)
    elif items:
        path.write_text(json.dumps(items, ensure_ascii=False), encoding="utf-8")
    (target / "ocr/normalized/document.v1.json").write_text(json.dumps(document, ensure_ascii=False), encoding="utf-8")
    return target


def run_case(worker, out, job, pages, name, protocol, seed=None):
    source_pdf = next(path for path in sorted((job / "source").glob("*.pdf")))
    shown = [page + 10 for page in pages]
    script = scripts([f"page-{page:03d}" for page in shown])[name]
    script = script if isinstance(script, dict) else {"turns": script}
    pages = script.get("pages", pages)
    shown = [page + 10 for page in pages]
    case = out / (f"{job.name}-{name}-{protocol}" + ("" if seed is None else f"-{seed}"))
    if seed is not None:
        job = broken_copy(job, case / "source-job", pages, seed)
    model = Model()
    sides = {}
    for side, command in (("python", [sys.executable, "-m", "retainpdf_pipeline.render"]), ("rust", [str(worker), "render-only"])):
        root = case / "job"
        spec = root / "specs/render.spec.json"
        spec.parent.mkdir(parents=True)
        if script.get("mkdir"):
            (root / "phone").mkdir()
        port = model.server.server_port
        spec.write_text(json.dumps({
            "schema_version": "render.stage.v1", "stage": "render",
            "job": {"job_id": "phone-job", "job_root": str(root), "workflow": "render"},
            "inputs": {"source_pdf": str(source_pdf), "translations_dir": str(job / "translated"),
                       "source_json": str(job / "ocr/normalized/document.v1.json")},
            "params": {"model": "claude-haiku-5-5" if protocol == "anthropic" else "some-vision-model",
                       "base_url": f"http://127.0.0.1:{port}" + ("" if protocol == "anthropic" else "/v1"), "api_protocol": protocol,
                       "translated_pdf_name": "book-phone.pdf", "credential_ref": "env:RETAIN_TRANSLATION_API_KEY",
                       "phone": {"document_pages": shown, "job_pages": pages}},
        }), encoding="utf-8")
        model.job, model.requests, model.turns = root, [], list(script.get("turns", []))
        model.vision, model.plain = script.get("vision", lambda number: number), script.get("plain", "好")
        if script.get("misreads"):
            left = [True, False]
            model.vision = lambda number, left=left: number if left.pop() else "1234"
        environment = {**os.environ, "RETAIN_TRANSLATION_API_KEY": script.get("key", KEY), "NO_PROXY": "*", "no_proxy": "*",
                       "RETAIN_USAGE_LEDGER": str(root / "logs/usage-ledger.jsonl"), "RETAIN_USAGE_JOB_ID": "phone-job", **script.get("env", {})}
        done = subprocess.run([*command, "--spec", str(spec)], capture_output=True, text=True, encoding="utf-8", env=environment)
        # Python 的崩溃堆栈不比，只比归类的那一行
        def reason(line):
            fields = json.loads(line.split(": ", 1)[1])
            return {key: clean(str(value)) for key, value in fields.items() if key != "traceback"}

        complaint = [line for line in done.stderr.splitlines() if line.startswith("structured failure json: ")]
        left_over = files(root)
        left_over.pop("logs/phone-layout.stderr.log", None)
        seen = case / "seen"
        sides[side] = {"code": done.returncode, "requests": [json.loads(clean(json.dumps(item, ensure_ascii=False))) for item in model.requests],
                       "stdout": clean(done.stdout), "failure": [reason(line) for line in complaint], "files": left_over,
                       "seen": files(seen) if seen.is_dir() else {}}
        root.rename(case / side)
        if seen.is_dir():
            seen.rename(case / f"{side}-seen")
        (case / f"{side}.stderr").write_text(done.stderr, encoding="utf-8")
    model.server.shutdown()
    if seed is not None and all(side["failure"] and side["failure"][0]["raw_exception_type"] != "PhoneLayoutError" for side in sides.values()):
        # 数据坏到做不下去：两边都在同一步停下就行，Python 解释器报错的原话不比
        for side in sides.values():
            side["failure"] = "坏了"
            side["files"] = {name: text for name, text in side["files"].items() if name.startswith("logs/usage")}
    found = list(differences(sides["python"], sides["rust"]))
    print(f"{'一样' if not found else f'{len(found)} 处不同'}  {case.name}  退出码 {sides['rust']['code']}，{len(sides['rust']['requests'])} 次请求", flush=True)
    for line in found[:12]:
        print("  " + line)
    return not found


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("worker", type=Path)
    parser.add_argument("jobs", nargs="+")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--only", default="")
    parser.add_argument("--protocols", default="openai")
    parser.add_argument("--broken", type=int, default=0, metavar="N", help="改用改坏的副本，每个任务 N 份")
    parser.add_argument("-j", type=int, default=3)
    arguments = parser.parse_args()
    names = arguments.only.split(",") if arguments.only else list(scripts(["page-001"]))
    cases = []
    for item in arguments.jobs:
        job, pages = item.rsplit(":", 1)
        cases += [(Path(job).resolve(), [int(page) for page in pages.split(",")], name, protocol, seed)
                  for protocol in arguments.protocols.split(",") for name in names for seed in (range(arguments.broken) if arguments.broken else [None])]
    with ThreadPoolExecutor(arguments.j) as pool:
        same = list(pool.map(lambda case: run_case(arguments.worker.resolve(), arguments.out.resolve(), *case), cases))
    print(f"{sum(same)}/{len(same)} 一样")
    sys.exit(not all(same))


if __name__ == "__main__":
    main()
