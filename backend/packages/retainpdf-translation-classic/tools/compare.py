"""整本翻一遍，Python 版和 Rust 版接同一个本机假模型，比发出去的请求（逐字节）、译文文件、断点、缓存、诊断、事件、日志。不发真请求。

    cargo build -p retainpdf-translation-classic --example translate_book
    PYTHONPATH=<backend 下 base、math、pipeline、translation、translation-classic 的绝对路径> \
        python tools/compare.py <放 document.v1.json 副本的目录> <临时目录> [--seeds 3] [--only 文件名里的字] [--show]

假模型按（请求内容，第几次发）决定怎么答，两边的线程谁先谁后都不影响；一部分回答是坏的：限流、5xx、断线、超时、内容审核、截断、
残缺 JSON、漏条目、多条目、占位符丢了、照抄原文、空的、边想边改。每个场景翻两遍，第二遍两边都接着 Python 留下的断点和缓存。
Python 版删掉以后这个脚本一起删。

几处不同是时间造成的，不算错：没翻成的块只换了失败原因时不会单独落盘，写不写得进页文件看落盘的时机；原文一模一样的两块同时问，
谁拿到第几次的回答不一定；走执行器时有一块不行就整份停下，几路一起跑时停在哪里不一定。
"""
from __future__ import annotations

import argparse
import collections
import hashlib
import json
import os
import random
import re
import shutil
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler
from http.server import ThreadingHTTPServer
from pathlib import Path

RUST = Path(__file__).resolve().parents[4] / "target/debug/examples/translate_book"
KEEP = re.compile(r"\$[^$]*\$|<[a-z]\d+-[0-9a-z]{3}/>|\[\[[A-Z]+_\d+\]\]|@@[^@]*@@|\[[\d,\s–-]+\]|\\[a-z]+|⟦[^⟧]*⟧")

# ---- 假模型 ----


