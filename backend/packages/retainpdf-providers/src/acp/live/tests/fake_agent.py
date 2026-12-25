#!/usr/bin/env python3
"""测试用的假 ACP agent：真子进程，走 stdio。不联网、不调模型。

剧本由提示词的最后一行选（`say`、`tools`、`stubborn`……，后面可以带参数），或者环境变量 `FAKE`（握手阶段的毛病，逗号隔开）。
`FAKE_LOG` 指一个文件：收到的每条消息记一行，测试据此核对 agent 到底听到了什么。
"""
import json
import os
import subprocess
import sys
import threading
import time

FAKE = {part.partition("=")[0]: part.partition("=")[2] for part in os.environ.get("FAKE", "").split(",") if part}
LOG = os.environ.get("FAKE_LOG")
STATE = os.environ.get("FAKE_STATE")  # 「agent 那边存着的会话」：一个目录，一个会话一个文件
write_lock = threading.Lock()
cancelled = threading.Event()
answers: dict = {}
answered = threading.Condition()
turn = 0
# 一起来就有的帮手（像 MCP 服务），自立进程组；拿着它的 stdin，假 agent 没了它也走（测试结束时不会等收尾）
helper = subprocess.Popen(["cat"], start_new_session=True, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL)
HELPER = helper.pid


def raw(data: bytes) -> None:
    with write_lock:
        sys.stdout.buffer.write(data)
        sys.stdout.buffer.flush()


def send(message: dict) -> None:
    raw(json.dumps({"jsonrpc": "2.0", **message}, ensure_ascii=False).encode() + b"\n")


def update(session: str, what: str, /, **fields) -> None:
    send({"method": "session/update", "params": {"sessionId": session, "update": {"sessionUpdate": what, **fields}}})


def text(session: str, value: str, kind: str = "agent_message_chunk") -> None:
    update(session, kind, content={"type": "text", "text": value})


def ask(method: str, params: dict, key: str):
    """问客户端，等回答。"""
    send({"id": key, "method": method, "params": params})
    with answered:
        answered.wait_for(lambda: key in answers)
        return answers.pop(key)


def permission(session: str, key: str, tool: str) -> dict:
    return ask("session/request_permission", {
        "sessionId": session, "toolCall": {"toolCallId": tool, "title": "删掉文件", "kind": "delete", "status": "pending"},
        "options": [{"optionId": "yes", "name": "允许", "kind": "allow_once"}, {"optionId": "no", "name": "拒绝", "kind": "reject_once"}],
    }, key)


def options(level: str) -> list:
    return [
        {"id": "model", "name": "Model", "category": "model", "type": "select", "currentValue": "m1", "options": [{"value": "m1", "name": "M1"}]},
        {"id": "thought_level", "name": "Thinking", "category": "thought_level", "type": "select", "currentValue": level,
         "options": [{"value": "low", "name": "Low"}, {"value": "high", "name": "High"}]},
    ]


