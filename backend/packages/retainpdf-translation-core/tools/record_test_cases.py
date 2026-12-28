"""pytest 插件：把 Python 测试里调到的纯函数和它们的答案记下来，写成 Rust 测试读的用例。

    PYTHONPATH=<backend 下 base、math、pipeline、translation、translation-classic、translation-agent、table-agent、toc-agent>:<本目录> \
        pytest -p record_test_cases backend/{base,math,translation,translation-classic}/tests backend/pipeline/devtools/tests/translation

每个包的 `tests/python_cases.jsonl` 一行一条：`[Python 测试名, 请求, 答案]`，请求和答案的样子同 `examples/compare_*.rs`。
只有 Python 的行为有意改了、Rust 跟着改的时候才重新录。Python 版删掉以后这个脚本一起删，用例留着。
"""
import dataclasses
import functools
import importlib
import importlib.util
import inspect
import json
import os
import sys
import tempfile
from collections import Counter
from pathlib import Path

PACKAGES = Path(__file__).resolve().parents[2]
CORE, PAYLOAD, SERVICES, LLM, MATH = "retainpdf_translation.core.", "retainpdf_translation.core.payload.parts.", "retainpdf_translation.services.", "retainpdf_translation.llm.", "retainpdf_math."
# 一条请求、一条用例最长多少字，一个测试对一个函数最多记几条。
LIMITS = {"retainpdf-translation-core": (1200, 3500, 2), "retainpdf-translation-services": (8000, 12000, 4)}
LIMITS |= {f"retainpdf-{name}": (3000, 6000, 12) for name in ("math", "blocks", "stage-base", "providers")}


