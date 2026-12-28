"""`compare.py` 的场景：写好的、随机拼的、从真实任务和现有测试里取的。`$SELF` 是直接连假服务的地址（不改道，用来试断线、超时）。"""
from __future__ import annotations

import base64
import json
import random

CAPABILITY = "ab" * 32
MODELS = [
    ("deepseek-flash", "https://api.deepseek.com/v1", ""), ("deepseek-v4-pro", " https://API.deepseek.com/v1/chat/completions/ ", "openai"),
    ("gpt-5.5", "https://api.openai.com/v1", "openai"), ("gpt-5.5", "https://api.openai.com/v1", "openai_responses"),
    ("claude-haiku-5-5", "https://api.anthropic.com", "anthropic"), ("claude-sonnet-4-5", "https://api.anthropic.com/v1/", "anthropic"),
    ("glm-5.3-flash", "https://open.bigmodel.cn/api/paas/v4", ""), ("glm-5.3", "https://open.bigmodel.cn/api/anthropic", "anthropic"),
    ("qwen3.8-flash", "https://dashscope.aliyuncs.com/compatible-mode/v1", ""), ("glm-5", "https://api.z.ai/api/paas/v4", ""),
    ("kimi-k3", "https://opencode.ai/zen/v1", ""), ("claude-haiku-5-5", "https://openrouter.ai/api/v1", "openai"),
    ("local-model", "http://192.168.1.9:8000", ""), ("gpt-5.5", "https://relay.example.com/v1/responses", "openai_responses"),
]
THINKING = ["", "auto", "off", "low", "medium", "high", "max", "nonsense"]
SCHEMA = {"type": "json_schema", "json_schema": {"name": "reply", "strict": True, "schema": {
    "type": "object", "properties": {"translated_text": {"type": "string"}, "decision": {"type": ["string", "null"]}}, "required": ["translated_text"]}}}
FORMATS = [None, None, {"type": "json_object"}, SCHEMA]
PNG = "data:image/png;base64,iVBORw0KGgo="
MESSAGES = [
    [{"role": "system", "content": "翻译成中文"}, {"role": "user", "content": "The Vue’s “effect” is $\\beta$\n\t😀"}],
    [{"role": "system", "content": "一"}, {"role": "system", "content": "二"}, {"role": "user", "content": "hi"}, {"role": "assistant", "content": "你好"}, {"role": "user", "content": ""}],
    [{"role": "user", "content": [{"type": "text", "text": "看图"}, {"type": "image_url", "image_url": {"url": PNG}}]}],
    [{"role": "user", "content": "only user"}],
]
USAGE = {"prompt_tokens": 100, "completion_tokens": 20, "total_tokens": 120, "prompt_tokens_details": {"cached_tokens": 64}, "prompt_cache_hit_tokens": 64}


def ok(protocol, text="译文", stop=None, usage=None):
    if protocol == "anthropic":
        return {"content": [{"type": "thinking", "thinking": "嗯"}, {"type": "text", "text": text}], "stop_reason": stop or "end_turn",
                "usage": usage or {"input_tokens": 9, "output_tokens": 3, "cache_read_input_tokens": 5, "cache_creation_input_tokens": 7}}
    if protocol == "openai_responses":
        return {"status": stop or "completed", "incomplete_details": {"reason": "max_output_tokens"} if stop else None,
                "output": [{"type": "reasoning"}, {"type": "message", "content": [{"type": "output_text", "text": text}]}],
                "usage": usage or {"input_tokens": 9, "output_tokens": 3, "input_tokens_details": {"cached_tokens": 4}}}
    return {"choices": [{"message": {"role": "assistant", "content": text}, "finish_reason": stop or "stop"}], "usage": usage or USAGE}


def reply(body, status=200, **more):
    return {"status": status, "body": body if isinstance(body, (str, list)) else json.dumps(body, ensure_ascii=False), **more}


def sse(chunks, content_type="text/event-stream; charset=utf-8", cut=7, end="\n\n", **more):
    data = "".join((c if isinstance(c, str) else "data: " + json.dumps(c, ensure_ascii=False)) + end for c in chunks).encode()
    parts = ["b64:" + base64.b64encode(data[at:at + cut]).decode() for at in range(0, len(data), cut)]
    return {"headers": [["Content-Type", content_type]] if content_type else [], "body": parts, "mode": "chunked", **more}


