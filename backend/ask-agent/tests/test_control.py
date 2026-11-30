"""AI 控制树（2026-11-29 第二期）：桥给了令牌，读书、记忆的工具都转给后端 `/ai/control/*`；「材料先给」照旧是 BookTools 的。
后端是假的（换掉 http）。"""
from __future__ import annotations

import base64
import json

from retainpdf_ask_agent.control import ControlBook
from retainpdf_ask_agent.control import make_control_tools

TOOLS = [
    {"name": "control_list", "description": "看能做什么", "input_schema": {"type": "object"}, "kind": "read", "read_only": True},
    {"name": "control_read", "description": "读", "input_schema": {"type": "object"}, "kind": "read", "read_only": True},
    {"name": "control_invoke", "description": "调", "input_schema": {"type": "object"}, "kind": "other", "read_only": False},
    {"name": "control_write", "description": "改", "input_schema": {"type": "object"}, "kind": "edit", "read_only": False},
    {"name": "read_pages", "description": "读页", "input_schema": {"type": "object", "required": ["pages"]}, "kind": "read",
     "invokes": "book.read_pages", "read_only": True},
    {"name": "search_book", "description": "找", "input_schema": {"type": "object"}, "kind": "search", "invokes": "book.search", "read_only": True},
    {"name": "view_page", "description": "看图", "input_schema": {"type": "object"}, "kind": "fetch", "invokes": "book.page_image", "read_only": True},
    {"name": "remember", "description": "记", "input_schema": {"type": "object"}, "kind": "other", "invokes": "memories.remember", "read_only": False},
    {"name": "search_memories", "description": "查", "input_schema": {"type": "object"}, "kind": "search", "invokes": "memories.search", "read_only": True},
]


class FakeBackend:
    def __init__(self, replies=None):
        self.calls = []
        self.replies = replies or {}

    def __call__(self, method, path, body, timeout):
        self.calls.append((method, path, body, timeout))
        if path == "/api/v1/ai/control/tools":
            return 200, "application/json", json.dumps({"data": {"version": 1, "tools": TOOLS}}).encode()
        if path.endswith(".jpg?width=1000"):
            return 200, "image/jpeg", b"jpeg-bytes"
        reply = self.replies.get((path, (body or {}).get("id")), {"text": "好", "is_error": False, "summary": "s", "title": "t"})
        if isinstance(reply, tuple):
            return reply
        return 200, "application/json", json.dumps({"data": reply}).encode()


class FakeBook:
    sentences = False

    def use_sentences(self):
        self.sentences = True

    def describe(self, name, arguments):
        return f"本地标题 {name}", "read"

    def overview(self):
        return "目录"


class FakeMemory:
    conversation_id = "conv-1"
    _turn = {"page": 7}

    def describe(self, name, arguments):
        return f"记忆 {name}", "other"

    def context(self):
        return {"memory_text": "x"}


def _tools(backend, book=None, memory=None):
    return make_control_tools(base_url="", api_key="k", token="ctl-1", book=book, memory=memory, http=backend)


