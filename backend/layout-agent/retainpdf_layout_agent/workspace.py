"""这次运行的工作目录：模型的文件工具只能进出这里。

书的内容不可信（可能带提示词注入），所以路径一律当成别人写的来检查：

- 只收相对路径，不许 ``..``、绝对路径、盘符、反斜杠、控制字符；
- 解析掉符号链接以后必须还是原来那个位置，目录里有链接指到别处就拒绝（读、写、列都一样）；
- 准备好的输入（原文 PDF、块、图）只读，模型写的文件另算，有大小和个数上限。

模型写的文件按路径记着（``authored``），每次编译留一份源码快照用它。
"""
from __future__ import annotations

import os
import unicodedata
from dataclasses import dataclass
from pathlib import Path

READ_CHARS = 40_000
LIST_ENTRIES = 500
IMAGE_SUFFIXES = (".png", ".jpg", ".jpeg", ".pdf")


class WorkspaceError(ValueError):
    """给模型看的错误：路径不对、文件不在、太大……"""


@dataclass(frozen=True)
class WriteLimits:
    file_bytes: int = 2_000_000
    total_bytes: int = 20_000_000
    files: int = 200


def _key(relative: str) -> str:
    """同一个文件的不同写法（macOS、Windows 不分大小写）算一个。"""
    return unicodedata.normalize("NFC", relative).casefold()