def delta(text=None, finish=None, **more):
    return {"choices": [{"index": 0, "delta": {"content": text} if text is not None else {}, "finish_reason": finish}], **more}


def error(message, code=None, kind=None, **more):
    return {"error": {"message": message, "type": kind, "code": code, **more}}


ERRORS = [
    (400, error("Invalid parameter: response_format json_schema is not supported", "invalid_request_error")),
    (400, error("temperature is not supported with this model")), (400, error("Unknown parameter: 'thinking'")),
    (400, error("reasoning_effort: unsupported value")), (400, error("bad things")), (400, "not json"), (400, ""),
    (400, error("This model's maximum context length is 8192 tokens", "context_length_exceeded")), (413, error("too big", kind="request_too_large")),
    (400, {"type": "error", "error": {"type": "invalid_request_error", "message": "Your credit balance is too low"}}),
    (400, {"error": {"code": "1301", "message": "系统检测到输入或生成内容可能包含不安全或敏感内容"}}), (400, {"error": {"code": 1261, "message": "Prompt 超长"}}),
    (400, {"code": "DataInspectionFailed", "message": "Output data may contain inappropriate content."}), (400, {"code": "Arrearage", "message": "overdue"}),
    (400, {"error": {"code": "1211", "message": "模型不存在"}}), (401, error("Incorrect API key", "invalid_api_key")), (402, error("Insufficient Balance")),
    (403, error("no", "unsupported_country_region_territory")), (403, {"error": {"code": 1311, "message": "套餐"}}), (403, "<html>forbidden</html>"),
    (404, error("The model does not exist", "model_not_found")), (404, "nope"), (408, "slow"), (409, "conflict"), (422, error("unprocessable")),
    (429, error("Rate limit", "rate_limit_exceeded")), (429, error("You exceeded your current quota", "insufficient_quota")),
    (429, {"error": {"code": "1302", "message": "并发"}}), (429, {"error": {"code": "1113", "message": "欠费"}}),
    (429, {"type": "error", "error": {"type": "rate_limit_error", "message": "x", "details": {"error_code": "enforced_spend_limit_reached"}}}),
    (429, error("Policy budget exceeded")), (429, ""), (500, error("server error")), (500, "x" * 1000 + "  中文\n\n 空白"), (502, "bad"), (503, error("busy", 0)),
    (504, ""), (529, {"type": "error", "error": {"type": "overloaded_error", "message": "Overloaded"}}), (501, "not implemented"), (520, "cloudflare"),
]
ODD = [
    {}, {"choices": []}, {"choices": None}, {"choices": [{}]}, {"choices": [{"message": {}}]}, {"choices": [{"message": {"content": None}}]},
    {"choices": [{"message": None}]}, {"choices": "x"}, {"choices": ["x"]}, {"choices": [{"message": {"content": [{"type": "text", "text": "a"}]}}]}, {"choices": {}},
    {"choices": [{"message": {"content": ""}, "finish_reason": "content_filter"}]}, {"choices": [{"finish_reason": "content_filter"}]},
    {"choices": [{"message": {"content": "半截"}, "finish_reason": "length"}], "usage": USAGE}, {"choices": [{"message": {"content": "x"}, "finish_reason": "insufficient_system_resource"}]},
    {"error": {"message": "200 里的错误"}}, [], None, 3, "x", {"content": []}, {"content": None}, {"content": "x"}, {"content": [{"type": "text"}]},
    {"content": [{"type": "text", "text": "半"}], "stop_reason": "max_tokens"}, {"content": [], "stop_reason": "refusal"}, {"content": [None]},
    {"output": []}, {"output": None}, {"output": "x"}, {"output": [{"type": "message", "content": None}]}, {"output_text": "直接给"}, {"status": "failed", "error": {"message": "坏", "code": "server_error"}},
    {"status": "incomplete"}, {"status": "incomplete", "incomplete_details": {"reason": "content_filter"}, "output": []},
    {"output": [{"type": "message", "content": [{"type": "refusal", "refusal": "不行"}]}]}, {"usage": "x", "choices": [{"message": {"content": "好"}}]},
    {"usage": {"prompt_tokens": "12", "completion_tokens": -1}, "choices": [{"message": {"content": "好"}}]}, {"usage": {"input_tokens": None}, "content": [{"type": "text", "text": "好"}]},
]
STREAMS = [
    [delta("你"), delta("好"), delta(None, "stop"), {"choices": [], "usage": USAGE}, "data: [DONE]"], [": ping", "event: x", delta("a\u0085b\u2028c"), "data:[DONE]"],
    [delta("半截"), delta(None, "length"), "data: [DONE]"], [delta(""), "data: [DONE]"], ["data: {bad json"], ["data: [1]"], [delta("x"), 'data: {"choices": {}}'],
    [{"choices": [{"message": {"content": "整段"}}]}], [{"choices": [{"delta": None}]}], [delta("x", "content_filter")], [], [delta(3), delta("后")], ["data: null"],
]


