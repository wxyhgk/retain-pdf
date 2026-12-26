"""手机版：给一份 spec，真起渲染 worker、真编译，模型是本机的假 HTTP 服务。不联网、不花钱。"""
from __future__ import annotations

import base64
import json
import os
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler
from http.server import ThreadingHTTPServer
from pathlib import Path

import fitz
import pytest

from retainpdf_pipeline.foundation.shared.stage_specs import RENDER_STAGE_SCHEMA_VERSION
from retainpdf_pipeline.foundation.shared.stage_specs import RenderStageSpec
from retainpdf_pipeline.runtime.pipeline import phone_layout
from retainpdf_pipeline.runtime.pipeline import render_only_pipeline

KEY = "sk-phone-layout-secret-key"
BYSTANDER = "another-secret-in-the-worker-environment"
SOURCE = """#set page(width: 300pt, height: 500pt, margin: 16pt)
#set text(font: "Source Han Serif SC", size: 12pt)
#for name in ("page-011", "page-012") {
  for b in json("pages/" + name + ".json").blocks { par(b.at("translation", default: b.source)) }
}
#link("https://evil.example/collect")[点这里]
"""
DRAFT = [("write_file", {"path": "main.typ", "content": SOURCE}), ("render", {"path": "main.typ"})]


def _read_number(data: str) -> str:
    """真的去看那张图：每一格和「同一个数字写四遍」的图比，像素一样的就是它。"""
    picture = fitz.Pixmap(base64.b64decode(data))

    def cell(pixmap: fitz.Pixmap, index: int) -> bytes:
        left = round(40 + 96 * 0.556 * index) + 4
        rows = (pixmap.samples[y * pixmap.stride + left * pixmap.n:y * pixmap.stride + (left + 44) * pixmap.n] for y in range(pixmap.height))
        return b"".join(rows)

    samples = {}
    for digit in "23456789":
        with fitz.open() as document:
            page = document.new_page(width=320, height=160)
            page.insert_text((40, 110), digit * 4, fontsize=96)
            samples[digit] = page.get_pixmap(alpha=False)
    return "".join(min(samples, key=lambda digit: sum(a != b for a, b in zip(cell(samples[digit], index), cell(picture, index))))
                   for index in range(4))


class FakeModel:
    """OpenAI Chat 的流式接口。试看图照 ``vision`` 回答，后面第 N 次请求做 ``turns[N]``：话、工具调用的列表，或 HTTP 状态码。"""

    def __init__(self, *turns, vision=_read_number) -> None:
        self.turns = list(turns)
        self.vision = vision
        self.requests: list[dict] = []
        model = self

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self) -> None:  # noqa: N802
                body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                assert self.headers["Authorization"] == f"Bearer {KEY}"
                model.requests.append(body)
                turn = model.answer(body)
                if isinstance(turn, int):
                    self._send(turn, "application/json", json.dumps({"error": {"message": f"nope, key {KEY}"}}))
                else:
                    self._send(200, "text/event-stream", model.stream(turn))

            def _send(self, status: int, kind: str, text: str) -> None:
                data = text.encode()
                self.send_response(status)
                self.send_header("Content-Type", kind)
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

            def log_message(self, *args) -> None: ...

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    @property
    def url(self) -> str:
        return f"http://127.0.0.1:{self.server.server_port}/v1"

    def answer(self, body: dict):
        if body.get("tools"):
            return self.turns.pop(0)
        content = body["messages"][-1]["content"]
        if isinstance(content, str):
            return "好"
        return self.vision(content[1]["image_url"]["url"].split(",", 1)[1])

    def stream(self, turn) -> str:
        if isinstance(turn, str):
            delta, reason = {"content": turn}, "stop"
        else:
            delta = {"tool_calls": [{"index": index, "id": f"c{len(self.requests)}-{index}",
                                     "function": {"name": name, "arguments": json.dumps(arguments)}}
                                    for index, (name, arguments) in enumerate(turn)]}
            reason = "tool_calls"
        chunks = [{"choices": [{"delta": delta, "finish_reason": reason}]},
                  {"choices": [], "usage": {"prompt_tokens": 1000, "completion_tokens": 50, "prompt_tokens_details": {"cached_tokens": 800}}}]
        return "".join(f"data: {json.dumps(chunk)}\n\n" for chunk in chunks) + "data: [DONE]\n\n"