class Workspace:
    def __init__(self, root: Path, *, limits: WriteLimits = WriteLimits()) -> None:
        self.root = Path(root).resolve(strict=True)
        self.limits = limits
        self._authored: dict[str, str] = {}
        self._inputs = {_key(path) for path in self._walk()}

    # ---- 路径 ----

    def resolve(self, path: object) -> Path:
        """模型给的路径 → 工作目录里的绝对路径；出得去的一律拒绝。"""
        if not isinstance(path, str) or not path.strip():
            raise WorkspaceError("要给一个工作目录里的相对路径，例如 main.typ。")
        if "\\" in path or ":" in path or any(ord(char) < 32 for char in path):
            raise WorkspaceError(f"路径里有不能用的字符：{path!r}。用 / 分隔的相对路径。")
        if path.startswith(("/", "~")):
            raise WorkspaceError(f"不能用绝对路径：{path}。只能用工作目录里的相对路径。")
        parts = [part for part in path.split("/") if part not in ("", ".")]
        if ".." in parts:
            raise WorkspaceError(f"路径不能出工作目录：{path}。")
        target = self.root.joinpath(*parts)
        try:
            real = os.path.realpath(target)
        except OSError as error:
            raise WorkspaceError(f"路径用不了：{path}（{error.strerror}）。") from None
        if real != str(target):
            raise WorkspaceError(f"路径经过符号链接，不能用：{path}。")
        return target

    def relative(self, target: Path) -> str:
        return target.relative_to(self.root).as_posix()

    def _walk(self) -> list[str]:
        found = []
        for directory, names, files in os.walk(self.root, followlinks=False):
            names.sort()
            found += [Path(directory, name).relative_to(self.root).as_posix() for name in files]
        return sorted(found)

    def assert_no_links(self) -> None:
        """编译前查一遍：Typst 会跟着符号链接读到 ``--root`` 外面去。"""
        for directory, names, files in os.walk(self.root, followlinks=False):
            for name in (*names, *files):
                path = Path(directory, name)
                if path.is_symlink() or os.path.realpath(path) != str(path):
                    raise WorkspaceError(f"工作目录里有符号链接，不编译：{path.relative_to(self.root).as_posix()}")

    # ---- 四个文件工具 ----

    def list(self, path: str = "") -> str:
        base = self.root if path in ("", ".", "./") else self.resolve(path)
        if not base.is_dir():
            raise WorkspaceError(f"没有这个目录：{path}。")
        prefix = "" if base == self.root else self.relative(base) + "/"
        lines = []
        for name in self._walk():
            if name.startswith(prefix):
                size = (self.root / name).lstat().st_size
                mark = "" if _key(name) in self._inputs else "  你写的"
                lines.append(f"{name}  {size} 字节{mark}")
        if not lines:
            return "（空）"
        rest = len(lines) - LIST_ENTRIES
        return "\n".join(lines[:LIST_ENTRIES] + ([f"……还有 {rest} 个，给 path 只列一个目录。"] if rest > 0 else []))

    def _text(self, path: str) -> str:
        target = self.resolve(path)
        if not target.is_file():
            raise WorkspaceError(f"没有这个文件：{path}。用 list_files 看有哪些。")
        if target.suffix.lower() in IMAGE_SUFFIXES:
            raise WorkspaceError(f"{path} 是图片或 PDF，用 render 看。")
        try:
            return target.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            raise WorkspaceError(f"{path} 不是文本文件。") from None

    def read(self, path: str, *, offset: int = 1, limit: int | None = None) -> str:
        """从第 ``offset`` 行起读；一次最多 ``READ_CHARS`` 字，没读完在最后说从哪一行接着读。"""
        lines = self._text(path).splitlines(keepends=True)
        start = max(1, offset) - 1
        stop = len(lines) if limit is None else min(len(lines), start + max(1, limit))
        if lines and start >= len(lines):
            raise WorkspaceError(f"{path} 只有 {len(lines)} 行。")
        taken: list[str] = []
        size = 0
        for line in lines[start:stop]:
            if taken and size + len(line) > READ_CHARS:
                break
            taken.append(line if len(line) <= READ_CHARS else line[:READ_CHARS] + "……（这一行太长，后面没给）\n")
            size += len(line)
        text = "".join(taken) or "（空文件）"
        end = start + len(taken)
        if end < len(lines):
            text += f"\n……（共 {len(lines)} 行，读到第 {end} 行；接着读用 offset={end + 1}）"
        return text

    def write(self, path: str, content: object) -> str:
        if not isinstance(content, str):
            raise WorkspaceError("content 要是一段文字。")
        target = self.resolve(path)
        name = self.relative(target)
        if target == self.root or target.is_dir():
            raise WorkspaceError(f"{path} 是目录。")
        if _key(name) in self._inputs:
            raise WorkspaceError(f"{name} 是准备好的输入，只读；要改就另存成别的文件名。")
        if "\x00" in content:
            raise WorkspaceError("只能写文本文件。")
        try:
            data = content.encode("utf-8")
        except UnicodeEncodeError:
            raise WorkspaceError("content 里有编码不了的字符。") from None
        if len(data) > self.limits.file_bytes:
            raise WorkspaceError(f"太大：{len(data)} 字节，一个文件最多 {self.limits.file_bytes}。")
        others = {key: value for key, value in self._authored.items() if key != _key(name)}
        used = sum((self.root / value).stat().st_size for value in others.values() if (self.root / value).is_file())
        if used + len(data) > self.limits.total_bytes or len(others) + 1 > self.limits.files:
            raise WorkspaceError(f"写的东西太多：总共最多 {self.limits.total_bytes} 字节、{self.limits.files} 个文件。")
        try:
            target.parent.mkdir(parents=True, exist_ok=True)
            with open(target, "wb", opener=_open_no_follow) as stream:
                stream.write(data)
        except OSError as error:
            raise WorkspaceError(f"写不了 {path}：{error.strerror}。") from None
        self._authored[_key(name)] = name
        return name

    def edit(self, path: str, old: object, new: object, *, replace_all: bool = False) -> int:
        if not isinstance(old, str) or not isinstance(new, str) or not old:
            raise WorkspaceError("old、new 都要是文字，old 不能是空的。")
        text = self._text(path)
        count = text.count(old)
        if count == 0:
            raise WorkspaceError(f"{path} 里没有找到 old 这段文字（要一字不差，包括空格和换行）。")
        if count > 1 and not replace_all:
            raise WorkspaceError(f"old 在 {path} 里出现了 {count} 次；多带几行上下文让它唯一，或者 replace_all=true。")
        self.write(path, text.replace(old, new))
        return count

    # ---- 给 harness ----

    def authored(self) -> dict[str, bytes]:
        """模型写的文件：{相对路径: 内容}。"""
        return {name: (self.root / name).read_bytes() for name in sorted(self._authored.values()) if (self.root / name).is_file()}


def _open_no_follow(path: str, flags: int) -> int:
    return os.open(path, flags | getattr(os, "O_NOFOLLOW", 0), 0o644)


__all__ = ["Workspace", "WorkspaceError", "WriteLimits"]
