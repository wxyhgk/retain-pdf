"""Python 版和 Rust 版对着同一个本机假服务跑同样的场景，比发出去的请求（头和体逐字节）、结果、等了几次多久、标准输出、
请求日志、用量台账、阶段事件、诊断。不发真请求。

    cargo build -p retainpdf-providers --example model_client
    PYTHONPATH=<backend 下 base、math、pipeline、translation、translation-classic 的绝对路径> \
        python tools/compare.py [--only 名字] [--fuzz 300] [--jobs <data/jobs>] [--extra <capture_test_inputs.py 录的>]

`--record` 只跑 Python 版，挑一部分场景连同答案写成 `retainpdf-providers/tests/model_requests.jsonl`，
`tests/model_requests.rs` 不联网照着放一遍。录完再 `UPDATE_REQUESTS=1 cargo test -p retainpdf-providers --test model_requests`，
只该改掉 Key 里有换行时的报错（见 `known`）。

Python 版删掉以后这个脚本一起删。
"""
from __future__ import annotations

import argparse
import base64
import contextlib
import io
import json
import os
import random
import re
import subprocess
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler
from http.server import ThreadingHTTPServer
from pathlib import Path

import requests
from requests.adapters import HTTPAdapter

REPO = Path(__file__).resolve().parents[4]
RUST = REPO / "target/debug/examples/model_client"
CAPABILITY = "ab" * 32

# ---- 假服务 ----


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def handle_one(self):
        body = self.rfile.read(int(self.headers.get("content-length") or 0))
        side, name, path = re.match(r"/([pr])-([^/]+)(.*)", self.path).groups()
        key = side, name
        skip = {"host", "accept", "accept-encoding", "connection", "content-length"}
        headers = {k.lower(): v for k, v in self.headers.items() if k.lower() not in skip}
        if "x-opencode-session" in headers:
            headers["x-opencode-session"] = "session"
        else:
            headers.pop("user-agent", None)
        self.server.seen.setdefault(key, []).append([self.command, path, sorted(headers.items()), body.decode("utf-8", "replace")])
        script = self.server.scripts[name]
        at = self.server.at.get(key, 0)
        self.server.at[key] = at + 1
        reply = script[at] if at < len(script) else {"status": 500, "body": "script is over"}
        self.reply(reply, path, body)

    do_GET = do_POST = handle_one

    def reply(self, it, path, body):
        self.close_connection = True
        mode = it.get("mode", "length")
        parts = it.get("body", "")
        if mode == "receipt":
            sent = json.loads(body) if body else {}
            operation = sent.get("operation_id") or path.rsplit("/", 1)[-1]
            parts = json.dumps(parts).replace("$OP", operation).replace("$UNIT", operation.split(".")[0])
            mode = "length"
        parts = [parts] if isinstance(parts, (str, bytes)) else parts
        parts = [base64.b64decode(p[4:]) if isinstance(p, str) and p.startswith("b64:") else p.encode() if isinstance(p, str) else p for p in parts]
        try:
            if mode == "drop":
                return
            if it.get("delay"):
                time.sleep(it["delay"])
            self.send_response(it.get("status", 200), it.get("reason"))
            self.send_header("Connection", "close")
            for name, value in it.get("headers", [["Content-Type", "application/json"]]):
                self.send_header(name, value)
            if mode == "length":
                self.send_header("Content-Length", str(sum(map(len, parts))))
            else:
                self.send_header("Transfer-Encoding", "chunked")
            self.end_headers()
            for part in parts:
                if part:
                    self.wfile.write(part if mode == "length" else b"%x\r\n%s\r\n" % (len(part), part))
                    self.wfile.flush()
            if mode == "chunked":
                self.wfile.write(b"0\r\n\r\n")
        except OSError:
            pass

    def log_message(self, *args):
        pass


# ---- Python 这边 ----


class FakeTime:
    """只有等待才走字的钟。"""

    def __init__(self):
        self.now, self.sleeps = 0.0, []

    def perf_counter(self):
        return self.now

    monotonic = perf_counter
    time = staticmethod(time.time)

    def sleep(self, seconds):
        self.now += seconds
        self.sleeps.append(round(seconds, 6))


