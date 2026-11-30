"""AI 控制树（只用标准库，2026-11-29 第二期）：读书、记忆的工具都转给后端的 `/ai/control/*`，书由桥定（控制会话令牌）。
方案 docs/ops/planning/reader-ask/20261129-AI控制树.md，接口 docs/api/16-AI/03-AI控制树.md。

- 工具定义从 `GET /ai/control/tools` 取一次：四个控制工具（`control_list` / `control_read` / `control_invoke` / `control_write`）和
  快捷方式（`read_pages`、`search_book`、`view_page`、`remember`、`search_memories`，和以前这里自己的一字一样）。
- 调用都是 `POST /ai/control/...`，请求头带桥给的令牌；结果的 `text` 原样给模型，有页图（`image.path`）就拿读书的密钥取来一起给。
- 改译文（`control_invoke` 调 `book.revise_translation`）后端经桥问用户，最多等 10 分钟，所以 `invoke` 的超时比别的长。
- 「材料先给」（`overview`、`prefetch`、`background`、`carries_text`、`warm`）还是 `tools.BookTools` 做，这里原样转给它。
- 桥没给令牌、或取不到工具定义（后端太旧、没开）：`__main__` 照旧用以前的 `BookTools`、`MemoryTools`。
"""
from __future__ import annotations

import base64
import json
import urllib.error
import urllib.request
from typing import Any, Callable

from retainpdf_ask_agent.tools import BookTools
from retainpdf_ask_agent.tools import MAX_IMAGE_BYTES
from retainpdf_ask_agent.tools import ToolResult
from retainpdf_ask_agent.tools import tool_error

CONTROL_SESSION_HEADER = "X-RetainPDF-Control-Session"
CONTROL_TOOLS = ("control_list", "control_read", "control_invoke", "control_write")
MEMORY_SHORTCUTS = ("remember", "search_memories")
TIMEOUT_SECS = 60
# 改译文要等用户点（后端最多等 10 分钟）
INVOKE_TIMEOUT_SECS = 11 * 60
IMAGE_TIMEOUT_SECS = 90

# (方法, 路径, 请求体或 None, 超时) → (状态码, Content-Type, 内容)；连不上抛 OSError
HttpCall = Callable[[str, str, Any, float], tuple[int, str, bytes]]


def default_http(base_url: str, api_key: str, token: str) -> HttpCall:
    """标准库的请求：带 `X-API-Key` 和控制会话令牌；不走系统代理（后端在本机回环地址上）。"""
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def call(method: str, path: str, body: Any, timeout: float) -> tuple[int, str, bytes]:
        data = None if body is None else json.dumps(body, ensure_ascii=False).encode("utf-8")
        headers = {"X-API-Key": api_key, CONTROL_SESSION_HEADER: token, "Accept": "*/*"}
        if data is not None:
            headers["Content-Type"] = "application/json"
        request = urllib.request.Request(base_url.rstrip("/") + path, data=data, headers=headers, method=method)
        try:
            with opener.open(request, timeout=timeout) as response:
                return response.status, response.headers.get("Content-Type", ""), response.read()
        except urllib.error.HTTPError as error:
            return error.code, error.headers.get("Content-Type", "") if error.headers else "", error.read() or b""

    return call