def tool(package, name, *path):
    """按文件读对照脚本：好几个都叫 compare.py。"""
    folder = PACKAGES / package / "tools"
    sys.path.insert(0, str(folder))
    spec = importlib.util.spec_from_file_location(f"{package}.{name}", folder / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def book(pages):
    return sorted([int(page), items] for page, items in pages.items())


def terms(entries):
    keys = ("source", "target", "level", "match_mode", "context", "note")
    return [{key: getattr(entry, key) for key in keys} if dataclasses.is_dataclass(entry) else entry for entry in entries or []]


def qa(a):
    names = {"term_base_path": "translated/term-base.v1.json", "style_guide_path": "translated/style-guide.v1.json", "fit_report_path": "artifacts/fit_report.v1.json"}
    files = {name: Path(a[key]).read_text(encoding="utf-8") for key, name in names.items() if a[key] and Path(a[key]).is_file()}
    return ["qa_found", book(a["translated_pages_map"]), terms(a["glossary_entries"]), a["translation_review"], files]


def problem(error):
    """报错写成对照脚本认得的描述。"""
    if error is None:
        return None
    spec = {"kind": type(error).__name__, "message": str(error), "trace": f"Traceback\n{type(error).__name__}: {error}"}
    names = ("retain_failure_code", "failure_stage", "failure_summary", "failure_suggestion", "failure_retryable", "upstream_provider",
             "upstream_http_status", "upstream_code", "status_code", "provider_code", "errno", "winerror")
    spec |= {name: value for name in names if (value := getattr(error, name, None)) is not None}
    spec["files"] = [name for name in (getattr(error, "filename", None), getattr(error, "filename2", None)) if name]
    for name in ("response", "last_response"):
        if (response := getattr(error, name, None)) is not None:
            spec[name] = {"status": response.status_code, "url": str(getattr(response, "url", "") or ""), "body": response.text}
    links = {"cause": error.__cause__, "context": error.__context__, "upstream_error": getattr(error, "upstream_error", None)}
    return spec | {name: problem(link) for name, link in links.items() if link is not None}


def texts(name, *keys):
    return lambda a: [name, *(a[key] for key in keys)]


def targets():
    core = {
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
        ("retainpdf_translation.artifacts.io", "aggregate_payload_diagnostics"): lambda a: ["artifacts", book(a["translated_pages_map"])],
        ("retainpdf_translation.artifacts.status", "blocking_untranslated_items"): lambda a: ["artifacts", book(a["translated_pages_map"])],
        ("retainpdf_translation.artifacts.status", "enforce_no_blocking_review_errors"): lambda a: ["review", a["review"]],
    }
    services = {
        (LLM + "validation.quality", "review_translation_item"): lambda a: ["review", a["item"], a["translated_result"], terms(a["glossary_entries"])],
        (LLM + "validation.self_correction", "self_correction_leak"): texts("leaks", "source_text", "translated_text"),
        (LLM + "validation.self_correction", "text_after_self_correction"): texts("leaks", "source_text", "translated_text"),
        (LLM + "validation.protocol_shell", "looks_like_protocol_shell_output"): lambda a: ["leaks", "", a["translated_text"]],
        (SERVICES + "policy.flow", "apply_translation_policies"): texts("policies", "payload", "skip_title_translation"),
        (SERVICES + "policy.verdict", "translation_policy_verdict"): texts("verdict", "item"),
        (SERVICES + "continuation.state", "annotate_continuation_context_global"): lambda a: ["continuation", book(a["payloads_by_page"]), [], 1, False],
        (SERVICES + "continuation.orchestrator", "review_candidate_continuation_pairs"):
            lambda a: ["continuation", book(a["page_payloads"]), [[*key, joins] for key, joins in (a["review_memo"] or {}).items()], 1, False],
        (SERVICES + "context.windows", "annotate_translation_context_windows"): lambda a: ["windows", book(a["page_payloads"]), a["mode"]],
        (SERVICES + "terms.usage", "summarize_glossary_usage"):
            lambda a: ["usage", terms(a["entries"]), book(a["translated_pages_map"]), [a["glossary_id"], a["inline_entry_count"]]],
        (SERVICES + "finalization.untranslated", "recover_blocking_untranslated_items"): lambda a: ["recover", book(a["page_payloads"])],
        (SERVICES + "agents.review_artifact", "build_translation_review"):
            lambda a: ["review_report", book(a["translated_pages_map"]), terms(getattr(a["translation_context"], "glossary_entries", []))],
        (SERVICES + "quality.qa.references", "untranslated_ref_rewrites"): texts("refs", "translation", "equation_label"),
        (SERVICES + "quality.qa.report", "build_translation_qa"): qa,
    }
    math = {
        "spans": {"has_balanced_inline_math_delimiters": "balanced_inline"},
        "checks": {"unbalanced_brace_math_spans": "unbalanced_brace", "dropped_latex_commands": "dropped"},
        "direct_typst": {"normalize_direct_typst_translation": "direct_typst", "find_mitex_rewrites": "rewrites", "close_trailing_inline_math": "close_trailing",
                         "has_balanced_unescaped_dollars": "balanced_dollars"},
        "source_repair": {"collapse_doubled_command_backslashes": "collapse", "separate_double_scripts": "separate", "balance_left_right": "balance"},
        "render_prep": {"prepare_formula_for_render": "prepare", "normalize_angstrom_in_text": "angstrom_text"},
        "normalize": {"normalize_formula_for_latex_math": "normalize", "aggressively_simplify_formula_for_latex_math": "simplify"},
    }
    shape = lambda name: lambda a: [name, *a.values()]  # noqa: E731
    text = lambda a: ["text", *[value for value in a.values() if isinstance(value, str)][:2]]  # noqa: E731
    replies = {"response_parsing": ("extract_json_text", "extract_single_item_translation_text", "unwrap_translation_shell"),
               "structured_output": ("parse_structured_json",),
               "structured_parsers": ("parse_domain_context_response", "parse_continuation_review_response", "parse_garbled_reconstruction_response")}
    return {
        "retainpdf-translation-core": core,
        "retainpdf-translation-services": services,
        "retainpdf-math": {(MATH + module, name): shape(short) for module, names in math.items() for name, short in names.items()},
        "retainpdf-blocks": {(CORE + "ocr.json_extractor", "extract_text_items"): lambda a: ["items", *list(a.values())[:2]]},
        "retainpdf-stage-base": {
            ("retainpdf_pipeline.foundation.shared.structured_errors", "classify_exception"):
                lambda a: ["report_failure", problem(a["exc"]), a["default_stage"], a["provider"], ""],
            ("retainpdf_base.usage_ledger", "usage_fields"): lambda a: ["usage_fields", dict(a["usage"])],
            ("retainpdf_base.usage_ledger", "usage_stage"): shape("usage_stage"),
            ("retainpdf_base.upstream", "llm_vendor_for_url"): shape("llm_vendor_for_url"),
            ("retainpdf_base.upstream", "provider_error_code"): shape("provider_error_code"),
            ("retainpdf_base.upstream", "response_body_code"): shape("response_body_code"),
            ("retainpdf_base.upstream", "upstream_info"): lambda a: ["upstream_info", problem(a["exc"]), a["context_provider"]],
        },
        "retainpdf-providers": {(LLM + "shared." + module, name): text for module, names in replies.items() for name in names},
    }


def answers():
    """包 → 怎么用 Python 算一条请求的答案。"""
    folder = Path(tempfile.mkdtemp())
    core, services = tool("retainpdf-translation-core", "compare"), tool("retainpdf-translation-services", "compare_services")
    math, extract = tool("retainpdf-math", "compare"), importlib.import_module(CORE + "ocr.json_extractor").extract_text_items
    base, client = tool("retainpdf-stage-base", "compare"), tool("retainpdf-model-client", "compare")

    def stage(name, *args):
        try:
            return {"ok": base.PYTHON[name](*args)}
        except Exception as error:  # noqa: BLE001
            return {"raise": [type(error).__name__, str(error)]}

    def service(name, *args):
        if name != "qa_found":
            return services.expected(folder, name, *args)
        # 整份报告太长（阈值、统计都在里面），只留查出来的和各项的状态。
        report = services.qa(folder, *args)[0]
        return [report["violations"], {name: check["status"] for name, check in report["checks"].items()}, report["summary"]["term_consistency"]]

    return {
        "retainpdf-translation-core": lambda *request: core.expected(folder, *request),
        "retainpdf-translation-services": service,
        "retainpdf-math": lambda name, *args: json.loads(math.run({**math.ONE, **math.PAIR}[name], args)),
        "retainpdf-blocks": lambda _, data, page: core.run(lambda: [dataclasses.asdict(item) for item in extract(data, page)]),
        "retainpdf-stage-base": stage,
        "retainpdf-providers": lambda _, text, item="": client.Python.text(None, {"text": text, "item_id": item}),
    }, str(folder)


recorded = {}
functions = {}
counts = Counter()
busy = False


def wrap(function, package, request):
    signature = inspect.signature(function)

    @functools.wraps(function)
    def wrapped(*args, **kwargs):
        test = os.environ.get("PYTEST_CURRENT_TEST", "").partition("[")[0].partition(" (")[0].rpartition("/")[2]
        if test and not busy:
            try:
                bound = signature.bind(*args, **kwargs)
                bound.apply_defaults()
                line = json.dumps(request(bound.arguments), ensure_ascii=False).replace(str(PACKAGES.parents[1]), "/repo").replace(tempfile.gettempdir(), "/tmp")
            except (TypeError, ValueError, AttributeError, KeyError, OSError):
                line = "null"
            key, (longest, _, each) = (test, function.__name__), LIMITS[package]
            if line != "null" and len(line) <= longest and (package, line) not in recorded and counts[key] < each:
                counts[key] += 1
                recorded[package, line] = test
        return function(*args, **kwargs)

    return wrapped


for package, functions_of in targets().items():
    for (module, name), request in functions_of.items():
        original = getattr(importlib.import_module(module), name)
        functions[original] = wrap(original, package, request)
for module in [module for name, module in sys.modules.items() if name.startswith("retainpdf")]:
    for name, value in list(vars(module).items()):
        if inspect.isfunction(value) and value in functions:
            setattr(module, name, functions[value])


def pytest_sessionfinish():
    global busy
    busy = True
    compute, folder = answers()
    files = {}
    for (package, line), test in recorded.items():
        answer = compute[package](*json.loads(line))
        case = json.dumps([test, json.loads(line), answer], ensure_ascii=False).replace(folder, "@")
        if len(case) <= LIMITS[package][1]:
            files.setdefault(package, set()).add(case)
    for package, cases in files.items():
        target = PACKAGES / package / "tests/python_cases.jsonl"
        target.write_text("".join(case + "\n" for case in sorted(cases)), encoding="utf-8")
        print(package, len(cases), target.stat().st_size)
