"""目录 agent 接进翻译（2026-11-25）：和普通翻译同步跑。

``translation.toc``：``agent``（默认，2026-11-25 用户定；目录 agent，backend/toc-agent）/ ``translate``（目录条目交给普通翻译，
和以前一样）。``agent`` 时给翻译请求一个 ``fixed_translations_fn``：翻译一开头，底座在另一个线程里调它
（和领域识别同时），它翻完整本书的目录、把译名对到正文里同名的标题上，返回 {块号: 定译}；引擎见了定译的块不再发请求。
结果和缓存在 ``translated/toc-agent.v1.json``。

符号表（2026-11-29 用户定「都按你的建议」）跟着同一个开关：``agent`` 时同一个 ``fixed_translations_fn`` 里也把符号表条目
（归一化拆出来的 ``symbol_entry``）的说明一次翻完，作为定译；翻译底座再把「说明 → 译名」当这本书的术语交给正文
（``retainpdf_translation/workflow/fixed_translations.book_terms``，用户术语表优先）。目录和符号表各自出错互不连累，
结果和缓存在 ``translated/symbol-agent.v1.json``。``translate`` 时符号表条目照普通翻译逐块翻，不进术语。
"""
from __future__ import annotations

from pathlib import Path
from typing import Any, Callable

TOC_MODES = ("translate", "agent")
DEFAULT_TOC_MODE = "agent"


def normalize_toc_mode(value: Any) -> str:
    mode = str(value or DEFAULT_TOC_MODE).strip().lower()
    return mode if mode in TOC_MODES else DEFAULT_TOC_MODE


def toc_fixed_translations_fn(
    *,
    mode: str,
    output_dir: Path,
    api_key: str,
    model: str,
    base_url: str,
    glossary_entries: list[Any] | None = None,
    skip_titles: bool = False,
    chat_fn: Callable[..., Any] | None = None,  # 测试注入
) -> Callable[[dict], dict[str, str]] | None:
    if normalize_toc_mode(mode) != "agent":
        return None

    def run(document: dict) -> dict[str, str]:
        from retainpdf_toc_agent_engine import symbol_fixed_translations
        from retainpdf_toc_agent_engine import toc_chat_fn
        from retainpdf_toc_agent_engine import toc_fixed_translations

        chat = chat_fn or toc_chat_fn(model=model, base_url=base_url, api_key=api_key)
        identity = {"model": model, "base_url": base_url}
        fixed: dict[str, str] = {}
        errors: list[BaseException] = []
        for name, call in (
            ("toc", lambda: toc_fixed_translations(document, output_dir=output_dir, chat_fn=chat, model_identity=identity,
                                                   glossary_entries=glossary_entries or [], skip_titles=skip_titles)),
            ("symbols", lambda: symbol_fixed_translations(document, output_dir=output_dir, chat_fn=chat, model_identity=identity,
                                                          glossary_entries=glossary_entries or [])),
        ):
            try:
                fixed.update(call())
            except Exception as error:  # noqa: BLE001 - 一样出错不连累另一样；两样都错照旧抛（底座记日志、照常翻）
                print(f"{name} agent: failed ({type(error).__name__}: {error})"[:500], flush=True)
                errors.append(error)
        if len(errors) == 2:
            raise errors[0]
        return fixed

    return run


__all__ = ["TOC_MODES", "normalize_toc_mode", "toc_fixed_translations_fn"]
