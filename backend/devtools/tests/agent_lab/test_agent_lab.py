"""翻译 agent 测试系统（整套跑通）：样例整理、起 Rust 的翻译 agent、缓存、指标和报告。模型是本机的假服务，不联网。

要 `cargo`（或 `RETAIN_DEVTOOLS_BIN_DIR`，见 `devtools/rust_command.py`）。agent 自己的行为由 Rust 的测试管。
"""

from __future__ import annotations

import functools
import json
import re
import threading
from http.server import BaseHTTPRequestHandler
from http.server import ThreadingHTTPServer
from pathlib import Path

import pytest

from devtools.agent_lab import __main__ as lab
from devtools.agent_lab.__main__ import run
from devtools.agent_lab.pages import build_pages
from devtools.agent_lab.complex_sample import PRINTED_PAGE


@pytest.fixture(autouse=True, scope="module")
def _build_each_sample_once():
    """排样例要几秒，run() 每次都重新排：这个文件里每种样例只排一次（样例对象只读，save 只写文件）。"""
    original = dict(lab.SAMPLES)
    lab.SAMPLES.update({name: functools.cache(builder) for name, builder in original.items()})
    yield
    lab.SAMPLES.clear()
    lab.SAMPLES.update(original)


@pytest.fixture(autouse=True)
def _fake_key(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ANTHROPIC_API_KEY", "sk-fake")
    monkeypatch.setenv("NO_PROXY", "127.0.0.1")


def _truth(tmp_path: Path) -> dict:
    doc, _labels = lab.SAMPLES["complex"]()
    _, truth_path = doc.save(tmp_path)
    return json.loads(truth_path.read_text(encoding="utf-8"))


def _text_response(translations: list[dict]) -> dict:
    """初译交回纯文本（交卷格式）。"""
    return {
        "content": [{"type": "text", "text": "\n\n".join(f"@@ {t['id']}\n{t['translation']}" for t in translations) + "\n"}],
        "usage": {"input_tokens": 100, "output_tokens": 50},
    }


def _requested_blocks(body: dict) -> list[dict]:
    payload = json.loads(body["messages"][0]["content"])
    return [b for b in payload["blocks"] if b["translate"]], payload


def _fake_translation(text: str) -> str:
    """假译文：前面加"译文："，公式、引用、数字原样留着（接续组交的是接起来的整段，由程序切回各块）。"""
    # 脚注开头的编号留在最前面（"1 译文：…"），和真模型一样
    return re.sub(r"^(\d+\s+)?", lambda m: (m.group(1) or "") + "译文：", text.strip(), count=1)


def _fake_answer(block: dict) -> str:
    text = _fake_translation(block["text"])
    if block.get("members"):
        # 接续组交的是整段，程序切回各块：每句开头都标上"译文："，切在哪句后面，后一块都不是原样的英文
        text = re.sub(r"\.\s+(?=[A-Z])", "。译文：", text)
    return text


class FakeModel:
    """把要翻的块原样加个中文前缀交回（公式、引用、数字都保留）；可以故意弄坏某些块。"""

    def __init__(self, broken: dict[str, str] | None = None, drop: set[str] | None = None) -> None:
        self.broken = broken or {}
        self.drop = drop or set()
        self.bodies: list[dict] = []

    def run(self, out: Path, **options) -> dict:
        """在本机开一个假的 Messages 接口，跑一趟测试系统。"""
        fake = self

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self) -> None:
                body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                data = json.dumps(fake(body), ensure_ascii=False).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

            def log_message(self, *_args) -> None:
                pass

        with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                return run(out, model="fake", base_url=f"http://127.0.0.1:{server.server_port}/v1", **options)
            finally:
                server.shutdown()

    def __call__(self, body: dict) -> dict:
        self.bodies.append(body)
        if "tools" in body and body["tools"][0]["name"] == "submit_reading":
            # 翻译前通读：什么都不定（体裁 other、没有术语和标题），后面的逐页翻译和以前一样
            return {"content": [{"type": "tool_use", "name": "submit_reading", "input": {"genre": "other", "name_policy": "keep", "style": "", "terms": [], "headings": []}}], "usage": {"input_tokens": 100, "output_tokens": 20}}
        if "tools" in body and body["tools"][0]["name"] == "submit_review":
            return {"content": [{"type": "tool_use", "name": "submit_review", "input": {"issues": []}}], "usage": {"input_tokens": 100, "output_tokens": 20}}
        blocks, payload = _requested_blocks(body)
        retry = "retry" in payload
        out = []
        for block in blocks:
            if not retry and block["id"] in self.drop:
                continue
            text = _fake_answer(block)
            if not retry and block["id"] in self.broken:
                text = self.broken[block["id"]]
            out.append({"id": block["id"], "translation": text})
        return _text_response(out)