def run_prompt(request_id, params) -> None:
    global turn
    turn += 1
    session = params["sessionId"]
    script = params["prompt"][-1].get("text", "").strip().splitlines()[-1] if params["prompt"][-1].get("text") else "say"
    name, _, argument = script.partition(" ")
    name = name.lstrip("/")
    result = {"stopReason": "end_turn"}
    if STATE:
        with open(os.path.join(STATE, session), "a", encoding="utf-8") as file:
            file.write(script + "\n")
    if name == "say":
        for piece in ["你", "好", "，世界🙂"]:
            text(session, piece)
        update(session, "usage_update", used=100, size=1000, cost={"amount": 0.5, "currency": "USD"},
               _meta={"retainpdf": {"usage": {"input_tokens": 10 * turn, "output_tokens": 3}}})
    elif name == "slow":
        # 一段一段慢慢说：slow 段数 每段间隔秒数
        count, _, delay = argument.partition(" ")
        for index in range(int(count)):
            if cancelled.is_set():
                break
            text(session, f"{index}。")
            time.sleep(float(delay or 0.05))
    elif name == "tools":
        text(session, "先想想", "agent_thought_chunk")
        update(session, "tool_call_update", toolCallId="t1", status="in_progress")
        update(session, "tool_call", toolCallId="t1", title="读第 3 页", name="read_pages", kind="read", status="pending", rawInput={"pages": "3"})
        update(session, "tool_call", toolCallId="t1", title="读第 3 页", name="read_pages", kind="read", status="pending", rawInput={"pages": "3"})
        update(session, "tool_call_update", toolCallId="t1", status="completed", content=[{"type": "content", "content": {"type": "text", "text": "第三页的字"}}],
               locations=[{"path": "p003", "line": 1}])
        update(session, "tool_call", toolCallId="t2", title="没说完成", kind="other", status="in_progress")
        update(session, "plan", entries=[{"content": "读书", "priority": "high", "status": "completed"}])
        update(session, "something_new", whatever=1)
        text(session, "读完了")
    elif name == "zombie":
        # 上一轮的工具现在才说完成
        update(session, "tool_call_update", toolCallId=argument, status="completed", title="上一轮的")
        text(session, "这一轮")
    elif name == "nothing":
        pass
    elif name == "command":
        # 跑一条命令；按停止时只结束这一轮，命令自己不收（Codex 就是这样）
        update(session, "tool_call", toolCallId="cmd", title="sleep 60", kind="execute", status="in_progress", rawInput={"command": "sleep 60"})
        process = subprocess.Popen(["sleep", "60"], start_new_session=True, stdout=subprocess.DEVNULL)
        text(session, f"{HELPER} {process.pid}")
        cancelled.wait()
    elif name == "tick":
        update(session, "tool_call_update", toolCallId="bg-1", status="in_progress")
        text(session, "好了")
    elif name == "book":
        update(session, "tool_call", toolCallId="b1", title="execute", kind="execute", status="in_progress", rawInput={})
        update(session, "tool_call_update", toolCallId="b1", rawInput={"code": "tools.retainpdf.read_pages({pages:[12]})"})
        update(session, "tool_call_update", toolCallId="b1", title="execute", status="completed")
        text(session, "读完了")
    elif name == "swallow":
        # 模型报了错，自己不说，照样报正常结束；报错写在后端给的文件里（pi-acp 加我们的扩展就是这样）
        with open(os.environ["RETAIN_PI_ERROR_FILE"], "w", encoding="utf-8") as file:
            json.dump({"message": argument}, file)
    elif name == "stubborn":
        # 不理会取消，也不结束；argument 是额外起的孙进程数
        text(session, "停不下来")
        time.sleep(600)
    elif name == "crash":
        text(session, "说到一半")
        print("fatal: 内存不够 key=sk-abcdefghijklmnop", file=sys.stderr, flush=True)
        time.sleep(0.05)
        os._exit(3)
    elif name == "noise":
        text(session, "一")
        raw(b"[INFO] some library printed this\n")
        raw(b"{broken json\n")
        raw(b"\xff\xfe\x00 not utf-8\n")
        raw(b"\n")
        text(session, "二")
    elif name == "huge":
        raw(b'{"jsonrpc":"2.0","method":"session/update","params":"' + b"x" * int(argument) + b'"}\n')
        time.sleep(600)
    elif name == "permission":
        outcome = permission(session, "perm-1", "t9")
        text(session, "得到：" + json.dumps(outcome, sort_keys=True))
    elif name == "ask-crash":
        # 问了权限不等回答，自己先倒下
        threading.Thread(target=permission, args=(session, "perm-1", "t9"), daemon=True).start()
        time.sleep(float(argument))
        os._exit(4)
    elif name == "question":
        reply = ask("elicitation/create", {"sessionId": session, "mode": "form", "message": "哪一章？",
                                           "requestedSchema": {"type": "object", "properties": {"chapter": {"type": "string"}}}}, "q-1")
        text(session, "得到：" + json.dumps(reply, sort_keys=True, ensure_ascii=False))
    elif name == "stranger":
        outcome = permission("someone-else", "perm-x", "tx")
        update("someone-else", "agent_message_chunk", content={"type": "text", "text": "别的会话的话"})
        reply = ask("fs/read_text_file", {"sessionId": session, "path": "/etc/passwd"}, "fs-1")
        text(session, json.dumps({"permission": outcome, "fs": reply}, sort_keys=True))
    elif name == "late":
        # 取消以后：先问一次权限，再按规矩回 cancelled，然后又冒出迟到的内容、工具更新和用量
        update(session, "tool_call", toolCallId="late-tool", title="慢工具", status="in_progress")
        text(session, "本轮的字")
        cancelled.wait()
        outcome = permission(session, "perm-late", "late-tool")
        with open(LOG, "a", encoding="utf-8") as file:
            file.write(json.dumps({"late_permission": outcome}) + "\n")
        send({"id": request_id, "result": {"stopReason": "cancelled"}})

        def trailing():
            for _ in range(10):
                time.sleep(0.03)
                text(session, "迟到的字")
                update(session, "tool_call_update", toolCallId="late-tool", status="completed", title="迟到的工具")
                update(session, "usage_update", used=999, _meta={"usage": {"inputTokens": 99999}})
        threading.Thread(target=trailing, daemon=True).start()
        return
    elif name == "usage":
        # 缺字段的用量：usage 已用 [总量]
        used, _, size = argument.partition(" ")
        update(session, "usage_update", used=int(used), **({"size": int(size)} if size else {}))
        result["usage"] = {"inputTokens": int(used), "outputTokens": 1}
    elif name == "error":
        send({"id": request_id, "error": json.loads(argument)})
        return
    elif name == "env":
        text(session, json.dumps({key: os.environ.get(key, "") for key in argument.split()}))
    elif name == "family":
        # 起一个另立会话、不理 SIGTERM 的孙进程，把它的号说出来
        child = subprocess.Popen(
            [sys.executable, "-c", "import signal, time; signal.signal(signal.SIGTERM, signal.SIG_IGN); print('up', flush=True); time.sleep(600)"],
            start_new_session=True, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE)
        child.stdout.readline()
        text(session, str(child.pid))
        if argument == "crash":
            time.sleep(0.05)
            os._exit(1)
    elif name == "heard":
        text(session, json.dumps([block.get("text", "") for block in params["prompt"]], ensure_ascii=False))
    else:
        text(session, "收到：" + script)
    if cancelled.is_set():
        result["stopReason"] = "cancelled"
    send({"id": request_id, "result": result})


