"""文件工具只能进出工作目录。"""
from __future__ import annotations

import os

import pytest

from retainpdf_layout_agent import Workspace
from retainpdf_layout_agent import WorkspaceError
from retainpdf_layout_agent.workspace import WriteLimits

OUTSIDE = ["../secret.txt", "a/../../secret.txt", "..", "/etc/passwd", "~/secret.txt", "C:\\secret.txt", "C:/secret.txt", "..\\secret.txt",
           "a\x00b", "a\nb", "", "   ", None, 3, ["main.typ"]]


@pytest.mark.parametrize("path", OUTSIDE)
def test_paths_outside_the_workspace_are_refused_by_every_tool(workspace, path) -> None:
    (workspace.root.parent / "secret.txt").write_text("别人的东西", encoding="utf-8")
    for action in (lambda: workspace.read(path), lambda: workspace.write(path, "x"), lambda: workspace.edit(path, "别", "x"),
                   lambda: workspace.resolve(path)):
        with pytest.raises(WorkspaceError):
            action()
    assert (workspace.root.parent / "secret.txt").read_text(encoding="utf-8") == "别人的东西"


def test_symbolic_links_do_not_lead_out(workspace) -> None:
    secret = workspace.root.parent / "secret"
    secret.mkdir()
    (secret / "key.txt").write_text("别人的东西", encoding="utf-8")
    os.symlink(secret / "key.txt", workspace.root / "link.txt")
    os.symlink(secret, workspace.root / "folder")
    os.symlink(secret / "new.txt", workspace.root / "dangling.txt")
    for path in ("link.txt", "folder/key.txt"):
        with pytest.raises(WorkspaceError, match="符号链接"):
            workspace.read(path)
    for path in ("link.txt", "folder/new.txt", "dangling.txt"):
        with pytest.raises(WorkspaceError, match="符号链接"):
            workspace.write(path, "x")
    with pytest.raises(WorkspaceError, match="符号链接"):
        workspace.list("folder")
    assert "key.txt" not in workspace.list()
    assert os.listdir(secret) == ["key.txt"]
    with pytest.raises(WorkspaceError, match="符号链接"):
        workspace.assert_no_links()


def test_read_write_edit_list(workspace) -> None:
    assert workspace.write("./parts/a.typ", "甲乙甲") == "parts/a.typ"
    assert workspace.edit("parts/a.typ", "乙", "丙") == 1
    with pytest.raises(WorkspaceError, match="2 次"):
        workspace.edit("parts/a.typ", "甲", "丁")
    assert workspace.edit("parts/a.typ", "甲", "丁", replace_all=True) == 2
    with pytest.raises(WorkspaceError, match="没有找到"):
        workspace.edit("parts/a.typ", "没有的", "x")
    assert workspace.read("parts/a.typ") == "丁丙丁"
    assert workspace.authored() == {"parts/a.typ": "丁丙丁".encode()}
    assert "parts/a.typ  9 字节  你写的" in workspace.list()
    assert workspace.list("parts").startswith("parts/a.typ")


def test_long_files_say_where_to_go_on(workspace) -> None:
    assert workspace.read("input.txt", offset=2, limit=1) == "第二行\n\n……（共 3 行，读到第 2 行；接着读用 offset=3）"
    workspace.write("long.txt", "\n".join(f"{index:05d}" + "x" * 95 for index in range(1000)))
    first = workspace.read("long.txt")
    assert len(first) < 41_000 and "接着读用 offset=" in first
    with pytest.raises(WorkspaceError, match="只有 3 行"):
        workspace.read("input.txt", offset=9)


def test_prepared_inputs_are_read_only(workspace) -> None:
    for path in ("input.txt", "./input.txt", "INPUT.TXT"):  # macOS、Windows 不分大小写，是同一个文件
        with pytest.raises(WorkspaceError, match="只读"):
            workspace.write(path, "改掉")
    assert workspace.read("input.txt").startswith("第一行")


def test_write_limits(tmp_path) -> None:
    root = tmp_path / "small"
    root.mkdir()
    workspace = Workspace(root, limits=WriteLimits(file_bytes=10, total_bytes=15, files=2))
    with pytest.raises(WorkspaceError, match="太大"):
        workspace.write("a", "x" * 11)
    workspace.write("a", "x" * 10)
    workspace.write("a", "y" * 10)  # 改写不重复算
    with pytest.raises(WorkspaceError, match="太多"):
        workspace.write("b", "x" * 6)
    workspace.write("b", "x")
    with pytest.raises(WorkspaceError, match="太多"):
        workspace.write("c", "x")
    with pytest.raises(WorkspaceError, match="文本"):
        workspace.write("a", "\x00asm")