def describe(error):
    from retainpdf_translation.llm.shared import output_limits, upstream_resilience as res

    rejection = res.upstream_rejection(error)
    cause = error.__cause__
    return {
        "kind": type(error).__name__,
        "message": str(error),
        "failure": [getattr(error, name, "") or "" for name in ("retain_failure_code", "failure_summary", "failure_suggestion")],
        "status_code": getattr(error, "status_code", None),
        "provider_code": getattr(error, "provider_code", "") or "",
        "upstream": [getattr(error, "upstream_provider", ""), getattr(error, "upstream_http_status", None), getattr(error, "upstream_code", "")],
        "http_status": res.http_status_of(error),
        "cause": f"{type(cause).__name__}: {cause}" if cause is not None and getattr(cause, "response", None) is not None else None,
        "describe": res.describe_upstream_error(error),
        "is": [res.is_quota_error(error), res.is_auth_error(error), res.is_model_unavailable(error), res.is_content_rejection(error),
               res.is_non_retryable_client_error(error), res.is_credential_rejection(error), res.is_transient_upstream_error(error),
               output_limits.is_request_too_long(error)],
        "retry_after": res.retry_after_seconds(error),
        "partial": f"{error.kind}|{error.partial_content}" if isinstance(error, output_limits.ModelOutputIncomplete) else None,
        "rejection": rejection.describe() if rejection is not None else None,
    }


def outcome(run):
    try:
        return {"ok": run()}
    except Exception as error:  # noqa: BLE001
        return describe(error)