def chinese(count):
    return ("这是译好的一段科技文字内容，说的是同一件事" * (count // 20 + 1))[:max(1, count)]


def translate(text, dice, keep=1.0):
    """英文换成差不多长的中文，公式、占位符、引用照抄。"""
    out, at = [], 0
    for found in [*KEEP.finditer(text), None]:
        plain = text[at:found.start() if found else len(text)]
        out.append(re.sub(r"[A-Za-z][A-Za-z'’ -]*", lambda m: chinese(len(m[0]) // 3), plain))
        if found:
            at = found.end()
            if dice.random() < keep:
                out.append(found[0])
    return "".join(out).strip()


def source_of(user):
    """单块请求里的原文。"""
    if found := re.search(r"【当前原文开始】\n(.*?)\n【当前原文结束】", user, re.S):
        return found[1]
    for name in ("原文", "待翻译原文", "当前原文"):
        if found := re.search(rf"{name}[^\n]*[:：]\n(.*?)(?:\n\n(?:[^\n]*[:：]\n)|\Z)", user, re.S):
            return found[1]
    return user


KINDS = ["drop", "502", "review", "english", "same", "empty", "dollar", "shell", "lost", "half", "wrapped", "cut"]


def ailment_of(messages, seed, rate):
    """有的块不管问几次都是同一种毛病，这样才走得到最后那几步抢救。"""
    source = source_of(messages[-1]["content"])
    dice = random.Random(f"{seed}/{source[:200]}")
    if isinstance(rate, str):
        return rate if dice.random() < 0.8 else ""
    return dice.choice(KINDS) if dice.random() < rate else ""


def answer(messages, dice, bad, ailment=""):
    system, user = messages[0]["content"], messages[-1]["content"]
    if "segment_id" in system:
        asked = json.loads(user)
        segments = [(s["segment_id"], translate(s["source_text"], dice)) for s in asked["segments"]]
        if bad and segments:
            kind = dice.randrange(4)
            if kind == 0:
                segments.pop(dice.randrange(len(segments)))
            elif kind == 1:
                segments.append(segments[0])
            elif kind == 2:
                segments[0] = (segments[0][0], "")
            else:
                return "段落翻译如下"
        if "<<<SEG" in system:
            return "\n".join(f"<<<SEG id={i}>>>\n{t}\n<<<END>>>" for i, t in segments)
        return json.dumps({"segments": [{"segment_id": i, "translated_text": t} for i, t in segments]}, ensure_ascii=False)
    if items := re.findall(r"<<<ITEM[^>]*item_id=([^\s>]+)[^>]*>>>\n(.*?)\n<<<END>>>", user, re.S):
        blocks = [[i, translate(source_of(t), dice, 0.8 if bad else 1)] for i, t in items]
        if bad:
            kind = dice.randrange(7)
            if kind == 0:
                blocks.pop(dice.randrange(len(blocks)))
            elif kind == 1:
                blocks.append(["p999-b999", "多出来的"])
            elif kind == 2:
                blocks[0][1] = ""
            elif kind == 3:
                blocks[-1][1] = source_of(items[-1][1])
            elif kind == 4:
                return json.dumps({"translations": [{"item_id": i, "translated_text": t} for i, t in blocks]}, ensure_ascii=False)
            elif kind == 5:
                return '{"translations": [{"item_id": "'
        text = "\n".join(f"<<<ITEM item_id={i}>>>\n{t}\n<<<END>>>" for i, t in blocks)
        return text[:-8] if bad and dice.random() < 0.3 else text
    if '"' in system and "JSON" in system and "译" not in system[:40]:
        return "{}"
    source = source_of(user)
    good = translate(source, dice)
    if ailment and "repair" not in system and dice.random() < 0.9:
        half = len(source) // 2
        return {
            "english": good + " the remaining sentences of this paragraph were left in English by the model without any reason at all",
            "same": source, "empty": "", "dollar": good + " $x_1", "shell": '{"translated_text": "' + good[:20], "lost": translate(source, dice, 0),
            "half": translate(source[:half], dice) + source[half:], "cut": translate(source[:half], dice), "wrapped": json.dumps({"translated_text": good}, ensure_ascii=False),
        }.get(ailment, good)
    if not bad:
        return good
    return dice.choice([
        "", source, good + " $x", translate(source, dice, 0.5), json.dumps({"translated_text": good}, ensure_ascii=False),
        json.dumps({"translations": [{"item_id": "p001-b001", "translated_text": good}]}, ensure_ascii=False), '{"translated_text": "半',
        "```json\n" + json.dumps({"answer": good}, ensure_ascii=False) + "\n```", good[:max(4, len(good) // 6)],
        good + " remains untranslated because the model stopped here and kept the English words in the output for no reason at all",
        good + "\n\n等等，更正一下：\n\n" + good, "<<<ITEM item_id=x>>>\n" + good + "\n<<<END>>>",
    ])


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("content-length") or 0))
        self.server.last = time.monotonic()
        with self.server.lock:
            self.server.seen[body] += 1
            nth = self.server.seen[body]
        dice = random.Random(hashlib.sha256(b"%d/%d/" % (self.server.seed, nth) + body).hexdigest())
        self.close_connection = True
        sent = json.loads(body)
        rate = self.server.rate
        ailment = ailment_of(sent["messages"], self.server.seed, self.server.sick)
        if "operation_id" in sent:
            text = answer(sent["messages"], dice, dice.random() < rate, ailment)
            state = {"status": "succeeded", "result": {"content": text}} if text else {"status": "failed", "result": {"error": "x"}}
            return self.send(200, {"operation_id": sent["operation_id"], "unit_id": sent["unit_id"], **state}, {})
        trouble = dice.random() < rate / 2 or ailment in ("drop", "502", "review")
        status, stop, headers = 200, "stop", {}
        if trouble:
            kind = dice.choice(["drop", "hang", "429", "500", "502", "400", "review", "long", "cut", "filter", "odd", "half"])
            kind = ailment if ailment in ("drop", "502", "review") else kind
            if kind == "drop":
                return
            if kind == "hang":
                time.sleep(4)
                return
            if kind == "429":
                status, reply = 429, {"error": {"message": "Rate limit", "code": "rate_limit_exceeded"}}
                headers["Retry-After"] = "1"
            elif kind in ("500", "502"):
                status, reply = int(kind), {"error": {"message": "server error"}}
            elif kind == "400":
                status, reply = 400, {"error": {"message": "bad things"}}
            elif kind == "review":
                status, reply = 400, {"error": {"code": "data_inspection_failed", "message": "Input data may contain inappropriate content."}}
            elif kind == "long":
                status, reply = 400, {"error": {"message": "maximum context length is 8192 tokens", "code": "context_length_exceeded"}}
            elif kind == "odd":
                reply = {"choices": []}
        if not trouble or kind in ("cut", "filter", "half"):
            text = answer(sent["messages"], dice, dice.random() < rate, ailment)
            if trouble:
                stop = {"cut": "length", "filter": "content_filter", "half": "insufficient_system_resource"}[kind]
                text = text[:len(text) * 2 // 3]
            reply = {"choices": [{"message": {"role": "assistant", "content": text}, "finish_reason": stop}],
                     "usage": {"prompt_tokens": len(body), "completion_tokens": len(text), "total_tokens": len(body) + len(text)}}
        self.send(status, reply, headers)

    def send(self, status, reply, headers):
        data = json.dumps(reply, ensure_ascii=False).encode()
        try:
            self.send_response(status)
            for name, value in {"Content-Type": "application/json", "Connection": "close", "Content-Length": str(len(data)), **headers}.items():
                self.send_header(name, value)
            self.end_headers()
            self.wfile.write(data)
        except OSError:
            pass

    def log_message(self, *args):
        pass


# ---- Python 这边（另起一个进程） ----


def run_python(config, result):
    from requests.adapters import HTTPAdapter

    it = json.loads(Path(config).read_text())
    sleep, send = time.sleep, HTTPAdapter.send
    time.sleep = lambda seconds: sleep(seconds / 100)
    HTTPAdapter.send = lambda self, request, **options: send(self, request, **{**options, "timeout": (1, 1)})

    from retainpdf_base.events import PipelineEventWriter, pipeline_event_writer_scope
    from retainpdf_translation.services.terms import normalize_glossary_entries
    from retainpdf_translation.workflow.execution import TranslationExecutionRequest, execute_translation_request
    from retainpdf_translation_classic.workflow import book_flow

    for name in ("run_garbled_reconstruction_stage", "run_agent_repair_stage", "run_final_untranslated_recovery_stage"):
        setattr(book_flow, name, lambda **_: None)
    entries = normalize_glossary_entries(it["glossary"])
    request = TranslationExecutionRequest(
        source_json_path=Path(it["document"] or "."), output_dir=Path(it["output_dir"]), api_key="test-key", batch_size=it["batch_size"],
        workers=it["workers"], mode=it["mode"], math_mode=it["math_mode"], model=it["model"], base_url=it["base_url"],
        custom_rules_text=it["rules"], glossary_entries=entries, glossary_inline_entry_count=len(entries), context_mode=it["context_mode"],
        memory_mode=it["memory_mode"], ocr_stream_dir=Path(it["ocr_dir"]) if it["ocr_dir"] else None)
    writer = PipelineEventWriter(job_id="job", job_root=Path(it["output_dir"]).parent, logs_dir=Path(it["logs_dir"]))
    try:
        with pipeline_event_writer_scope(writer):
            done = execute_translation_request(request)
        out = {"diagnostics": done["translation_run_diagnostics"].build_summary(), "total": done["total_items"], "translated": done["translated_items"],
               "review": done["translation_review"], "glossary": done["glossary"]}
    except Exception as error:  # noqa: BLE001
        if os.environ.get("SHOW"):
            raise
        out = {"error": type(error).__name__, "message": str(error)}
    Path(result).write_text(json.dumps(out, ensure_ascii=False))


# ---- 比 ----

TIME = re.compile(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|\+00:00)")
VOLATILE = re.compile(r"_ms\b|_ms_|elapsed|duration|latency|timing|_at$|inflight|in_flight|peak|concurren|limit|wait|_seconds|attempt_id|"
                      r"flush|drain|slow|p50|p95|max_|avg_|tail_retry_drains|request_key|scheduler|http_429|adaptive|successes|per_minute")


def scrub(text, folder):
    # 第二遍里有第一遍留下的文件，写着 Python 那边的目录
    for side in (folder, folder.with_name("python")):
        text = text.replace(str(side), "目录")
    text = TIME.sub("时间", text)
    text = re.sub(r"0x[0-9a-f]{6,}", "0x", text)
    text = re.sub(r"port=\d+|127\.0\.0\.1:\d+", "端口", text)
    text = re.sub(r"read timeout=\d+", "read timeout", text)
    return re.sub(r"<urllib3\.connection\.HTTPConnection object at 0x>: ", "", text)


def steady(value):
    if isinstance(value, dict):
        return {k: steady(v) for k, v in sorted(value.items()) if not VOLATILE.search(k)}
    return [steady(v) for v in value] if isinstance(value, list) else value


def collect(folder, seen, log):
    out = {"请求": collections.Counter({body.decode(): count for body, count in seen.items()})}
    known = {}
    files = [p for p in sorted(folder.rglob("*")) if p.is_file() and p.name not in ("config.json", "log1.txt", "log2.txt") and not {".translation-checkpoints", "stream"} & {*p.parts}]
    # 断点里写着页文件的哈希，时间换掉以后哈希也跟着换
    for path in sorted(files, key=lambda p: ("checkpoint" in p.name, str(p))):
        name, text = str(path.relative_to(folder)), path.read_text(errors="replace")
        shown = scrub(text, folder)
        if path.suffix == ".jsonl":
            if "events" in name:
                rows = [json.loads(line) for line in text.splitlines()]
                # 进度按时间限频，两边报几次不会一样；只比每一步的开头、结尾
                rows = [r for r in rows if r.get("event_type") == "stage_transition" or r.get("elapsed_ms") is not None or r.get("substage") == "ocr_stream"]
                out["事件"] = [json.dumps(steady({k: v for k, v in r.items() if k not in ("seq", "ts", "created_at")}), ensure_ascii=False) for r in rows]
            else:
                rows = collections.Counter()
                for line in text.splitlines():
                    row = json.loads(line)
                    rows[json.dumps({k: row.get(k) for k in ("event", "status", "stage", "request_label", "outcome", "http_status")}, ensure_ascii=False)] += 1
                out["请求日志"] = rows
            continue
        if name == "result.json" or "diagnostics" in name:
            shown = json.dumps(steady(json.loads(shown)), ensure_ascii=False)
        if "checkpoint" in name:
            # 多久落一次盘看时间，两边落的次数不一样
            shown = re.sub(r"\"changed_item_ids\": \[[^]]*\]", "这次变了哪些", shown)
            shown = re.sub(r"generation(-|\": )\d+", "第几次", shown)
        for digest, label in known.items():
            shown = shown.replace(digest, label)
        shown = re.sub(r"\"(?:translation_duration_ms|elapsed_ms|duration_ms)\": \d+", "耗时", shown)
        known[hashlib.sha256(path.read_bytes()).hexdigest()] = "哈希" + hashlib.sha256(shown.encode()).hexdigest()[:12]
        out[name] = shown
    lines = collections.Counter()
    # Python 的正文和换行是分两次写的，几个线程会写到同一行里
    for line in re.split(r"\n|(?=book: )|(?=\{\"(?:job_id|event_type)\")", scrub(log, folder)):
        line = re.sub(r"\d+\.\d\d?s", "秒", line)
        # Python 的事件也打在标准输出里
        if line.startswith('{"') or not line:
            continue
        if not re.match(r"book: (flushed|final flush|completed batch|early translation|translation tail queue start|adaptive)|.*(rate.?limit|429|backoff|concurrency)", line):
            lines[line] += 1
    out["日志"] = lines
    return out


def difference(a, b):
    if isinstance(a, collections.Counter) and b is not None:
        return [f"  只有 Python：{k[:700]} ×{n}" for k, n in list((a - b).items())[:3]] + [f"  只有 Rust：{k[:700]} ×{n}" for k, n in list((b - a).items())[:3]]
    if isinstance(a, list):
        a, b = "\n".join(a), "\n".join(b or [])
    if a is None or b is None:
        return [f"  只有 {'Python' if b is None else 'Rust'} 有这个文件"]
    at = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
    return [f"  P …{a[max(0, at - 160):at + 160]}", f"  R …{b[max(0, at - 160):at + 160]}"]


def rounds(ocr):
    """翻了几轮；每轮开头整理一次续段。"""
    return sum(file.read_text().count('"message": "初始连续段整理完成"') for file in Path(ocr).parent.glob("logs/*.jsonl"))


def feed(server, document, ocr, done):
    """边 OCR 边翻：等上一轮问完了再公布下一段，页不按次序到。"""
    from retainpdf_base.ocr_stream import OcrStreamWriter

    whole = json.loads(Path(document).read_text())
    pages = whole["pages"]
    # 翻译提前停了也要公布完，第二遍从整份接着翻
    order = random.Random(document).sample(range(len(pages)), len(pages))
    writer = OcrStreamWriter(Path(ocr), provider="fake", total_pages=len(pages))
    ready = []
    for start in range(0, len(order), 2):
        ready += order[start:start + 2]
        shown = [page if at in ready else {**page, "blocks": []} for at, page in enumerate(pages)]
        writer.publish({**whole, "pages": shown}, ready_page_indices=sorted(ready), done=len(ready) == len(pages))
        server.last = time.monotonic()
        while not done.is_set() and (time.monotonic() - server.last < 2.5 or rounds(ocr) <= start // 2):
            time.sleep(0.1)


GLOSSARY = [{"source": "energy", "target": "能量"}, {"source": "density", "target": "密度", "level": "strict"}, {"source": "DFT", "target": "DFT", "level": "preserve"}]


def swell(file, to, dice):
    """一部分段落加长、多塞公式、改成和别的段一样，走到长段拆开、公式太多拆开、重复只问一次那几条路。"""
    document = json.loads(file.read_text())
    blocks = [block for page in document["pages"] for block in page["blocks"] if block["type"] == "text" and block.get("lines")]
    for block in blocks:
        spans, kind = block["lines"][-1]["spans"], dice.randrange(8)
        if kind == 0:
            spans *= dice.choice([2, 5])
        elif kind == 3:
            block["lines"] *= 5000 // max(1, len(block["text"])) + 1
        elif kind == 4:
            spans.append({**spans[0], "type": "text", "text": "Similar results were reported elsewhere [12], and later work extended them to other systems [13,14] and [15]."})
        elif kind == 1:
            one = spans[0]
            for at in range(dice.randrange(3, 30)):
                spans.append({**one, "type": "inline_formula", "text": f"x_{{{at}}}"})
                spans.append({**one, "type": "text", "text": dice.choice(["and the measured value of", "is larger than", "with"])})
        elif kind == 2:
            other = dice.choice(blocks)
            block["lines"] = json.loads(json.dumps(other["lines"]))
        else:
            continue
        block["segments"] = [span for line in block["lines"] for span in line["spans"]]
        block["text"] = " ".join(f"${span['text']}$" if span["type"] == "inline_formula" else span["text"] for span in block["segments"])
        block["content"]["text"] = block["text"]
    to.parent.mkdir(parents=True, exist_ok=True)
    to.write_text(json.dumps(document, ensure_ascii=False))
    return to


def scenarios(folder, args):
    for file in sorted(Path(folder).glob("*.json")):
        if args.only and args.only not in file.name:
            continue
        for seed in range(args.seeds):
            dice = random.Random(f"{file.name}/{seed}")
            is_executor = dice.random() < args.executor
            rate = dice.choice([0, 0.05, 0.05, 0.15, 0.4, 0.8])
            document = swell(file, Path(args.work) / f"{file.stem}-{seed}.json", dice) if dice.random() < args.swell else file
            yield f"{file.stem}-{seed}", {
                "document": str(document), "ocr_dir": "", "model": "fake-model", 
                # 走执行器时有一块不行就整份停下，几路一起跑就看谁先谁后了
                "workers": 1 if is_executor and (rate or seed % 2) else dice.choice([1, 3, 6, 6, 20, 20]),
                "batch_size": dice.choice([1, 1, 4, 8]), "mode": dice.choice(["fast", "sci"]),
                "math_mode": ["direct_typst", "placeholder"][seed % 2], "rules": dice.choice(["", "人名不译。"]),
                "context_mode": dice.choice(["needed", "off", "all"]), "memory_mode": dice.choice(["matched", "broad", "off"]),
                "glossary": GLOSSARY if dice.random() < 0.5 else [],
                "follow": dice.random() < args.follow, "executor": is_executor,
            }, rate, dice.choice([0, 0.2, 0.7, dice.choice(KINDS)]), {
                "RETAIN_TRANSLATION_LIVE_MEMORY_UPDATES": dice.choice(["", "1"]),
                "RETAIN_TRANSLATION_OPTIMIZATION": dice.choice(["baseline", "page_local_v1"]),
            }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("documents")
    parser.add_argument("work")
    parser.add_argument("--seeds", type=int, default=2)
    parser.add_argument("--only", default="")
    parser.add_argument("--follow", type=float, default=0.2, help="多大比例的场景边 OCR 边翻")
    parser.add_argument("--executor", type=float, default=0.2, help="多大比例的场景走模型执行器")
    parser.add_argument("--swell", type=float, default=0.5, help="多大比例的场景把段落加长、多塞公式")
    parser.add_argument("--show", action="store_true", help="出错时打印两边的日志")
    args = parser.parse_args()
    ThreadingHTTPServer.request_queue_size = 256
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    server.lock, server.daemon_threads = threading.Lock(), True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    bad = requests = 0
    rounds = ((f"{name} 第 {again + 1} 遍", name, again, *rest) for name, *rest in scenarios(args.documents, args) for again in range(2))
    for title, name, again, config, rate, sick, env in rounds:
        sides = []
        if again:
            # 两边都接着 Python 留下的断点、缓存往下翻
            theirs = Path(args.work) / name / "rust"
            shutil.rmtree(theirs)
            shutil.copytree(theirs.with_name("python"), theirs)
        for side in ("python", "rust"):
            folder = Path(args.work) / name / side
            job = folder / "job"
            if not again:
                shutil.rmtree(folder, ignore_errors=True)
                (job / "logs").mkdir(parents=True)
                (job / "translated").mkdir()
            base = f"http://127.0.0.1:{server.server_port}"
            it = {**config, "base_url": f"{base}/v1", "output_dir": str(job / "translated"), "logs_dir": str(job / "logs"),
                  "ocr_dir": str(job / "ocr") if config["follow"] else ""}
            (folder / "config.json").write_text(json.dumps(it, ensure_ascii=False))
            server.seen, server.rate, server.sick, server.last = collections.Counter(), rate, sick, time.monotonic()
            server.seed = int(hashlib.sha256(title.encode()).hexdigest()[:8], 16)
            command = [sys.executable, __file__, "--python"] if side == "python" else [str(RUST)]
            clean = {k: v for k, v in os.environ.items() if not k.startswith(("RETAIN_", "RUST_API", "OUTPUT_ROOT", "PDF_TRANSLATOR", "DEEPSEEK"))}
            if config["executor"]:
                clean |= {"RETAIN_TRANSLATION_TRANSPORT": "rust", "RETAIN_MODEL_EXECUTOR_URL": base, "RETAIN_MODEL_JOB_ID": "job",
                          "RETAIN_MODEL_CAPABILITY": "ab" * 32, "RETAIN_MODEL_CONNECTION_FINGERPRINT": "ab" * 32}
            done = threading.Event()
            if config["follow"] and not again:
                feeder = threading.Thread(target=feed, args=(server, config["document"], job / "ocr", done), daemon=True)
                feeder.start()
            ran = subprocess.run([*command, str(folder / "config.json"), str(folder / "result.json")], capture_output=True, text=True,
                                 env={**clean, **env, "OUTPUT_ROOT": str(folder / "out"), "PYTHONUNBUFFERED": "1"}, timeout=900)
            done.set()
            if config["follow"] and not again:
                feeder.join()
            (folder / f"log{again + 1}.txt").write_text(ran.stdout + "\n=== stderr\n" + ran.stderr)
            if ran.returncode:
                print(f"{title} {side} 退出 {ran.returncode}\n{ran.stderr[-1500:]}")
            sides.append(collect(folder, server.seen, ran.stdout))
        a, b = sides
        requests += sum(a["请求"].values())
        wrong = [key for key in dict.fromkeys([*a, *b]) if a.get(key) != b.get(key)]
        bad += bool(wrong)
        print(f"{'不同' if wrong else '一致'} {title} 坏回答 {rate} 有毛病的块 {sick} {config['math_mode']}{' 边 OCR 边翻' * config['follow']}{' 执行器' * config['executor']} workers={config['workers']} batch={config['batch_size']} 请求 {sum(a['请求'].values())}/{sum(b['请求'].values())} 文件 {len(a)} {json.loads((folder / 'result.json').read_text()).get('error', '')}")
        for key in wrong[:8 if args.show else 4]:
            print(f" {key}")
            print("\n".join(difference(a.get(key), b.get(key))))
        sys.stdout.flush()
    print(f"共 {requests} 个请求，{bad} 个场景不同")
    sys.exit(bool(bad))


if __name__ == "__main__":
    if sys.argv[1] == "--python":
        run_python(*sys.argv[2:])
    else:
        main()
