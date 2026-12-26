"""这个模型看不看得了图：发一张写着四位数字的小图，让它念。

没有「哪个模型能看图」的名单可查；有的服务商不报错、悄悄把图丢掉，只有让它念图里的东西才试得出来。
小模型偶尔会念错，所以念错一次再换一张图试一次，两次都不对才算看不了。
"""
from __future__ import annotations

import base64
import random
import re
import time
from threading import Event
from typing import Any, Callable

import fitz

from retainpdf_layout_agent import RetryableModelError
from retainpdf_layout_agent import agent

QUESTION = "图里写着一个四位数字。只回答这四个数字，不要写别的。"
CONTROL_QUESTION = "只回答一个字：好。"
ATTEMPTS = 2
# 这几种和图没关系，直接报；别的拒绝要分清是拒收图片，还是请求本身就不行
UNRELATED_STATUS = (401, 402, 403, 429)


def number_picture() -> tuple[str, str]:
    """（四位数字，写着它的 PNG 的 base64）。不用 0 和 1，免得和字母混。"""
    number = "".join(random.sample("23456789", 4))
    with fitz.open() as document:
        page = document.new_page(width=320, height=160)
        page.insert_text((40, 110), number, fontsize=96)
        return number, base64.b64encode(page.get_pixmap(alpha=False).tobytes("png")).decode("ascii")


def can_see(stream_fn: Callable[..., Any], cancel: Event) -> bool:
    """看得了图返回 True，看不了返回 False；和图没关系的错误（密钥、额度、断网、模型名不对）照原样抛出来。"""
    rejected = False
    for _ in range(ATTEMPTS):
        number, data = number_picture()
        try:
            answer = _ask(stream_fn, cancel, [{"type": "text", "text": QUESTION},
                                              {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{data}"}}])
        except RetryableModelError:
            raise
        except RuntimeError as error:
            if getattr(error, "status_code", None) in UNRELATED_STATUS or \
                    getattr(error, "retain_failure_code", "") not in ("", "upstream_model_unavailable"):
                raise
            rejected = True  # 有的服务商对「这个模型不收图」回 404，和模型名不对一样
            continue
        if number in re.sub(r"\D", "", answer):
            return True
    if rejected:
        _ask(stream_fn, cancel, CONTROL_QUESTION)  # 不带图也不行：抛出来的才是真原因
    return False


def _ask(stream_fn: Callable[..., Any], cancel: Event, content: Any) -> str:
    for wait in (*agent.RETRY_SECONDS, None):
        try:
            text = "".join(value for kind, value in stream_fn([{"role": "user", "content": content}], cancel) if kind == "text")
            break
        except RetryableModelError:
            if wait is None or cancel.is_set():
                raise
            time.sleep(wait)
    if cancel.is_set():
        raise RetryableModelError("试看图的请求超时（timed out）")
    return text


__all__ = ["can_see", "number_picture"]