def test_tools_come_from_the_control_tree_and_calls_go_there():
    backend = FakeBackend({("/api/v1/ai/control/invoke", "book.read_pages"):
                           {"text": "=== 第 2 页（1 块）===", "is_error": False, "summary": "第 2 页 1 块", "title": "读第 2 页"}})
    local = FakeBook()
    book, memory = _tools(backend, book=local, memory=FakeMemory())
    assert local.sentences, "控制模式下附带的上下文也按句标号"
    assert [spec["name"] for spec in book.specs()] == ["control_list", "control_read", "control_invoke", "control_write",
                                                         "read_pages", "search_book", "view_page"]
    assert book.specs()[4]["parameters"] == {"type": "object", "required": ["pages"]}
    assert [spec["name"] for spec in memory.specs()] == ["remember", "search_memories"]
    # 卡片：读书的照旧用本地标题开卡片，结果里带回控制树的标题；「材料先给」照旧是 BookTools 的
    assert book.describe("read_pages", {"pages": [2]}) == ("本地标题 read_pages", "read")
    assert book.describe("control_list", {}) == ("看能做什么：/", "read")
    # 系统提示词里的「这本书」取控制树的 /book/overview（知道原文 PDF 共几页）；取一次留着
    assert book.overview() == "好"
    assert sum(1 for call in backend.calls if call[1] == "/api/v1/ai/control/read") == 1
    assert book.overview() == "好" and sum(1 for call in backend.calls if call[1] == "/api/v1/ai/control/read") == 1
    # 控制树读不到就用本地拼的
    broken, _ = _tools(FakeBackend({("/api/v1/ai/control/read", None): (500, "application/json", b"{}")}), book=FakeBook(), memory=None)
    assert broken.overview() == "目录"
    result = book.run("read_pages", {"pages": [2]})
    assert (result.text, result.summary, result.title, result.is_error) == ("=== 第 2 页（1 块）===", "第 2 页 1 块", "读第 2 页", False)
    method, path, body, _ = backend.calls[-1]
    assert (method, path, body) == ("POST", "/api/v1/ai/control/invoke", {"id": "book.read_pages", "args": {"pages": [2]}})
    # 记忆带这一问的出处页；开会话的上下文照旧
    memory.run("remember", {"text": "用户喜欢短回答", "scope": "user"})
    assert backend.calls[-1][2] == {"id": "memories.remember", "args": {"text": "用户喜欢短回答", "scope": "user"}, "turn": {"page": 7}}
    assert memory.context() == {"memory_text": "x"} and memory.conversation_id == "conv-1"
    # 四个控制工具各对一个接口；改译文的 invoke 等得久（后端要问用户）
    book.run("control_list", {"path": "/book"})
    assert backend.calls[-1][1:3] == ("/api/v1/ai/control/list", {"path": "/book"})
    book.run("control_invoke", {"id": "book.revise_translation", "args": {"item_id": "p001-b0001"}})
    assert backend.calls[-1][1:3] == ("/api/v1/ai/control/invoke", {"id": "book.revise_translation", "args": {"item_id": "p001-b0001"}})
    assert backend.calls[-1][3] > 600
    book.run("control_write", {"path": "/settings/memory", "value": False})
    assert backend.calls[-1][1:3] == ("/api/v1/ai/control/write", {"path": "/settings/memory", "value": False})


def test_page_images_are_fetched_from_the_path_the_tree_gives():
    backend = FakeBackend({("/api/v1/ai/control/invoke", "book.page_image"): {
        "text": "第 2 页原文的图（宽 1000 像素）。", "is_error": False, "summary": "图", "title": "看第 2 页的原文图",
        "image": {"path": "/api/v1/documents/doc-1/files/pages/2.jpg?width=1000", "mime": "image/jpeg"}}})
    book, _ = _tools(backend, book=FakeBook())
    result = book.run("view_page", {"page": 2})
    assert result.images == [("image/jpeg", base64.b64encode(b"jpeg-bytes").decode())]
    assert backend.calls[-1][:2] == ("GET", "/api/v1/documents/doc-1/files/pages/2.jpg?width=1000")


def test_without_a_book_only_the_control_tools_and_errors_reach_the_model():
    backend = FakeBackend({("/api/v1/ai/control/invoke", "book.read_pages"): (401, "application/json", b'{"message": "control session required"}')})
    book, memory = _tools(backend)
    assert memory is None
    assert [spec["name"] for spec in book.specs()] == ["control_list", "control_read", "control_invoke", "control_write"]
    assert book.describe("control_read", {"path": "/settings/memory"})[0] == "读 /settings/memory"
    try:
        book.overview
    except AttributeError:
        pass
    else:
        raise AssertionError("no book, no material")
    gone = book.run("read_pages", {"pages": [1]})
    assert gone.is_error and "HTTP 401" in gone.text and "令牌作废" in gone.text


def test_no_token_or_no_tree_falls_back_to_the_old_tools():
    assert make_control_tools(base_url="http://127.0.0.1:1", api_key="k", token="", book=None, memory=None) is None

    def down(method, path, body, timeout):
        raise OSError("connection refused")

    assert make_control_tools(base_url="", api_key="k", token="ctl-1", book=None, memory=None, http=down) is None
    old_backend = lambda method, path, body, timeout: (404, "application/json", b'{"message": "not found"}')  # noqa: E731
    assert make_control_tools(base_url="", api_key="k", token="ctl-1", book=None, memory=None, http=old_backend) is None
    assert isinstance(_tools(FakeBackend())[0], ControlBook)