class Python:
    def __init__(self, port):
        import retainpdf_translation.llm.providers.deepseek.client as client
        import retainpdf_translation.llm.shared.rust_executor as rust_executor

        self.port, self.client, self.rust_executor = port, client, rust_executor
        self.direct = HTTPAdapter.send
        HTTPAdapter.send = lambda adapter, request, **options: self.send(adapter, request, **options)
        client._prewarm_dns = lambda *args, **kwargs: None
        random.uniform = lambda low, high: low + (high - low) * 0.37
        self.name = ""

    def send(self, adapter, request, **options):
        url = request.url
        scheme, rest = url.split("://", 1)
        if rest.startswith("127.0.0.1:") or ".invalid/" in rest:
            return self.direct(adapter, request, **options)
        request.url = f"http://127.0.0.1:{self.port}/p-{self.name}/{scheme}/{rest}"
        try:
            response = self.direct(adapter, request, **options)
            response.url = url
            return response
        finally:
            request.url = url

    def run(self, it):
        if it.get("op") == "text":
            return self.text(it)
        if it.get("op") == "control":
            return outcome(lambda: self.control(it))
        if it.get("op") == "menu":
            return self.menu(it)
        return outcome(lambda: self.calls(it))

    def calls(self, it):
        from retainpdf_base import events
        from retainpdf_base.events import PipelineEventWriter, pipeline_event_writer_scope
        from retainpdf_translation import artifacts
        from retainpdf_translation.artifacts.request_journal import TranslationRequestJournal
        from retainpdf_translation.llm.shared import executor_context, model_wire
        from retainpdf_translation.llm.shared.upstream_resilience import raise_if_credential_rejected

        self.name = it["id"]
        folder = Path(it["dir"])
        clock = FakeTime()
        self.client.time = self.rust_executor.time = clock
        domain = sys.modules.get("retainpdf_translation.llm.domain_context")
        if domain is None:
            import retainpdf_translation.llm.domain_context as domain
        domain.time = clock
        env = {"RETAIN_USAGE_LEDGER": str(folder / "ledger.jsonl"), "RETAIN_USAGE_JOB_ID": "job", **it.get("env", {})}
        os.environ.update(env)
        model_wire.clear_registered_connections()
        for learned in (value for name, value in vars(model_wire).items() if name.startswith("_") and isinstance(value, set)):
            learned.clear()
        executor_context._runtime = None
        self.client.transport._THREAD_LOCAL.__dict__.clear()
        events._ACTIVE_PROGRESS_SNAPSHOT.set(None)
        diagnostics = None
        try:
            if of := it.get("diagnostics"):
                diagnostics = artifacts.TranslationRunDiagnostics(
                    provider_family=of["family"], model=of["model"], base_url=of["base_url"], configured_workers=of.get("workers", 4),
                    configured_batch_size=1, configured_classify_batch_size=1,
                    request_journal=TranslationRequestJournal(folder / "journal.jsonl", attempt_id="attempt"))
            writer = PipelineEventWriter(job_id="job", job_root=folder, logs_dir=folder)
            scope = artifacts.translation_run_diagnostics_scope(diagnostics) if diagnostics else contextlib.nullcontext()
            with scope, pipeline_event_writer_scope(writer):
                if executor_context.execution_enabled():
                    try:
                        executor_context.runtime()
                    except Exception as error:  # noqa: BLE001
                        return {"results": [describe(error)]}
                if one := it.get("translator"):
                    two = it.get("reviewer") or {}
                    model_wire.register_stage_connections(
                        model=one["model"], base_url=one["base_url"], api_protocol=one.get("protocol", ""), thinking=one.get("thinking", ""),
                        reviewer_model=two.get("model", ""), reviewer_base_url=two.get("base_url", ""),
                        reviewer_api_protocol=two.get("protocol", ""), reviewer_thinking=two.get("thinking", ""))
                results = []
                for call in it["calls"]:
                    results.append(outcome(lambda: self.call(call, folder)))
                    if diagnostics and call.get("base_url"):
                        try:
                            raise_if_credential_rejected(diagnostics, base_url=call["base_url"], api_key=call.get("api_key", ""), model=call.get("model", ""))
                        except Exception as error:  # noqa: BLE001
                            results.append(describe(error))
                return {"results": results, "sleeps": clock.sleeps, "summary": diagnostics.build_summary() if diagnostics else None}
        finally:
            for name in env:
                os.environ.pop(name, None)

    def call(self, call, folder):
        from retainpdf_translation.llm.domain_context import infer_domain_context_from_preview_text
        from retainpdf_translation.llm.shared import executor_context
        from retainpdf_translation.llm.validation.errors import PartialBatchTranslationError

        if "domain" in call:
            return infer_domain_context_from_preview_text(
                preview_text=call["domain"], api_key=call.get("api_key", ""), model=call["model"], base_url=call["base_url"],
                output_dir=folder / "translated")

        def request():
            content = self.client.request_chat_content(
                call["messages"], api_key=call.get("api_key", ""), model=call["model"], base_url=call["base_url"],
                temperature=call.get("temperature", 0.2), response_format=call.get("format"), timeout=call.get("timeout", 5),
                request_label=call.get("label", ""), max_attempts=call.get("max_attempts"), protocol=call.get("protocol", ""),
                thinking=call.get("thinking", ""))
            return "" if content is None else content.strip() and content  # 不是字符串的，调用方一用就报错

        if call.get("scope"):
            return executor_context.scoped_request(call["scope"], call["identities"], request)
        if call.get("check_batch"):
            return executor_context.raise_if_batch_failed(call["items"])
        if "items" not in call:
            return request()

        @executor_context.translation_unit
        def translate(items):
            reply = json.loads(request())
            accepted = {item["item_id"]: reply.get(item["item_id"]) for item in items if item["item_id"] in reply}
            retry = [item for item in items if item["item_id"] not in reply]
            if retry:
                raise PartialBatchTranslationError(accepted, retry)
            return accepted

        return translate(call["items"])

    def control(self, it):
        from retainpdf_translation.core.terms import normalize_glossary_entries
        from retainpdf_translation.llm.shared import control_context as c

        context = c.build_translation_control_context(
            domain_guidance=it["domain"], rule_guidance=it["rule"], style_guidance=it["style"], extra_guidance=it["extra"], glossary_mode=it["mode"],
            glossary_entries=normalize_glossary_entries(it["glossary"]), term_base_entries=normalize_glossary_entries(it["term_base"]),
            engine_profile=c.resolve_engine_profile(base_url=it["base_url"]))
        item = it["item"]
        guidance = lambda it: [it.terms_guidance, it.merged_guidance, it.prompt_system_guidance]  # noqa: E731
        scoped = context.scoped_to_item(item)
        t = scoped.timeout_policy
        cached = lambda it: it._term_scope_cache.clear() or it  # noqa: E731  挑过的和没挑过的共用一份缓存，会拿到没挑过的结果
        return [guidance(context), guidance(scoped), guidance(context.scoped_to_batch([item, item])), cached(context).term_scope_summary_for_item(item),
                cached(scoped).term_scope_summary_for_item(item),
                [t.plain_text_seconds, t.batch_plain_text_seconds, t.formula_segment_seconds, t.long_plain_text_seconds, t.transport_tail_retry_seconds]]

    def menu(self, it):
        from retainpdf_translation.llm.shared import model_wire

        menu = model_wire.thinking_menu(protocol=it["protocol"], model=it["model"], base_url=it["base_url"])
        return menu and {"levels": [{"value": value, "fields": menu.candidates(value)} for value in menu.values()],
                         "by_setting": [value for _, value in menu.by_setting], "guessed": menu.guessed, "source": menu.source}

    def text(self, it):
        from retainpdf_translation.llm import result_payload
        from retainpdf_translation.llm.shared import response_parsing as r, structured_output as o, structured_parsers as p

        text, item = it["text"], it.get("item_id", "")
        fields = {"x": ("translated_text", "decision")}
        return [outcome(run) for run in (
            lambda: r.extract_json_text(text), lambda: r.extract_single_item_translation_text(text, item),
            lambda: r.unwrap_translation_shell(text, item), lambda: o.escape_latex_backslashes(text), lambda: o.parse_structured_json(text),
            lambda: p.parse_domain_context_response(text, preview_text="preview"), lambda: p.parse_continuation_review_response(text),
            lambda: p.parse_garbled_reconstruction_response(text), lambda: o.extract_string_fields(text, fields).get("x", ""),
            lambda: result_payload.result_entry(item, text), lambda: result_payload.text_preview(text, limit=30))]


