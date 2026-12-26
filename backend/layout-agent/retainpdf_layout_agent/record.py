"""一次运行的完整记录，和离线回放。

记录在工作目录外面（模型读不到、改不了）::

    run/events.jsonl      按顺序的每一步：开头给模型的话、每次请求的用量、模型说的话、工具调用和结果、事后检查、结局
    run/model.jsonl       模型每次请求的回复，一行一次，能直接回放
    run/images/           给模型看过的每一张图
    run/versions/NNN/     每次编译的源码；过了的有 output.pdf，没过的有 error.txt

密钥本来就不会进这些内容；服务商的报错里可能带一截，写文件前再统一抹一遍（``secrets``）。
"""
from __future__ import annotations

import base64
import json
import time
from pathlib import Path
from typing import Any, Callable, Iterable, Iterator

REDACTED = "[已抹去]"


class RunLog:
    def __init__(self, directory: Path, *, secrets: Iterable[str] = (),
                 listener: Callable[[str, dict[str, Any]], None] | None = None) -> None:
        self.directory = Path(directory)
        self.directory.mkdir(parents=True, exist_ok=True)
        self._secrets = [secret for secret in secrets if len(secret) >= 4]
        self._started = time.monotonic()
        self._images = 0
        self._listener = listener

    def redact(self, text: str) -> str:
        for secret in self._secrets:
            text = text.replace(secret, REDACTED)
        return text

    def _append(self, name: str, row: dict[str, Any]) -> None:
        with open(self.directory / name, "a", encoding="utf-8") as stream:
            stream.write(self.redact(json.dumps(row, ensure_ascii=False, default=str)) + "\n")

    def event(self, kind: str, **fields: Any) -> None:
        self._append("events.jsonl", {"at": round(time.monotonic() - self._started, 2), "event": kind, **fields})
        if self._listener is not None:
            self._listener(kind, fields)

    def model_turn(self, events: list[tuple[str, Any]]) -> None:
        self._append("model.jsonl", {"events": events})

    def image(self, mime_type: str, data: str) -> str:
        self._images += 1
        name = f"images/{self._images:04d}.{'jpg' if mime_type == 'image/jpeg' else 'png'}"
        path = self.directory / name
        path.parent.mkdir(exist_ok=True)
        path.write_bytes(base64.b64decode(data))
        return name


def merged(events: Iterable[tuple[str, Any]]) -> list[tuple[str, Any]]:
    """连着的文字、思考碎片并成一条。"""
    out: list[tuple[str, Any]] = []
    for kind, value in events:
        if kind in ("text", "thought") and out and out[-1][0] == kind:
            out[-1] = (kind, out[-1][1] + value)
        else:
            out.append((kind, value))
    return out


class Replay:
    """用录下的回复当模型：第 N 次请求回第 N 行。不联网、不花钱；工具照常真跑。"""

    def __init__(self, path: Path) -> None:
        self._turns = [json.loads(line)["events"] for line in Path(path).read_text(encoding="utf-8").splitlines() if line.strip()]
        self._next = 0

    def __call__(self, messages: list[dict[str, Any]], cancel: Any, **options: Any) -> Iterator[tuple[str, Any]]:
        if self._next >= len(self._turns):
            raise RuntimeError(f"录下的回复只有 {len(self._turns)} 次，用完了")
        turn = self._turns[self._next]
        self._next += 1
        yield from ((kind, value) for kind, value in turn)


__all__ = ["Replay", "RunLog", "merged"]