def call(model, protocol="", label="book: batch 1/2 item p1-b1 req#1", **more):
    name, url, own = model
    return {"messages": MESSAGES[0], "api_key": "test-key", "model": name, "base_url": url, "label": label, "protocol": protocol or own, **more}


def diagnostics(model, family="custom"):
    return {"model": model[0], "base_url": model[1], "family": family, "workers": 4}


def build(port, args):
    out = []

    def add(name, calls, replies, **more):
        out.append({"id": f"{len(out)}-{name}", "calls": calls if isinstance(calls, list) else [calls], "replies": replies, **more})

    # 各家、各种思考强度、各种形状：看发出去的
    for model in MODELS:
        for thinking in THINKING:
            for at, format in enumerate(FORMATS[1:]):
                add("ask", call(model, thinking=thinking, format=format, messages=MESSAGES[at]), [reply(ok(model[2]))], diagnostics=diagnostics(model))
        add("images", call(model, messages=MESSAGES[2], label=""), [reply(ok(model[2]))])
        add("nocache", call(model), [reply(ok(model[2]))], env={"RETAIN_TRANSLATION_PROMPT_CACHE": "Off "})
        # 每个报错连着来四次，再问一次：退避、换字段、记住、不再发
        for status, body in ERRORS:
            calls = [call(model, format=SCHEMA, thinking="low"), call(model, format=SCHEMA, thinking="low")]
            add(f"error-{status}", calls, [reply(body, status)] * 12, diagnostics=diagnostics(model))
            add(f"recover-{status}", calls, [reply(body, status), reply(ok(model[2])), reply(ok(model[2]))], diagnostics=diagnostics(model), env={"RETAIN_TRANSLATION_TRANSPORT_RECOVERY_SECONDS": "0"})
        for value in ["7", " 3 ", "0", "1.5", "Wed, 21 Oct 2027 07:28:00 GMT", "250"]:
            head = [["Content-Type", "application/json"], ["Retry-After", value], ["retry-after-ms", "3"]]
            add("retry-after", call(model, max_attempts=5), [reply(error("Rate limit"), 429, headers=head)] * 4 + [reply(ok(model[2]))], diagnostics=diagnostics(model))
    for protocol, model in [("openai", MODELS[2]), ("openai_responses", MODELS[3]), ("anthropic", MODELS[5])]:
        for body in ODD:
            add("odd", call(model), [reply(body)], diagnostics=diagnostics(model))
        for body in ["", "{", "\ufeff" + json.dumps(ok(protocol)), "<html>", '{"choices": [{"message": {"content": "a\\ud83d"}}]}', "NaN", ["b64:" + base64.b64encode(b"\xff\xfe{}").decode()]]:
            for kind in ["application/json", "application/json; charset=latin-1", "text/plain", "application/octet-stream", ""]:
                add("bad-body", call(model), [reply(body, headers=[["Content-Type", kind]] if kind else [])], diagnostics=diagnostics(model))
        for stop in ["length", "max_tokens", "incomplete", "refusal", "model_context_window_exceeded", "pause_turn"]:
            add("stop", call(model), [reply(ok(protocol, "半截", stop))], diagnostics=diagnostics(model))
        add("drop", call((model[0], "$SELF/v1", protocol)), [{"mode": "drop"}] * 5, diagnostics=diagnostics(model))
        add("drop-once", call((model[0], "$SELF/v1", protocol)), [{"mode": "drop"}, reply(ok(protocol))], diagnostics=diagnostics(model))
        add("cut", call((model[0], "$SELF/v1", protocol)), [reply([json.dumps(ok(protocol))[:9]], mode="cut")] * 5, diagnostics=diagnostics(model))
        add("timeout", call((model[0], "$SELF/v1", protocol), timeout=1), [reply(ok(protocol), delay=1.6), reply(ok(protocol))], diagnostics=diagnostics(model))
    on = {"PDF_TRANSLATOR_DEEPSEEK_STREAM": "true"}
    for model in MODELS[:4]:
        for chunks in STREAMS:
            for kind in ["text/event-stream; charset=utf-8", "text/event-stream", "application/json", ""]:
                for cut, end in [(1, "\n\n"), (7, "\r\n\r\n"), (999, "\r")]:
                    add("stream", call(model), [sse(chunks, kind, cut, end)], env=on, diagnostics=diagnostics(model))
        add("stream-error", call(model), [reply(error("x"), 503), sse(STREAMS[0])], env=on, diagnostics=diagnostics(model))
        add("stream-cut", call((model[0], "$SELF/v1", "")), [sse(STREAMS[0][:1], mode="cut")] * 5, env=on, diagnostics=diagnostics(model))
        add("stream-error-cut", call((model[0], "$SELF/v1", "")), [sse(["x"], mode="cut", status=500)] * 5, env=on, diagnostics=diagnostics(model))
    for url in ["http://127.0.0.1:1/v1", "http://nowhere.invalid/v1", "localhost:8000/v1", "relay.example.com/v1", "ftp://x.example/v1", "http:///v1", "https://", "   "]:
        add("bad-url", call(("m", url, "")), [], diagnostics=diagnostics(("m", url)))
    for key in ["", "  spaced  ", "中文key", "a中b文c", "k\nX-Evil: 1", "é"]:
        for model in [MODELS[2], MODELS[4], MODELS[10]]:
            add("key", call(model, api_key=key), [reply(ok(model[2]))], diagnostics=diagnostics(model))
    a, b = MODELS[2], MODELS[8]
    as_dict = lambda m, **more: {"base_url": m[1], "model": m[0], "protocol": m[2], **more}  # noqa: E731
    for two in [as_dict(b, thinking="high"), as_dict(a, thinking="max"), {"model": "other"}, {}]:
        calls = [{**call(m), "protocol": ""} for m in (a, b, ("other", a[1], ""))]
        add("connections", calls, [reply(ok(""))] * 3, translator=as_dict(a, thinking="low"), reviewer=two)
    for value in ["0", "x", "2", "9"]:
        env = {"RETAIN_TRANSLATION_TRANSPORT_RECOVERY_ATTEMPTS": value, "RETAIN_TRANSLATION_TRANSPORT_RECOVERY_SECONDS": value, "RETAIN_TRANSLATION_HTTP_POOL_MAX": value, "RETAIN_TRANSLATION_HTTP_POOL_PER_THREAD": value}
        add("settings", call(a, max_attempts=1), [reply("busy", 503)] * 12, env=env, diagnostics=diagnostics(a))
    keys = ["insufficient_quota", "invalid_api_key"]
    add("two-models", [call(a), call(("other", a[1], "")), call(a)], [reply(error("x", "model_not_found"), 404), reply(ok(""))], diagnostics=diagnostics(a))
    add("two-keys", [call(a), call(a, api_key="two"), call(a)], [reply(error("x", keys[1]), 401), reply(ok(""))], diagnostics=diagnostics(a))

    names = ["gpt-5", "gpt-5.5", "o3-mini", "o4", "gpt-4o", "claude-opus-5-5", "claude-opus-4-8", "claude-sonnet-4-6", "claude-fable-5-2", "qwen3-32b", "Qwen3.8-27B", "qwen3-coder-plus",
             "qwen3.8-max", "qwen-plus", "deepseek-reasoner", "glm-4.5", "some-model", "openai/gpt-5.5", " Qwen3.8-Flash "]
    hosts = {(url, protocol) for _, url, protocol in MODELS}
    for name, url, protocol in dict.fromkeys([*MODELS, *((name, url, protocol) for url, protocol in sorted(hosts) for name in names)]):
        out.append({"id": f"{len(out)}-menu", "op": "menu", "protocol": protocol or "openai", "model": name, "base_url": url.strip()})
    domain(add)
    executor(add)
    texts(out, args)
    fuzz(add, random.Random(args.seed), args)
    if args.extra:
        for line in args.extra.read_text().splitlines():
            it = json.loads(line)
            if it[0] == "text":
                out.append({"id": f"{len(out)}-extra-text", "op": "text", "text": it[1], "item_id": it[2]})
            else:
                _, status, headers, url, body = it
                host = url if url.startswith("http") else "https://api.openai.com/v1/chat/completions"
                base = host.split("/chat/completions")[0].split("/v1/messages")[0].split("/responses")[0]
                if status and 200 <= status < 600:
                    add("extra-reply", call(("some-model", base, "anthropic" if "messages" in host else "")), [reply(body, status, headers=headers)] * 6, diagnostics=diagnostics(("some-model", base)))
    return out


