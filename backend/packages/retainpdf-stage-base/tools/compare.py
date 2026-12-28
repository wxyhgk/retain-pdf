"""逐个函数和 Python 版 retainpdf_base、structured_errors 对照，输出一个字节都不许差（时间换成 `<ts>` 再比）。

用法：PYTHONPATH=<仓库>/backend/base:<仓库>/backend/pipeline python tools/compare.py <compare_stage_base 可执行文件> [--count N] [--seed N]
      [--events <pipeline_events.jsonl>…] [--manifests <manifest.json>…]
输入是随机拼的，`--events` 把真实的事件照原样重发一遍，`--manifests` 读真实的 OCR 就绪清单。
"""
import argparse
import builtins
import contextlib
import contextvars
import io as stdio
import json
import os
import random
import re
import subprocess
import tempfile
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

ENV_DIR = tempfile.mkdtemp()
os.environ["RETAIN_PDF_ENV_DIR"] = ENV_DIR
os.environ["RETAIN_COMPARE_KEY"] = "  from env "

from retainpdf_base import contracts, credentials, events, io, local_env, ocr_stream, upstream, upstream_wait, usage_ledger  # noqa: E402
from retainpdf_pipeline.foundation.shared import structured_errors  # noqa: E402

TS = re.compile(r'("(?:ts|created_at)": ?")\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{6})?Z"')
BUILTIN = {name: getattr(builtins, name) for name in
           ("MemoryError", "ImportError", "ModuleNotFoundError", "FileNotFoundError", "PermissionError", "OSError")}


class Response:
    def __init__(self, spec):
        self.status_code, self.url, self.text = spec.get("status"), spec.get("url", ""), spec.get("body", "")

    def json(self):
        return json.loads(self.text)


def exception(spec):
    """按描述造一个 Python 异常。"""
    if not spec:
        return None
    base = BUILTIN.get(spec["kind"], OSError if spec.get("errno") or spec.get("winerror") else Exception)
    error = type(spec["kind"], (base,), {"__str__": lambda self: spec["message"]})()
    if issubclass(base, OSError):
        error.errno = spec.get("errno")
        if spec.get("winerror"):
            error.winerror = spec["winerror"]
        for name, path in zip(("filename", "filename2"), spec.get("files", [])):
            setattr(error, name, path)
    for name in ("retain_failure_code", "failure_stage", "failure_summary", "failure_suggestion", "failure_retryable",
                 "upstream_provider", "upstream_http_status", "upstream_code", "status_code", "provider_code"):
        if spec.get(name) is not None:
            setattr(error, name, spec[name])
    for name in ("response", "last_response"):
        if spec.get(name):
            setattr(error, name, Response(spec[name]))
    error.__cause__, error.__context__ = exception(spec.get("cause")), exception(spec.get("context"))
    if spec.get("upstream_error"):
        error.upstream_error = exception(spec["upstream_error"])
    return error


def report_failure(spec, stage, provider, vendor):
    structured_errors.set_ocr_vendor(vendor)
    structured_errors.traceback.format_exc = lambda: spec["trace"]
    err = stdio.StringIO()
    with contextlib.redirect_stderr(err):
        structured_errors.emit_structured_failure(exception(spec), default_stage=stage, provider=provider)
    return err.getvalue()[len(spec["trace"].strip()):].strip("\n")


def replay(directory, provider, calls):
    writer = events.PipelineEventWriter("job-1", Path(directory), Path(directory), provider=provider)
    out = stdio.StringIO()
    with contextlib.redirect_stdout(out), events.pipeline_event_writer_scope(writer):
        for call in calls:
            kind, call = call["call"], {key: value for key, value in call.items() if key != "call"}
            {
                "emit": events.emit_pipeline_event,
                "transition": events.emit_stage_transition,
                "progress": events.emit_stage_progress,
                "page": events.emit_render_page_progress,
                "compile": events.emit_render_compile_progress,
                "prepare": events.emit_render_prepare_progress,
                "reset": events.reset_render_page_progress,
                "artifact": lambda key, path, **rest: events.emit_artifact_published(artifact_key=key, path=Path(path), **rest),
                "begin": lambda user_stage, payload: upstream_wait.begin_upstream_wait(user_stage=user_stage, info=payload),
                "end": upstream_wait.end_upstream_wait,
            }[kind](**call)
    path = Path(directory) / contracts.PIPELINE_EVENTS_FILE_NAME
    return [path.read_text(encoding="utf-8") if path.exists() else "", out.getvalue().split("\n")[:-1]]