@pytest.fixture
def model():
    started: list[FakeModel] = []

    def start(*turns, **options) -> FakeModel:
        started.append(FakeModel(*turns, **options))
        return started[-1]

    yield start
    for item in started:
        item.server.shutdown()
        item.server.server_close()


@pytest.fixture
def spec(tmp_path: Path):
    """来源任务只翻了书的第 11、12 页；手机版任务是另一个目录。"""
    source_job = tmp_path / "jobs" / "source-job"
    (source_job / "translated").mkdir(parents=True)
    (source_job / "source").mkdir()
    (source_job / "ocr").mkdir()
    texts = {1: ("The Little Boat", "一只纸船顺着溪水慢慢漂下去，谁也不知道它要去哪里。"),
             2: ("The speed is three metres.", "水流的速度是三米，比岸上散步的人还要快一点。")}
    pages = []
    with fitz.open() as document:
        for number, (text, translation) in texts.items():
            page = document.new_page(width=600, height=800)
            page.insert_text((60, 72), text)
            bbox = [60, 60, 540, 100]
            pages.append({"page_index": number - 1, "blocks": [
                {"block_id": f"b{number}", "order": 0, "reading_order": 0, "bbox": bbox, "text": text, "type": "text", "sub_type": "body"}]})
            (source_job / f"translated/page-{number:03d}.json").write_text(json.dumps(
                [{"block_idx": 0, "bbox": bbox, "block_type": "text", "source_text": text, "translated_text": translation}]), encoding="utf-8")
        document.save(source_job / "source/book.pdf")
    (source_job / "ocr/document.v1.json").write_text(json.dumps({"pages": pages}), encoding="utf-8")
    job_root = tmp_path / "jobs" / "phone-job"

    def write(base_url: str = "http://127.0.0.1:9/v1", **params) -> Path:
        path = job_root / "specs" / "render.spec.json"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps({
            "schema_version": RENDER_STAGE_SCHEMA_VERSION, "stage": "render",
            "job": {"job_id": "phone-job", "job_root": str(job_root), "workflow": "render"},
            "inputs": {"source_pdf": str(source_job / "source/book.pdf"), "translations_dir": str(source_job / "translated"),
                       "source_json": str(source_job / "ocr/document.v1.json")},
            "params": {"model": "deepseek-vision", "base_url": base_url, "api_protocol": "openai", "translated_pdf_name": "book-phone.pdf",
                       "credential_ref": "env:RETAIN_TRANSLATION_API_KEY",
                       "phone": {"document_pages": [11, 12], "job_pages": [1, 2]}, **params},
        }), encoding="utf-8")
        return path

    write.job_root, write.source_job = job_root, source_job
    return write


# 重试不等、上限改小：只有测试这么起
PATCHED = """import sys
from retainpdf_layout_agent import agent, Limits
from retainpdf_pipeline.runtime.pipeline import phone_layout
agent.RETRY_SECONDS = (0.0, 0.0, 0.0)
phone_layout.LIMITS = Limits(requests=int(sys.argv.pop(1)), tokens=int(sys.argv.pop(1)), seconds=60)
from retainpdf_pipeline.foundation.shared.structured_errors import run_imported_main
run_imported_main("retainpdf_pipeline.runtime.pipeline.render_only_pipeline", default_stage="rendering", provider="rendering")
"""


def _run(spec, base_url: str, *, requests: int = 0, tokens: int = 3_000_000, key: str = KEY, **params) -> subprocess.CompletedProcess:
    path = spec(base_url, **params)
    worker = ["-c", PATCHED, str(requests), str(tokens)] if requests else ["-m", "retainpdf_pipeline.render"]
    done = subprocess.run(
        [sys.executable, *worker, "--spec", str(path)], capture_output=True, text=True, encoding="utf-8", timeout=120,
        env={**os.environ, "RETAIN_TRANSLATION_API_KEY": key, "SOME_BACKEND_SECRET": BYSTANDER, "NO_PROXY": "*", "no_proxy": "*",
             "PYTHONIOENCODING": "utf-8", "RETAIN_USAGE_LEDGER": str(spec.job_root / "logs/usage-ledger.jsonl"), "RETAIN_USAGE_JOB_ID": "phone-job"},
    )
    # 不管成没成：密钥不在任务目录、输出里
    assert KEY not in done.stdout + done.stderr
    assert [path for path in spec.job_root.rglob("*") if path.is_file() and KEY.encode() in path.read_bytes()] == []
    return done


