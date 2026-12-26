"""重排 agent 的循环：问模型 → 跑它要的工具 → 把结果给它，直到它不再调工具。

排成什么样由一段任务文字说（``task``），怎么排由模型决定；这里不挑页、不打分、不选版本、不改稿。harness 管的只有：

- 上限（``Limits``）：防失控用，放得宽。到了就交出最后一个编译通过的版本，说明是哪个上限；
- 模型说完了以后查一次事实：``main.typ`` 能不能编译、哪些块的文字没找到，告诉它一次，补不补它定；
- 请求失败重试几次；记录全过程（``record.py``）。

模型调用由调用方给：``stream_fn(messages, cancel, tools=…, tool_choice="auto")``，产出的事件和提问 agent 的一样
（``thought`` / ``text`` / ``tool_call`` / ``native`` / ``usage`` / ``stop``）。能重试的错误抛 ``RetryableModelError``。
"""
from __future__ import annotations

import json
import threading
import time
from dataclasses import dataclass
from dataclasses import field
from pathlib import Path
from typing import Any, Callable, Iterator

from retainpdf_layout_agent.check import Block
from retainpdf_layout_agent.check import Missing
from retainpdf_layout_agent.check import describe
from retainpdf_layout_agent.check import missing_blocks
from retainpdf_layout_agent.prompts import load_prompt
from retainpdf_layout_agent.record import RunLog
from retainpdf_layout_agent.record import merged
from retainpdf_layout_agent.tools import MAIN
from retainpdf_layout_agent.tools import SPECS
from retainpdf_layout_agent.tools import ToolBox
from retainpdf_layout_agent.tools import Version

StreamFn = Callable[..., Iterator[tuple[str, Any]]]
RETRY_SECONDS = (2.0, 10.0, 30.0)
TRUNCATED = "你上一条回答到了单次长度上限，被截断了。接着做；长文件分几次写。"


class RetryableModelError(RuntimeError):
    """过一会儿再发可能就好的错误（限流、服务商 5xx、断网）。"""


@dataclass(frozen=True)
class Limits:
    """防失控的上限。``tokens`` 是各次请求输入加输出的总和，缓存命中的也算在内。"""

    requests: int = 100
    tokens: int = 8_000_000
    seconds: float = 3600.0


@dataclass
class RunResult:
    """``status``：``done`` 模型说完了；``limit`` 到了上限；``error`` 模型请求失败；``refused`` 模型拒绝；``cancelled`` 用户停的。
    ``version`` 是交出来的那一版（一版都没编译过是 None）；``error`` 是模型请求失败时原来的异常，文字没抹过密钥。"""

    status: str
    note: str
    version: Version | None
    message: str = ""
    requests: int = 0
    tool_calls: int = 0
    usage: dict[str, int] = field(default_factory=dict)
    missing: list[Missing] = field(default_factory=list)
    seconds: float = 0.0
    error: Exception | None = None

    @property
    def pdf(self) -> Path | None:
        return self.version.pdf if self.version else None


class _Stop(Exception):
    def __init__(self, status: str, note: str, error: Exception | None = None) -> None:
        super().__init__(note)
        self.status = status
        self.note = note
        self.error = error