# ---- 比 ----


def rows(path):
    return [json.loads(line) for line in path.read_text().splitlines()] if path.exists() else None


def clean(value):
    """时间、编号每次不同，抹平。"""
    if isinstance(value, str):
        return re.sub(r"<urllib3\.connection\.\w+ object at 0x\w+>: |object at 0x\w+", "", value)
    if isinstance(value, dict):
        gone = lambda key: key in ("ts", "at", "time", "created_at", "started_at", "until", "request_token", "http_pool_size_unused") or key.endswith("_at")  # noqa: E731
        zero = lambda key: "elapsed" in key  # noqa: E731
        return {key: "*" if gone(key) else 0 if zero(key) and isinstance(item, (int, float)) else clean(item) for key, item in value.items()}
    if isinstance(value, list):
        return [clean(item) for item in value]
    return value


def differences(a, b, where=""):
    if isinstance(a, dict) and isinstance(b, dict):
        if list(a) != list(b) and set(a) == set(b) and where.endswith("ok"):
            yield where, list(a), list(b)
        for key in dict.fromkeys([*a, *b]):
            yield from differences(a.get(key, "<没有>"), b.get(key, "<没有>"), f"{where}.{key}")
    elif isinstance(a, list) and isinstance(b, list):
        gone = ["<没有>"] * max(len(a), len(b))
        for index, (one, two) in enumerate(zip(a + gone[len(a):], b + gone[len(b):])):
            yield from differences(one, two, f"{where}[{index}]")
    elif a != b or isinstance(a, bool) != isinstance(b, bool):
        yield where, a, b


def known(where, a, b):
    """有意不一样的，见 `src` 里的说明。"""
    if isinstance(a, str) and isinstance(b, str):
        if where.endswith((".message", ".describe")) or ".says" in where:
            return "return character(s)" in a and "Invalid return character(s) in header value of" in b
    return False