def test_pages_carry_class_position_formulas_and_groups(tmp_path: Path) -> None:
    pages = build_pages(_truth(tmp_path), page_labels=PRINTED_PAGE)
    assert [p.page_label for p in pages] == ["i", "1", "2"]
    blocks = {b.id: b for p in pages for b in p.blocks}
    assert "$F_1$" in blocks["abstract"].source
    assert "{{fn:1}}" in blocks["intro-p1"].source
    assert blocks["toc-store"].source == "2.2.1 Storing every relation once, on the block that points to its target"
    assert blocks["fig1-cap"].where.startswith("第 1 页，右栏")
    assert blocks["intro-zh"].translate is False and blocks["intro-zh"].translate_reason == "source_is_target_language"
    assert blocks["ref1"].translate is False
    # 跨页接续的后半段和前半段放在同一页的请求里
    page1 = next(p for p in pages if p.page_label == "1")
    ids = [b.id for b in page1.blocks]
    assert "method-p1" in ids and "method-p1-cont1" in ids
    assert blocks["method-p1-cont1"].group == {"id": "cg-method-p1", "index": 2, "of": 2}
    assert pages[2].section_path, "page 2 should know its section"


def test_broken_blocks_are_retried_alone_and_fixed(tmp_path: Path) -> None:
    fake = FakeModel(broken={"abstract": "摘要（公式丢了）"}, drop={"fig1-cap"})
    results = fake.run(tmp_path / "out")
    blocks = results["blocks"]
    for key in ("abstract", "fig1-cap"):
        assert blocks[key]["attempts"] == 2 and blocks[key]["status"] != "error", blocks[key]
        assert blocks[key]["history"][0]["issues"]
    retry_bodies = [b for b in fake.bodies if "retry" in json.loads(b["messages"][0]["content"])]
    assert len(retry_bodies) == 1, "both failed blocks are on page 1 and go back in one request"
    assert sorted(b["id"] for b in _requested_blocks(retry_bodies[0])[0]) == ["abstract", "fig1-cap"]
    summary = results["summary"]
    assert summary["error"] == 0 and summary["retried"] == 2 and summary["requests"] == 1 + 3 + 1 + 2, "read-through + 3 pages + 1 retry + 2 reviews"
    assert (tmp_path / "out" / "report.html").is_file()


def test_second_run_is_served_from_cache(tmp_path: Path) -> None:
    fake = FakeModel()
    fake.run(tmp_path / "out")
    calls = len(fake.bodies)
    second = fake.run(tmp_path / "out")
    assert len(fake.bodies) == calls
    assert second["summary"]["cached_requests"] == second["summary"]["requests"] == 1 + 3 + 2, "read-through + 3 pages + 2 reviews"


def test_report_embeds_translations(tmp_path: Path) -> None:
    FakeModel().run(tmp_path / "out")
    html = (tmp_path / "out" / "report.html").read_text(encoding="utf-8")
    blob = html.split('<script id="data" type="application/json">', 1)[1].split("</script>", 1)[0]
    data = json.loads(blob)
    translated = [b for b in data["blocks"] if b.get("translation")]
    assert translated and all("译文：" in b["translation"] for b in translated)
    assert len(data["images"]) == 3


