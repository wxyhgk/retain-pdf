from functools import lru_cache
from pathlib import Path
from string import Formatter


# 提示词只有一份，在 Rust 包里；装成 wheel 时由 setup.py 放进本包的 prompts/。
_REPO_PROMPTS = Path(__file__).resolve().parents[2] / "packages/retainpdf-translation-core/prompts"
_WHEEL_PROMPTS = Path(__file__).with_name("prompts")
PROMPTS_DIR = _REPO_PROMPTS if _REPO_PROMPTS.is_dir() else _WHEEL_PROMPTS


@lru_cache(maxsize=None)
def load_prompt(name: str) -> str:
    return (PROMPTS_DIR / name).read_text(encoding="utf-8").strip()


def render_prompt(name: str, **values: object) -> str:
    template = load_prompt(name)
    field_names = {
        field_name
        for _literal, field_name, _format_spec, _conversion in Formatter().parse(template)
        if field_name
    }
    defaults = {field_name: "" for field_name in field_names}
    defaults.update({key: str(value) for key, value in values.items()})
    return template.format(**defaults).strip()
