"""循环：工具来回、事后检查、上限、重试、交哪一版。Typst 和看图是真的，模型是假的。"""
from __future__ import annotations

import time

import pytest

from conftest import ScriptedModel
from conftest import results
from retainpdf_layout_agent import LayoutAgent
from retainpdf_layout_agent import Limits
from retainpdf_layout_agent import RetryableModelError

GOOD = "The quick brown fox jumps over the lazy dog."


def write(content: str, path: str = "main.typ"):
    return ("write_file", {"path": path, "content": content})


def render(path: str = "main.typ", **options):
    return ("render", {"path": path, **options})


def run(model, toolbox, blocks, *, limits=Limits(), sleep=lambda seconds: None, task=None):
    return LayoutAgent(model, toolbox, blocks=blocks, limits=limits, sleep=sleep).run(task)


def test_the_task_is_plain_text_from_the_caller(toolbox, blocks) -> None:
    model = ScriptedModel([write(GOOD)], "好了")
    assert run(model, toolbox, blocks, task="排成手机上看的单栏").status == "done"
    opening = model.seen[0][1]["content"]
    assert "排成手机上看的单栏" in opening and "照原书" not in opening and "input.txt" in opening


def test_missing_text_is_reported_once_and_the_model_decides(toolbox, blocks) -> None:
    model = ScriptedModel([write("nothing here"), render()], "好了", "故意不放的")
    result = run(model, toolbox, blocks)
    assert "p001-b000" in model.seen[2][-1]["content"]
    assert (result.status, result.message, [item.block.id for item in result.missing]) == ("done", "故意不放的", ["p001-b000"])


def test_a_page_too_long_to_read_says_so(toolbox, blocks) -> None:
    source = "#set page(width: 100pt, height: 4000pt)\n" + GOOD
    model = ScriptedModel([write(source), render(), render(region=[0, 0, 100, 200])], "好了")
    run(model, toolbox, blocks)
    _, whole, part = results(model.seen[1])
    assert "0.40 像素" in whole["content"] and "region" in whole["content"] and "像素" not in part["content"]


def test_finishing_with_broken_source_is_told_and_can_be_fixed(toolbox, blocks) -> None:
    model = ScriptedModel([write(GOOD), render()], [write("#broken(")], "好了", [write(GOOD + " Again.")], "这次好了")
    result = run(model, toolbox, blocks)
    assert "编译不过" in model.seen[3][-1]["content"]
    assert result.status == "done" and result.note == "" and "Again" in toolbox.viewer.text(result.pdf)


def test_a_model_that_leaves_it_broken_gets_the_last_good_version(toolbox, blocks) -> None:
    model = ScriptedModel([write(GOOD), render()], [write("#broken(")], "好了", "就这样")
    result = run(model, toolbox, blocks)
    assert result.version.number == 1 and "第 1 次编译" in result.note
    assert "fox" in toolbox.viewer.text(result.pdf)


def test_going_back_to_an_earlier_source_delivers_that_version(toolbox, blocks) -> None:
    model = ScriptedModel([write(GOOD), render()], [write(GOOD + " Worse."), render()], [write(GOOD), render()], "用第一版")
    result = run(model, toolbox, blocks)
    assert result.version.number == 1 and len(toolbox.versions) == 2 and result.note == ""


@pytest.mark.parametrize(("limits", "word"), [(Limits(requests=2), "请求次数上限"), (Limits(tokens=200), "token 上限")])
def test_a_limit_hands_over_the_last_version_that_compiled(toolbox, blocks, limits, word) -> None:
    model = ScriptedModel([write(GOOD), render()], [write("#broken("), render()], "到不了这里")
    result = run(model, toolbox, blocks, limits=limits)
    assert result.status == "limit" and word in result.note and "第 1 次编译" in result.note
    assert result.requests == 2 and "fox" in toolbox.viewer.text(result.pdf)