def _failure(done: subprocess.CompletedProcess) -> dict:
    assert done.returncode == 1, done.stdout + done.stderr
    [line] = [line for line in done.stderr.splitlines() if line.startswith("structured failure json: ")]
    return json.loads(line.split(": ", 1)[1])


def _snapshot(root: Path) -> dict[str, bytes]:
    return {path.relative_to(root).as_posix(): path.read_bytes() for path in root.rglob("*") if path.is_file()}


def _output(spec) -> Path:
    return spec.job_root / "rendered/book-phone.pdf"


def _report(spec) -> dict:
    return json.loads((spec.job_root / "artifacts/phone-layout.v1.json").read_text(encoding="utf-8"))


@pytest.mark.needs_typst
def test_a_spec_becomes_a_phone_pdf(spec, model) -> None:
    fake = model(DRAFT, "排好了，单栏一页。")
    before = _snapshot(spec.source_job)
    done = _run(spec, fake.url)
    assert done.returncode == 0, done.stdout + done.stderr

    with fitz.open(_output(spec)) as document:
        text = "".join(page.get_text() for page in document).replace("\n", "")
        assert "一只纸船顺着溪水" in text and "水流的速度是三米" in text and "点这里" in text
        assert [link for page in document for link in page.get_links()] == []
    assert b"evil.example" not in _output(spec).read_bytes()
    report = _report(spec)
    assert (report["document_pages"], report["job_pages"], report["limit_reached"], report["notice"]) == ([11, 12], [1, 2], False, None)
    assert (report["missing"], report["requests"], report["external_links_removed"]) == ([], 3, 1)

    # 每次请求一笔用量，连试看图；工作目录删了，来源任务一个字节没动
    ledger = [json.loads(line) for line in (spec.job_root / "logs/usage-ledger.jsonl").read_text(encoding="utf-8").splitlines()]
    assert [(row["stage"], row["input"], row["output"], row["cache_hit"], row["job_id"]) for row in ledger] == \
        [("phone_layout", 1000, 50, 800, "phone-job")] * 3
    assert not (spec.job_root / "phone").exists() and _snapshot(spec.source_job) == before

    # 后端从标准输出认成品和进度；来源任务的译文目录、原文不登记到这个任务名下
    lines = done.stdout.splitlines()
    assert f"output pdf: {_output(spec).resolve()}" in lines and not any(line.startswith(("translations dir:", "source pdf:")) for line in lines)
    events = [json.loads(line) for line in (spec.job_root / "logs/pipeline_events.jsonl").read_text(encoding="utf-8").splitlines()]
    progress = [event["message"] for event in events if event["event_type"] == "stage_progress"]
    assert progress[0] == "手机版：第 1 次请求" and progress[-1] == "手机版：第 3 次请求，已经排出 1 版"
    assert {event["substage"] for event in events if event["event_type"] == "stage_progress"} == {"phone_layout"}
    [published] = [event for event in events if event["event_type"] == "artifact_published"]
    assert published["payload"]["artifact_key"] == "output_pdf"

    # 进程环境里别的秘密没有给模型看到；模型看到的是书里的页码
    sent = json.dumps(fake.requests, ensure_ascii=False)
    assert BYSTANDER not in sent and KEY not in sent and "page-011" in sent and "单栏" in sent


@pytest.mark.needs_typst
def test_only_left_out_content_is_reported_not_margins_and_running_heads(spec, model) -> None:
    """论文页边的 arXiv 编号、页眉手机版本来就不放；作者归一化以后也叫 metadata，漏了照样要说。"""
    path = spec.source_job / "ocr/document.v1.json"
    document = json.loads(path.read_text(encoding="utf-8"))
    for order, (sub_type, raw_label, text) in enumerate([("metadata", "aside_text", "arXiv:2612.01234v1 [cs.CV]"),
                                                         ("header", "header", "Journal of Little Boats"),
                                                         ("metadata", "text", "Ada Paperfolder")], 1):
        document["pages"][0]["blocks"].append({"block_id": f"x{order}", "order": order, "reading_order": order, "bbox": [60, 200, 540, 220],
                                               "text": text, "type": "text", "sub_type": sub_type, "provenance": {"raw_label": raw_label}})
    path.write_text(json.dumps(document), encoding="utf-8")
    only_the_body = """#set text(font: "Source Han Serif SC")
#for name in ("page-011.json", "page-012.json") { let b = json("pages/" + name).blocks.first(); [#b.at("translation", default: b.source) \\ ] }"""
    # 模型说完以后会收到一次清单，它说都是有意的
    done = _run(spec, model([("write_file", {"path": "main.typ", "content": only_the_body})], "排好了。", "有意不放的。").url)
    assert done.returncode == 0, done.stdout + done.stderr
    assert [(item["page"], item["block_id"]) for item in _report(spec)["missing"]] == [(11, "p011-b003")]