def _data(status: int, raw: bytes) -> tuple[Any, str]:
    try:
        payload = json.loads(raw.decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return None, f"HTTP {status}"
    if 200 <= status < 300 and isinstance(payload, dict):
        return payload.get("data"), ""
    message = payload.get("message") if isinstance(payload, dict) else ""
    hint = "（这次会话的令牌作废了：连接断过，重开提问窗）" if status == 401 else ""
    return None, f"HTTP {status}：{message or ''}{hint}"


class ControlClient:
    """一条控制会话。`http` 可以换成假的（测试）。"""

    def __init__(self, *, http: HttpCall):
        self.http = http
        self._tools: list[dict[str, Any]] | None = None

    def tools(self) -> list[dict[str, Any]] | None:
        """后端报的工具定义；取不到是 None。"""
        if self._tools is None:
            try:
                status, _, raw = self.http("GET", "/api/v1/ai/control/tools", None, TIMEOUT_SECS)
            except OSError:
                return None
            data, problem = _data(status, raw)
            tools = (data or {}).get("tools") if isinstance(data, dict) else None
            if problem or not isinstance(tools, list):
                return None
            self._tools = [tool for tool in tools if isinstance(tool, dict) and tool.get("name")]
        return self._tools

    def tool(self, name: str) -> dict[str, Any] | None:
        return next((tool for tool in self.tools() or [] if tool.get("name") == name), None)

    def call(self, name: str, arguments: dict[str, Any], *, page: int | None = None) -> ToolResult:
        tool = self.tool(name)
        if tool is None:
            return tool_error(f"没有工具 {name}")
        invokes = tool.get("invokes")
        if invokes:
            path, body = "/api/v1/ai/control/invoke", {"id": invokes, "args": arguments}
        elif name == "control_invoke":
            path, body = "/api/v1/ai/control/invoke", {"id": arguments.get("id"), "args": arguments.get("args") or {}}
        elif name == "control_write":
            path, body = "/api/v1/ai/control/write", {"path": arguments.get("path"), "value": arguments.get("value")}
        else:
            path, body = f"/api/v1/ai/control/{name.removeprefix('control_')}", {"path": arguments.get("path")}
        if path.endswith("/invoke") and page:
            body["turn"] = {"page": page}
        timeout = INVOKE_TIMEOUT_SECS if path.endswith("/invoke") else TIMEOUT_SECS
        try:
            status, _, raw = self.http("POST", path, body, timeout)
        except OSError as error:
            return tool_error(f"连不上 RetainPDF 后端：{error}")
        data, problem = _data(status, raw)
        if problem or not isinstance(data, dict):
            return tool_error(f"控制树没有回结果：{problem or '后端回的不对'}")
        result = ToolResult(text=str(data.get("text") or ""), is_error=bool(data.get("is_error")),
                            summary=str(data.get("summary") or ""), title=str(data.get("title") or ""),
                            meta=data["meta"] if isinstance(data.get("meta"), dict) else {})
        image = data.get("image")
        if isinstance(image, dict) and image.get("path"):
            return self._with_image(result, str(image["path"]), str(image.get("mime") or "image/jpeg"))
        return result

    def _with_image(self, result: ToolResult, path: str, mime: str) -> ToolResult:
        try:
            status, content_type, raw = self.http("GET", path, None, IMAGE_TIMEOUT_SECS)
        except OSError as error:
            return tool_error(f"取不到这一页的图：{error}")
        if status != 200:
            hint = "（这一页还没排好，或这个任务没有译文 PDF）" if b"not_ready" in raw else ""
            return tool_error(f"取不到这一页的图（HTTP {status}）{hint}")
        mime = content_type.split(";")[0].strip().lower() or mime
        if not mime.startswith("image/"):
            return tool_error(f"取不到这一页的图：后端回的不是图片（{mime}）")
        if len(raw) > MAX_IMAGE_BYTES:
            return tool_error(f"这一页的图太大（{len(raw) // 1024} KB），没有给你看；用 read_pages 读文字。")
        result.images = [(mime, base64.b64encode(raw).decode("ascii"))]
        return result


def _spec(tool: dict[str, Any]) -> dict[str, Any]:
    return {"name": tool["name"], "description": tool.get("description") or "", "parameters": tool.get("input_schema") or {"type": "object"}}


def _control_title(name: str, arguments: dict[str, Any]) -> str:
    if name == "control_list":
        return f"看能做什么：{arguments.get('path') or '/'}"
    if name == "control_read":
        return f"读 {arguments.get('path') or ''}"
    if name == "control_invoke":
        return f"调 {arguments.get('id') or ''}"
    return f"改 {arguments.get('path') or ''}"


class ControlBook:
    """读书和控制工具（`server.Tools`）：四个控制工具，有书时再加读书的三个快捷方式；「材料先给」交给 `book`。"""

    def __init__(self, control: ControlClient, book: BookTools | None):
        self.control = control
        self.book = book
        self._overview: str | None = None
        if book is not None:
            # 控制树读书的原文按句标号；附带的上下文也一样标，出处写法一致（2026-11-30）
            book.use_sentences()
        names = [*CONTROL_TOOLS, *(("read_pages", "search_book", "view_page") if book is not None else ())]
        self._specs = [_spec(tool) for tool in control.tools() or [] if tool.get("name") in names]

    def specs(self) -> list[dict[str, Any]]:
        return self._specs

    def describe(self, name: str, arguments: dict[str, Any]) -> tuple[str, str]:
        kind = str((self.control.tool(name) or {}).get("kind") or "other")
        if name in CONTROL_TOOLS or self.book is None:
            return _control_title(name, arguments), kind
        return self.book.describe(name, arguments)[0], kind

    def run(self, name: str, arguments: dict[str, Any]) -> ToolResult:
        return self.control.call(name, arguments)

    def _control_overview(self) -> str:
        """系统提示词里的「这本书」：取控制树的 /book/overview（知道原文 PDF 共几页、识别过哪几页，2026-11-30）；取不到用本地拼的。"""
        if self._overview is None:
            result = self.control.call("control_read", {"path": "/book/overview"})
            if not result.is_error and result.text.strip():
                self._overview = result.text
            else:
                return self.book.overview() if self.book is not None else ""
        return self._overview

    def __getattr__(self, name: str) -> Any:
        # warm、prefetch、background、carries_text：书的材料照旧由 BookTools 取
        # overview：有书时取控制树的（没书时和以前一样没有这个属性）
        if name == "overview" and self.__dict__.get("book") is not None:
            return self._control_overview
        if self.book is None or name.startswith("_"):
            raise AttributeError(name)
        return getattr(self.book, name)


class ControlMemory:
    """记忆的两个快捷方式转给控制树；开会话的上下文、这一问的出处照旧是 `memory.MemoryTools` 的。"""

    def __init__(self, control: ControlClient, memory: Any):
        self.control = control
        self.memory = memory
        self._specs = [_spec(tool) for tool in control.tools() or [] if tool.get("name") in MEMORY_SHORTCUTS]

    def specs(self) -> list[dict[str, Any]]:
        return self._specs

    def handles(self, name: str) -> bool:
        return name in MEMORY_SHORTCUTS

    def describe(self, name: str, arguments: dict[str, Any]) -> tuple[str, str]:
        return self.memory.describe(name, arguments)

    def run(self, name: str, arguments: dict[str, Any]) -> ToolResult:
        page = getattr(self.memory, "_turn", {}).get("page")
        return self.control.call(name, arguments, page=page if isinstance(page, int) else None)

    def __getattr__(self, name: str) -> Any:
        if name.startswith("_"):
            raise AttributeError(name)
        return getattr(self.memory, name)


def make_control_tools(*, base_url: str, api_key: str, token: str, book: BookTools | None, memory: Any,
                       http: HttpCall | None = None) -> tuple[Any, Any] | None:
    """桥给了令牌、取得到工具定义：返回（读书和控制的工具，记忆的工具）；否则 None（照旧用以前的）。"""
    if not token or not (base_url or http):
        return None
    control = ControlClient(http=http or default_http(base_url, api_key, token))
    if not control.tools():
        return None
    return ControlBook(control, book), (ControlMemory(control, memory) if memory is not None else None)


__all__ = ["CONTROL_SESSION_HEADER", "ControlBook", "ControlClient", "ControlMemory", "make_control_tools"]
