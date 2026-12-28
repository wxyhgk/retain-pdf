"""pytest 插件：跑翻译的 Python 测试时，把它们喂给 core、artifacts 的输入记下来，给 `compare.py --extra` 用。

用法：CAPTURE_TO=<文件> PYTHONPATH=…:<本目录> pytest -p capture_test_inputs backend/pipeline/devtools/tests/translation
"""
import functools
import importlib
import inspect
import json
import os

CORE = "retainpdf_translation.core."
PAYLOAD = CORE + "payload.parts."


def flat(book):
    return sorted((int(page), items) for page, items in book.items())


# （模块，函数）→ 怎么把参数写成一条请求
TARGETS = {
    (PAYLOAD + "group_split", "split_group_protected_translation"): lambda a: ["split", a["items"], a["protected_text"]],
    (PAYLOAD + "apply", "apply_translated_text_map"): lambda a: ["map", a["payload"], a["translated"]],
    (PAYLOAD + "units", "pending_translation_items"): lambda a: ["pending", a["payload"], sorted(a["deferred_item_ids"])],
    (PAYLOAD + "translation_units", "refresh_payload_translation_units"): lambda a: ["refresh", a["payload"], a["preserve_external_groups"]],
    (CORE + "orchestration.units", "finalize_payload_orchestration_metadata"): lambda a: ["finalize", a["payload"]],
    (CORE + "orchestration.abstract_groups", "annotate_abstract_translation_groups"): lambda a: ["abstracts", a["payload"]],
    (CORE + "orchestration.zones", "annotate_payload_layout_zones"): lambda a: ["zones", a["payload"]],
    (CORE + "context.models", "build_item_context"): lambda a: ["item", a["item"]],
    (PAYLOAD + "fingerprints", "translation_item_fingerprint"): lambda a: ["item", a["item"]],
    (CORE + "execution_policy", "is_standalone_number"): lambda a: ["item", a["item"]],
    (PAYLOAD + "result_entries", "normalize_result_entry"): lambda a: ["text", a["value"]] if isinstance(a["value"], str) else None,
    (PAYLOAD + "result_entries", "salvage_reasoning_leak"): lambda a: ["text", a["text"]],
    (CORE + "text_rules", "looks_like_code_literal_text_value"): lambda a: ["text", a["text"]],
    (CORE + "text_rules", "looks_like_reference_entry_text"): lambda a: ["text", a["text"]],
    (CORE + "text_rules", "looks_like_hard_nontranslatable_text"): lambda a: ["text", a["text"]],
    (CORE + "payload.formula_protection", "re_protect_restored_formulas"): lambda a: ["formulas", a["formula_map"], a["text"]],
    ("retainpdf_translation.artifacts.io", "aggregate_payload_diagnostics"): lambda a: ["artifacts", flat(a["translated_pages_map"])],
    ("retainpdf_translation.artifacts.status", "blocking_untranslated_items"): lambda a: ["artifacts", flat(a["translated_pages_map"])],
    ("retainpdf_translation.artifacts.status", "enforce_no_blocking_review_errors"): lambda a: ["review", a["review"]],
}


def wrap(function, request):
    signature = inspect.signature(function)

    @functools.wraps(function)
    def wrapped(*args, **kwargs):
        try:
            bound = signature.bind(*args, **kwargs)
            bound.apply_defaults()
            line = json.dumps(request(bound.arguments))
        except (TypeError, ValueError, AttributeError):
            line = "null"
        if line != "null" and line not in seen:
            seen.add(line)
            with open(os.environ["CAPTURE_TO"], "a", encoding="utf-8") as out:
                out.write(line + "\n")
        return function(*args, **kwargs)

    return wrapped


seen = set()
wrapped = {}
for (module, name), request in TARGETS.items():
    original = getattr(importlib.import_module(module), name)
    wrapped[original] = wrap(original, request)
# 别的模块 `from … import` 进去的也换掉
import sys  # noqa: E402

for module in [module for name, module in sys.modules.items() if name.startswith("retainpdf_translation")]:
    for name, value in list(vars(module).items()):
        if inspect.isfunction(value) and value in wrapped:
            setattr(module, name, wrapped[value])
