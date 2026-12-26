"""试看图：念对就行，错一次换图再试；看不了图和别的错误要分得清。假模型，不联网。"""
from __future__ import annotations

import base64
import json
from threading import Event

import fitz
import pytest

from retainpdf_ask_agent_engine import stream as wire
from retainpdf_layout_agent import RetryableModelError
from retainpdf_layout_agent import agent
from retainpdf_layout_agent_engine import can_see
from retainpdf_layout_agent_engine import vision
from retainpdf_layout_agent_engine.model import Connection
from retainpdf_layout_agent_engine.model import connect


def _refused(status: int, code: str = "") -> RuntimeError:
    error = RuntimeError(f"HTTP {status}")
    error.status_code = status
    if code:
        error.retain_failure_code = code
    return error


@pytest.fixture
def ask(monkeypatch):
    """``ask(回答…)``：每个回答是要说的话（``{n}`` 换成图里的数字）或者要抛的异常。返回（看得了吗，发了几次，发过的图）。"""
    numbers: list[str] = []
    monkeypatch.setattr(agent, "RETRY_SECONDS", (0.0, 0.0))
    original = vision.number_picture
    monkeypatch.setattr(vision, "number_picture", lambda: numbers.append(original()) or numbers[-1])

    def run(*answers):
        left, sent = list(answers), []

        def stream(messages, cancel):
            sent.append(messages)
            answer = left.pop(0)
            if isinstance(answer, Exception):
                raise answer
            yield "text", answer.replace("{n}", numbers[-1][0] if numbers else "")
            yield "usage", {"input_tokens": 1}

        seen = can_see(stream, Event())
        assert not left
        return seen, len(sent), [data for _, data in numbers]

    return run


def test_reading_the_number_is_enough(ask) -> None:
    assert ask("{n}")[:2] == (True, 1)


def test_one_misreading_gets_another_picture(ask) -> None:
    seen, requests, pictures = ask("0000", "图里是 {n}。")
    assert (seen, requests) == (True, 2) and pictures[0] != pictures[1]


def test_two_misreadings_mean_it_cannot_see(ask) -> None:
    assert ask("我看不到图片", "0000")[:2] == (False, 2)


@pytest.mark.parametrize("refusal", [_refused(400), _refused(404, "upstream_model_unavailable"), RuntimeError("模型服务报错：no image")])
def test_refused_pictures_are_told_from_refused_requests(ask, refusal) -> None:
    assert ask(refusal, refusal, "好")[:2] == (False, 3)  # 不带图就行：是看不了图
    with pytest.raises(RuntimeError, match="模型名不对"):
        ask(refusal, refusal, RuntimeError("模型名不对"))


@pytest.mark.parametrize("error", [_refused(401), _refused(402), _refused(400, "upstream_quota_exhausted")])
def test_errors_about_the_account_come_out_at_once(ask, error) -> None:
    with pytest.raises(RuntimeError) as caught:
        ask(error)
    assert caught.value is error


def test_passing_errors_are_retried(ask) -> None:
    assert ask(RetryableModelError("503"), "{n}")[:2] == (True, 2)
    with pytest.raises(RetryableModelError):
        ask(*[RetryableModelError("503")] * 3)


def test_the_picture_shows_the_number() -> None:
    number, data = vision.number_picture()
    assert len(set(number)) == 4 and number.isdigit()
    picture = fitz.Pixmap(base64.b64decode(data))
    assert (picture.width, picture.height) == (320, 160) and len(set(picture.samples)) > 2


@pytest.mark.parametrize("protocol", ["openai", "openai_responses", "anthropic"])
def test_every_protocol_carries_the_picture(monkeypatch, protocol) -> None:
    sent = []

    class Refused:
        status_code = 401
        def json(self): return {"error": {"message": "no"}}
        def close(self): ...

    monkeypatch.setattr(wire.requests, "post", lambda url, json=None, **options: sent.append(json) or Refused())
    with pytest.raises(RuntimeError):
        can_see(connect(Connection("m", "key-123456", protocol=protocol)), Event())
    assert "iVBORw0KGgo" in json.dumps(sent[0]) and "四位数字" in json.dumps(sent[0], ensure_ascii=False)


@pytest.mark.parametrize(("status", "body", "code"), [
    (429, {"error": {"code": "insufficient_quota", "message": "no money"}}, "upstream_quota_exhausted"),
    (404, {"error": {"code": "model_not_found", "message": "no such model"}}, "upstream_model_unavailable"),
])
def test_hopeless_refusals_say_why_and_are_not_retried(monkeypatch, status, body, code) -> None:
    class Refused:
        status_code, text, headers, url = status, json.dumps(body), {}, "https://api.openai.com/v1/chat/completions"
        def json(self): return body
        def close(self): ...

    monkeypatch.setattr(wire.requests, "post", lambda *args, **options: Refused())
    with pytest.raises(RuntimeError) as caught:
        list(connect(Connection("m", "key-123456", base_url="https://api.openai.com/v1"))([{"role": "user", "content": "x"}], Event()))
    assert not isinstance(caught.value, RetryableModelError) and caught.value.retain_failure_code == code
