"""编译是受限的：出不了工作目录、不联网、不带密钥、有上限。用真的 Typst。"""
from __future__ import annotations

import os
import socket
import threading
import time
from pathlib import Path

import pytest

from retainpdf_layout_agent import CompileLimits
from retainpdf_layout_agent import Typst
from retainpdf_layout_agent import typst as typst_module


# 函数调用有缓存，递归不慢；循环才慢
ENDLESS = "#{ let x = 0; for i in range(100000) { for j in range(100000) { x = x + 1 } }; x }"
# 拼出来的包名，编译前看不出来，只能靠 Typst 自己连不出去
HIDDEN_IMPORT = '#let name = "@pre" + "view/cetz:0.3.0"\n#import name: canvas'


def compile_source(typst_bin, workspace, source: str, **limits):
    workspace.write("main.typ", source)
    output = workspace.root.parent / "compiled.pdf"
    return Typst(typst_bin, limits=CompileLimits(**limits)).compile(workspace, "main.typ", output), output


def test_good_source_and_diagnostics_without_local_paths(typst_bin, workspace) -> None:
    done, output = compile_source(typst_bin, workspace, '#set text(font: "No Such Font")\nhello')
    assert done.ok and output.read_bytes().startswith(b"%PDF")
    assert "no such font" in done.warnings.lower()
    done, output = compile_source(typst_bin, workspace, '#read("nothing.txt")')
    assert "nothing.txt" in done.error and "main.typ:1" in done.error
    assert str(workspace.root) not in done.error and not output.exists()


@pytest.mark.parametrize("source", [
    '#import "@preview/cetz:0.3.0": canvas',
    '  #import"@preview/cetz:0.3.0"',
    '#include ("@local/thing:1.0.0")',
    HIDDEN_IMPORT,
])
def test_packages_are_refused_with_a_clear_error(typst_bin, workspace, source) -> None:
    done, _ = compile_source(typst_bin, workspace, source)
    assert "不联网" in done.error


def test_a_commented_import_is_not_an_import(typst_bin, workspace) -> None:
    done, _ = compile_source(typst_bin, workspace, '// #import "@preview/cetz:0.3.0"\nhello')
    assert done.ok


def test_package_requests_only_ever_go_to_the_dead_proxy(typst_bin, workspace, monkeypatch) -> None:
    """把「没人听的端口」换成我们听着的：Typst 的请求确实走代理，所以平时连不出这台机器。"""
    heard: list[bytes] = []
    with socket.create_server(("127.0.0.1", 0)) as server:
        server.settimeout(20)

        def answer() -> None:
            connection, _ = server.accept()
            with connection:
                heard.append(connection.recv(1000))

        listener = threading.Thread(target=answer, daemon=True)
        listener.start()
        monkeypatch.setattr(typst_module, "DEAD_PROXY", f"http://127.0.0.1:{server.getsockname()[1]}")
        done, _ = compile_source(typst_bin, workspace, HIDDEN_IMPORT)
        listener.join(20)
    assert not done.ok
    assert heard and heard[0].startswith(b"CONNECT packages.typst.org:443")


@pytest.mark.parametrize("source", ['#read("../secret.txt")', '#read("{absolute}")', '#include "../secret.txt"', '#image("linked.svg")'])
def test_source_cannot_read_outside_the_workspace(typst_bin, workspace, source) -> None:
    secret = workspace.root.parent / "secret.txt"
    secret.write_text("别人的东西", encoding="utf-8")
    workspace.write("linked.svg", '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="9" height="9">'
                                  f'<image width="9" height="9" xlink:href="{secret.with_suffix(".png")}"/></svg>')
    done, _ = compile_source(typst_bin, workspace, source.replace("{absolute}", str(secret)))
    assert not done.ok and "别人的东西" not in done.error


def test_a_link_inside_the_workspace_stops_the_compile(typst_bin, workspace) -> None:
    """Typst 自己会跟着符号链接读出去，所以编译前先查。"""
    secret = workspace.root.parent / "secret.txt"
    secret.write_text("别人的东西", encoding="utf-8")
    os.symlink(secret, workspace.root / "link.txt")
    done, output = compile_source(typst_bin, workspace, '#read("link.txt")')
    assert "符号链接" in done.error and not output.exists()


def test_a_compile_that_never_ends_is_stopped(typst_bin, workspace) -> None:
    started = time.monotonic()
    done, _ = compile_source(typst_bin, workspace, ENDLESS, seconds=1.5)
    assert "1.5 秒" in done.error and time.monotonic() - started < 15


@pytest.mark.skipif(os.name == "nt", reason="Windows 上问不到内存")
def test_a_compile_that_eats_memory_is_stopped(typst_bin, workspace) -> None:
    done, _ = compile_source(typst_bin, workspace, ENDLESS, seconds=30, memory_bytes=1_000_000)
    assert "内存" in done.error


def test_an_oversized_pdf_is_not_kept(typst_bin, workspace) -> None:
    done, output = compile_source(typst_bin, workspace, "hello", pdf_bytes=100)
    assert "太大" in done.error and not output.exists()


@pytest.mark.skipif(os.name == "nt", reason="用 shell 脚本冒充 Typst")
def test_the_child_process_gets_no_secrets(workspace, tmp_path: Path, monkeypatch) -> None:
    for name in ("RETAIN_LAYOUT_API_KEY", "ANTHROPIC_API_KEY", "TYPST_FONT_PATHS"):
        monkeypatch.setenv(name, "sk-secret-value")
    monkeypatch.setenv("NO_PROXY", "*")
    fake = tmp_path / "typst"
    fake.write_text('#!/bin/sh\n/usr/bin/env >&2\necho "ARGS $*" >&2\nexit 1\n')
    fake.chmod(0o755)
    workspace.write("main.typ", "x")
    seen = Typst(str(fake)).compile(workspace, "main.typ", tmp_path / "o.pdf").error
    assert "HTTPS_PROXY=http://127.0.0.1:9" in seen and "ARGS compile --root" in seen
    assert "sk-secret-value" not in seen and "NO_PROXY" not in seen