def domain(add):
    model = MODELS[0]
    ask = {"api_key": "k", "model": model[0], "base_url": model[1]}
    good = {"domain": "物理", "summary": "讲 $\\beta$ 衰变", "translation_guidance": "用 \\alpha\n- 条目"}
    replies = [json.dumps(good, ensure_ascii=False), "```json\n" + json.dumps(good) + "\n```", '{"domain": "数学", "summary": "用 $\\frac{a}{b}$"}', "domain: 化学\nsummary: 说明", "什么也不是", "", "{}", '{"DOMAIN": null, "guidance": 3}']
    for at, text in enumerate(replies):
        preview = f"[Page 1]\nThe {at} beta decay  "
        add("domain", [{**ask, "domain": preview}, {**ask, "domain": preview}], [reply(ok("", text))] * 2, diagnostics=diagnostics(model))
        add("domain-shared", {**ask, "domain": preview}, [reply(ok("", text))])
    add("domain-empty", {**ask, "domain": ""}, [])
    add("domain-error", {**ask, "domain": "will fail"}, [reply("busy", 503)] * 6)


def executor(add):
    env = {"RETAIN_TRANSLATION_TRANSPORT": "rust", "RETAIN_MODEL_CONNECTION_FINGERPRINT": "ab" * 32, "RETAIN_MODEL_EXECUTOR_URL": "http://127.0.0.2:9", "RETAIN_MODEL_JOB_ID": "job-1",
           "RETAIN_MODEL_CAPABILITY": CAPABILITY, "RETAIN_MODEL_WAIT_SECONDS": "2"}
    model = MODELS[0]
    done = lambda text: {"body": {"operation_id": "$OP", "unit_id": "$UNIT", "status": "succeeded", "result": {"content": text}}, "mode": "receipt"}  # noqa: E731
    state = lambda status, **more: {"body": {"operation_id": "$OP", "unit_id": "$UNIT", "status": status, **more}, "mode": "receipt"}  # noqa: E731
    items = [{"item_id": "p1-b1"}, {"item_id": "p1-b2", "translation_unit_member_ids": ["x", "", None, "p1-b1"]}]
    one = call(model, scope="domain", identities=["document-preview"], format=SCHEMA)
    batch = {**call(model), "items": items}
    check = {"check_batch": True, "items": [{"item_id": "p9"}]}
    good = json.dumps({"p1-b1": "一", "p1-b2": "二"})
    part = json.dumps({"p1-b1": "一"})
    wait = {"provider": "zhipu", "http_status": 429, "retry_after_s": 3, "attempt": 1, "max_attempts": 5, "code": "1302", "wait_source": "retry_after"}
    add("exec-ok", [one, one], [done("好"), done("好")], env=env)
    add("exec-poll", one, [state("queued"), state("running", upstream_wait=wait), state("running", upstream_wait=wait), state("running"), done("好")], env=env)
    add("exec-wait-odd", one, [state("running", upstream_wait={"attempt": 2}), state("running", upstream_wait={"http_status": "x"}), done("好")], env=env)
    add("exec-deadline", [one, one], [state("running")] * 40, env=env)
    add("exec-batch", [batch, check], [done(good)], env=env)
    add("exec-batch-part", [batch, check], [done(part), done(json.dumps({"p1-b2": "二"}))], env=env)
    add("exec-batch-part-twice", [batch, check, {**check, "items": items}], [done(part), done(part)], env=env)
    add("exec-batch-bad", [batch, check, batch], [done("不是 JSON"), done("还不是")], env=env)
    add("exec-batch-repaired", batch, [done("不是 JSON"), done(good)], env=env)
    add("exec-no-id", {**batch, "items": [{}]}, [], env=env)
    add("exec-no-scope", [call(model), one], [], env=env)
    for messages in [MESSAGES[2], [{"role": "system", "content": MESSAGES[2][0]["content"]}], [{"role": "user", "content": MESSAGES[2][0]["content"] * 5}], [{"role": "user", "content": [{"type": "image_url", "image_url": {"url": "https://x/y.png"}}]}]]:
        add("exec-images", {**one, "messages": messages}, [done("好")], env=env)
    failures = ["content_rejected", "output_incomplete", "request_too_long", "quota_exhausted", "payment_required", "authentication_failed", "model_unavailable", "region_unsupported", "something", ""]
    results = [None, {"upstream_status": 429, "upstream_code": "1113", "upstream_provider": "zhipu", "finish_reason": "length"}, {"upstream_status": 422, "finish_reason": "content_filter"}, {"upstream_status": "x", "upstream_code": 5}]
    for code in failures:
        for result in results:
            add("exec-failed", [one, one], [state("failed", error_code=code, result=result)], env=env)
    for status in ["cancelled", "ambiguous", "odd", None]:
        for result in results:
            add("exec-state", one, [state(status, result=result)], env=env)
    add("exec-empty", one, [done("  ")], env=env)
    add("exec-identity", one, [{"body": {"operation_id": "x", "unit_id": "$UNIT", "status": "succeeded"}, "mode": "receipt"}], env=env)
    for it in [reply("no", 401), reply("no", 403), reply("no", 409), reply("no", 500), reply("nope"), reply([]), {"mode": "drop"}]:
        add("exec-http", [one, one], [it], env=env)
    for name, value in [("URL", "http://example.com"), ("URL", "https://127.0.0.1:9"), ("URL", "http://u@127.0.0.1"), ("URL", "http://127.0.0.1:99999"), ("URL", "http://[::1]:9/"), ("URL", "http://localhost:9"),
                        ("URL", "http://127.0.0.1/x"), ("CAP", "xyz"), ("CAP", CAPABILITY.upper()), ("WAIT", "0"), ("WAIT", "nan"), ("WAIT", "x"), ("JOB", "a/b"), ("JOB", "")]:
        full = {"URL": "RETAIN_MODEL_EXECUTOR_URL", "CAP": "RETAIN_MODEL_CAPABILITY", "WAIT": "RETAIN_MODEL_WAIT_SECONDS", "JOB": "RETAIN_MODEL_JOB_ID"}[name]
        add("exec-config", [], [], env={**env, full: value})