def test_a_broken_continuation_group_is_retried_as_one_paragraph(tmp_path: Path) -> None:
    """接续组合成一块翻：第一次交坏了，重翻时整段一条记录，两半的尝试次数、状态一样。"""
    fake = FakeModel(broken={"cg-method-p1": "坏了"})
    results = fake.run(tmp_path / "out")
    head, tail = results["blocks"]["method-p1"], results["blocks"]["method-p1-cont1"]
    for block in (head, tail):
        assert block["attempts"] == 2 and block["status"] in ("ok", "warn"), block
    assert head["status"] == tail["status"]
    retries = [json.loads(b["messages"][0]["content"]) for b in fake.bodies]
    retries = [p for p in retries if "retry" in p]
    assert len(retries) == 1 and [r["id"] for r in retries[0]["retry"]] == ["cg-method-p1"]
    assert [b["id"] for b in retries[0]["blocks"] if b["translate"]] == ["cg-method-p1"]


# ---- 长样例 ----
def test_long_book_has_chapters_footnotes_groups_and_front_matter(tmp_path: Path) -> None:
    from devtools.agent_lab import long_sample

    doc = long_sample.build()
    _, truth_path = doc.save(tmp_path)
    truth = json.loads(truth_path.read_text(encoding="utf-8"))
    pages = build_pages(truth, page_labels=doc.page_labels)
    assert len(pages) >= 20 and [p.page_label for p in pages[:3]] == ["i", "ii", "1"]
    chapters = [p.chapter for p in pages]
    assert chapters[2] == "h-preface" and "h-ch2" in chapters and "h-ch3" in chapters and chapters[-1] == "h-ch7"
    blocks = {b.id: b for p in pages for b in p.blocks}
    assert blocks["ch1-ref1"].translate is False and blocks["toc-ch2"].source == "2 Learning Layout"
    assert "{{fn:1}}" in blocks["ch1-05"].source and blocks["fn-order"].relations == {"note_of": "ch1-05"}
    assert "$k \\times k$" in blocks["ch2-03"].source
    assert any(b.group for b in blocks.values()), "at least one paragraph continues on the next page"


def test_long_sample_has_metrics_and_keeps_the_run_state(tmp_path: Path) -> None:
    out = FakeModel().run(tmp_path / "out", sample="long", pages_filter={"1", "2", "3"})
    assert out["summary"]["run_status"] == "done" and out["summary"]["pages"] == 3
    assert "term_consistency" in out["summary"]["metrics"]
    assert (tmp_path / "out" / "state" / "ledger.jsonl").is_file()


def test_user_glossary_csv_with_and_without_a_header(tmp_path: Path) -> None:
    path = tmp_path / "glossary.csv"
    for text in ("原文,类型,译文\nkernel,canonical,内核\n\n", "\ufeffkernel,内核,,canonical\n"):
        path.write_text(text, encoding="utf-8")
        assert lab.glossary_from_csv(path) == [{"source": "kernel", "target": "内核", "note": "", "level": "canonical"}]


def test_metrics_count_consistency_polysemy_names_abbreviations_and_tone() -> None:
    from devtools.agent_lab.metrics import compute

    def block(i, chapter, source, translation):
        return {"id": i, "chapter": chapter, "source": source, "translation": translation, "translate": True}

    metrics = compute(
        [
            block("a", "h-ch1", "Optical character recognition (OCR) draws a bounding box.", "光学字符识别（OCR）会画出边界框。"),
            block("b", "h-ch1", "Each bounding box may be wrong.", "每个边界框都可能出错。"),
            block("c", "h-ch2", "A bounding box and a kernel.", "一个包围盒和一个卷积核。"),
            block("d", "h-ch3", "The kernel killed the worker; OCR failed.", "卷积核杀死了工作进程；OCR 失败了。"),
            block("e", "h-ch4", "Ruiz suggests that Figure 2.1 may hide it.", "鲁伊斯认为图 2.1 隐藏了它。"),
        ]
    )
    assert metrics["terms"]["bounding box"]["consistency"] == round(2 / 3, 3) and metrics["terms"]["bounding box"]["main"] == "边界框"
    assert metrics["polysemy"]["kernel@ch2"]["correct"] == 1 and metrics["polysemy"]["kernel@ch3"]["wrong"] == ["d"]
    assert metrics["keep_missed"] == ["Ruiz@e"] and metrics["abbreviations"]["OCR"]["first_use_bracketed"] is True
    assert metrics["abbreviations"]["OCR"]["later_kept"] == 1.0
    assert metrics["hedge_lost"] == ["e"] and metrics["cross_refs"] == 1.0