def save_json(path, value, layout, atomic):
    if atomic:
        io.save_json_atomic(path, value, compact=layout == -1, indent=layout, durable=False)
    else:
        io.save_json(Path(path), value, compact=layout == -1)
    return Path(path).read_text(encoding="utf-8")


def stream_state(directory):
    state = ocr_stream.read_ocr_stream(Path(directory))
    if state is None:
        return None
    tag = upstream.tag_upstream(RuntimeError(), provider=str((state.upstream or {}).get("provider") or ""),
                                http_status=(state.upstream or {}).get("http_status"), code=(state.upstream or {}).get("code"))
    info = {"provider": getattr(tag, "upstream_provider", None) or None, "http_status": getattr(tag, "upstream_http_status", None),
            "code": getattr(tag, "upstream_code", None)}
    return {"seq": state.seq, "ready_pages": sorted(state.ready_page_indices), "total_pages": state.total_pages, "done": state.done,
            "failed": state.failed, "error": state.error, "document": str(state.document_path),
            "upstream": None if state.upstream is None else info}


def usage_line(path, usage, model, base_url, protocol, label):
    os.environ.update({"RETAIN_USAGE_LEDGER": path, "RETAIN_USAGE_JOB_ID": "job-1"})
    usage_ledger.record_model_usage(usage, model=model, base_url=base_url, protocol=protocol, request_label=label)
    return Path(path).read_text(encoding="utf-8")


def wait_info(now, provider, status, seconds, attempt, most, code, source):
    return upstream_wait.build_wait_info(provider=provider, http_status=status, wait_s=seconds, attempt=attempt, max_attempts=most, code=code,
                                         wait_source=source, now=datetime(1970, 1, 1, tzinfo=timezone.utc) + timedelta(microseconds=now))


def get_secret(explicit, env_var, name):
    local_env.ENV_DIR = Path(ENV_DIR)
    return local_env.get_secret(explicit_value=explicit, env_var=env_var, env_file_name=name)


PYTHON = {
    "llm_vendor_for_url": upstream.llm_vendor_for_url,
    "vendor_for_base_url": upstream_wait.vendor_for_base_url,
    "provider_error_code": upstream.provider_error_code,
    "response_body_code": upstream.response_body_code,
    "error_code_from_body": upstream_wait.error_code_from_body,
    "upstream_info": lambda spec, provider: upstream.upstream_info(exception(spec), context_provider=provider),
    "usage_stage": usage_ledger.usage_stage,
    "usage_fields": usage_ledger.usage_fields,
    "usage_line": usage_line,
    "wait_info": wait_info,
    "secret": get_secret,
    "credential_ref": credentials.resolve_credential_ref,
    "report_failure": report_failure,
    "events": replay,
    "save_json": save_json,
    "read_ocr_stream": stream_state,
}

TOKENS = [token for name in dir(structured_errors) if name.endswith("_TOKENS") for token in getattr(structured_errors, name)]
SOURCE = Path(structured_errors.__file__).read_text(encoding="utf-8")
WORDS = TOKENS + re.findall(r'"([a-zA-Z@./_ -]{4,60})"', SOURCE) + [
    "[Errno 2] No such file or directory: '/tmp/a b.pdf'", "[Errno 2] No such file or directory: \"C:\\\\\\\\x\\\\\\\\" + "长" * 250 + "\"",
    "No such file or directory: '/x/site-packages/a/b.json'", "429 Client Error: Too Many Requests for url: https://api.deepseek.com/v1 | x",
    "404 Client Error: x for url: https://foo.example/v1", "503 Server Error: y for url: https://open.bigmodel.cn/a", "code=A0211", "error code: 12001",
    "logId=abc_123-x", "Code : AB-12", "response_body={\"error\": {\"code\": \"1113\", \"message\": \"余额\"}} tail", "response_body= {\"errorCode\": 7}",
    "response_body={bad", "host='api.x.com', port=443", "https://a-b.c.d:80/x", "http://", "WinError 206", "WinError 5]", "typst", "中文 说明", "\n", "\t",
    "İ", "ſ", "²", "DeepSeek", "normalized", "certificate expired", "doesn't match certificate", "MinerU_Upload", "Rate Limit",
]
HOSTS = ["api.openai.com", "API.DeepSeek.com", "x.dashscope.aliyuncs.com", "api.z.ai", "open.bigmodel.cn", "opencode.ai", "evilopencode.ai",
         "localhost", "127.0.0.1", "[::1]", "[::1", "::1]", "[1.2.3.4]", "[v1.a]", "[fe80::1%en0]", "[fe80::1%]", "[x]", "a[::1]", "[::1]b", "例子.com",
         "ⅷ.com", "a℀b.com", "ＡＰＩ.com", "", " ", "user:pw@api.anthropic.com", "u@[::1]:8", "İ.com", "api.openai.com.", "a%B.com"]
