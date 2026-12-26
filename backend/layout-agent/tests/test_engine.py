"""从任务目录走到成品：请求走真的协议层（假 HTTP），第一版编译报错 → 改 → 看图 → 补漏 → 交。再离线回放一遍。"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import fitz
import pytest

from retainpdf_ask_agent_engine import stream as wire
from retainpdf_layout_agent import RetryableModelError
from retainpdf_layout_agent import Typst
from retainpdf_layout_agent_engine import book
from retainpdf_layout_agent_engine import typst_setup
from retainpdf_layout_agent_engine.__main__ import main
from retainpdf_layout_agent_engine.model import Connection
from retainpdf_layout_agent_engine.model import ModelConfigError
from retainpdf_layout_agent_engine.model import connect

KEY = "sk-ant-very-secret-key"
SOURCE = """#set page(width: 300pt, height: 400pt)
#set text(font: "Source Han Serif SC")
#for name in ("page-001", "page-002") {
  for b in json("pages/" + name + ".json").blocks {
    if b.id == "p002-b000" { continue }
    if b.type == "image" { image(b.figure, width: 50%) } else { par(b.at("translation", default: b.source)) }
  }
}
"""


class Reply:
    status_code = 200

    def __init__(self, blocks: list[dict]) -> None:
        self.lines = []
        self._event("message_start", message={"usage": {"input_tokens": 1000}})
        for index, block in enumerate(blocks):
            if "text" in block:
                self._event("content_block_start", index=index, content_block={"type": "text", "text": ""})
                self._event("content_block_delta", index=index, delta={"type": "text_delta", "text": block["text"]})
            else:
                name, arguments = block["tool"]
                self._event("content_block_start", index=index, content_block={"type": "tool_use", "id": f"toolu_{id(self)}_{index}", "name": name, "input": {}})
                self._event("content_block_delta", index=index, delta={"type": "input_json_delta", "partial_json": json.dumps(arguments)})
            self._event("content_block_stop", index=index)
        self._event("message_delta", delta={"stop_reason": "tool_use" if "tool" in blocks[-1] else "end_turn"}, usage={"output_tokens": 50})

    def _event(self, kind: str, **data) -> None:
        self.lines += [f"event: {kind}", "data: " + json.dumps({"type": kind, **data}), ""]

    def iter_lines(self, decode_unicode=True):
        yield from self.lines

    def close(self) -> None: ...
    def __enter__(self): return self
    def __exit__(self, *exc) -> bool: return False


class Overloaded(Reply):
    """服务商的报错里带着密钥。"""

    status_code = 529

    def __init__(self) -> None: ...
    def json(self) -> dict: return {"error": {"message": f"overloaded, key {KEY}"}}


def tool(name: str, **arguments) -> dict:
    return {"tool": (name, arguments)}


def _digest(root: Path) -> dict[str, str]:
    return {path.relative_to(root).as_posix(): hashlib.sha256(path.read_bytes()).hexdigest() for path in sorted(root.rglob("*")) if path.is_file()}


@pytest.fixture(autouse=True)
def model_environment(monkeypatch) -> None:
    monkeypatch.setenv("RETAIN_LAYOUT_MODEL", "claude-haiku-5-5")
    monkeypatch.setenv("RETAIN_LAYOUT_API_KEY", KEY)
    monkeypatch.setenv("RETAIN_LAYOUT_API_PROTOCOL", "anthropic")


def test_from_a_job_directory_to_a_pdf_and_again_from_the_recording(job, tmp_path, typst_bin, monkeypatch, capsys) -> None:
    replies = [
        Reply([{"text": "先看说明和原页。"}, tool("read_file", path="README.md"), tool("render", path="source.pdf")]),
        Reply([tool("read_file", path="pages/page-001.json")]),
        Reply([tool("write_file", path="main.typ", content=SOURCE.replace("{\n  for", "\n  for", 1)), tool("render", path="main.typ")]),
        Overloaded(),
        Reply([tool("edit_file", path="main.typ", old='"page-002") \n', new='"page-002") {\n'), tool("render", path="main.typ")]),
        Reply([{"text": "排好了。"}]),
        Reply([tool("edit_file", path="main.typ", old='    if b.id == "p002-b000" { continue }\n', new=""), tool("render", path="main.typ", pages=[1])]),
        Reply([{"text": "补上了，单栏两页。"}]),
    ]
    sent: list[dict] = []

    def post(url, headers=None, json=None, **options):
        sent.append(__import__("copy").deepcopy(json))
        assert headers["x-api-key"] == KEY
        return replies.pop(0)

    monkeypatch.setattr(wire.requests, "post", post)
    monkeypatch.setattr("retainpdf_layout_agent.agent.RETRY_SECONDS", (0.0,))
    before = _digest(job)
    out = tmp_path / "out"
    assert main(["--job", str(job), "--pages", "1-2", "--out", str(out)]) == 0, capsys.readouterr()

    # 模型看到的：原页图、编译错误、改好以后的页图、漏掉的那一块
    def last_results(request: dict) -> list[dict]:
        return request["messages"][-1]["content"]

    guide, picture = last_results(sent[1])
    assert "书里第 2 页" in guide["content"][0]["text"] and picture["content"][1]["type"] == "image"
    assert "小船" in last_results(sent[2])[0]["content"][0]["text"]
    broken = last_results(sent[3])[1]
    assert broken["is_error"] and "error:" in broken["content"][0]["text"] and "main.typ:" in broken["content"][0]["text"]
    assert [block["type"] for block in last_results(sent[5])[1]["content"]] == ["text", "image"]
    follow_up = sent[6]["messages"][-1]
    assert follow_up["role"] == "user" and "p002-b000" in json.dumps(follow_up, ensure_ascii=False)
    assert "p001-b001" not in json.dumps(follow_up, ensure_ascii=False)

    with fitz.open(out / "result.pdf") as document:
        text = "".join(page.get_text() for page in document).replace("\n", "")
        assert "小船" in text and "水流的速度是" in text and "船的长度" in text and "[1] Smith" in text
        assert any(page.get_images() for page in document)
    summary = json.loads((out / "result.json").read_text(encoding="utf-8"))
    assert (summary["status"], summary["missing"], summary["requests"], summary["version"]) == ("done", [], 8, 3)
    assert summary["usage"]["input_tokens"] == 7000

    # 全过程都在：每一版源码、编译错误、看过的图、每一步
    assert sorted(path.name for path in (out / "run/versions/001").iterdir()) == ["error.txt", "source"]
    assert (out / "run/versions/003/source/main.typ").read_bytes() == (out / "workspace/main.typ").read_bytes()
    events = [json.loads(line) for line in (out / "run/events.jsonl").read_text(encoding="utf-8").splitlines()]
    assert [event["event"] for event in events][0] == "start" and events[-1]["event"] == "end"
    assert sum(event["event"] == "model_error" for event in events) == 1 and len(list((out / "run/images").iterdir())) == 4

    # 密钥哪里都没有（报错里那一截也抹掉了）；用户的任务目录一个字节没动
    captured = capsys.readouterr()
    assert all(KEY.encode() not in path.read_bytes() for path in out.rglob("*") if path.is_file())
    assert "已抹去" in (out / "run/events.jsonl").read_text(encoding="utf-8") and KEY not in captured.out + captured.err
    assert _digest(job) == before

    # 离线回放：不发请求，编出同样的成品
    monkeypatch.setattr(wire.requests, "post", lambda *args, **options: pytest.fail("回放不该联网"))
    monkeypatch.delenv("RETAIN_LAYOUT_API_KEY")
    again = tmp_path / "again"
    assert main(["--job", str(job), "--pages", "1-2", "--out", str(again), "--replay", str(out / "run/model.jsonl")]) == 0
    assert (again / "workspace/main.typ").read_bytes() == (out / "workspace/main.typ").read_bytes()
    with fitz.open(again / "result.pdf") as document:
        assert "".join(page.get_text() for page in document).replace("\n", "") == text


def test_the_workspace_describes_the_chosen_pages(job, tmp_path, typst_bin, monkeypatch) -> None:
    monkeypatch.setenv("TYPST_PACKAGE_PATH", str(tmp_path / "packages"))
    package = tmp_path / "packages/preview/mitex/99.0.0"
    package.mkdir(parents=True)
    (package / "lib.typ").write_text("#let mi(s) = s\n#let mitex(s) = s\n", encoding="utf-8")
    out = tmp_path / "out"
    assert main(["--job", str(job), "--pages", "2", "--out", str(out), "--prepare-only"]) == 0
    root = out / "workspace"
    page = json.loads((root / "pages/page-002.json").read_text(encoding="utf-8"))
    assert (page["page"], page["source_pdf_page"], page["width"], page["height"]) == (2, 1, 600, 800)
    speed, table, reference = page["blocks"]
    assert speed["translation"].startswith("水流的速度是 $v = 3$") and speed["group"] == "g1"
    assert "船的长度" in table["translation"] and (root / table["figure"]).read_bytes().startswith(b"\x89PNG")
    assert reference["type"] == "reference_entry" and "translation" not in reference
    with fitz.open(root / "source.pdf") as subset:
        assert subset.page_count == 1 and "The speed" in subset[0].get_text()
    assert (root / "lib/mitex/lib.typ").is_file() and "Libertinus Serif" in (root / "fonts.txt").read_text(encoding="utf-8")
    assert "@PAGES@" not in (root / "README.md").read_text(encoding="utf-8") and "lib/mitex" in (root / "README.md").read_text(encoding="utf-8")


def test_pages_are_called_what_the_book_calls_them(job, tmp_path, typst_bin) -> None:
    """只翻了一部分页的书：任务里的第 2 页是书的第 48 页。取数据按任务的，模型看到的、报漏的都按书的。"""
    root = tmp_path / "ws"
    root.mkdir()
    files, typst = book.find_job_files(job), Typst(typst_bin)
    blocks = book.prepare_workspace(files, [2], root, typst=typst, mitex=None, labels=[48])
    assert [(block.id, block.page) for block in blocks] == [("p048-b000", 48), ("p048-b001", 48), ("p048-b002", 48)]
    page = json.loads((root / "pages/page-048.json").read_text(encoding="utf-8"))
    assert page["page"] == 48 and "水流的速度" in page["blocks"][0]["translation"] and "船的长度" in page["blocks"][1]["translation"]
    assert (root / page["blocks"][1]["figure"]).is_file()
    guide = (root / "README.md").read_text(encoding="utf-8")
    assert "书里第 48 页" in guide and "page-048.json" in guide and "page-002" not in guide
    for labels in ([1, 2], []):
        with pytest.raises(book.JobError, match="一一对应"):
            book.prepare_workspace(files, [2], tmp_path / "other", typst=typst, mitex=None, labels=labels)


def test_page_files_are_named_by_the_manifest(job, tmp_path, typst_bin) -> None:
    (job / "translated/page-002.json").rename(job / "translated/page-002-deepseek.json")
    (job / "translated/translation-manifest.json").write_text(json.dumps({"pages": [{"page_index": 1, "path": "page-002-deepseek.json"}]}))
    assert main(["--job", str(job), "--pages", "2", "--out", str(tmp_path / "out"), "--prepare-only"]) == 0
    assert "水流的速度" in (tmp_path / "out/workspace/pages/page-002.json").read_text(encoding="utf-8")


def test_the_examples_in_the_readme_compile(job, tmp_path, typst_bin) -> None:
    """说明文件里的例子照抄要能编过。真的 mitex 要本机有（CI 上没有，跳过公式那段）。"""
    from retainpdf_layout_agent import Workspace

    root = tmp_path / "ws"
    root.mkdir()
    typst, mitex = Typst(typst_bin, typst_setup.find_font_dirs()), typst_setup.find_mitex()
    book.prepare_workspace(book.find_job_files(job), [1], root, typst=typst, mitex=mitex)
    examples = (root / "README.md").read_text(encoding="utf-8").split("```typst\n")[1:]
    workspace = Workspace(root)
    workspace.write("main.typ", "\n".join(example.split("```")[0] for example in examples) + '\n#t("p001-b000")')
    compiled = typst.compile(workspace, "main.typ", tmp_path / "examples.pdf")
    assert compiled.ok, compiled.error
    assert len(examples) == (2 if mitex else 1)


def test_nothing_starts_when_the_request_makes_no_sense(job, tmp_path, typst_bin, monkeypatch, capsys) -> None:
    used = tmp_path / "used"
    used.mkdir()
    (used / "mine.txt").write_text("别覆盖", encoding="utf-8")
    base = ["--job", str(job), "--prepare-only"]
    for arguments, message in ((["--pages", "1", "--out", str(used)], "不是空目录"), (["--pages", "1", "--out", str(job / "layout")], "任务目录"),
                               (["--pages", "7", "--out", str(tmp_path / "a")], "没有第 7 页"), (["--pages", "x", "--out", str(tmp_path / "b")], "看不懂")):
        assert main([*base, *arguments]) == 2
        assert message in capsys.readouterr().err
    assert not (job / "layout").exists()
    monkeypatch.delenv("RETAIN_LAYOUT_API_KEY")
    assert main(["--job", str(job), "--pages", "1", "--out", str(tmp_path / "c")]) == 2
    assert "RETAIN_LAYOUT_API_KEY" in capsys.readouterr().err


def test_connection_reads_the_environment_and_hides_the_key() -> None:
    connection = Connection.from_env({"RETAIN_LAYOUT_MODEL": "m", "RETAIN_LAYOUT_API_KEY": KEY, "RETAIN_LAYOUT_API_PROTOCOL": "anthropic"})
    assert connection.max_output_tokens == 32_000 and KEY not in repr(connection)
    assert Connection.from_env({"RETAIN_LAYOUT_MODEL": "m", "RETAIN_LAYOUT_API_KEY": KEY}).max_output_tokens is None
    with pytest.raises(ModelConfigError):
        Connection.from_env({})


@pytest.mark.parametrize(("status", "expected"), [(429, RetryableModelError), (503, RetryableModelError), (400, RuntimeError), (401, RuntimeError)])
def test_only_passing_errors_are_retryable(monkeypatch, status, expected) -> None:
    class Failed(Overloaded):
        status_code = status

    monkeypatch.setattr(wire.requests, "post", lambda *args, **options: Failed())
    with pytest.raises(RuntimeError) as caught:
        list(connect(Connection("m", KEY, protocol="openai"))([{"role": "user", "content": "x"}], __import__("threading").Event()))
    assert type(caught.value) is expected


def test_a_fatal_error_ends_the_run_without_showing_the_key(job, tmp_path, typst_bin, monkeypatch, capsys) -> None:
    class Denied(Overloaded):
        status_code = 401

    monkeypatch.setattr(wire.requests, "post", lambda *args, **options: Denied())
    assert main(["--job", str(job), "--pages", "1", "--out", str(tmp_path / "out")]) == 1
    captured = capsys.readouterr()
    assert "HTTP 401" in captured.out and "没有成品" in captured.out and KEY not in captured.out + captured.err
    assert all(KEY.encode() not in path.read_bytes() for path in (tmp_path / "out").rglob("*") if path.is_file())


def test_source_and_document_can_come_from_the_render_spec(job, tmp_path) -> None:
    """重新渲染的任务自己没有原文和归一化文档，地址写在 spec 里。"""
    again = tmp_path / "jobs/again"
    (again / "specs").mkdir(parents=True)
    (job / "translated").rename(again / "translated")
    inputs = {"source_pdf": str(job / "source/book.pdf"), "source_json": str(job / "ocr/normalized/document.v1.json")}
    (again / "specs/render.spec.json").write_text(json.dumps({"inputs": inputs}), encoding="utf-8")
    assert book.find_job_files(again) == book.JobFiles(Path(inputs["source_pdf"]), Path(inputs["source_json"]), again / "translated")
    with pytest.raises(book.JobError, match="没找到原文"):
        (again / "specs/render.spec.json").unlink()
        book.find_job_files(again)