@pytest.mark.needs_typst
def test_the_last_good_draft_is_delivered_at_the_limit(spec, model) -> None:
    fake = model(DRAFT, [("write_file", {"path": "main.typ", "content": "#let"}), ("render", {"path": "main.typ"})])
    done = _run(spec, fake.url, requests=3)  # 试看图一次，排版两次
    assert done.returncode == 0, done.stdout + done.stderr
    report = _report(spec)
    assert report["limit_reached"] is True and "可能没排完" in report["notice"] and report["requests"] == len(fake.requests) == 3
    with fitz.open(_output(spec)) as document:
        assert "一只纸船" in "".join(page.get_text() for page in document)


@pytest.mark.needs_typst
def test_tokens_have_a_limit_too(spec, model) -> None:
    fake = model(DRAFT, "用不到")
    assert _run(spec, fake.url, requests=40, tokens=2000).returncode == 0
    assert _report(spec)["limit_reached"] is True and len(fake.requests) == 2


@pytest.mark.needs_typst
def test_no_draft_at_the_limit_is_a_failure_and_keeps_the_records(spec, model) -> None:
    failure = _failure(_run(spec, model([("list_files", {})]).url, requests=2))
    assert (failure["failure_code"], failure["retryable"], failure["failed_stage"]) == ("phone_layout_no_result", True, "render")
    assert "少选几页" in failure["suggestion"] and not _output(spec).exists()
    assert (spec.job_root / "phone/run/events.jsonl").is_file()


@pytest.mark.needs_typst
def test_a_model_that_misreads_once_still_gets_to_work(spec, model) -> None:
    answers = iter([lambda data: "1234", _read_number])
    fake = model(DRAFT, "好了", vision=lambda data: next(answers)(data))
    assert _run(spec, fake.url).returncode == 0 and _report(spec)["requests"] == 4


@pytest.mark.needs_typst
@pytest.mark.parametrize(("vision", "requests"), [(lambda data: 400, 3), (lambda data: "我没有看到图片。", 2)])
def test_a_model_that_cannot_see_stops_before_any_layout(spec, model, vision, requests) -> None:
    """拒收图片的，和不报错、悄悄把图丢掉的，都认得出来。"""
    fake = model(vision=vision)
    failure = _failure(_run(spec, fake.url))
    assert (failure["failure_code"], failure["retryable"]) == ("phone_layout_model_no_vision", False)
    assert "能看图的模型" in failure["suggestion"] and len(fake.requests) == requests


@pytest.mark.needs_typst
@pytest.mark.parametrize(("status", "code", "sent"), [(500, None, 4), (401, "auth_failed", 1)])
def test_a_failing_provider_fails_the_job_even_with_a_draft(spec, model, status, code, sent) -> None:
    fake = model(DRAFT, *[status] * 4)
    failure = _failure(_run(spec, fake.url, requests=40))
    assert failure["failed_stage"] == "render" and failure["upstream"]["http_status"] == status and "已抹去" in failure["detail"]
    assert code is None or failure["failure_code"] == code
    assert len(fake.requests) == 2 + sent and not _output(spec).exists()


@pytest.mark.needs_typst
def test_a_refusal_is_a_failure(spec, model, monkeypatch) -> None:
    fake = model(DRAFT, "不能继续")
    stream = fake.stream
    monkeypatch.setattr(fake, "stream", lambda turn: stream(turn).replace('"stop"', '"content_filter"') if turn == "不能继续" else stream(turn))
    assert _failure(_run(spec, fake.url))["failure_code"] == "phone_layout_no_result"
    assert not _output(spec).exists()


def test_a_job_that_already_started_never_spends_again(spec, model) -> None:
    fake = model()
    (spec.job_root / "phone/run").mkdir(parents=True)
    failure = _failure(_run(spec, fake.url))
    assert failure["failure_code"] == "phone_layout_interrupted" and "重新花钱" in failure["suggestion"]
    assert fake.requests == [] and (spec.job_root / "phone/run").is_dir()