SHELLS = [
    '{"translated_text": %s}', '```json\n{"translated_text": %s, "decision": "keep"}\n```', '{"translations": [{"item_id": "p1", "translated_text": %s}]}', '"translations": [{"item_id": "p2", "translated_text": %s}]',
    '{“translated_text”：%s}', "translated_text: %s", '前言 {translated_text: %s,} 后话', '{"decisions": [{"pair_id": %s, "decision": "JOIN"}, {"pair_id": "b"}, 3]}', "{'translated_text': %s}",
    '{"domain": %s, "summary": "s"', '<<<ITEM item_id=p1 decision=translate>>>\n%s\n<<<END>>>', '<<<ITEM item_id=p2>>> %s <<<END>>><<<ITEM item_id=p3>>>x<<<END>>>', "%s", '{"translated_text": %s,}\x07', '[%s]', '{"translations": {}, "x": %s}',
]
TEXTS = ["译文", "Vue’s “效应”：$\\beta$", "a\\alpha \\{x\\} \\u4e2d \\ux \\n- 条\\nthe", "换\n行", '引"号', "", "  空  ", "{\"translated_text\": \"里层\"}", "keep_origin", "\\", "x" * 60, "\\\\frac", "tab\there"]


def texts(out, args):
    values = list(TEXTS)
    if args.jobs:
        values += [text for _, text in job_items(args.jobs, 400)]
    rng = random.Random(args.seed)
    for at, text in enumerate(values):
        for shell in SHELLS if at < len(TEXTS) else rng.sample(SHELLS, 3):
            quoted = json.dumps(text, ensure_ascii=False)
            for inner in {quoted, f'"{text}"', text} if at < len(TEXTS) else {rng.choice([quoted, f'"{text}"', text])}:
                whole = shell.replace("%s", inner)
                out.append({"id": f"{len(out)}-text", "op": "text", "text": whole, "item_id": "p1"})
                if at >= len(TEXTS) or args.fuzz:
                    out.append({"id": f"{len(out)}-text-damaged", "op": "text", "text": damage(whole, rng), "item_id": rng.choice(["p1", "", "Keep", "no-translate"])})
    entries = [{"source": "beta decay", "target": "β 衰变", "level": "preferred", "note": "物理\n说明"}, {"source": "Vue", "target": "Vue", "level": "preserve"}, {"source": "cat", "target": "猫"}, {"source": "", "target": "x"}]
    for mode in ["matched", "ALL ", "off", "?", ""]:
        for item in [{"source_text": "beta decay of a cat"}, {"protected_source_text": "Vue <t1/>", "source_text": "cat"}, {}, {"source_text": "nothing"}]:
            for glossary, base in [(entries, []), ([], entries), (entries[:1], entries[1:]), ([], [])]:
                out.append({"id": f"{len(out)}-control", "op": "control", "mode": mode, "item": item, "glossary": glossary, "term_base": base, "domain": " 领域 ", "rule": "", "style": "风格\n", "extra": "补充",
                            "base_url": "https://api.deepseek.com/v1" if mode else "https://x"})


