"""给模型的五样工具：读、写、改、列文件，和 ``render``。

都是通用的：没有「调字号」「换列宽」这种专用工具，也不替模型判断好不好看——怎么排由模型写在 Typst 里。
``render`` 一个动作管三种文件：``.typ`` 先编译再给页图，PDF（原文 ``source.pdf``）和图片直接给图。

看图由调用方给（``Viewer``，接线用 PyMuPDF），核心不认识 PDF。
"""
from __future__ import annotations

import hashlib
from dataclasses import dataclass
from dataclasses import field
from pathlib import Path
from typing import Any, Protocol

from retainpdf_layout_agent.record import RunLog
from retainpdf_layout_agent.typst import Typst
from retainpdf_layout_agent.workspace import IMAGE_SUFFIXES
from retainpdf_layout_agent.workspace import Workspace
from retainpdf_layout_agent.workspace import WorkspaceError

MAIN = "main.typ"
# 一次 render 最多给几张图；没说看哪几页时给前几页
MAX_IMAGES = 8
DEFAULT_IMAGES = 4


@dataclass(frozen=True)
class View:
    page_count: int
    page_size: tuple[float, float]
    shown: list[int]
    images: list[dict[str, str]]  # {"mime_type", "data"（base64）}
    zoom: float = 1.0  # 图上每 pt 几个像素，几张里最小的


class Viewer(Protocol):
    def view(self, path: Path, pages: list[int], region: tuple[float, float, float, float] | None) -> View:
        """``pages`` 从 1 数，超出的跳过；``region`` 是页上的一块（pt，左上角原点），给了就放大只看它。"""

    def text(self, path: Path) -> str:
        """整份 PDF 的文字。"""


@dataclass
class ToolResult:
    text: str
    images: list[dict[str, str]] = field(default_factory=list)
    is_error: bool = False


@dataclass(frozen=True)
class Version:
    """一次编译：``digest`` 是当时源码的指纹，没变就不重编。"""

    number: int
    source: str
    digest: str
    directory: Path
    error: str = ""
    warnings: str = ""

    @property
    def ok(self) -> bool:
        return not self.error

    @property
    def pdf(self) -> Path:
        return self.directory / "output.pdf"


def _tool(name: str, description: str, required: list[str], **properties: dict[str, Any]) -> dict[str, Any]:
    return {"name": name, "description": description,
            "parameters": {"type": "object", "properties": properties, "required": required, "additionalProperties": False}}


_PATH = {"type": "string", "description": "工作目录里的相对路径"}

SPECS = [
    _tool("list_files", "列出工作目录里的文件和大小。", [],
          path={"type": "string", "description": "只列这个目录；不给就全列"}),
    _tool("read_file", "读一个文本文件。长文件一次给不完，会说从哪一行接着读。", ["path"], path=_PATH,
          offset={"type": "integer", "description": "从第几行读起，从 1 数"},
          limit={"type": "integer", "description": "最多读几行"}),
    _tool("write_file", "写一个文本文件，已有的整个换掉，目录会自动建。准备好的输入文件只读。", ["path", "content"], path=_PATH,
          content={"type": "string", "description": "文件的全部内容"}),
    _tool("edit_file", "把文件里的一段文字换成另一段。old 要一字不差、在文件里唯一。", ["path", "old", "new"], path=_PATH,
          old={"type": "string", "description": "原来的文字"}, new={"type": "string", "description": "换成的文字"},
          replace_all={"type": "boolean", "description": "出现多次时全换"}),
    _tool("render", "看图。.typ 文件先编译，过了给页图，没过给编译错误；.pdf 和图片直接给图。成品就是 main.typ 编译出来的 PDF。",
          ["path"], path=_PATH,
          pages={"type": "array", "items": {"type": "integer"},
                 "description": f"看哪几页，从 1 数，一次最多 {MAX_IMAGES} 页；不给就看前 {DEFAULT_IMAGES} 页，给 [] 只编译不看图"},
          region={"type": "array", "items": {"type": "number"}, "minItems": 4, "maxItems": 4,
                  "description": "只看页上的一块并放大：[左, 上, 右, 下]，单位 pt，原点在左上角"}),
]


