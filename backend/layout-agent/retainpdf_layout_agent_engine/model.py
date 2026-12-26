"""模型连接：从环境变量读，请求用提问 agent 的那一层（``retainpdf_ask_agent_engine.stream``，三种协议、工具调用、工具结果带图）。"""
from __future__ import annotations

import os
from dataclasses import dataclass
from dataclasses import field
from typing import Any, Iterator, Mapping

import requests

from retainpdf_ask_agent_engine.stream import make_stream_fn
from retainpdf_layout_agent import RetryableModelError
from retainpdf_translation.llm.shared import upstream_error_codes

ENV_PREFIX = "RETAIN_LAYOUT_"
# 一次写一整个 .typ 可能很长，思考也算在里面；Anthropic 不给就是 16384。别的协议不给就按服务商自己的默认
ANTHROPIC_MAX_OUTPUT_TOKENS = 32_000
RETRY_STATUS = (408, 409, 425, 429)
# 服务商按业务码说明「重试没用」的几种 → 流水线的失败分类（异常上的 retain_failure_code）
FAILURE_CODES = {upstream_error_codes.QUOTA: "upstream_quota_exhausted", upstream_error_codes.ACCESS: "auth_failed",
                 upstream_error_codes.MODEL: "upstream_model_unavailable", upstream_error_codes.REGION: "upstream_region_unsupported"}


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

    def __post_init__(self) -> None:
        if self.max_output_tokens is None and self.protocol == "anthropic":
            object.__setattr__(self, "max_output_tokens", ANTHROPIC_MAX_OUTPUT_TOKENS)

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
        return cls(model=value("MODEL"), api_key=value("API_KEY"), base_url=value("BASE_URL"), protocol=value("API_PROTOCOL"),
                   thinking=value("THINKING"), max_output_tokens=int(limit) if limit else None)


def connect(connection: Connection):
    """给核心的 ``stream_fn``；限流、5xx、断网换成可以重试的错误。额度用完、模型不可用这类重试没用的，在异常上写明分类。"""
    stream_fn = make_stream_fn(model=connection.model, base_url=connection.base_url, api_key=connection.api_key,
                               protocol=connection.protocol, thinking=connection.thinking, max_output_tokens=connection.max_output_tokens)

    def stream(messages: list[dict[str, Any]], cancel: Any, **options: Any) -> Iterator[tuple[str, Any]]:
        try:
            yield from stream_fn(messages, cancel, **options)
        except (requests.ConnectionError, requests.Timeout, requests.exceptions.ChunkedEncodingError) as error:
            raise RetryableModelError(f"{type(error).__name__}: {error}") from error
        except RuntimeError as error:
            status = getattr(error, "status_code", None)
            rejection = upstream_error_codes.classify_response(getattr(error, "response", None))
            if rejection is not None and rejection.kind in FAILURE_CODES:
                error.retain_failure_code = FAILURE_CODES[rejection.kind]
                raise
            if status is not None and (status in RETRY_STATUS or status >= 500):
                raise RetryableModelError(str(error)) from error
            raise

    return stream


__all__ = ["Connection", "ModelConfigError", "connect"]