def test_the_time_limit_stops_a_reply_in_the_middle(toolbox, blocks) -> None:
    def slow(messages, cancel, **options):
        yield "text", "慢慢想"
        cancel.wait(20)

    started = time.monotonic()
    result = run(slow, toolbox, blocks, limits=Limits(seconds=0.3))
    assert result.status == "limit" and "时间上限" in result.note and result.pdf is None and "没有成品" in result.note
    assert time.monotonic() - started < 10


def test_retryable_errors_are_sent_again_and_others_are_not(toolbox, blocks) -> None:
    waits: list[float] = []
    model = ScriptedModel(RetryableModelError("HTTP 529"), [write(GOOD)], RetryableModelError("断网"), "好了")
    result = run(model, toolbox, blocks, sleep=waits.append)
    assert (result.status, result.requests, len(waits)) == ("done", 4, 2)

    result = run(ScriptedModel(RuntimeError("HTTP 401")), toolbox, blocks, sleep=waits.append)
    assert (result.status, result.requests, len(waits)) == ("error", 1, 2) and "HTTP 401" in result.note
    # 出错也交出已经有的那一版
    assert "fox" in toolbox.viewer.text(result.pdf)

    result = run(ScriptedModel(*[RetryableModelError("HTTP 503")] * 4), toolbox, blocks)
    assert (result.status, result.requests) == ("error", 4)


def test_a_cut_off_reply_is_not_taken_for_finished(toolbox, blocks) -> None:
    cut = [("tool_call", {"id": "c", "name": "write_file", "arguments": '{"path": "main.typ", "content": "abc'}), ("stop", "max_tokens")]
    model = ScriptedModel([("text", "我先"), ("stop", "max_tokens")], cut, [write(GOOD)], "好了")
    assert run(model, toolbox, blocks).status == "done"
    assert "被截断" in model.seen[1][-1]["content"]
    assert "没有执行" in model.seen[2][-1]["content"] and model.seen[2][-1]["is_error"]


def test_refusal_and_keyboard_interrupt_still_hand_over_what_there_is(toolbox, blocks) -> None:
    result = run(ScriptedModel([write(GOOD)], [("stop", "refusal")]), toolbox, blocks)
    assert result.status == "refused" and result.pdf is not None
    assert run(ScriptedModel([render()], KeyboardInterrupt()), toolbox, blocks).status == "cancelled"


def test_wrong_tool_use_goes_back_to_the_model(toolbox, blocks) -> None:
    calls = [("shell", {"command": "ls"}), ("read_file", {}), ("read_file", {"path": "input.txt", "encoding": "x"}), ("read_file", {"path": "../a"}),
             ("render", {"path": "input.txt"}), ("render", {"path": "main.typ", "pages": list(range(1, 20))}), render(region=[5, 5, 1, 1]),
             ("render", {"path": "gone.pdf"}), ("read_file", {"path": "input.txt", "offset": "2"})]
    model = ScriptedModel(calls, [write(GOOD)], "好了")
    assert run(model, toolbox, blocks).status == "done"
    seen = results(model.seen[1])
    assert len(seen) == len(calls) and all(message["is_error"] for message in seen)
    assert "没有工具 shell" in seen[0]["content"] and "少了 path" in seen[1]["content"] and "不认识 encoding" in seen[2]["content"]


def test_render_shows_the_pages_and_region_asked_for(toolbox, blocks) -> None:
    source = "#set page(width: 200pt, height: 100pt)\none #pagebreak() two #pagebreak() three"
    model = ScriptedModel([write(source), render(), render(pages=[3, 9]), render(pages=[]), render(pages=[1], region=[0, 0, 50, 50])], "好了", "好了")
    run(model, toolbox, blocks)
    _, everything, chosen, none, region = results(model.seen[1])
    assert [len(message["images"]) for message in (everything, chosen, none, region)] == [3, 1, 0, 1]
    assert "共 3 页，第 1 页 200×100 pt" in everything["content"] and "没有第 4" not in everything["content"]
    assert "没有第 9 页" in chosen["content"]
    assert len(toolbox.versions) == 1  # 源码没变，看别的页不重新编译