class ToolBox:
    def __init__(self, workspace: Workspace, typst: Typst, viewer: Viewer, log: RunLog) -> None:
        self.workspace = workspace
        self.typst = typst
        self.viewer = viewer
        self.log = log
        self.versions: list[Version] = []
        self._last_good: Version | None = None
        self._tools = {"list_files": self._list, "read_file": self._read, "write_file": self._write, "edit_file": self._edit,
                       "render": self._render}

    def run(self, name: str, arguments: object) -> ToolResult:
        """跑一个工具。模型用错了、文件不对都是给它看的结果；harness 自己坏了（Typst 起不来）才往外抛。"""
        tool = self._tools.get(name)
        if tool is None:
            return ToolResult(f"没有工具 {name}；能用的是 {'、'.join(self._tools)}。", is_error=True)
        if not isinstance(arguments, dict):
            return ToolResult("参数不是完整的 JSON 对象，没有执行。如果是内容太长被截断了，分几次写。", is_error=True)
        spec = next(spec for spec in SPECS if spec["name"] == name)["parameters"]
        absent = [key for key in spec["required"] if key not in arguments]
        unknown = [key for key in arguments if key not in spec["properties"]]
        if absent or unknown:
            problems = ([f"少了 {'、'.join(absent)}"] if absent else []) + ([f"不认识 {'、'.join(unknown)}"] if unknown else [])
            return ToolResult(f"参数不对：{'；'.join(problems)}。", is_error=True)
        try:
            return tool(**arguments)
        except WorkspaceError as error:
            return ToolResult(str(error), is_error=True)

    def _list(self, path: str = "") -> ToolResult:
        return ToolResult(self.workspace.list(path))

    def _read(self, path: str, offset: int | None = None, limit: int | None = None) -> ToolResult:
        return ToolResult(self.workspace.read(path, offset=_integer(offset, "offset") or 1, limit=_integer(limit, "limit")))

    def _write(self, path: str, content: str) -> ToolResult:
        return ToolResult(f"写好了：{self.workspace.write(path, content)}。")

    def _edit(self, path: str, old: str, new: str, replace_all: bool = False) -> ToolResult:
        return ToolResult(f"改好了，换了 {self.workspace.edit(path, old, new, replace_all=replace_all is True)} 处。")

    def _render(self, path: str, pages: list[int] | None = None, region: list[float] | None = None) -> ToolResult:
        wanted = _pages(pages)
        box = _region(region)
        target = self.workspace.resolve(path)
        if target.suffix.lower() == ".typ":
            version = self.compile(path)
            if not version.ok:
                return ToolResult(f"没有编译通过：\n{version.error}", is_error=True)
            document, note = version.pdf, "编译通过。" + (f"警告：\n{version.warnings}\n" if version.warnings else "")
        elif target.suffix.lower() in IMAGE_SUFFIXES:
            if not target.is_file():
                raise WorkspaceError(f"没有这个文件：{path}。")
            document, note = target, ""
        else:
            raise WorkspaceError("render 只看 .typ、.pdf 和图片；文本用 read_file。")
        view = self.viewer.view(document, wanted, box)
        width, height = view.page_size
        text = f"{note}共 {view.page_count} 页，第 1 页 {width:g}×{height:g} pt。"
        if view.shown:
            text += f"图依次是第 {'、'.join(map(str, view.shown))} 页" + ("的这一块。" if box else "。")
        if view.shown and view.zoom < 1:
            text += f"图缩小了，每 pt 只有 {view.zoom:.2f} 像素，小字看不清；要细看就用 region 分段看。"
        absent = [page for page in wanted if page not in view.shown]
        if absent and pages is not None:
            text += f"没有第 {'、'.join(map(str, absent))} 页。"
        return ToolResult(text, images=view.images)

    # ---- 编译和版本 ----

    def digest(self, source: str) -> str:
        digest = hashlib.sha256(source.encode())
        for name, data in self.workspace.authored().items():
            digest.update(f"\0{name}\0{len(data)}\0".encode() + data)
        return digest.hexdigest()

    def compile(self, path: str) -> Version:
        """编译并留一份快照；源码没变就用上次的结果。"""
        source = self.workspace.relative(self.workspace.resolve(path))
        digest = self.digest(source)
        for version in reversed(self.versions):
            if version.digest == digest:
                return self._keep(version)
        number = len(self.versions) + 1
        directory = self.log.directory / "versions" / f"{number:03d}"
        for name, data in self.workspace.authored().items():
            snapshot = directory / "source" / name
            snapshot.parent.mkdir(parents=True, exist_ok=True)
            snapshot.write_bytes(data)
        compiled = self.typst.compile(self.workspace, source, directory / "output.pdf")
        if compiled.error:
            directory.mkdir(parents=True, exist_ok=True)
            (directory / "error.txt").write_text(compiled.error, encoding="utf-8")
        version = Version(number, source, digest, directory, compiled.error, compiled.warnings)
        self.versions.append(version)
        self.log.event("compile", version=number, source=source, ok=version.ok, error=compiled.error, warnings=compiled.warnings)
        return self._keep(version)

    def _keep(self, version: Version) -> Version:
        if version.ok and version.source == MAIN:
            self._last_good = version
        return version

    def last_good(self) -> Version | None:
        """最后一次编译通过的 ``main.typ``（改回以前的写法，就是以前那一版）。"""
        return self._last_good


def _integer(value: object, name: str) -> int | None:
    if value is None:
        return None
    if isinstance(value, bool) or not isinstance(value, int):
        raise WorkspaceError(f"{name} 要是整数。")
    return value


def _pages(value: object) -> list[int]:
    if value is None:
        return list(range(1, DEFAULT_IMAGES + 1))
    if not isinstance(value, list) or any(isinstance(page, bool) or not isinstance(page, int) for page in value):
        raise WorkspaceError("pages 要是整数的列表，例如 [1, 2]。")
    if len(value) > MAX_IMAGES:
        raise WorkspaceError(f"一次最多看 {MAX_IMAGES} 页，分几次看。")
    return list(dict.fromkeys(value))


def _region(value: object) -> tuple[float, float, float, float] | None:
    if value is None:
        return None
    if (not isinstance(value, list) or len(value) != 4 or any(isinstance(item, bool) or not isinstance(item, (int, float)) for item in value)
            or not (value[0] < value[2] and value[1] < value[3])):
        raise WorkspaceError("region 要是 [左, 上, 右, 下] 四个数，左小于右、上小于下。")
    return (float(value[0]), float(value[1]), float(value[2]), float(value[3]))


__all__ = ["MAIN", "MAX_IMAGES", "SPECS", "ToolBox", "ToolResult", "Version", "View", "Viewer"]