def damage(text, rng):
    chars = list(text)
    for _ in range(rng.randint(1, 3)):
        if not chars:
            break
        at = rng.randrange(len(chars))
        kind = rng.randrange(4)
        if kind == 0:
            del chars[at:at + rng.randint(1, 4)]
        elif kind == 1:
            chars.insert(at, rng.choice(['"', "\\", "{", "}", ",", ":", "\n", "“", "\x0b", "'", "```", "\u2028", "\x00"]))
        elif kind == 2:
            chars = chars[:at]
        else:
            chars[at] = rng.choice(["\\", '"', " ", "}", "é"])
    return "".join(chars)


def job_items(root, limit):
    """真实任务里的（原文，译文）。"""
    found = []
    for path in sorted(root.glob("*/translated/page-*.json"))[::7]:
        try:
            page = json.loads(path.read_text())
        except (OSError, ValueError):
            continue
        for item in page if isinstance(page, list) else []:
            source, text = item.get("protected_source_text") or item.get("source_text"), item.get("protected_translated_text") or item.get("translated_text")
            if isinstance(source, str) and isinstance(text, str) and source and text:
                found.append((source, text))
    random.Random(7).shuffle(found)
    return found[:limit]


def fuzz(add, rng, args):
    pairs = job_items(args.jobs, args.fuzz) if args.jobs else []
    for at in range(args.fuzz):
        model = rng.choice(MODELS)
        source, text = pairs[at % len(pairs)] if pairs else (rng.choice(TEXTS), rng.choice(TEXTS))
        messages = rng.choice([MESSAGES[rng.randrange(4)], [{"role": "system", "content": "翻译"}, {"role": "user", "content": source}]])
        stream = rng.random() < 0.3
        good = lambda: sse([delta(text[:9]), delta(text[9:], "stop"), {"choices": [], "usage": USAGE}], rng.choice(["text/event-stream; charset=utf-8", "text/event-stream"]), rng.randint(1, 40)) if stream and model[2] in ("", "openai") else reply(ok(model[2], text))  # noqa: E731
        replies = []
        for _ in range(rng.randint(1, 8)):
            kind = rng.random()
            status, body = rng.choice(ERRORS)
            if kind < 0.45:
                replies.append(reply(body, status, headers=[["Content-Type", rng.choice(["application/json", "text/html", "text/plain; charset=utf-8"])], *([["Retry-After", str(rng.randint(0, 99))]] if rng.random() < 0.3 else [])]))
            elif kind < 0.6:
                replies.append(reply(rng.choice(ODD)))
            elif kind < 0.7:
                replies.append(reply(damage(json.dumps(ok(model[2], text), ensure_ascii=False), rng)))
            else:
                replies.append(good())
        calls = [call(model, rng.choice(["", "", "openai", "anthropic", "openai_responses"]), messages=messages, format=rng.choice(FORMATS), thinking=rng.choice(THINKING), temperature=rng.choice([0.0, 0.2, 1.0, 1e-7]),
                      max_attempts=rng.choice([None, 0, 1, 2, 4]), label=rng.choice(["", "book: batch 1/2 req#3", "continuation-review-1"])) for _ in range(rng.randint(1, 3))]
        add("fuzz", calls, replies, env={"PDF_TRANSLATOR_DEEPSEEK_STREAM": "1"} if stream else {}, diagnostics=rng.choice([None, diagnostics(model), diagnostics(model, "deepseek_official")]))