class Rust:
    def __init__(self, port, output):
        env = {**os.environ, "OUTPUT_ROOT": output}
        self.process = subprocess.Popen([RUST, str(port)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, env=env, encoding="utf-8")

    def run(self, it):
        self.process.stdin.write(json.dumps(it) + "\n")
        self.process.stdin.flush()
        says = []
        while True:
            line = self.process.stdout.readline()
            if not line:
                raise SystemExit(f"Rust 程序退出了：{it.get('id') or it}")
            if line.startswith("\x01begin"):
                says = []
            elif line.startswith("\x01"):
                return json.loads(line[1:]), says
            else:
                says.append(line.rstrip("\n"))


def sampled(scenarios):
    """同名的场景太多的只挑一些；要真连网络的、解析回答的（另有用例）不要。"""
    most = {"ask": 110, "nocache": 4, "stream": 60, "bad-body": 30, "retry-after": 12, "control": 40, "text": 0, "domain": 0, "domain-shared": 0, "domain-empty": 0, "domain-error": 0}
    groups = {}
    for it in scenarios:
        if "$SELF" not in json.dumps(it) and "fuzz" not in it["id"] and not any("mode" in r and r["mode"] in ("drop", "cut") for r in it.get("replies", [])):
            groups.setdefault(it["id"].split("-", 1)[1], []).append(it)
    dice = random.Random(1)
    for name, group in groups.items():
        count = most.get(name, max(2, len(group) // 20) if name.startswith("error-") else max(5, len(group) // 10) if name.startswith("recover-") else len(group))
        keep = sorted(dice.sample(range(len(group)), min(count, len(group))))
        yield from (group[at] for at in keep)


def record(it, end, asked):
    """一行一个场景：回答只留用到的，补上状态行的说明；问法、回答、结果、发出去的请求和上一次一样的写成 null。"""
    once = lambda rows: [None if at and row == rows[at - 1] else row for at, row in enumerate(rows)]  # noqa: E731
    if it.get("op"):
        return [it, end["result"]]
    replies = [{"reason": Handler.responses.get(r.get("status", 200), ("",))[0], **r} for r in it.pop("replies")[: len(asked)]]
    result = end["result"]
    if "ok" in result:
        result["ok"].pop("summary", None)
        result["ok"]["results"] = once(result["ok"]["results"])
    it["calls"] = once(it["calls"])
    return [{**it, "replies": once(replies)}, {"result": result, "sent": once(asked)}]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", default="")
    parser.add_argument("--fuzz", type=int, default=100)
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--part", default="0/1", help="只跑第几份，例如 1/4；几份可以同时跑")
    parser.add_argument("--show", type=int, default=20)
    parser.add_argument("--jobs", type=Path)
    parser.add_argument("--extra", type=Path)
    parser.add_argument("--record", type=Path)
    args = parser.parse_args()
    for name in [name for name in os.environ if name.lower().endswith("_proxy") or name.startswith("RETAIN_")]:
        del os.environ[name]
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    server.scripts, server.seen, server.at = {}, {}, {}
    threading.Thread(target=server.serve_forever, daemon=True).start()
    port = server.server_address[1]

    sys.path.insert(0, str(Path(__file__).parent))
    import scenarios

    part, parts = map(int, args.part.split("/"))
    chosen = [it for it in scenarios.build(port, args) if args.only in it["id"]][part::parts]
    if args.record:
        chosen = list(sampled(chosen))
    lines = []
    failed, ignored = 0, 0
    with tempfile.TemporaryDirectory() as root:
        import retainpdf_translation.llm.domain_context  # noqa: F401
        from retainpdf_base import paths

        paths.DOMAIN_CONTEXT_CACHE_DIR = Path(root, "cache-p", "_domain_context_cache")
        python, rust = Python(port), None if args.record else Rust(port, str(Path(root, "cache-r")))
        for number, it in enumerate(chosen):
            whole = dict(it)
            server.scripts[it["id"]] = it.pop("replies", [])
            ends = []
            for side in "p" if args.record else "pr":
                folder = Path(root, side, str(number))
                folder.mkdir(parents=True)
                sent = json.loads(json.dumps({**it, "dir": str(folder)}).replace("$SELF", f"http://127.0.0.1:{port}/{side}-{it['id']}"))
                if side == "p":
                    with contextlib.redirect_stdout(io.StringIO()) as said:
                        result = json.loads(json.dumps(python.run(sent)))
                    says = said.getvalue().splitlines()
                else:
                    result, says = rust.run(sent)
                    says = "\n".join(says).splitlines()
                    if it.get("op") is None:
                        result = {"ok": result.get("ok")} if "ok" in result else result
                end = {"result": result, "says": [line for line in says if not line.startswith('{"')]}
                if it.get("op") is None:
                    end |= {"sent": server.seen.get((side, it["id"]), []), "ledger": rows(folder / "ledger.jsonl"),
                            "journal": rows(folder / "journal.jsonl"), "events": next((rows(p) for p in folder.glob("*events*")), None),
                            "files": {p.name: p.read_text() for p in sorted(folder.glob("translated/*"))}}
                ends.append(clean(json.loads(json.dumps(end).replace(f"/r-{it['id']}", f"/p-{it['id']}").replace(str(folder), "DIR"))))
                if "$SELF" in json.dumps(it):  # 地址里带着哪一边，请求键不会一样
                    for row in ends[-1]["journal"] or []:
                        row["request_key"] = "*"
            if args.record:
                line = json.dumps(record(whole, ends[0], server.seen.get(("p", it["id"]), [])), ensure_ascii=False)
                # 网络库自己的话、半个表情符号（写不成 UTF-8）的不留
                if not re.search("urllib3|HTTPConnection|[\ud800-\udfff]", line):
                    lines.append(line + "\n")
                continue
            found = list(differences(*ends))
            new = [it for it in found if not known(*it)]
            ignored += bool(found) and not new
            if new:
                failed += 1
                if failed <= args.show:
                    print(f"✗ {it['id']}")
                    for where, a, b in new[:6]:
                        a, b = str(a), str(b)
                        at = max(0, len(os.path.commonprefix([a, b])) - 40)
                        print(f"  {where} 第 {at} 字起\n    python {a[at:at + 300]!r}\n    rust   {b[at:at + 300]!r}")
        if args.record:
            args.record.write_text("".join(lines), encoding="utf-8")
            print(f"{len(lines)} 个场景，{args.record.stat().st_size} 字节")
            return 0
        rust.process.stdin.close()
    print(f"{len(chosen)} 个场景，{failed} 个不一样，{ignored} 个只有已知差别")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
