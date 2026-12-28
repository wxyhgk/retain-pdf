"""Python 版和 Rust 版对着同一个本机假服务（模型 + 后端）跑同样的场景，比标准输出、发出去的请求、退出码、落盘的文件。

    cargo build -p retainpdf-providers --example ask_agent
    PYTHONPATH=<删掉 Python 版以前的仓库>/backend/{ask-agent,base,translation,math,pipeline} python tools/compare.py [--only 名字] [--fuzz 200]

会话编号、耗时每次不同，抹平了再比；书在后台取，所以后端请求不比先后。Python 版已删，取 cff2f6e22 以前（含）的提交对。
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import queue
import random
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import zlib
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler
from http.server import ThreadingHTTPServer
from pathlib import Path

REPO = Path(__file__).resolve().parents[4]
RUST = REPO / "target/debug/examples/ask_agent"
BOOK = json.loads((REPO / "backend/packages/retainpdf-library/tests/fixtures/ai_control/book_cases.json").read_text())
PROTOCOLS = ("openai", "openai_responses", "anthropic")
HEADERS = ("authorization", "x-api-key", "anthropic-version", "anthropic-beta", "content-type", "accept",
           "x-retainpdf-control-session", "http-referer", "x-title")


# ---- 假服务 ----


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def handle_one(self):
        state = self.server.state
        # 经代理来的是整个网址
        self.path = re.sub(r"^http://[^/]+(?=/)", "", self.path) if (whole := self.path) else ""
        body = self.rfile.read(int(self.headers.get("content-length") or 0))
        base = f"127.0.0.1:{self.server.server_address[1]}".encode()
        seen = (self.command, whole, sorted((k.lower(), v) for k, v in self.headers.items() if k.lower() in HEADERS),
                body.replace(base, b"HOST"))
        if self.path.startswith("/api/v1/") and not self.path.startswith("/api/v1/models"):
            state["backend_seen"].append(seen)
            reply = state["backend"](self.command, self.path, body)
            state["backend_replies"].append([self.command, self.path, body, *reply[:3], len(reply) > 3 and reply[3]])
        else:
            state["model_seen"].append(seen)
            routes = state["routes"]
            route = next((routes[key] for key in routes if self.path.startswith(key)), None)
            if route is None and self.command == "GET":
                route = 404, "text/plain", b"no such route"
            state["route_replies"].append([self.command, self.path, body, *route[:3], False]) if route is not None else None
            reply = route if route is not None else (state["model"].pop(0) if state["model"] else (500, "text/plain", b"script is over"))
        self.reply(*reply)

    do_GET = do_POST = handle_one

    def reply(self, status, content_type, content, mode="length"):
        """content：字节，或者一段段的字节（None 是停 0.4 秒）；mode：length、chunked、close、cut（回一半就断）。"""
        self.close_connection = True
        try:
            if mode == "drop":
                return
            self.send_response(status)
            if content_type is not None:
                self.send_header("Content-Type", content_type)
            if mode == "length":
                self.send_header("Content-Length", str(len(content)))
            elif mode in ("chunked", "cut"):
                self.send_header("Transfer-Encoding", "chunked")
            self.end_headers()
            for part in [content] if isinstance(content, bytes) else content:
                if part is None:
                    time.sleep(0.4)
                elif part:
                    self.wfile.write(b"%x\r\n%s\r\n" % (len(part), part) if mode in ("chunked", "cut") else part)
                    self.wfile.flush()
            if mode == "chunked":
                self.wfile.write(b"0\r\n\r\n")
        except OSError:
            pass

    def log_message(self, *args):
        pass


def j(value, status=200, content_type="application/json"):
    return status, content_type, json.dumps(value, ensure_ascii=False).encode()


CONTROL_TOOLS = [{"name": n, "description": f"说明 {n}", "input_schema": {"type": "object"}, "kind": k, **({"invokes": i} if i else {})}
                 for n, k, i in [("control_list", "read", ""), ("control_read", "read", ""), ("control_invoke", "other", ""),
                                 ("control_write", "edit", ""), ("read_pages", "read", "book.read_pages"),
                                 ("search_book", "search", "book.search"), ("view_page", "fetch", "book.page_image"),
                                 ("remember", "other", "memories.remember"), ("search_memories", "search", "memories.search")]]
JPEG = bytes(range(256)) * 5
CONTEXT = {"memory_text": "【关于用户】\n- 喜欢短回答", "summary": " 之前聊过算符 ", "parent": {"messages": [{"role": "user", "text": "主对话问", "page": 3}]},
           "messages": [{"role": "assistant", "text": "主对话答"}, {"role": "side_summary", "text": "副结论"}, {"role": "user", "text": "再问", "page": True},
                        {"role": "assistant", "text": ""}, "x", {"role": "assistant", "text": "再答"}]}


def backend(overrides=None):
    overrides = overrides or {}

    def reply(method, path, body):
        for key, value in overrides.items():
            if path.startswith(key):
                return value(method, path, body) if callable(value) else value
        if path.endswith("/reader/regions"):
            return j({"code": 0, "data": BOOK["regions"]})
        if path.endswith("/reader/sentences"):
            return j({"data": {"items": {"p001-b0002": [[0, 4], [4, 30]], "p003-b0001": [[0, 6], [6, 100], [100, 9999]]}}})
        if "/files/pages/" in path:
            return 200, "image/jpeg", JPEG
        if path == "/api/v1/ai/ask-settings":
            return j({"data": {"memory_enabled": True}})
        if path == "/api/v1/ai/memories":
            sent = json.loads(body)
            return j({"data": {"memory": {"memory_id": "mem-1", "document_id": None, **sent}, "created": "旧" not in sent["text"],
                               "replaced": sent.get("replaces")}})
        if path.startswith("/api/v1/ai/memories?"):
            book = "scope=book" in path
            return j({"data": {"memories": [] if "none" in path else [
                {"memory_id": "mem-b" if book else "mem-u", "scope": "book" if book else "user", "document_id": "doc-1" if book else None,
                 "category": "term", "text": " Hermitian 译成厄米 ", "updated_at": "2026-12-01T00:00:00Z"}],
                "summaries": [{"kind": "side", "summary": "长 " * 500, "created_at": "2026-11-30T1"}] if "include_summaries" in path and "none" not in path else []}})
        if path.startswith("/api/v1/ai/ask-conversations/"):
            return j({"data": CONTEXT})
        if path == "/api/v1/ai/control/tools":
            return j({"data": {"version": 1, "tools": CONTROL_TOOLS}})
        if path.startswith("/api/v1/ai/control/"):
            sent = json.loads(body)
            data = {"text": f"控制树回的：{sorted(sent)}", "is_error": False, "summary": "一句", "title": "新标题", "meta": {"node": sent.get("id"), "round": 9}}
            if sent.get("id") == "book.page_image":
                data["image"] = {"path": "/api/v1/documents/doc-1/files/pages/2.jpg?width=1000", "mime": "image/jpeg"}
            if sent.get("path") == "/book/overview":
                data["text"] = "控制树给的目录"
            return j({"data": data})
        return j({"message": "not found", "error": {"details": {"reason": "no_route"}}}, 404)

    return reply


# ---- 模型的流 ----


def turn(text="", thought="", calls=(), usage=(40, 5), stop=None):
    return {"text": text, "thought": thought, "calls": list(calls), "usage": usage, "stop": stop}


PIECE = 3


def pieces(text, size=1):
    size *= PIECE
    return [text[i:i + size] for i in range(0, len(text), size)]


def events(protocol, turn):
    """一轮回答 → [(事件名, data)]"""
    out = []
    given, produced = turn["usage"] or (None, None)
    if protocol == "openai":
        out += [("", {"choices": [{"delta": {"reasoning_content": part}}]}) for part in pieces(turn["thought"])]
        out += [("", {"choices": [{"delta": {"content": part}}]}) for part in pieces(turn["text"])]
        for index, (key, name, arguments) in enumerate(turn["calls"]):
            out.append(("", {"choices": [{"delta": {"tool_calls": [{"index": index, "id": key, "type": "function", "function": {"name": name, "arguments": ""}}]}}]}))
            out += [("", {"choices": [{"delta": {"tool_calls": [{"index": index, "function": {"arguments": part}}]}}]}) for part in pieces(arguments, 2)]
        out.append(("", {"choices": [{"delta": {}, "finish_reason": turn["stop"] or ("tool_calls" if turn["calls"] else "stop")}]}))
        if turn["usage"]:
            out.append(("", {"choices": [], "usage": {"prompt_tokens": given, "completion_tokens": produced, "prompt_tokens_details": {"cached_tokens": 7},
                                                       "completion_tokens_details": {"reasoning_tokens": 2 if turn["thought"] else 0}}}))
    elif protocol == "anthropic":
        out.append(("message_start", {"type": "message_start", "message": {"usage": {"input_tokens": given, "cache_read_input_tokens": 7, "cache_creation_input_tokens": 3}}}))
        blocks = []
        if turn["thought"]:
            blocks.append(({"type": "thinking", "thinking": "", "signature": ""}, [{"type": "thinking_delta", "thinking": p} for p in pieces(turn["thought"])]
                           + [{"type": "signature_delta", "signature": "c2ln"}]))
        if turn["text"]:
            blocks.append(({"type": "text", "text": "", "citations": None}, [{"type": "text_delta", "text": p} for p in pieces(turn["text"])]))
        for key, name, arguments in turn["calls"]:
            blocks.append(({"type": "tool_use", "id": key, "name": name, "input": {}}, [{"type": "input_json_delta", "partial_json": p} for p in pieces(arguments, 2)]))
        for index, (block, deltas) in enumerate(blocks):
            out.append(("content_block_start", {"type": "content_block_start", "index": index, "content_block": block}))
            out += [("content_block_delta", {"type": "content_block_delta", "index": index, "delta": delta}) for delta in deltas]
            out.append(("content_block_stop", {"type": "content_block_stop", "index": index}))
        out.append(("message_delta", {"type": "message_delta", "delta": {"stop_reason": turn["stop"] or ("tool_use" if turn["calls"] else "end_turn")},
                                      "usage": {"output_tokens": produced}}))
        out.append(("message_stop", {"type": "message_stop"}))
    else:
        items = []
        if turn["thought"]:
            out += [("response.reasoning_summary_text.delta", {"type": "response.reasoning_summary_text.delta", "delta": p}) for p in pieces(turn["thought"])]
            items.append({"type": "reasoning", "id": "rs_1", "summary": [], "encrypted_content": "ZW5j"})
        if turn["text"]:
            out += [("response.output_text.delta", {"type": "response.output_text.delta", "delta": p}) for p in pieces(turn["text"])]
            items.append({"type": "message", "role": "assistant", "content": [{"type": "output_text", "text": turn["text"]}]})
        items += [{"type": "function_call", "id": f"fc_{key}", "call_id": key, "name": name, "arguments": arguments} for key, name, arguments in turn["calls"]]
        out += [("response.output_item.done", {"type": "response.output_item.done", "output_index": i, "item": item}) for i, item in enumerate(items)]
        out.append(("response.completed", {"type": "response.completed", "response": {
            "status": "incomplete" if turn["stop"] else "completed", "incomplete_details": {"reason": turn["stop"]} if turn["stop"] else None, "output": items,
            "usage": {"input_tokens": given, "output_tokens": produced, "input_tokens_details": {"cached_tokens": 7},
                      "output_tokens_details": {"reasoning_tokens": 2}} if turn["usage"] else None}}))
    return out


def stream(protocol, one, *, split=None, newline="\n", mode="chunked", ascii_only=False, extra=()):
    lines = b""
    for name, data in [*events(protocol, one), *extra]:
        if name:
            lines += f"event: {name}{newline}".encode()
        lines += f"data: {data if isinstance(data, str) else json.dumps(data, ensure_ascii=ascii_only)}{newline}{newline}".encode()
    if protocol == "openai":
        lines += f"data: [DONE]{newline}{newline}".encode()
    return 200, "text/event-stream", cut(lines, split) if split else [lines], mode


def cut(data, seed):
    picker, out, at = random.Random(seed), [], 0
    while at < len(data):
        size = picker.choice((1, 2, 3, 5, 17, 60, 300))
        out.append(data[at:at + size])
        at += size
    return out


# ---- 跑一边 ----


class Side:
    def __init__(self, command, scenario):
        self.scenario = scenario
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.server.state = {"model": list(scenario.get("model", [])), "routes": scenario.get("routes", {}), "backend": scenario.get("backend") or backend(),
                             "model_seen": [], "backend_seen": [], "backend_replies": [], "route_replies": []}
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.host = f"127.0.0.1:{self.server.server_address[1]}"
        self.folder = Path(tempfile.mkdtemp(prefix="ask-"))
        for name, content in scenario.get("files", {}).items():
            (self.folder / name).write_text(self.fill(content))
        base = {key: os.environ[key] for key in ("PATH", "HOME", "PYTHONPATH", "TMPDIR") if key in os.environ}
        base.update({"PYTHONUTF8": "1", "PYTHONUNBUFFERED": "1", "NO_PROXY": "*"})
        env = {**base, "RETAIN_ASK_MODEL": "fake-model", "RETAIN_ASK_BASE_URL": "http://$HOST/v1", "RETAIN_ASK_API_KEY": "sk-fake", **scenario.get("env", {})}
        self.env = {key: self.fill(value) for key, value in env.items() if value is not None}
        self.process = subprocess.Popen([*command, *scenario.get("args", [])], env=self.env, cwd=self.folder,
                                        stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        self.lines, self.arrived, self.sessions, self.next_id = [], queue.Queue(), [], 0
        threading.Thread(target=self.read, daemon=True).start()

    def fill(self, text):
        return text.replace("$HOST", self.host).replace("$DIR", str(self.folder))

    def read(self):
        for line in self.process.stdout:
            self.arrived.put(line)
        self.arrived.put(None)

    def until(self, found, seconds=20):
        end = time.time() + seconds
        while time.time() < end:
            try:
                line = self.arrived.get(timeout=max(0.01, end - time.time()))
            except queue.Empty:
                break
            if line is None:
                self.arrived.put(None)
                return None
            self.lines.append(line)
            if found(line):
                return line
        return None

    def write(self, data):
        try:
            self.process.stdin.write(data)
            self.process.stdin.flush()
        except OSError:
            pass

    def step(self, step):
        if "raw" in step:
            return self.write(step["raw"])
        if "sleep" in step:
            return time.sleep(step["sleep"])
        if "until" in step:
            return self.until(lambda line: step["until"].encode() in line)
        self.next_id += 1
        message = {"jsonrpc": "2.0", "id": self.next_id, "method": step["rpc"], "params": step.get("params", {})}
        if step.get("notify"):
            del message["id"]
        text = json.dumps(message, ensure_ascii=step.get("ascii", False))
        for index, session in enumerate(self.sessions):
            text = text.replace(f"$SID{index}", session)
        self.write(text.encode("utf-8", "surrogatepass") + b"\n")
        if step.get("notify") or step.get("no_wait"):
            return None
        number = self.next_id
        reply = self.until(lambda line: line.startswith(b'{"jsonrpc":"2.0","id":%d,' % number))
        if step["rpc"] == "session/new" and reply:
            self.sessions.append(json.loads(reply)["result"]["sessionId"])

    def run(self):
        for step in self.scenario.get("steps", []):
            self.step(step)
        try:
            self.process.stdin.close()
        except OSError:
            pass
        self.until(lambda line: False, 15)
        try:
            code = self.process.wait(timeout=15)
        except subprocess.TimeoutExpired:
            self.process.kill()
            code = "hung"
        stderr = self.process.stderr.read().decode("utf-8", "replace")
        self.server.shutdown()
        self.server.server_close()
        files = {path.name: self.plain(path.read_bytes()) for path in sorted(self.folder.iterdir()) if path.is_file()}
        shutil.rmtree(self.folder, ignore_errors=True)
        state = self.server.state
        return {"stdout": [self.plain(line) for line in self.lines], "model requests": [self.plain(repr(seen).encode()) for seen in state["model_seen"]],
                "backend requests": sorted(self.plain(repr(seen).encode()) for seen in state["backend_seen"]), "exit": code, "files": files,
                **({"stderr": stderr.strip().splitlines()[-1:]} if code in (1, 2) else {})}

    def plain(self, raw):
        text = raw.decode("utf-8", "replace").replace(self.host, "HOST").replace(self.host.split(":")[1], "PORT").replace(str(self.folder), "DIR")
        for index, session in enumerate(self.sessions):
            text = text.replace(session, f"SID{index}")
        text = re.sub(r'\bask-[0-9a-f]{16}\b', "ask-ID", text)
        text = re.sub(r'\b(call[-_])[0-9a-f]{12}\b', r"\1ID", text)
        text = re.sub(r' object at 0x[0-9a-f]+', "", text)
        text = re.sub(r"<urllib3\.[\w.]+>: ", "", text)
        text = re.sub(r'"((?:elapsed_|first_token_)?ms|at)": ?[\d.]+', r'"\1":0', text)
        return text


# ---- 场景 ----


def ask(text="讲讲这一页", session=0, meta=None, prompt=None, **more):
    params = {"sessionId": f"$SID{session}", "prompt": prompt if prompt is not None else [{"type": "text", "text": text}]}
    if meta is not None:
        params["_meta"] = meta
    return {"rpc": "session/prompt", "params": params, **more}


NEW = {"rpc": "session/new", "params": {"cwd": "/tmp", "mcpServers": []}}
HELLO = {"rpc": "initialize", "params": {"protocolVersion": 1}}
BOOK_ENV = {"RETAIN_ASK_JOB_ID": "job-1", "RETAIN_ASK_DOCUMENT_ID": "doc-1", "RETAIN_ASK_BACKEND_URL": "http://$HOST", "RETAIN_ASK_BACKEND_KEY": "agent-key"}
TALK_ENV = {**BOOK_ENV, "RETAIN_ASK_CONVERSATION_ID": "conv-1"}
CONTROL_ENV = {**TALK_ENV, "RETAINPDF_CONTROL_SESSION": "ctl-token"}
NODE = shutil.which("node") or "/no/node"
CHECKER = Path(os.environ.get("OPENUI_CHECK", REPO / "backend/openui-check")) / "bin/openui-check.mjs"
OPENUI_ENV = {"RETAIN_OPENUI_PROMPT": str(REPO / "contracts/openui/ask-openui-prompt.v1.json"),
              "RETAIN_OPENUI_LIBRARY": str(REPO / "contracts/openui/ask-openui-library.v1.json"),
              "RETAIN_OPENUI_CHECK": str(CHECKER), "RETAIN_OPENUI_NODE": NODE}
CARD = 'root = Card([title])\ntitle = TextContent("你好")\n'
ARGUMENTS = {
    "read_pages": ['{"pages": [2]}', '{"pages": [1, 3], "side": "source"}', '{"pages": [1,2,3,4,5,6]}', '{"pages": [99]}', '{"pages": "2"}', '{"page": 2}',
                   '{"pages": [2.0, true]}', '{"pages": []}', "{}", '{"pages": [0]}', '{"pages": [2], "side": "x"}', '{"pages": [1, 1, " 2 "]}', '{"pages": null, "page": "3"}'],
    "search_book": ['{"query": "schrödinger"}', '{"query": "厄米"}', '{"query": ""}', '{"query": "word1 word2", "limit": 2}', '{"query": "THE", "limit": "3"}', '{"query": 1}',
                    '{"query": "没有的字", "limit": 99}', '{"query": "WAVE  mechanics", "limit": 0}', '{"query": "ß STRASSE"}'],
    "view_page": ['{"page": 2}', '{"page": 3, "side": "translated"}', '{"page": -1}', '{"page": null}', '{"page": "2", "side": "source"}', '{"page": 1000}'],
    "read_page": ['{"page": 2}'],
    "remember": ['{"text": "用户喜欢短回答", "scope": "user", "category": "style"}', '{"text": "旧的", "scope": "book", "replaces": "mem-9"}', '{"text": " ", "scope": "user"}',
                 '{"text": "x", "scope": "nope"}', '{"text": "x", "scope": "user", "category": "bad"}', '{"text": "x", "scope": "user", "replaces": "a b"}',
                 '{"text": "%s", "scope": "user"}' % ("长" * 501), '{"text": 12, "scope": "user", "category": null}'],
    "search_memories": ['{"query": "厄米"}', '{"query": "none"}', '{"query": "a b&c/ü~", "scope": "book", "limit": 3}', '{"query": "x", "scope": "user", "limit": true}', '{"query": ""}',
                        '{"query": "x", "scope": "zz"}', '{"query": "x", "limit": 1}'],
    "openui_spec": ['{"sections": ["charts"]}', '{"sections": "charts"}', '{"sections": []}', '{"sections": ["nope"]}', '{"sections": [1]}', "{}", '{"sections": ["charts", "nope", " charts "]}'],
    "openui_check": [json.dumps({"program": CARD}), json.dumps({"program": "root = Nope("}), '{"program": "  "}', '{"program": 3}', json.dumps({"program": "a" * 40001})],
    "control_list": ['{"path": "/"}', "{}"], "control_read": ['{"path": "/settings/memory"}'], "control_invoke": ['{"id": "book.page_image", "args": {"page": 2}}', '{"id": "x", "args": null}'],
    "control_write": ['{"path": "/a", "value": [1, 2.5]}'], "nope": ["{}", "[1]", "not json", '"{}"', ""],
}
WORDS = ["这一页", "讲的是", "Hermitian 算符", "\n\n", "**粗** ", "🙂", "e\u0301", "<think>", " ", "\t", "$\\hat H$", "\u2028", '"引号"', "\\", "\u0007"]
ANCHORS = [None, {}, {"retainpdf": {"selection": {"document_id": "doc-1", "job_id": "job-1", "page": 1, "pane": "source", "item_ids": ["p001-b0002"], "selected_text": "Schrödinger",
                                                   "section": "1 序", "source_text": "The  eq", "translated_text": "译文"}}},
           {"retainpdf": {"selection": {"page": 2, "pane": "translated", "item_ids": ["p002-b0002", 3, " "]}}}, {"retainpdf": {"anchor": {"page": 3, "item_id": "p003-b0001"}}},
           {"retainpdf": {"anchor": {"page": 99}}}, {"retainpdf": {"selection": {"page": True}}}, {"retainpdf": {"selection": {"page": 4, "document_id": "doc-2", "job_id": "bad id"}}}]
QUESTIONS = ["讲讲这一页", "第 2 页讲什么，再看 page 3 和 p. 1", "（RetainPDF 任务 job-1，块 p002-b0001，第 2 页）\n这块呢", "（RetainPDF 任务 job-2，第 2 页）\n？", "我选中的这段：\nword5\n\n什么意思", "你好 第99页 第0页"]


def scenarios(fuzz):
    out = {}

    def add(name, **scenario):
        out[name] = scenario

    talk = lambda *steps: [HELLO, NEW, *steps]  # noqa: E731
    for protocol in PROTOCOLS:
        env = {"RETAIN_ASK_API_PROTOCOL": protocol}
        one = turn("你好，**世界** 🙂", "先想想……", usage=(12, 3))
        for name, options in {"plain": {}, "split": {"split": 1}, "split2": {"split": 2}, "crlf": {"newline": "\r\n"}, "close": {"mode": "close", "split": 5},
                              "ascii": {"ascii_only": True}, "cr": {"newline": "\r"}}.items():
            add(f"{protocol}-{name}", env=env, model=[stream(protocol, one, **options)] * 2, steps=talk(ask(), ask("再问一句")))
        add(f"{protocol}-odd-text", env=env, model=[stream(protocol, turn("a\u2028b\u0085c<think>x", "", usage=None))], steps=talk(ask()))
        for stop in ("length", "max_tokens", "max_output_tokens", "content_filter", "refusal", "pause"):
            add(f"{protocol}-stop-{stop}", env=env, model=[stream(protocol, turn("半句", stop=stop))], steps=talk(ask()))
        junk = [("", "not json"), ("", "[1]"), ("", {"choices": None}), ("", {"type": "ping"}), ("ping", {}), ("", {"usage": {"prompt_tokens": None}}),
                ("", {"choices": [{"delta": None}, {"delta": {"tool_calls": ["x", {"function": None}]}}]}), ("content_block_delta", {"index": 7, "delta": {"type": "text_delta", "text": "迟到"}})]
        add(f"{protocol}-junk", env={**env, **BOOK_ENV}, model=[stream(protocol, one, extra=junk), stream(protocol, one)], steps=talk(ask()))
        for name, extra in {"error": ("error", {"type": "error", "error": {"message": "overloaded 过载"}}), "error-odd": ("error", {"type": "error", "x": [1.0, None, "'"]}),
                            "failed": ("response.failed", {"type": "response.failed", "response": {"error": {"code": "x", "message": "server 坏了"}}}),
                            "error-string": ("", {"error": "plain"}), "error-chat": ("", {"error": {"message": "m", "code": 429}})}.items():
            add(f"{protocol}-event-{name}", env=env, model=[stream(protocol, one, extra=[extra]), stream(protocol, one)], steps=talk(ask(), ask("再来")))
        replies = {"401": j({"error": {"message": "bad key"}}, 401), "402": j({"error": "Insufficient Balance"}, 402), "404-html": (404, "text/html", "<h1>没有</h1>".encode()),
                   "429": j({"error": {"code": "1302", "message": None}}, 429), "500-empty": (500, None, b""), "500-list": j([1, True, None, 1.5, "a'b"], 500),
                   "503-gbk": (503, "text/plain; charset=gbk", "过载".encode("gbk")), "503-text": (503, "application/octet-stream", "过载".encode()),
                   "502-long": (502, "text/plain; charset=utf-8", ("错" * 3000).encode()), "bom": (500, "application/json", b"\xef\xbb\xbf{}"), "obj": j({"a": {"b": [1, {"c": False}]}}, 418)}
        for name, reply in replies.items():
            add(f"{protocol}-http-{name}", env=env, model=[reply, stream(protocol, one)], steps=talk(ask(), ask("再来")))
        add(f"{protocol}-drop", env=env, model=[(0, None, b"", "drop"), stream(protocol, one)], steps=talk(ask(), ask("再来")))
        add(f"{protocol}-cut", env=env, model=[(*stream(protocol, one)[:3], "cut"), stream(protocol, one)], steps=talk(ask(), ask("再来")))
        add(f"{protocol}-400s", env={**env, "RETAIN_ASK_THINKING": "high"}, model=[j({"error": {"message": "unknown field"}}, 400)] * 5, steps=talk(ask(), ask()))
        add(f"{protocol}-400-then-ok", env={**env, "RETAIN_ASK_THINKING": "medium"}, model=[j({"error": {"message": "unknown"}}, 400), stream(protocol, one)], steps=talk(ask()))
        slow = stream(protocol, one)
        parts = cut(b"".join(slow[2]), 3)
        slow = (*slow[:2], [*parts[:len(parts) // 2], None, None, *parts[len(parts) // 2:]], "chunked")
        for name, action in {"cancel": {"rpc": "session/cancel", "params": {"sessionId": "$SID0"}, "notify": True}, "eof": {"sleep": 0}}.items():
            seen = "agent_thought_chunk"
            add(f"{protocol}-{name}", env=env, model=[slow, stream(protocol, one)], loose=name == "cancel",
                steps=talk(ask(no_wait=True), {"until": seen}, {"sleep": 0.2}, ask("还没答完就问", no_wait=True), action, *([{"until": "cancelled"}, ask("接着问")] if name == "cancel" else [])))
        for thinking in ("", "auto", "off", "none", "low", "medium", "high", "xhigh", "max", "ultra", "8000", "on"):
            for model in ("fake-model", "claude-haiku-5-5", "gpt-5.2", "qwen3.8-flash", "deepseek-reasoner", "glm-5.3-flash"):
                add(f"{protocol}-think-{thinking or 'empty'}-{model}", env={**env, "RETAIN_ASK_THINKING": thinking, "RETAIN_ASK_MODEL": model}, model=[stream(protocol, one)] * 2,
                    steps=[NEW, ask()])
        choose = lambda value: {"rpc": "session/set_config_option", "params": {"sessionId": "$SID0", "configId": "thought_level", "value": value}}  # noqa: E731
        add(f"{protocol}-choose", env={**env, "RETAIN_ASK_MODEL": "claude-haiku-5-5", "RETAIN_ASK_THINKING_FILE": "$DIR/levels.json"},
            files={"levels.json": '{"levels": {"a|b|c": {"level": "low", "at": 5}}}'}, model=[stream(protocol, turn("没思考"))] * 6,
            steps=[NEW, choose("max"), ask(), choose("low"), ask(), choose("bad"), choose(3), {"rpc": "session/set_config_option", "params": {"sessionId": "$SID0", "configId": ["x", None]}}, NEW])
        # 工具
        for kit, kit_env in {"book": BOOK_ENV, "talk": TALK_ENV, "control": CONTROL_ENV, "openui": OPENUI_ENV, "all": {**CONTROL_ENV, **OPENUI_ENV}, "bare": {}}.items():
            loop = [turn("我先查查", "想", [("c1", "read_pages", '{"pages": [2]}'), ("c2", "view_page", '{"page": 2}')]), turn("", "", [("", "search_book", '{"query": "word5"}')])]
            loop += [turn("", "", [(f"d{i}", "read_pages", '{"pages": [1]}')]) for i in range(16)]
            add(f"{protocol}-loop-{kit}", env={**env, **kit_env}, model=[stream(protocol, one) for one in loop], steps=talk(ask()))
            for index, meta in enumerate(ANCHORS):
                question = QUESTIONS[index % len(QUESTIONS)]
                add(f"{protocol}-place-{kit}-{index}", env={**env, **kit_env}, model=[stream(protocol, one)] * 2, steps=talk({"sleep": 0.3}, ask(question, meta=meta), ask("接着", meta=meta)))
        picker = random.Random(protocol)
        for index in range(fuzz):
            kit_env = picker.choice([BOOK_ENV, TALK_ENV, TALK_ENV, CONTROL_ENV, {**TALK_ENV, **OPENUI_ENV}, {**CONTROL_ENV, **OPENUI_ENV}])
            say = lambda: "".join(picker.choices(WORDS, k=picker.randrange(0, 6)))  # noqa: E731
            script = []
            for _ in range(picker.randrange(1, 9)):
                names = picker.choices(list(ARGUMENTS), k=picker.randrange(1, 7) if picker.random() < 0.2 else picker.randrange(1, 3))
                script.append(turn(say(), say(), [(f"c{len(script)}_{i}", name, picker.choice(ARGUMENTS[name])) for i, name in enumerate(names)]))
            script += [turn(say() + "完", say())] * 3
            add(f"{protocol}-fuzz-{index}", env={**env, **kit_env, "RETAIN_ASK_THINKING": picker.choice(["", "high", "off"])},
                model=[stream(protocol, one, split=picker.choice([None, index + 1])) for one in script],
                steps=[NEW, {"sleep": 0.3}, ask(picker.choice(QUESTIONS), meta=picker.choice(ANCHORS)), ask(picker.choice(QUESTIONS), meta=picker.choice(ANCHORS))])

    # 探思考档位
    levels = {"supported": True, "low": {"supported": True}, "high": {"supported": True}, "max": {"supported": False}}
    both = {"supported": True, "types": {"adaptive": {"supported": True}, "enabled": {"supported": True}, "disabled": {"supported": True}}}
    for name, reply in {"effort": j({"capabilities": {"thinking": both, "effort": levels}}), "old": j({"capabilities": {"thinking": {"supported": True, "types": {"enabled": {"supported": True}}}}}),
                        "none": j({"capabilities": {"thinking": {"supported": False}}}), "missing": j({"id": "x"}), "404": j({}, 404), "bad": (200, "application/json", b"{"),
                        "list": j([1])}.items():
        for thinking in ("", "high"):
            add(f"probe-anthropic-{name}-{thinking}", env={"RETAIN_ASK_API_PROTOCOL": "anthropic", "RETAIN_ASK_THINKING": thinking, "RETAIN_ASK_THINKING_FILE": "$DIR/levels.json"},
                routes={"/v1/models/": reply}, model=[stream("anthropic", turn("好"))] * 2, steps=talk(ask(), NEW))
    now = time.time()
    for name, age in {"fresh": 60, "stale": 90000}.items():
        add(f"probe-cache-{name}", env={"RETAIN_ASK_API_PROTOCOL": "anthropic", "RETAIN_ASK_THINKING_FILE": "$DIR/levels.json"}, routes={"/v1/models/": j({}, 404)}, same_files=False,
            files={"thinking-capabilities.json": json.dumps({"anthropic|http://$HOST/v1|fake-model": {"at": now - age, "spec": {"levels": [{"value": "low", "fields": []}]}, "source": "api:anthropic"}})},
            model=[stream("anthropic", turn("好"))], steps=talk(ask()))
    # 各家的地址：经本机的假代理走，认主机名和模型名的那些规则都在真请求里
    hosts = ["dashscope.aliyuncs.com/compatible-mode/v1", "api.deepseek.com", "api.deepseek.com/v1", "open.bigmodel.cn/api/paas/v4", "api.openai.com/v1", "openrouter.ai/api/v1", "localhost.test:11434/v1",
             "my-ollama.test/v1", "vllm.test:8000/v1/", "api.anthropic.com", "gw.test/v1/responses", "gw.test/a/v1/messages", "user:pw@gw.test/v1"]
    models = ["qwen3.8-flash", "qwen3-32b", "qwen3-30b-a3b-instruct-2507", "Qwen/Qwen3.5-9B", "deepseek-chat", "deepseek-v4-flash", "deepseek-reasoner", "glm-5.3-flash", "glm-4.7", "gpt-5", "gpt-5.2-pro",
              "gpt-5.1-codex-max", "gpt-4.1", "o3-mini", "gpt-oss-120b", "claude-haiku-5-5", "claude-haiku-4-5", "claude-opus-4-6", "claude-sonnet-4-5", "kimi-k2.5", "minimax-m2", "gemini-3-pro", "grok-4", "MiMo-7B", "x"]
    tags = [{}, {"thinking": {"values": [False, True], "default": True}}, {"thinking": {"values": [False, "low", "high"], "default": "low"}}, {"thinking": {"values": [False]}}, {"thinking": {"values": [True]}}]
    reasoning = [None, {}, {"supported_efforts": ["high", "low"], "default_effort": "low"}, {"supported_efforts": None, "mandatory": True}, {"default_enabled": False}]
    picker = random.Random(7)
    for index in range(fuzz * 5):
        host, model, protocol = picker.choice(hosts), picker.choice(models), picker.choice(PROTOCOLS)
        listing = {"data": [{"id": "other"}, *([{"id": model, **({"reasoning": one} if (one := picker.choice(reasoning)) is not None else {})}] if picker.random() < 0.8 else [])]}
        reply = [j({"error": {"message": "no"}}, 400)] * picker.choice([0, 0, 0, 1, 2]) + [stream(protocol, turn("好", "想"))] * 2
        add(f"host-{index}-{protocol}-{host}-{model}", env={"NO_PROXY": None, "http_proxy": "http://$HOST", "RETAIN_ASK_API_PROTOCOL": protocol, "RETAIN_ASK_BASE_URL": f"http://{host}", "RETAIN_ASK_MODEL": model,
                                                             "RETAIN_ASK_THINKING": picker.choice(["", "auto", "off", "low", "medium", "high", "xhigh", "max"])},
            routes={"/api/v1/models": j(listing), "/api/show": j(picker.choice(tags))}, model=reply, steps=[NEW, ask(), ask("再问")])
    # 协议的边角
    replies = [stream("openai", turn(f"答{i}")) for i in range(30)]
    add("odd-input", model=replies, steps=[
        {"raw": b"\n  \nnot json\n[1]\n3\n{}\n{\"method\": 3, \"id\": 1}\n"}, {"raw": "{\"id\": \"字\", \"method\": \"nope/字\"}\r\n{\"method\": \"nope\"}\n".encode()},
        {"raw": b'{"id": 1.5, "method": "initialize", "params": null}\n{"id": [1, {"a": null}], "method": "session/new", "params": [1]}\n{"id": null, "method": "x"}\n'}, NEW,
        ask(prompt=[]), ask(prompt=[{"type": "text", "text": ""}]), ask(prompt=["x", {"type": "nope"}, None]), {"rpc": "session/prompt", "params": {"sessionId": "zz", "prompt": []}},
        {"rpc": "session/prompt", "params": {"sessionId": 5}}, {"rpc": "session/cancel", "params": {"sessionId": "zz"}, "no_wait": True}, {"rpc": "session/cancel", "params": {"sessionId": "zz"}, "notify": True},
        {"rpc": "authenticate"}, ask(prompt=[{"type": "text", "text": "看图"}, {"type": "image", "data": "QUJD", "mimeType": "image/png"}, {"type": "image", "data": "QUJD"}, {"type": "image", "uri": "http://x/y.png"},
                                                {"type": "resource", "resource": {"uri": "file:///a.txt", "text": "附件"}}, {"type": "resource", "resource": {"uri": "file:///b", "blob": "QUJD", "mimeType": "image/png"}},
                                                {"type": "resource_link", "uri": "file:///c", "name": "c"}, {"type": "audio", "data": "x"}]),
        ask("最后", ascii=True), ask("\ud83d\ude42 转义的", ascii=True), {"rpc": "session/set_config_option", "params": {"sessionId": "$SID0", "configId": "thought_level", "value": "x"}},
        {"raw": b'{"id": 77, "method": "session/new"}'}])
    add("long-history", model=replies, steps=[NEW, *[ask(f"问 {i}") for i in range(13)]])
    add("two-sessions", model=replies, steps=[NEW, NEW, ask("甲"), ask("乙", session=1), ask("甲二")])
    for name, env in {"no-model": {"RETAIN_ASK_MODEL": None}, "no-key": {"RETAIN_ASK_API_KEY": " "}, "bad-window": {"RETAIN_ASK_CONTEXT_WINDOW": "x"}, "window": {"RETAIN_ASK_CONTEXT_WINDOW": "4096"},
                      "protocol": {"RETAIN_ASK_API_PROTOCOL": "Anthropic"}, "bad-protocol": {"RETAIN_ASK_API_PROTOCOL": "zz"}, "no-cache": {"RETAIN_ASK_API_PROTOCOL": "anthropic", "RETAIN_TRANSLATION_PROMPT_CACHE": "OFF"},
                      "messages-url": {"RETAIN_ASK_API_PROTOCOL": "anthropic", "RETAIN_ASK_BASE_URL": "http://$HOST/v1/messages/"}, "root-url": {"RETAIN_ASK_BASE_URL": "http://$HOST"},
                      "chat-url": {"RETAIN_ASK_BASE_URL": "http://$HOST/x/v1/chat/completions"}, "responses-url": {"RETAIN_ASK_API_PROTOCOL": "openai_responses", "RETAIN_ASK_BASE_URL": "http://$HOST/v1/responses"},
                      "refused": {"RETAIN_ASK_BASE_URL": "http://127.0.0.1:1/v1"}, "refused-messages": {"RETAIN_ASK_API_PROTOCOL": "anthropic", "RETAIN_ASK_BASE_URL": "http://127.0.0.1:1"},
                      "dns": {"RETAIN_ASK_BASE_URL": "http://no-such-host.invalid/v1"}, "bad-url": {"RETAIN_ASK_BASE_URL": "htp:/x"}, "port-ollama": {"RETAIN_ASK_BASE_URL": "http://ollama.invalid/v1"},
                      "dead-backend": {**TALK_ENV, "RETAIN_ASK_BACKEND_URL": "http://127.0.0.1:1"}, "bad-backend": {**CONTROL_ENV, "RETAIN_ASK_BACKEND_URL": "ftp://x"},
                      "bad-ids": {**CONTROL_ENV, "RETAIN_ASK_JOB_ID": "a/b", "RETAIN_ASK_DOCUMENT_ID": "c d", "RETAIN_ASK_CONVERSATION_ID": "?"}}.items():
        protocol = (env.get("RETAIN_ASK_API_PROTOCOL") or "openai").lower()
        script = [turn("查", "", [("c1", "read_pages", '{"pages": [2]}'), ("c2", "remember", '{"text": "x", "scope": "user"}'), ("c3", "search_memories", '{"query": "x"}')]), turn("好")]
        add(f"env-{name}", env=env, model=[stream(protocol if protocol in PROTOCOLS else "openai", one) for one in script], steps=talk(ask(QUESTIONS[1], meta=ANCHORS[2])))
    # 后端不对劲
    regions, memories = "/api/v1/jobs/job-1/reader/regions", "/api/v1/ai/memories"
    broken = {"regions-404": {regions: j({"message": "没有", "error": {"details": {"reason": "job_not_found"}}}, 404)}, "regions-bad": {regions: (200, "x", b"{")}, "regions-null": {regions: j({"data": None})},
              "regions-empty": {regions: j({"data": {"items": []}})}, "regions-html": {regions: (502, "text/html", b"<p>")}, "regions-drop": {regions: (0, None, b"", "drop")},
              "sentences-404": {"/api/v1/jobs/job-1/reader/sentences": j({}, 404)}, "image-404": {"/api/v1/documents/": j({"message": "x"}, 404), "/api/v1/jobs/job-1/files": j({}, 409)},
              "image-html": {"/api/v1/documents/": (200, "text/html; charset=x", b"<p>")}, "image-huge": {"/api/v1/documents/": (200, "image/png", b"x" * 3_600_000)}, "image-untyped": {"/api/v1/documents/": (200, None, JPEG)},
              "memory-off": {"/api/v1/ai/ask-settings": j({"data": {"memory_enabled": False}})}, "memory-403": {memories: j({"message": "关了", "error": {"details": {"reason": "ask_memory_disabled"}}}, 403)},
              "memory-500": {memories: (500, "x", b"oops")}, "memory-odd": {memories: j({"data": []})}, "context-404": {"/api/v1/ai/ask-conversations": j({}, 404)},
              "context-odd": {"/api/v1/ai/ask-conversations": j({"data": {"messages": [{"text": 5, "role": 3}], "memory_text": 7}})}, "control-404": {"/api/v1/ai/control/tools": j({}, 404)},
              "control-401": {"/api/v1/ai/control/invoke": j({"message": "session"}, 401)}, "control-odd": {"/api/v1/ai/control/invoke": j({"data": 3})}, "control-bad": {"/api/v1/ai/control/invoke": (200, "x", b"")},
              "control-error": {"/api/v1/ai/control/invoke": j({"data": {"text": "不行", "is_error": True, "meta": None}})}, "control-drop": {"/api/v1/ai/control/invoke": (0, None, b"", "drop")},
              "overview-500": {"/api/v1/ai/control/read": j({}, 500)}}
    script = [turn("查", "", [("c1", "read_pages", '{"pages": [2]}'), ("c2", "view_page", '{"page": 2}'), ("c3", "view_page", '{"page": 2, "side": "translated"}'), ("c4", "search_book", '{"query": "word5"}')]),
              turn("", "", [("c5", "remember", '{"text": "x", "scope": "user"}'), ("c6", "search_memories", '{"query": "x"}')]), turn("好")]
    for name, overrides in broken.items():
        for kit, kit_env in {"talk": TALK_ENV, "control": CONTROL_ENV}.items():
            add(f"backend-{kit}-{name}", env=kit_env, backend=backend(overrides), model=[stream("openai", one) for one in script] + [stream("openai", turn("又好"))],
                steps=talk({"sleep": 0.3}, ask(QUESTIONS[1]), ask(QUESTIONS[2])))
    # 工具跑着的时候叫停
    def crawl(method, path, body):
        time.sleep(1.5)
        return j({"data": {"text": "慢"}})
    add("cancel-tool", env=CONTROL_ENV, backend=backend({"/api/v1/ai/control/invoke": crawl}), model=[stream("openai", script[0])], loose=True,
        steps=talk(ask(no_wait=True), {"until": "in_progress"}, {"rpc": "session/cancel", "params": {"sessionId": "$SID0"}, "notify": True}, {"until": "stopReason"}))
    # 互动块
    fake = "import sys;sys.stdin.read();"
    checkers = {"real": None, "silent": fake, "junk": fake + "print('hi')", "list": fake + "print([1])", "fatal": fake + "print('{\"fatal\": \"坏\\'了\"}')", "exit3": fake + "sys.exit(3)", "signal": fake + "import os;os.kill(os.getpid(),9)",
                "huge": fake + "print('x'*300000)", "problems": fake + "print('log');print('{\"ok\": false, \"text\": \"有两处\", \"errors\": [{\"code\": \"a\"}, {\"code\": null}, 3, {\"code\": \"a\"}]}')",
                "ok-empty": fake + "print('{\"ok\": 1, \"text\": \"\"}')", "bad-empty": fake + "print('{\"ok\": false}')", "early": "print('{\"ok\": true, \"text\": \"没问题 x\"}')"}
    for name, code in checkers.items():
        env = dict(OPENUI_ENV) if code is None else {**OPENUI_ENV, "RETAIN_OPENUI_CHECK": "$DIR/check.py", "RETAIN_OPENUI_NODE": sys.executable}
        script = [turn("", "", [("c1", "openui_spec", '{"sections": ["charts", "layout"]}')]), turn("", "", [("c2", "openui_check", json.dumps({"program": CARD}))]),
                  turn("", "", [("c3", "openui_check", json.dumps({"program": "root = Nope(1)\n" * 3000})), ("c4", "openui_check", '{"program": "root = X("}')]), turn("好")]
        add(f"openui-{name}", env=env, files={"check.py": code or ""}, model=[stream("openai", one) for one in script], steps=talk(ask()))
    for name, env in {"no-checker": {"RETAIN_OPENUI_CHECK": "/no/x.mjs", "RETAIN_OPENUI_NODE": "/no/node"}, "no-library": {"RETAIN_OPENUI_LIBRARY": ""}, "node-on-path": {"RETAIN_OPENUI_NODE": ""},
                      "no-prompt": {"RETAIN_OPENUI_PROMPT": "/no/x"}, "node-broken": {"RETAIN_OPENUI_NODE": str(REPO)}}.items():
        add(f"openui-{name}", env={**OPENUI_ENV, **env}, model=[stream("openai", turn("", "", [("c", "openui_check", json.dumps({"program": CARD}))])), stream("openai", turn("好"))], steps=talk(ask()))
    # 压缩对话
    said = [{"role": "user", "text": " 问 ", "page": 3, "document_title": "书"}, {"role": "assistant", "text": "答"}, {"role": "side_summary", "text": "结论", "page": 2}, {"role": None, "text": 5, "document_title": "x"}]
    requests = {"ok": {"kind": "compaction", "messages": said}, "side": {"kind": "side", "messages": said, "previous_summary": "之前 ", "max_chars": "300"}, "kind": {"kind": "x", "messages": said},
                "empty": {"kind": "side", "messages": []}, "chars": {"kind": "side", "messages": said, "max_chars": 99}, "chars-odd": {"kind": "side", "messages": said, "max_chars": "x"},
                "long": {"kind": "side", "max_chars": 100, "messages": [{"role": "user", "text": "长句子。" * 40000}]}, "bad-message": {"kind": "side", "messages": ["x"]}, "list": [1], "previous": {"kind": "side", "messages": said, "previous_summary": 3}}
    raws = {name: json.dumps(value, ensure_ascii=False).encode() for name, value in requests.items()} | {"blank": b"", "spaces": b"  ", "bad": b"{", "bad2": b'{"a" 1}'}
    for protocol in PROTOCOLS:
        for name, raw in raws.items():
            add(f"summarize-{protocol}-{name}", args=["summarize"], env={"RETAIN_ASK_API_PROTOCOL": protocol, "RETAIN_ASK_THINKING": "low"}, model=[stream(protocol, turn("摘要 " * 90, "想"))], steps=[{"raw": raw}])
        for name, reply in {"nothing": stream(protocol, turn(" ")), "401": j({"error": {"message": "bad key"}}, 401), "drop": (0, None, b"", "drop")}.items():
            add(f"summarize-{protocol}-model-{name}", args=["summarize"], env={"RETAIN_ASK_API_PROTOCOL": protocol}, model=[reply] * 4, steps=[{"raw": raws["ok"]}])
    add("summarize-no-key", args=["summarize"], env={"RETAIN_ASK_API_KEY": ""}, steps=[{"raw": raws["ok"]}])
    return out


def differences(name, scenario):
    python, rust = (Side(command, scenario).run() for command in ([sys.executable, "-m", "retainpdf_ask_agent"], [str(RUST)]))
    if scenario.get("loose"):
        # 叫停的时机两边差几毫秒：只比最后停在哪、之后的问答
        for side in (python, rust):
            side["stdout"] = [re.sub(r'"cancelled".*', '"cancelled"', line) for line in side["stdout"] if "_chunk" not in line and "usage_update" not in line]
            side["model requests"] = len(side["model requests"])
    if scenario.get("same_files") is False:
        python["files"] = rust["files"] = {}
    out = []
    for key in python:
        if python[key] != rust.get(key):
            out.append((key, python[key], rust.get(key)))
    return name, out


# 回放用的场景：不靠时机，也不起真的检查器
RECORDED = (r"(plain|junk|odd-text|stop-(length|refusal|pause)|event-.*|http-(401|402|500-list|503-text|obj)|drop|400s|400-then-ok|choose|loop-(book|control|openui)|place-(book|control)-\d+"
            r"|fuzz-(1|4)|think-(auto|max)-(fake|claude|gpt).*|kind|ok|side|chars|chars-odd|bad|bad2|blank|list|model-401|model-nothing)$|^(probe-anthropic|backend|env|odd-input|long-history|two-sessions)|^host-[1-5]?\d-|^openui-no-prompt")
NOT_RECORDED = r"^(env-(dns|refused.*|bad-window|port-ollama|bad-url|dead-backend|bad-backend))$|-regions-drop|-control-drop|backend-.*-image-huge|^openui-(?!no-prompt)"


def record(path, fuzz):
    """Python 版的结果存成一份，`tests/replay.rs` 照着它回放（没有 Python 也能测）。"""
    global PIECE
    PIECE = 25
    chosen = {name: one for name, one in scenarios(fuzz).items() if re.search(RECORDED, name) and not re.search(NOT_RECORDED, name)}
    out = {}

    def text(content):
        raw = content if isinstance(content, bytes) else b"".join(part for part in content if part)
        try:
            return raw.decode()
        except UnicodeDecodeError:
            return {"latin1": raw.decode("latin-1")}

    def one(item):
        name, scenario = item
        side = Side([sys.executable, "-m", "retainpdf_ask_agent"], scenario)
        result = side.run()
        state = side.server.state
        replies = {repr(one[:3]): one for one in state["backend_replies"] + state["route_replies"]}
        steps = [{**step, "raw": step["raw"].decode()} if "raw" in step else step for step in scenario["steps"] if "sleep" not in step]
        env = {key: value.replace(str(REPO), "$REPO") for key, value in scenario.get("env", {}).items() if value is not None and "proxy" not in key.lower()}
        for key in ("model", "backend"):
            seen = [[method, path, " ".join(f"{name}={value}" for name, value in headers if name != "accept"), body.decode()] for method, path, headers, body in state[f"{key}_seen"]]
            result[f"{key} requests"] = json.loads(side.plain(json.dumps(sorted(seen) if key == "backend" else seen, ensure_ascii=False).encode()))
        return name, {"args": scenario.get("args", []), "env": env, "unset": [key for key, value in scenario.get("env", {}).items() if value is None], "steps": steps, "files": scenario.get("files", {}),
                      "model": [[reply[0], reply[1], text(reply[2]), len(reply) > 3 and reply[3] == "drop"] for reply in scenario.get("model", [])[:len(state["model_seen"])]],
                      "replies": [[one[0], one[1], text(one[2]), one[3], one[4], text(one[5]), one[6] == "drop"] for one in replies.values()], "python": result}

    with ThreadPoolExecutor(5) as pool:
        out = dict(pool.map(one, chosen.items()))
    # 书、页图这些回应各场景都一样，只存一份，场景里写序号
    shared = []
    for scenario in out.values():
        for index, reply in enumerate(scenario["replies"]):
            if reply not in shared:
                shared.append(reply)
            scenario["replies"][index] = shared.index(reply)
    whole = {"replies": shared, "scenarios": out}
    Path(path).write_bytes(zlib.compress(json.dumps(json.loads(json.dumps(whole)), ensure_ascii=False).encode(), 9))
    print(f"存了 {len(out)} 个场景")


def show(key, python, rust):
    if isinstance(python, list) and isinstance(rust, list):
        for index in range(max(len(python), len(rust))):
            left, right = python[index] if index < len(python) else "（没有）", rust[index] if index < len(rust) else "（没有）"
            if left != right:
                at = next((i for i, (a, b) in enumerate(zip(left, right)) if a != b), min(len(left), len(right)))
                start = max(0, at - 150)
                return f"  {key}[{index}] 第 {at} 字起\n    python {left[start:at + 250]!r}\n    rust   {right[start:at + 250]!r}"
    return f"  {key}\n    python {str(python)[:400]}\n    rust   {str(rust)[:400]}"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", default="")
    parser.add_argument("--fuzz", type=int, default=40)
    parser.add_argument("--jobs", type=int, default=4)
    parser.add_argument("--record", default="")
    options = parser.parse_args()
    if options.record:
        return record(options.record, 40)
    chosen = {name: one for name, one in scenarios(options.fuzz).items() if re.search(options.only, name)}
    failed = 0
    with ThreadPoolExecutor(options.jobs) as pool:
        for name, found in pool.map(lambda item: differences(*item), chosen.items()):
            failed += bool(found)
            if found:
                print(f"✗ {name}")
                for one in found:
                    print(show(*one))
    print(f"{len(chosen)} 个场景，{failed} 个不一样")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