KINDS = list(BUILTIN) + ["RuntimeError", "ReadTimeout", "QuotaExhausted", "HTTPError", "PlaceholderInventoryError", "JSONDecodeError", "ValidationError"]
CODES = ["auth_failed", "upstream_model_unavailable", "upstream_quota_exhausted", "upstream_region_unsupported", "ocr_file_rejected", "ocr_provider_failed",
         "upstream_bad_request", "upstream_rate_limited", "upstream_timeout", "phone_layout_model_no_vision", "phone_layout_no_result",
         "phone_layout_interrupted", "other"]
STAGES = ["ocr", "ocr_processing", "translation", "render", "normalization", "translating", ""]
SCALARS = [None, True, False, 0, 1, -3, 1.5, 1e22, float("nan"), float("inf"), "", "0", " 0 ", "abc", " x ", "x" * 65, "12", [], {}, [1], {"a": 1}, 10**20]


class Inputs:
    def __init__(self, seed, directory):
        self.random, self.directory, self.files = random.Random(seed), directory, 0

    def maybe(self, chance, make):
        return make() if self.random.random() < chance else None

    def path(self, name=""):
        self.files += 1
        return str(Path(self.directory) / f"{self.files}{name}")

    def words(self, most=4):
        pick = self.random
        return pick.choice([" ", ": ", "", "\n"]).join(pick.choice(WORDS) for _ in range(pick.randint(0, most)))

    def body(self):
        pick = self.random
        body = pick.choice([
            {"error": {"code": pick.choice(SCALARS), "type": pick.choice(SCALARS), "message": pick.choice(SCALARS + ["说明 " * 60, "a  b\n c"]),
                       "details": pick.choice([None, 3, {"error_code": pick.choice(SCALARS)}])}, "message": pick.choice(SCALARS)},
            {"error": pick.choice(SCALARS), "code": pick.choice(SCALARS), "errorCode": pick.choice(SCALARS), "type": pick.choice(["error", 5, "t"])},
            {"error_code": pick.choice(SCALARS), "message": self.words(2)}, [1], "x", None])
        return body

    def response(self):
        pick = self.random
        return {"status": pick.choice([None, 0, 200, 400, 401, 402, 403, 404, 413, 422, 429, 500, 503, 529, 700]), "url": self.url(),
                "body": pick.choice(["", "{", json.dumps(self.body(), ensure_ascii=False)])}

    def url(self):
        # 坏掉的方括号地址在这里会让 Python 的归类自己崩掉，单独比（见 llm_vendor_for_url）。
        host = self.random.choice([host for host in HOSTS if "[" not in host and "]" not in host and host.isascii()])
        return self.random.choice([f"https://{host}/v1", host, f"HTTP://{host}:80", "", f"//{host}"])

    def error(self, depth=0):
        pick, maybe = self.random, self.maybe
        chance = 0.5 if depth == 0 else 0.2
        link = lambda: self.error(depth + 1)  # noqa: E731
        spec = {
            "kind": pick.choice(KINDS), "message": self.words(), "trace": self.words(6) + pick.choice(["\nE: x", " .", "\n  a\n"]),
            "errno": maybe(0.1, lambda: pick.choice([2, 13, 63, 28])), "winerror": maybe(0.1, lambda: pick.choice([206, 5, 32])),
            "files": pick.choice([[], ["/tmp/x"], ["C:\\" + "a" * 260], ["/venv/site-packages/a.json", "b"]]),
            "retain_failure_code": maybe(chance * 0.6, lambda: pick.choice(CODES)), "failure_stage": maybe(0.1, lambda: pick.choice(STAGES + [" render "])),
            "failure_summary": maybe(0.15, lambda: pick.choice(["说法", " ", " 说法二 "])), "failure_suggestion": maybe(0.15, lambda: "建议"),
            "failure_retryable": maybe(0.2, lambda: pick.random() < 0.5), "upstream_provider": maybe(0.2, lambda: pick.choice(["qwen", " zhipu ", " "])),
            "upstream_http_status": maybe(0.2, lambda: pick.choice([429, 99, 600, 400])), "upstream_code": maybe(0.2, lambda: pick.choice(["1113", "0", " x "])),
            "status_code": maybe(0.25, lambda: pick.choice([400, 401, 402, 429, 500, 0])), "provider_code": maybe(0.2, lambda: pick.choice(["A1", "0"])),
            "response": maybe(chance * 0.6, self.response), "last_response": maybe(0.1, self.response),
        }
        if depth < 3:
            for name in ("cause", "context", "upstream_error"):
                spec[name] = maybe(0.25, link)
        # 只有这几类在 Python 里才有文件名、errno。
        if spec["kind"] not in ("FileNotFoundError", "PermissionError", "OSError"):
            spec["errno"] = spec["winerror"] = None
        return {key: value for key, value in spec.items() if value is not None}

    def event(self):
        pick, maybe = self.random, self.maybe
        stage = lambda: pick.choice([" rendering ", "ocr_processing", "translating", "compile", "done", "finished", "custom", "", "page_policies"])  # noqa: E731
        number = lambda: pick.randint(-2, 9)  # noqa: E731
        payload = {key: value for key, value in {
            "user_stage": maybe(0.3, lambda: pick.choice(["translate", " render ", "ocr", 5, ""])), "substage": maybe(0.2, lambda: pick.choice(["s", 0, 3])),
            "progress_unit": maybe(0.2, lambda: pick.choice(["none", "page", " ", 7])), "extra": maybe(0.3, lambda: pick.choice(SCALARS)),
            "upstream_wait": maybe(0.05, lambda: "own")}.items() if value is not None}
        kind = pick.choice(["emit", "transition", "progress", "progress", "progress", "page", "page", "compile", "prepare", "reset", "artifact", "begin", "end"])
        user_stage = pick.choice(["translation", "translate", "render", "ocr", "x"])
        if kind == "reset":
            return {"call": kind}
        if kind == "end":
            return {"call": kind, "user_stage": user_stage}
        if kind == "begin":
            info = wait_info(1_798_448_645_000_000 + pick.randint(0, 10**9), pick.choice(["", "qwen"]), pick.choice([429, 529, 503, 500]),
                             pick.choice([0.5, 1.5, 2.5, 30, 0.0004]), 1, None, "", "")
            return {"call": kind, "user_stage": user_stage, "payload": info}
        if kind in ("page", "compile", "prepare"):
            return {"call": kind, "current": number(), "total": pick.choice([5, 5, 8]), "message": " 第几页 ", "payload": payload}
        if kind == "artifact":
            return {"call": kind, "key": "pdf", "path": pick.choice(["/tmp/a/../b", "x//y.pdf", "/etc/hosts"]), "stage": stage(), "message": pick.choice(["", "好了"]),
                    "payload": payload}
        event = {"call": kind, "stage": stage(), "message": pick.choice([" 消息 ", "", "a\nb"]), "substage": pick.choice(["", "", "render_prewarm", "sub "]),
                 "stage_detail": pick.choice(["", "细节 "]), "provider": pick.choice(["", " paddle"]), "provider_stage": pick.choice(["", "ps "]),
                 "progress_current": maybe(0.7, number), "progress_total": maybe(0.6, number), "retry_count": maybe(0.1, number),
                 "elapsed_ms": maybe(0.1, number), "payload": payload}
        if kind == "emit":
            event |= {"level": pick.choice(["", " warning ", "info"]), "event_type": pick.choice(["", "stage_progress", "job_terminal", "failure_classified", "x "])}
        return event

    def secret_file(self):
        pick = self.random
        name = f"{self.files}.env"
        self.files += 1
        lines = ["# 注释", "", "RETAIN_COMPARE_KEY = \"'a b'\" ", "RETAIN_COMPARE_KEY=", "bare", " =x", "OTHER=1", "RETAIN_COMPARE_KEY='\"q\"'", " bare two "]
        if pick.random() < 0.9:
            (Path(ENV_DIR) / name).write_bytes("\n".join(pick.choices(lines, k=pick.randint(0, 4))).encode() + pick.choice([b"", b"", b"", b"\xff"]))
        return name

    def manifest(self):
        pick = self.random
        directory = self.path()
        manifest = {
            "schema": pick.choice(["ocr_stream_v1"] * 5 + ["x"]), "seq": pick.choice([1, "3", None, "x", 2.7]), "ready_pages": pick.choice([0, 3, "2", None, []]),
            "ready_page_indices": pick.choice([None, [2, 0, 2], [True, -1, "1", 5], {}]), "total_pages": pick.choice([9, None, True, {"a": 1}]),
            "done": pick.choice(SCALARS), "failed": pick.choice(SCALARS), "error": pick.choice(SCALARS), "document": pick.choice([None, "", "a/b.json", "/abs"]),
            "upstream": pick.choice([None, 3, {}, {"provider": pick.choice(["glm_ocr", None, " a "]), "http_status": pick.choice(SCALARS[:8] + [429, "503", 429.9]),
                                                   "code": pick.choice(SCALARS)}])}
        for key in pick.sample(list(manifest), pick.randint(0, 3)):
            if key != "schema":
                del manifest[key]
        (Path(directory) / "stream").mkdir(parents=True)
        (Path(directory) / "stream" / "manifest.json").write_text(pick.choice(["", "{"] + [json.dumps(manifest)] * 20), encoding="utf-8")
        return directory

    def calls(self, count):
        pick = self.random
        for _ in range(count):
            host = pick.choice(HOSTS)
            url = pick.choice(["https://", "", " http://", "//", "x+y://", "1a://", "a_b://", "https:/", "ht\ttps://"]) + host + pick.choice(["", "/v1", ":443/x", "?q", "#f", "/[a"])
            yield ["llm_vendor_for_url", url]
            yield ["vendor_for_base_url", url]
            usage = pick.choice([None, 3, {"prompt_tokens": pick.choice(SCALARS), "completion_tokens": pick.choice(SCALARS),
                                           "prompt_cache_hit_tokens": pick.choice([None, 0, 3, True]), "prompt_cache_write_tokens": pick.choice([None, 4]),
                                           "prompt_tokens_details": pick.choice([None, [], {"cached_tokens": pick.choice(SCALARS)}]),
                                           "completion_tokens_details": pick.choice([None, {"reasoning_tokens": pick.choice(SCALARS)}])}])
            label = pick.choice([prefix for prefix, _ in usage_ledger._STAGE_PREFIXES] + ["refine-", "refine- 编辑 x", "Refine-Editor page 3", "", "  ", "x"])
            label = pick.choice(["", " "]) + pick.choice([label, label.upper()]) + pick.choice(["", " 3", "x"])
            yield ["usage_stage", label]
            yield ["usage_fields", usage]
            body = self.body()
            yield ["provider_error_code", body]
            text = json.dumps(body, ensure_ascii=False)
            yield ["error_code_from_body", pick.choice([text, text[:-1], ""])]
            yield ["response_body_code", pick.choice(["", "x "]) + "response_body=" + pick.choice(["", " ", "\n"]) + text + pick.choice(["", " tail", "}"])]
            yield ["upstream_info", self.error(), pick.choice(["", "glm_ocr", " paddle "])]
            for _ in range(5):
                yield ["report_failure", self.error(), pick.choice(STAGES), pick.choice(["ocr", "translation", "rendering", "", " mineru "]), pick.choice(["", " GLM_OCR ", "paddle"])]
            yield ["wait_info", pick.randint(0, 4 * 10**15), pick.choice(["", "qwen"]), pick.choice([429, 503, 529, 500]),
                   pick.choice([0, -1.0, 0.0005, 2.0004999, pick.random() * 100, 3e11, 2.6e11, 1e13, float("nan"), float("inf")]),
                   pick.choice([None, 2]), pick.choice([None, 5]), pick.choice(["", "1302"]), pick.choice(["", "retry_after"])]
            yield ["credential_ref", pick.choice(["", " ", "env:", "env: ", "env:RETAIN_COMPARE_KEY", " env: RETAIN_COMPARE_KEY ", "env:RETAIN_NONE", "file:x", " x "])]
            if pick.random() < 0.1:
                yield ["secret", pick.choice(["", " ", " given "]), "RETAIN_COMPARE_KEY", self.secret_file()]
                yield ["read_ocr_stream", self.manifest()]
                yield ["usage_line", self.path("/usage.jsonl"), usage, " 模型 ", url, "openai", label]
                atomic = pick.random() < 0.5
                yield ["save_json", self.path("/a.json"), {"错": pick.choice(SCALARS), "嵌套": self.error()}, pick.choice([-1, 2, None, 4]) if atomic else pick.choice([-1, 2]), atomic]
                directory = self.path()
                old = pick.choice([None, b"", b'{"a": 1}\n\n{"b"', b'{"a": 1}\n{"b": 2}\n', b"half"])
                yield ["events", directory, pick.choice(["", " mineru "]), [self.event() for _ in range(pick.randint(1, 25))], old]


