"""模型连接：从环境变量读，请求用提问 agent 的那一层（``retainpdf_ask_agent_engine.stream``，三种协议、工具调用、工具结果带图）。"""
from __future__ import annotations

import os
from dataclasses import dataclass
from dataclasses import field
from typing import Any, Iterator, Mapping

import requests

from retainpdf_ask_agent_engine.stream import make_stream_fn
from retainpdf_layout_agent import RetryableModelError

ENV_PREFIX = "RETAIN_LAYOUT_"
# 一次写一整个 .typ 可能很长，思考也算在里面；Anthropic 不给就是 16384。别的协议不给就按服务商自己的默认
ANTHROPIC_MAX_OUTPUT_TOKENS = 32_000
RETRY_STATUS = (408, 409, 425, 429)


class ModelConfigError(ValueError):
    pass


@dataclass(frozen=True)
class Connection:
    model: str
    api_key: str = field(repr=False)
    base_url: str = ""
    protocol: str = ""
    thinking: str = ""
    max_output_tokens: int | None = None

    @classmethod
    def from_env(cls, environ: Mapping[str, str] = os.environ) -> "Connection":
        def value(name: str) -> str:
            return environ.get(ENV_PREFIX + name, "").strip()

        absent = [ENV_PREFIX + name for name in ("MODEL", "API_KEY") if not value(name)]
        if absent:
            raise ModelConfigError(f"没有设环境变量 {'、'.join(absent)}")
        limit = value("MAX_OUTPUT_TOKENS")
        if limit and not limit.isdigit():
            raise ModelConfigError(f"{ENV_PREFIX}MAX_OUTPUT_TOKENS 要是整数")
        protocol = value("API_PROTOCOL")
        return cls(model=value("MODEL"), api_key=value("API_KEY"), base_url=value("BASE_URL"), protocol=protocol, thinking=value("THINKING"),
                   max_output_tokens=int(limit) if limit else ANTHROPIC_MAX_OUTPUT_TOKENS if protocol == "anthropic" else None)


def connect(connection: Connection):
    """给核心的 ``stream_fn``；限流、5xx、断网换成可以重试的错误。"""
    stream_fn = make_stream_fn(model=connection.model, base_url=connection.base_url, api_key=connection.api_key,
                               protocol=connection.protocol, thinking=connection.thinking, max_output_tokens=connection.max_output_tokens)

    def stream(messages: list[dict[str, Any]], cancel: Any, **options: Any) -> Iterator[tuple[str, Any]]:
        try:
            yield from stream_fn(messages, cancel, **options)
        except (requests.ConnectionError, requests.Timeout, requests.exceptions.ChunkedEncodingError) as error:
            raise RetryableModelError(f"{type(error).__name__}: {error}") from error
        except RuntimeError as error:
            status = getattr(error, "status_code", None)
            if status is not None and (status in RETRY_STATUS or status >= 500):
                raise RetryableModelError(str(error)) from error
            raise

    return stream


__all__ = ["Connection", "ModelConfigError", "connect"]