class LayoutAgent:
    def __init__(self, stream_fn: StreamFn, toolbox: ToolBox, *, blocks: list[Block], limits: Limits = Limits(),
                 sleep: Callable[[float], None] = time.sleep) -> None:
        self.stream_fn = stream_fn
        self.toolbox = toolbox
        self.blocks = blocks
        self.limits = limits
        self.log: RunLog = toolbox.log
        self._sleep = sleep
        self._cancel = threading.Event()
        self._started = 0.0
        self._told_missing = False
        self._told_broken = ""
        self.requests = 0
        self.tool_calls = 0
        self.usage: dict[str, int] = {}

    def run(self, task: str | None = None) -> RunResult:
        self._started = time.monotonic()
        timer = threading.Timer(self.limits.seconds, self._cancel.set)
        timer.daemon = True
        timer.start()
        message = ""
        error: Exception | None = None
        try:
            message = self._loop(task or load_prompt("default_task.txt"))
            status, note = "done", ""
        except _Stop as stop:
            status, note, error = stop.status, stop.note, stop.error
        except KeyboardInterrupt:
            status, note = "cancelled", "用户停的"
        finally:
            timer.cancel()
        result = self._finish(status, note, message)
        result.error = error
        return result

    # ---- 循环 ----

    def _loop(self, task: str) -> str:
        opening = (f"## 任务\n\n{task.strip()}\n\n## 工作目录\n\n{self.toolbox.workspace.list()}\n\n"
                   f"（这次最多 {self.limits.requests} 次请求、{self.limits.seconds / 60:g} 分钟。）")
        messages: list[dict[str, Any]] = [{"role": "system", "content": load_prompt("layout_system.txt")},
                                          {"role": "user", "content": opening}]
        self.log.event("start", limits=vars(self.limits), messages=messages, tools=[spec["name"] for spec in SPECS])
        while True:
            text, calls, native, stop = self._ask(messages)
            if text or calls:
                messages.append({"role": "assistant", "content": text, "native": native,
                                 **({"tool_calls": calls} if calls else {})})
            if calls:
                messages += [self._call(call) for call in calls]
                continue
            if stop == "refusal":
                raise _Stop("refused", "模型拒绝继续")
            follow_up = TRUNCATED if stop == "max_tokens" else self._review()
            if not follow_up:
                return text
            self.log.event("harness", text=follow_up)
            messages.append({"role": "user", "content": follow_up})

    def _check_limits(self) -> None:
        tokens = self.usage.get("input_tokens", 0) + self.usage.get("output_tokens", 0)
        if self._cancel.is_set() or time.monotonic() - self._started >= self.limits.seconds:
            raise _Stop("limit", f"到了时间上限（{self.limits.seconds:g} 秒）")
        if self.requests >= self.limits.requests:
            raise _Stop("limit", f"到了请求次数上限（{self.limits.requests} 次）")
        if tokens >= self.limits.tokens:
            raise _Stop("limit", f"到了 token 上限（用了 {tokens}，上限 {self.limits.tokens}）")

    def _ask(self, messages: list[dict[str, Any]]) -> tuple[str, list[dict[str, Any]], Any, str]:
        """问一次模型。能重试的错误等一会儿再发，每次都算请求次数。"""
        for wait in (*RETRY_SECONDS, None):
            self._check_limits()
            self.requests += 1
            events: list[tuple[str, Any]] = []
            try:
                for event in self.stream_fn(messages, self._cancel, tools=SPECS, tool_choice="auto"):
                    events.append(event)
                break
            except RetryableModelError as error:
                problem = self.log.redact(str(error))  # 服务商的报错里可能带着密钥
                self.log.event("model_error", request=self.requests, error=problem, retry_in=wait)
                if wait is None:
                    raise _Stop("error", f"模型请求失败，重试 {len(RETRY_SECONDS)} 次都不行：{problem}", error) from error
                self._sleep(wait)
            except Exception as error:  # noqa: BLE001 - 别的模型错误（Key 不对、上下文太长……）重发没用，交出已有的
                problem = self.log.redact(f"{type(error).__name__}: {error}")
                self.log.event("model_error", request=self.requests, error=problem)
                raise _Stop("error", f"模型请求失败：{problem}", error) from error
        events = merged(events)
        self.log.model_turn(events)
        usage = {key: value for kind, item in events if kind == "usage" for key, value in item.items() if isinstance(value, int)}
        for key, value in usage.items():
            self.usage[key] = self.usage.get(key, 0) + value
        text = "".join(value for kind, value in events if kind == "text")
        calls = [{"id": value.get("id"), "name": str(value.get("name") or ""), "arguments": _arguments(value.get("arguments"))}
                 for kind, value in events if kind == "tool_call"]
        native = next((value for kind, value in events if kind == "native"), None)
        stop = next((value for kind, value in reversed(events) if kind == "stop"), "end_turn")
        self.log.event("model", request=self.requests, text=text, thought="".join(value for kind, value in events if kind == "thought"),
                       tool_calls=[call["name"] for call in calls], usage=usage, stop=stop)
        if self._cancel.is_set():
            self._check_limits()  # 流到一半到点了：这一轮不完整，不往下做
        return text, calls, native, stop

    def _call(self, call: dict[str, Any]) -> dict[str, Any]:
        if self._cancel.is_set():
            self._check_limits()
        self.tool_calls += 1
        result = self.toolbox.run(call["name"], call["arguments"])
        images = [self.log.image(image["mime_type"], image["data"]) for image in result.images]
        self.log.event("tool", name=call["name"], arguments=call["arguments"], result=result.text, is_error=result.is_error, images=images)
        return {"role": "tool", "tool_call_id": call["id"], "name": call["name"], "content": result.text, "images": result.images,
                "is_error": result.is_error}

    # ---- 事后检查 ----

    def _review(self) -> str:
        """模型说完了：查两件事实，有话说就返回给它的一句（各说一次），没有就是空的。"""
        version = self.toolbox.compile(MAIN)
        if not version.ok:
            if self._told_broken == version.digest:
                return ""  # 说过了、它没再改：交出最后一个能编译的
            self._told_broken = version.digest
            return f"现在的 {MAIN} 编译不过，成品出不来：\n{version.error}"
        if self._told_missing:
            return ""
        missing = self._missing(version)
        self.log.event("check", version=version.number, missing=[item.block.id for item in missing])
        if not missing:
            return ""
        self._told_missing = True
        return ("检查了一遍成品 PDF 里的文字（只查文字在不在，不评判排版，也查不了公式和图；以图片放进去的表格也会列在这里）。"
                f"这些块的文字没找到：\n{describe(missing)}\n"
                "真漏了的补上。有意不放的、换了写法的、用图代替的都不算漏，不用为了这份清单改排版。这份清单只给这一次。"
                "最后的说明讲整份成品，不要只讲这一步。")

    def _missing(self, version: Version) -> list[Missing]:
        return missing_blocks(self.blocks, self.toolbox.viewer.text(version.pdf))

    def _finish(self, status: str, note: str, message: str) -> RunResult:
        version = self.toolbox.last_good()
        if version is None and (self.toolbox.workspace.root / MAIN).is_file():
            compiled = self.toolbox.compile(MAIN)  # 一次都没 render 过就停了：不花钱，试一下
            version = compiled if compiled.ok else None
        if version is None:
            note = "；".join(filter(None, [note, "没有一版编译通过，没有成品"]))
        elif self.toolbox.digest(MAIN) != version.digest:
            note = "；".join(filter(None, [note, f"之后的改动没有编译通过或没看过，交的是第 {version.number} 次编译的那一版"]))
        result = RunResult(status=status, note=note, version=version, message=message, requests=self.requests, tool_calls=self.tool_calls,
                           usage=dict(self.usage), missing=self._missing(version) if version else [],
                           seconds=round(time.monotonic() - self._started, 1))
        self.log.event("end", status=status, note=note, version=version.number if version else None, requests=result.requests,
                       tool_calls=result.tool_calls, usage=result.usage, missing=[item.block.id for item in result.missing],
                       seconds=result.seconds)
        return result


def _arguments(value: Any) -> Any:
    if isinstance(value, str):
        try:
            return json.loads(value)
        except ValueError:
            return value
    return value


__all__ = ["LayoutAgent", "Limits", "RetryableModelError", "RunResult"]