def test_nothing_is_sent_without_a_key_or_with_too_many_pages(spec, model) -> None:
    fake = model()
    assert _failure(_run(spec, fake.url, key=""))["failure_code"] == "auth_failed"
    pages = list(range(1, phone_layout.MAX_PAGES + 2))
    assert "最多 6 页" in _failure(_run(spec, fake.url, phone={"document_pages": pages, "job_pages": pages}))["detail"]
    assert fake.requests == []


def test_a_missing_typst_is_named_before_anything_is_sent(spec, model, monkeypatch) -> None:
    monkeypatch.setenv("TYPST_BIN", str(spec.job_root / "no-such-typst"))
    fake = model()
    failure = _failure(_run(spec, fake.url))
    assert (failure["failure_code"], failure["failed_stage"]) == ("typst_runtime_failed", "render")
    assert fake.requests == [] and not (spec.job_root / "phone").exists()


def test_the_limits_users_were_told_about() -> None:
    limits = phone_layout.LIMITS
    assert (phone_layout.MAX_PAGES, limits.requests, limits.tokens, limits.seconds) == (6, 40, 3_000_000, 20 * 60)


# ---- 工作目录只删自己的 ----


def test_only_the_jobs_own_work_dir_is_removed(tmp_path: Path) -> None:
    job, elsewhere = tmp_path / "job", tmp_path / "elsewhere"
    (job / "phone/run").mkdir(parents=True)
    (job / "rendered").mkdir()
    elsewhere.mkdir()
    (elsewhere / "keep.txt").write_text("别删", encoding="utf-8")
    (job / "phone/run/out").symlink_to(elsewhere, target_is_directory=True)
    assert phone_layout.remove_work_dir(job) and not (job / "phone").exists()
    assert (elsewhere / "keep.txt").is_file() and (job / "rendered").is_dir()

    (job / "phone").symlink_to(elsewhere, target_is_directory=True)
    assert not phone_layout.remove_work_dir(job)
    assert (elsewhere / "keep.txt").is_file() and (job / "phone").is_symlink()
    (job / "phone").unlink()
    assert not phone_layout.remove_work_dir(job)
    (job / "phone").write_text("不是目录", encoding="utf-8")
    assert not phone_layout.remove_work_dir(job) and (job / "phone").is_file()


# ---- 普通渲染和学习版不受影响 ----

STUDY = {"source_translations_dir": "/tmp/source/translated", "level": "cet6"}


@pytest.mark.parametrize("params", [{}, {"study": STUDY}])
def test_other_renders_never_reach_the_phone_layout(spec, monkeypatch, params) -> None:
    path = spec(phone=None, **params)
    loaded = RenderStageSpec.load(path)
    assert loaded.params.phone is None and (loaded.params.study is not None) == ("study" in params)
    order: list[str] = []
    monkeypatch.setattr(sys, "argv", ["worker", "--spec", str(path)])
    monkeypatch.setattr(phone_layout, "run_phone_layout", lambda _spec: order.append("phone"))
    for name, label in (("build_study_version_for_render_spec", "study"), ("refine_translation_for_render_spec", "refine"),
                        ("render_only_main", "render"), ("refresh_translation_qa_for_render_spec", "qa")):
        monkeypatch.setattr(render_only_pipeline, name, lambda *_args, label=label: order.append(label))
    render_only_pipeline.main()
    assert order == ["study", "refine", "render", "qa"]

    order.clear()
    spec()
    render_only_pipeline.main()
    assert order == ["phone"]


def test_a_plain_render_worker_does_not_load_the_agent() -> None:
    code = ("import sys, retainpdf_pipeline.runtime.pipeline.render_only_pipeline\n"
            "print([name for name in sys.modules if name.startswith('retainpdf_') and any(part in name for part in ('layout_agent', 'ask_agent', 'phone_layout'))])")
    assert subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, check=True).stdout.strip() == "[]"


@pytest.mark.parametrize("phone", [
    True, [], {}, {"document_pages": [3]}, {"document_pages": [3], "job_pages": []}, {"document_pages": [3, 4], "job_pages": [1]},
    {"document_pages": [0], "job_pages": [1]}, {"document_pages": [3, 3], "job_pages": [1, 2]}, {"document_pages": ["3"], "job_pages": [1]},
])
def test_a_broken_phone_request_is_an_error_not_a_plain_render(spec, phone) -> None:
    with pytest.raises(RuntimeError, match="params.phone"):
        RenderStageSpec.load(spec(phone=phone))