def recorded(path):
    """真实的事件文件 → 重发一遍的调用。"""
    keys = ("level", "stage", "substage", "event_type", "message", "stage_detail", "provider", "provider_stage", "progress_current", "progress_total",
            "retry_count", "elapsed_ms", "payload")
    records = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    return [{"call": "emit", **{key: record.get(key) if key.startswith(("progress", "retry", "elapsed")) else record.get(key) or type(record.get(key) or "")()
                                for key in keys if key != "payload"}, "payload": record.get("payload") or {}} for record in records]


def python(call):
    name, *args = call
    if name == "events":
        prepare(args)
        args = args[:3]
    try:
        value = contextvars.Context().run(PYTHON[name], *args)
    except RecursionError:
        raise
    except Exception as error:  # noqa: BLE001
        return {"raise": [type(error).__name__, str(error)]}
    return {"ok": value}


def prepare(args):
    if len(args) > 3 and args[3] is not None:
        Path(args[0]).mkdir(parents=True, exist_ok=True)
        (Path(args[0]) / contracts.PIPELINE_EVENTS_FILE_NAME).write_bytes(args[3])


def clean(call):
    """写文件的函数两边各跑一遍，中间把目录清空。"""
    name, *args = call
    if name in ("events", "usage_line", "save_json"):
        target = Path(args[0]) if name == "events" else Path(args[0]).parent
        for path in target.glob("*"):
            path.unlink()
        if name == "events":
            prepare(args)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("program")
    parser.add_argument("--count", type=int, default=2000)
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--events", nargs="*", type=Path, default=[])
    parser.add_argument("--manifests", nargs="*", type=Path, default=[])
    options = parser.parse_args()
    with tempfile.TemporaryDirectory() as directory:
        inputs = Inputs(options.seed, os.path.realpath(directory))
        calls = list(inputs.calls(options.count))
        calls += [["events", inputs.path(), "", recorded(path), None] for path in options.events]
        calls += [["read_ocr_stream", str(path.parent.parent)] for path in options.manifests]
        expected = [python(call) for call in calls]
        for call in calls:
            clean(call)
        lines = "".join(json.dumps(call[:4] if call[0] == "events" else call) + "\n" for call in calls)
        found = subprocess.run([options.program], input=lines, capture_output=True, text=True, check=True).stdout.splitlines()
    total, raised, different = Counter(), Counter(), Counter()
    for call, want, got in zip(calls, expected, found, strict=True):
        name = call[0]
        total[name] += 1
        raised[name] += "raise" in want
        want = json.loads(json.dumps(want))
        # 时间在字符串里，套了一层 JSON。
        want, got = (TS.sub(r'\1<ts>"', repr(value)) for value in (want, json.loads(got)))
        if want != got:
            different[name] += 1
            if different[name] <= 3:
                print(f"--- {name} {json.dumps(call[1:], ensure_ascii=False, default=str)[:700]}\n  python {want[:1500]}\n  rust   {got[:1500]}")
    for name, count in total.items():
        print(f"{name:22}{count:9} calls {raised[name]:7} raised {different[name]:7} different")


if __name__ == "__main__":
    main()