def handle(message: dict) -> None:
    method, request_id, params = message.get("method"), message.get("id"), message.get("params") or {}
    if method is None:
        with answered:
            answers[request_id] = message.get("result", message.get("error"))
            answered.notify_all()
        return
    if method == "initialize":
        if "mute-initialize" in FAKE:
            print("还在加载插件", file=sys.stderr, flush=True)
            return
        if "exit" in FAKE:
            print("Error: cannot find module 'x'", file=sys.stderr, flush=True)
            os._exit(7)
        caps = {"promptCapabilities": {"image": "image" in FAKE}, "loadSession": "load" in FAKE}
        if "resume" in FAKE:
            caps["sessionCapabilities"] = {"resume": {}}
        if "smart" in FAKE:
            caps["_meta"] = {"retainpdf": {"selection": True, "conversation": True}}
        send({"id": request_id, "result": {"protocolVersion": 1, "agentCapabilities": caps}})
    elif method == "session/new":
        if "mute-new" in FAKE:
            return
        if "login" in FAKE:
            send({"id": request_id, "error": {"code": -32000, "message": "Authentication required"}})
            return
        session = f"s-{os.getpid()}"
        if STATE:
            open(os.path.join(STATE, session), "w", encoding="utf-8").close()
        if "early" in FAKE:
            # 会话编号还没告诉客户端，更新先到了
            update(session, "usage_update", used=7, size=70)
            for _ in range(int(FAKE["early"] or 0)):
                update(session, "available_commands_update", availableCommands=[])
        send({"id": request_id, "result": {"sessionId": session, "configOptions": options("low")}})
    elif method in ("session/resume", "session/load"):
        if "busy" in FAKE:
            send({"id": request_id, "error": {"code": -32603, "message": "Session is locked by another process"}})
        elif "mute-load" in FAKE:
            return
        elif STATE and os.path.exists(os.path.join(STATE, params["sessionId"])):
            if method == "session/load":
                text(params["sessionId"], "以前的问", "user_message_chunk")
                text(params["sessionId"], "以前的答")
                update(params["sessionId"], "usage_update", used=77, size=770)
            send({"id": request_id, "result": {"configOptions": options("low")}})
            if method == "session/load":
                # 有的 agent 回了响应还在放
                time.sleep(0.1)
                text(params["sessionId"], "放晚了的旧内容")
        else:
            send({"id": request_id, "error": {"code": -32002, "message": "Resource not found"}})
    elif method == "session/set_config_option":
        if "mute-config" in FAKE:
            return
        if "stuck-config" in FAKE:
            send({"id": request_id, "error": {"code": -32602, "message": "no"}})
        else:
            send({"id": request_id, "result": {"configOptions": options(params["value"])}})
    elif method == "session/prompt":
        cancelled.clear()
        threading.Thread(target=run_prompt, args=(request_id, params), daemon=True).start()
    elif method == "session/cancel":
        cancelled.set()
    elif request_id is not None:
        send({"id": request_id, "error": {"code": -32601, "message": f"no {method}"}})


for line in sys.stdin.buffer:
    if LOG:
        with open(LOG, "ab") as file:
            file.write(line)
    handle(json.loads(line))
if "deaf" in FAKE:
    time.sleep(600)
