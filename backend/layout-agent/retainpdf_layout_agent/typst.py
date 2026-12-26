"""编译模型写的 Typst：一个受限的子进程。

- ``--root`` 是工作目录：``read``、``image``、SVG 里的链接都出不去（Typst 自己拦），符号链接由 ``Workspace.assert_no_links`` 先查。
- 不下载包：包目录指到一个空目录；源码里直接写了 ``@preview`` 的编译前就报错，拼出来的由 Typst 报「下载失败」——代理指到
  本机一个没人听的端口，连不出去。
- 环境变量只给写死的几个，父进程里的密钥、代理、Typst 设置都不带。
- 有时间、内存（macOS / Linux）、成品大小的上限，超了就杀掉、当成一次编译错误回给模型。
"""
from __future__ import annotations

import os
import re
import shutil
import subprocess
import tempfile
import time
from dataclasses import dataclass
from dataclasses import field
from pathlib import Path

from retainpdf_layout_agent.workspace import Workspace
from retainpdf_layout_agent.workspace import WorkspaceError

# 127.0.0.1 的 discard 端口：连不上就立刻报错，请求不出这台机器
DEAD_PROXY = "http://127.0.0.1:9"
DIAGNOSTIC_CHARS = 8_000
NO_PACKAGES = "这里不联网，也不下载 @preview / @local 包。用 Typst 自带的功能，或者工作目录里已有的文件（README.md 里写了）。"
_PACKAGE_IMPORT = re.compile(r"""(?:\bimport|\binclude)\s*\(?\s*"(@[^"\s]+)""")
_LINE_COMMENT = re.compile(r"(?m)(?:^|(?<=\s))//.*$")
_POLL_SECONDS = 0.5


@dataclass(frozen=True)
class CompileLimits:
    seconds: float = 60.0
    memory_bytes: int = 4_000_000_000
    pdf_bytes: int = 200_000_000


@dataclass(frozen=True)
class Compiled:
    """``error`` 是空的就是编译过了；``warnings`` 是 Typst 的警告（字体找不到之类）。"""

    error: str = ""
    warnings: str = ""

    @property
    def ok(self) -> bool:
        return not self.error


@dataclass(frozen=True)
class Typst:
    binary: str
    font_dirs: tuple[Path, ...] = ()
    limits: CompileLimits = field(default_factory=CompileLimits)

    def _environment(self) -> dict[str, str]:
        env = {name: DEAD_PROXY for name in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy")}
        for name in ("SYSTEMROOT", "WINDIR"):  # Windows 起进程、找系统字体要
            if os.environ.get(name):
                env[name] = os.environ[name]
        return env

    def _font_arguments(self) -> list[str]:
        return [argument for directory in self.font_dirs for argument in ("--font-path", str(directory))]

    def fonts(self) -> list[str]:
        """能用的字体名（包里带的、系统的、Typst 自带的）。"""
        done = subprocess.run([self.binary, "fonts", *self._font_arguments()], stdin=subprocess.DEVNULL, capture_output=True,
                              text=True, encoding="utf-8", errors="replace", env=self._environment(), timeout=self.limits.seconds)
        return [line.strip() for line in done.stdout.splitlines() if line.strip()] if done.returncode == 0 else []

    def compile(self, workspace: Workspace, source: str, output: Path) -> Compiled:
        """编译工作目录里的 ``source`` 到 ``output``（在工作目录外面）。"""
        target = workspace.resolve(source)
        if not target.is_file():
            return Compiled(error=f"没有这个文件：{source}。")
        try:
            workspace.assert_no_links()
        except WorkspaceError as error:
            return Compiled(error=str(error))
        for name, data in workspace.authored().items():
            if name.endswith(".typ"):
                found = _PACKAGE_IMPORT.search(_LINE_COMMENT.sub("", data.decode("utf-8")))
                if found:
                    return Compiled(error=f"{name} 里 import 了 {found.group(1)}。{NO_PACKAGES}")
        output.parent.mkdir(parents=True, exist_ok=True)
        output.unlink(missing_ok=True)
        with tempfile.TemporaryDirectory(prefix="retainpdf-layout-") as empty:
            command = [self.binary, "compile", "--root", str(workspace.root), "--package-path", empty, "--package-cache-path", empty,
                       *self._font_arguments(), "--format", "pdf", "./" + workspace.relative(target), str(output)]
            code, stderr, stopped = self._run(command, workspace.root)
        text = stderr.replace(str(workspace.root) + os.sep, "").replace(str(workspace.root), ".").strip()
        text = text if len(text) <= DIAGNOSTIC_CHARS else text[:DIAGNOSTIC_CHARS] + "\n……（后面还有，先改这些）"
        if stopped:
            output.unlink(missing_ok=True)
            return Compiled(error=stopped)
        if code != 0 or not output.is_file():
            output.unlink(missing_ok=True)
            if "failed to download package" in text or "package not found" in text:
                text = f"{NO_PACKAGES}\n{text}"
            return Compiled(error=text or f"Typst 退出码 {code}，没有别的说明。")
        size = output.stat().st_size
        if size > self.limits.pdf_bytes:
            output.unlink()
            return Compiled(error=f"成品 PDF 太大：{size} 字节，最多 {self.limits.pdf_bytes}。")
        return Compiled(warnings=text)

    def _run(self, command: list[str], cwd: Path) -> tuple[int, str, str]:
        try:
            process = subprocess.Popen(command, cwd=cwd, env=self._environment(), stdin=subprocess.DEVNULL,
                                       stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
        except OSError as error:
            raise RuntimeError(f"Typst 起不来（{self.binary}）：{error}") from error
        deadline = time.monotonic() + self.limits.seconds
        stopped = ""
        stderr = b""
        try:
            while True:
                try:
                    _, stderr = process.communicate(timeout=min(_POLL_SECONDS, max(0.01, deadline - time.monotonic())))
                    break
                except subprocess.TimeoutExpired:
                    if time.monotonic() >= deadline:
                        stopped = f"编译超过 {self.limits.seconds:g} 秒，停掉了。多半有死循环，或者一次排的东西太多。"
                    elif _resident_bytes(process.pid) > self.limits.memory_bytes:
                        stopped = f"编译用的内存超过 {self.limits.memory_bytes} 字节，停掉了。"
                    if stopped:
                        process.kill()
                        _, stderr = process.communicate()
                        break
        except BaseException:  # Ctrl-C：别留下还在跑的编译
            process.kill()
            process.wait()
            raise
        return process.returncode, stderr.decode("utf-8", "replace"), stopped


def _resident_bytes(pid: int) -> int:
    """这个进程占的内存；问不到（Windows、刚退出）当 0。"""
    try:  # Linux；精简的容器镜像里没有 ps
        return int(Path(f"/proc/{pid}/statm").read_text().split()[1]) * os.sysconf("SC_PAGE_SIZE")
    except (OSError, IndexError, ValueError):
        pass
    ps = shutil.which("ps")
    if ps is None:
        return 0
    done = subprocess.run([ps, "-o", "rss=", "-p", str(pid)], capture_output=True, text=True)
    value = done.stdout.strip()
    return int(value) * 1024 if value.isdigit() else 0


__all__ = ["CompileLimits", "Compiled", "Typst"]
