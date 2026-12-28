"""和 Python 版（`backend/translation` 的 core、artifacts）逐个对照，输出一个字节都不许差。

用法：PYTHONPATH=<仓库>/backend/{base,math,pipeline,translation} python tools/compare.py <compare_core 可执行文件> <data/jobs 目录> <临时目录>
只读任务文件；不一致的只打印函数组和差在哪一小段。
"""
import argparse
import contextlib
import copy
import glob
import io
import json
import os
import random
import subprocess
from collections import Counter
from pathlib import Path

from retainpdf_translation import artifacts as lazy_artifacts  # noqa: F401
from retainpdf_translation.artifacts import aggregator, debug_index, request_journal, review, status  # noqa: F401
from retainpdf_translation.artifacts import io as artifacts_io
from retainpdf_translation.core import engine_identity, execution_policy, item_reader, placeholder_tokens, provider_identity, text_rules, user_instructions
from retainpdf_translation.core.context import models as context_models
from retainpdf_translation.core.ocr import json_extractor
from retainpdf_translation.core.orchestration import abstract_groups, units as orchestration_units, zones
from retainpdf_translation.core.payload import formula_protection, manifest, term_protection, translations
from retainpdf_translation.core.payload.parts import apply, common, diagnostics, final_status, fingerprints, formula_gaps, group_split, policy_state
from retainpdf_translation.core.payload.parts import result_entries, summary, translation_units, units
from retainpdf_translation.core.terms import glossary, injection

JUNK = [None, "", 0, 1, -3, 1.5, True, False, "x", " Title ", [], {}, ["a"], {"kind": "text"}, "unknown", 10**30, [1, 2, 3, 4], "__cg__:g1"]
WORDS = ["text", "formula", "title", "body", "abstract", "reference", "paragraph", "double", "single", "left_column", "right_column", "left", "full",
         "failed", "translated", "kept_origin", "partially_translated", "direct_typst", "placeholder", "keep_origin", "translate_tail", "cg-1", "cg-2",
         "aggregate_geometry", "group", "skip_x", "$$ a=b $$", "译文。Results: 1.5", "preserve_lines", "table_of_contents", "off", "policy"]
SNIPPETS = ["\n", "$x_1$", "$$E=mc^2$$", "$$ a \n b $$", "$", "。", ". ", "$^{12}$", "<t1-abc/>", "<f2-0a1/>", "[[FORMULA_3]]", "@@P4@@", "Results: ", "结果：", "，",
            "因此输出：这样", "按照规则", "\"保持简洁\"", "https://a.org/b", "a@b.cn", "\x1c", "\\$", "calcula-", "tions in", "word word word word"]
EMPTY = ("translation_unit_protected_translated_text", "translation_unit_translated_text", "protected_translated_text", "translated_text",
         "group_protected_translated_text", "group_translated_text")


def dump(value):
    return json.dumps(value)


def run(function, *args):
    try:
        return function(*args)
    except Exception as error:
        return {"error": [type(error).__name__, str(error)]}


# ── Python 这边 ─────────────────────────────────────────────────────────────


def changed(items, function, *args):
    answer = run(function, items, *args)
    return [answer, items]


def edited(item, *steps):
    item = copy.deepcopy(item)

    def go():
        for step in steps:
            step(item)
        return item

    return run(go)


def on_item(item):
    said = item.get("translation_diagnostics") if isinstance(item, dict) else None
    return [
        *[run(function, item) for function in (
            item_reader.item_source_text, execution_policy.is_isolated_single_unit, execution_policy.item_fixed_translation,
            execution_policy.is_standalone_number, item_reader.item_is_aggregate_geometry_member, fingerprints.translation_item_fingerprint,
            common.effective_translation_unit_id, common.existing_group_unit_id, common.translation_unit_member_ids,
            common.is_aggregate_geometry_group_unit, text_rules.looks_like_hard_nontranslatable_metadata, text_rules.structure_style_hint,
            status.translation_artifact_text)],
        *[run(function, item, said) for function in (
            status.has_repaired_translation_artifact, status.is_allowed_untranslated, status.item_final_status, status.is_blocking_untranslated)],
        edited(item, policy_state.preserve_source_as_translation),
        edited(item, lambda it: policy_state.mark_policy_skip(it, " skip_x ", skip_reason="why")),
        edited(item, apply.apply_detached_member_text),
        edited(item, lambda it: diagnostics.record_translation_diagnostics(it, "retry", {"final_status": "failed", "retry": 2}),
               lambda it: final_status.set_final_status(it, "failed"), lambda it: final_status.set_final_status(it, "odd")),
        run(context, item),
    ]


def context(item):
    it = context_models.build_item_context(item, order=3)
    return [run(it.as_batch_payload), it.as_classification_record(), it.scoped_terms_guidance, it.prompt_is_reference, it.prompt_is_title,
            it.page_idx, it.math_mode, it.protected_source_text]


def on_text(text):
    salvaged = run(result_entries.salvage_reasoning_leak, text)
    return [
        *[run(function, text) for function in (
            text_rules.natural_word_count, text_rules.looks_like_url_fragment, text_rules.looks_like_pure_email_fragment,
            text_rules.looks_like_short_copyright_tail, text_rules.looks_like_hard_nontranslatable_text, text_rules.looks_like_code_literal_text_value,
            text_rules.looks_like_reference_entry_text, placeholder_tokens.strip_placeholders, placeholder_tokens.placeholder_sequence,
            context_models.sanitize_prompt_context_text)],
        salvaged[0] if isinstance(salvaged, tuple) and salvaged[1] else None,
        run(result_entries.normalize_result_entry, text),
        run(result_entries.with_sanitized_translation, text, {"translation_diagnostics": {"a": 1}}),
        user_instructions.user_instructions_text(text), user_instructions.user_instructions_reminder(text, "日本語"),
        aggregator.infer_stage_from_request_label(text), aggregator.classify_provider_family(base_url=text, model=text),
        provider_identity.is_deepseek_official_endpoint(text), provider_identity.is_deepseek_family_provider(model=text, base_url=text),
        run(lambda: len(glossary.parse_glossary_json(text))),
    ]


def terms(entries, text, existing):
    entries = glossary.normalize_glossary_entries(entries)
    matched = glossary.matched_glossary_entries(entries, text, include_levels={"preserve", "canonical", "preferred"})
    protected, token_map = term_protection.protect_glossary_terms(text, glossary_entries=entries, existing_map=existing)
    return [[entry.source for entry in matched], injection.build_terms_guidance(glossary_entries=matched), protected, token_map,
            formula_protection.restore_protected_tokens(protected, token_map)]


def pending(items, deferred):
    place = {id(item): index for index, item in enumerate(items)}
    return [place.get(id(unit), unit) for unit in units.pending_translation_items(items, deferred_item_ids=frozenset(deferred))]


def revise(items, text):
    texts = []
    for item in items:
        apply.apply_revised_member_text(item, text, single_unit=False)
        texts.append(str(item.get("translated_text") or ""))
        apply.apply_revised_member_text(item, text, single_unit=True)
    apply.apply_revised_unit_text(items, apply.join_unit_text(texts))
    return copy.deepcopy(items)


def template(folder, data, math_mode, existing):
    path = folder / "page-001.json"
    path.unlink(missing_ok=True)
    if existing is not None:
        path.write_text(existing, encoding="utf-8")
    items = json_extractor.extract_text_items(data, 0)
    done = run(lambda: bool(translations.ensure_translation_template(items, path, 0, math_mode=math_mode)))
    loaded = run(lambda: len(translations.load_translations(path)))
    return [done, path.read_text(encoding="utf-8") if path.exists() else "", loaded]


def load_manifest(folder, text):
    path = manifest.translation_manifest_path(folder)
    path.write_text(text, encoding="utf-8")
    paths = manifest.load_translation_manifest(folder)
    manifest.write_translation_manifest(folder, paths, glossary={"a": 1}, summary={"status": "partial"})
    return [path.read_text(encoding="utf-8"), [[page, str(path)] for page, path in sorted(paths.items())]]


def document(folder, text):
    path = folder / "document.json"
    path.write_text(text, encoding="utf-8")
    data = json_extractor.load_ocr_json(path)
    iter(data.get("pages") or [])  # 页不是列表时两边报错的说法不同，用 Rust 的
    return json_extractor.get_page_count(data)


def debug(folder, book):
    path = folder / "debug.json"
    debug_index.write_translation_debug_index(path, book)
    return path.read_text(encoding="utf-8")


def changed_pages(book):
    answer = run(lambda: sorted(orchestration_units.refresh_translation_units_and_collect_changed_pages(book)))
    return [answer, [book[page] for page in sorted(book)]]


def engine(values, mode):
    for name in ("RETAIN_TRANSLATION_TRANSPORT", "RETAIN_MODEL_EXECUTION_STRATEGY"):
        os.environ.pop(name, None)
    os.environ.update({key: value for key, value in values.items()})
    try:
        return engine_identity.translation_engine_identity(mode=mode)
    finally:
        for key in values:
            os.environ.pop(key, None)


def diagnose(folder, script, text):
    path = folder / "journal.jsonl"
    path.write_text(text, encoding="utf-8")
    journal = request_journal.TranslationRequestJournal(path, attempt_id="a1")
    it = aggregator.TranslationRunDiagnostics(provider_family="x", model="m", base_url="u", configured_workers=24, configured_batch_size=4,
                                              configured_classify_batch_size=9, request_journal=journal)
    it.configure_adaptive_concurrency(initial_limit=12, warmup=script[0][0] == "warm")
    slots = []
    for step in script:
        if step[0] == "start":
            it.record_request_dispatch(it.record_request_start(stage=step[1], request_label=step[2], timeout_s=30, attempt=step[3]), request_key=step[4])
        elif step[0] == "end":
            it.record_request_end(step[1], success=step[2], elapsed_ms=step[3], status_code=step[4], error_class=step[5], journal_outcome=step[6])
        elif step[0] == "acquire":
            slots.append(it.acquire_request_slot())
        elif step[0] == "release" and slots:
            it.release_request_slot(success=step[1], elapsed_ms=step[2], status_code=step[3], error_class=step[4], slot_epoch=slots.pop())
        elif step[0] == "usage":
            it.record_token_usage(step[1])
        elif step[0] == "garbled":
            it.set_garbled_reconstruction_stats(step[1])
    it.set_workload(pending_items=5, total_batches=2)
    it.set_http_pool_settings(pool_size=0, pool_cap=7)
    it.set_effective_translation_batch_size(3)
    out = it.build_summary()
    journal.close()
    return out


def expected(folder, name, *args):
    a, b, c = (*args, None, None, None)[:3]
    book = lambda: {page: items for page, items in a}
    if name == "item":
        return on_item(a)
    if name == "text":
        return on_text(a)
    if name == "terms":
        return run(terms, a, b, c)
    if name == "formulas":
        return [run(formula_protection.protected_map_from_formula_map, a), run(formula_protection.re_protect_restored_formulas, b, a),
                run(formula_protection.restore_protected_tokens, b, a)]
    if name == "refresh":
        return changed(a, lambda items: translation_units.refresh_payload_translation_units(items, preserve_external_groups=b))
    if name == "pending":
        return changed(a, pending, b)
    if name == "map":
        return changed(a, apply.apply_translated_text_map, b)
    if name == "finalize":
        return changed(a, orchestration_units.finalize_payload_orchestration_metadata)
    if name == "abstracts":
        return changed(a, abstract_groups.annotate_abstract_translation_groups)
    if name == "zones":
        return changed(a, zones.annotate_payload_layout_zones)
    if name == "revise":
        return changed(a, revise, b)
    if name == "summary":
        return run(summary.summarize_payload, a, "p", 3, 4)
    if name == "split":
        return run(group_split.split_group_protected_translation, b, a)
    if name == "between":
        return run(lambda: formula_gaps.formulas_between(a, [a[index] for index in b]))
    if name == "template":
        return run(template, folder, a, b, c)
    if name == "manifest":
        return run(load_manifest, folder, a)
    if name == "document":
        return run(document, folder, a)
    if name == "changed_pages":
        return changed_pages(book())
    if name == "artifacts":
        return [run(artifacts_io.aggregate_payload_diagnostics, book()), run(status.blocking_untranslated_items, book()), run(debug, folder, book())]
    if name == "review":
        return run(lambda: status.enforce_no_blocking_review_errors(a) or True)
    if name == "engine":
        return run(engine, a, b)
    return run(diagnose, folder, a, b)


# ── 造输入 ──────────────────────────────────────────────────────────────────


def scramble(rng, text):
    for _ in range(rng.randint(1, 4)):
        at = rng.randint(0, len(text))
        text = text[:at] + rng.choice(SNIPPETS) + text[at + rng.choice([0, 0, 0, 5]):]
    return text


def mutate(rng, value, keys):
    """改几处：换值、删键、往文字里插东西。"""
    value = copy.deepcopy(value)
    for _ in range(rng.randint(1, 4)):
        places, stack = [], [value]
        while stack:
            place = stack.pop()
            if isinstance(place, (dict, list)) and place:
                places.append(place)
                stack.extend(place.values() if isinstance(place, dict) else place)
        if not places:
            return value
        dicts = [place for place in places if isinstance(place, dict)]
        place = rng.choice(dicts if dicts and rng.random() < 0.8 else places)
        key = rng.randrange(len(place)) if isinstance(place, list) else rng.choice(list(place)) if rng.random() < 0.5 else rng.choice(keys)
        old = place[key] if isinstance(place, list) else place.get(key)
        if rng.random() < 0.15:
            place.pop(key) if isinstance(place, list) else place.pop(key, None)
        elif isinstance(old, str) and rng.random() < 0.6:
            place[key] = scramble(rng, old)
        else:
            place[key] = copy.deepcopy(rng.choice([rng.choice(WORDS), rng.choice(WORDS), rng.choice(JUNK)]))
    return value


def untranslate(rng, items, share):
    items = copy.deepcopy(items)
    for item in items:
        if rng.random() < share:
            for key in EMPTY:
                item[key] = ""
            if rng.random() < 0.8:
                item["final_status"] = ""
    return items


def regroup(rng, items):
    """给几块乱编接续组，跨页的也有。"""
    items = copy.deepcopy(items)
    texts = [index for index, item in enumerate(items) if item.get("should_translate", True)]
    for number in range(rng.randint(1, 3)):
        if len(texts) >= 2:
            at = rng.randrange(len(texts) - 1)
            for index in texts[at : at + rng.randint(2, 5)]:
                items[index]["continuation_group"] = f"cg-{number}"
                if rng.random() < 0.2:
                    items[index]["layout_mode"], items[index]["layout_zone"] = "double", rng.choice(["left_column", "right_column"])
                if rng.random() < 0.1:
                    items[index]["protected_map"] = [
                        {"token_tag": "<t1-abc/>", "token_type": "term", "restore_text": "术语", "checksum": "abc"},
                        {"placeholder": "<f1-0a1/>", "formula_text": "x^2"}, {"token_tag": "<t2-abc/>", "token_type": rng.choice(["term", "odd"])}]
                    items[index]["protected_source_text"] = scramble(rng, "a <t1-abc/> b <f1-0a1/> c <t2-abc/>" * rng.choice([1, 1, 6]))
    return items


def results(rng, items):
    """给待翻的单元编译文。"""
    out = {}
    with contextlib.suppress(Exception):
        for unit in units.pending_translation_items(copy.deepcopy(items)):
            source = str(unit.get("protected_source_text") or "")
            text = rng.choice([source, scramble(rng, source), "译文：" + source[: len(source) // 2] + "。后半句" + source[len(source) // 2 :], "$$ q $$ " + source])
            metadata = {"translation_diagnostics": {"route_path": ["a"], "n": 1}} if rng.random() < 0.5 else {}
            out[unit["item_id"]] = rng.choice([
                text, dump({"translated_text": text}), dump({"translations": [{"translated_text": text, "decision": "translate"}]}),
                {"translated_text": text, "decision": "translate", **metadata}, {"translated_text": text, **metadata},
                {"translated_text": text, "final_status": "partially_translated", **metadata},
                {"decision": "keep_origin", **metadata}, {"translated_text": text, "final_status": "failed", **metadata},
                {"translated_text": "先想想，保持简洁。按照规则。因此输出：结果是这样", **metadata}, rng.choice(JUNK)])
    return out


def glossary_entries(rng, text):
    words = [word for word in text.split() if len(word) > 1] or ["x"]
    out = []
    for _ in range(rng.randint(1, 5)):
        word = rng.choice([rng.choice(words), " ".join(words[:2]), rng.choice(words).lower(), rng.choice(words).upper()])
        out.append({"source": word, "target": rng.choice(["译", word, "", " 术 语 "]), "level": rng.choice(["preserve", "canonical", "preferred", "x", None]),
                    "match_mode": rng.choice(["exact", "case_insensitive", "regex", "", None]), "context": rng.choice(["", "", rng.choice(words), "zzz"]),
                    "note": rng.choice(["", "说明\n第二行", "x" * 300])})
    return rng.choice([out, out, out, mutate(rng, out, ["source", "target", "level"])])


def script(rng):
    steps = [[rng.choice(["warm", "cold"])]]
    count = 0
    for _ in range(rng.randint(3, 60)):
        kind = rng.randrange(6)
        ok = rng.random() < 0.7
        code = None if ok or rng.random() < 0.3 else rng.choice([429, 500, 503, 400])
        error = "" if ok else rng.choice(["ReadTimeout", "HTTPError", "Timeout", ""])
        elapsed = rng.choice([10, 800, 5000, 25000, 70000])
        if kind <= 1:
            count += 1
            steps.append(["start", rng.choice(["translation", "classification", ""]), rng.choice(["a req#3", "b", "", "translate x req#1 y"]), rng.randint(1, 4), f"k{rng.randint(1, 4)}"])
        elif kind == 2 and count:
            steps.append(["end", rng.randint(1, count), ok, elapsed, code, error, rng.choice(["", "", "succeeded", "rejected"])])
        elif kind == 3:
            steps += [["acquire"], ["release", ok, elapsed, code, error]] * rng.choice([1, 1, 14])
        elif kind == 4:
            steps.append(["usage", rng.choice([None, {"prompt_tokens": 5, "completion_tokens": 2.5}, {"total_tokens": 9, "prompt_tokens_details": {"cached_tokens": 3}},
                                               {"prompt_cache_hit_tokens": True, "prompt_tokens": 7, "input_tokens": 3}])])
        else:
            steps.append(["garbled", {"garbled_candidates": rng.randint(-1, 5), "garbled_failed": 1.5, "x": 1}])
    return steps


def journal_text(rng):
    lines = []
    for _ in range(rng.randint(0, 8)):
        event = {"schema": "translation_request_journal_v1", "schema_version": 1, "event": rng.choice(["dispatch", "terminal"]), "request_token": rng.choice("abc"),
                 "request_key": f"k{rng.randint(1, 3)}", "outcome": rng.choice(["succeeded", "ambiguous", "rejected"])}
        lines.append(rng.choice([dump(event)] * 30 + ["{", dump({**event, "schema": "x"})]))
    return "".join(line + "\n" for line in lines) + rng.choice(["", "", '{"torn'])


def load(root, rng, sizes):
    """（页文件，文档页）；大书只取前面几页。"""
    books, documents = [], []
    for folder in sorted(root.glob("*/translated")):
        pages = {}
        for path in sorted(glob.glob(str(folder / "page-*.json")))[: sizes]:
            payload = json.loads(Path(path).read_text(encoding="utf-8"))
            if payload and all(isinstance(item, dict) for item in payload):
                pages[payload[0].get("page_idx", len(pages))] = payload
        source = folder.parent / "ocr/normalized/document.v1.json"
        data = json.loads(source.read_text(encoding="utf-8")) if pages and source.exists() else {}
        for page in (data.get("pages") or [])[:sizes]:
            documents.append(({"schema": data.get("schema"), "pages": [page]}, pages.get(page.get("page_index"))))
        if pages:
            books.append(pages)
    rng.shuffle(documents)
    return books, documents


def build(root, rng, count):
    books, documents = load(root, rng, 40)
    pages = [items for book in books for items in book.values()]
    items = [item for page in pages for item in page]
    keys = sorted({key for item in items[:3000] for key in item} | {"translation_group_id", "continuation_group", "translation_unit_member_ids", "segments"})
    print(f"{len(books)} 本、{len(pages)} 页、{len(items)} 块，{len(documents)} 个文档页")
    requests = []
    # 真实数据原样过一遍
    shapes = Counter()
    for item in items:
        shape = dump([[item.get(key) for key in ("block_kind", "block_class", "structure_role", "translation_unit_kind", "final_status", "math_mode", "skip_reason")],
                      [bool(item.get(key)) for key in keys]])
        shapes[shape] += 1
        if shapes[shape] <= 3:
            requests.append(["item", item])
    texts = [str(item.get(key) or "") for item in rng.sample(items, min(len(items), count)) for key in ("source_text", "translated_text")]
    requests += [["text", text] for text in texts]
    for page in rng.sample(pages, min(len(pages), count // 3)):
        requests += [["summary", page], ["zones", page], ["abstracts", page], ["refresh", page, True]]
    for book in books:
        flat = [item for page in book.values() for item in page]
        requests += [["pending", flat, []], ["finalize", flat], ["artifacts", sorted(book.items())], ["changed_pages", sorted(book.items())]]
    groups = {}
    for item in items:
        if item.get("translation_unit_kind") == "group":
            groups.setdefault(str(item.get("translation_unit_id")) + str(item.get("translation_unit_protected_source_text"))[:80], []).append(item)
    groups = [group for group in groups.values() if len(group) > 1]
    requests += [["split", group, str(group[0].get("translation_unit_protected_translated_text") or "")] for group in groups]
    for data, existing in documents[: count // 2]:
        requests.append(["template", data, rng.choice(["direct_typst", "placeholder"]), dump(existing) if existing else None])
    for mode in ("fast", "sci", "agent"):
        requests += [["engine", {}, mode], ["engine", {"RETAIN_TRANSLATION_TRANSPORT": "x"}, mode]]
    print(f"真实输入 {len(requests)} 个，接续组 {len(groups)} 个")
    # 改过的
    small = [page for page in pages if 2 <= len(page) <= 30]
    for _ in range(count):
        page = rng.choice(small)
        if rng.random() < 0.3:
            page = page + rng.choice(small)
        page = regroup(rng, untranslate(rng, page, rng.choice([0, 0.5, 1])))
        requests += [["pending", page, rng.choice([[], [], [rng.choice(page).get("item_id")]])], ["finalize", page], ["map", page, results(rng, page)]]
        broken = mutate(rng, page, keys)
        requests.append(rng.choice([
            ["refresh", broken, rng.random() < 0.5], ["pending", broken, []], ["finalize", broken], ["abstracts", broken], ["zones", broken], ["summary", broken],
            ["map", broken, results(rng, page)], ["artifacts", [[3, broken]]], ["changed_pages", [[1, broken], [2, page]]],
            ["revise", broken[:4], scramble(rng, "甲 <t1-abc/> $x$")]]))
        item = mutate(rng, rng.choice(items), keys)
        text = scramble(rng, rng.choice(texts))
        requests += [["item", item], ["text", text]]
        requests.append(["terms", glossary_entries(rng, text), text, rng.choice([[], [{"token_tag": "<t4-abc/>", "token_type": "term", "restore_text": "x"}]])])
        formulas = [{"placeholder": f"<f{at}-abc/>", "formula_text": rng.choice(["x", "x_1", "\\alpha + b", " $y^2$ ", ""])} for at in range(3)]
        requests.append(["formulas", rng.choice([formulas, mutate(rng, formulas, ["placeholder", "formula_text", "token_type"]), {}, None]), text + " x_1 $x$ \\alpha + b <f1-abc/>"])
        group = copy.deepcopy(rng.choice(groups)) if groups else page
        for member in group[1:]:
            if rng.random() < 0.3:
                member["translation_unit_formula_before"] = rng.choice(["$$ a=b $$", "$$ a=b $$\n$$ c $$"])
        translated = str(group[0].get("translation_unit_protected_translated_text") or "")
        at = rng.randint(0, len(translated))
        requests.append(["split", group, rng.choice([scramble(rng, translated), translated[:at] + rng.choice(["$$a=b$$", " $a = b$ ", "$$a=b$$，$$c$$。"]) + translated[at:]])])
        formula = {"block_type": "formula", "source_text": "$$ a=b $$"}
        requests.append(["between", [page[0], formula, rng.choice([formula, page[0]]), page[-1], formula], rng.choice([[0, 3], [0, 2, 3], [3, 0], [1]])])
        data, existing = rng.choice(documents)
        if len(dump(data)) < 60000:
            old = None if existing is None else dump(rng.choice([existing, mutate(rng, existing, keys), untranslate(rng, existing, 1), [{key: value for key, value in item.items() if rng.random() < 0.97} for item in existing]]))
            data = rng.choice([data, mutate(rng, data, ["metadata", "layout_role", "content", "policy"])])
            requests.append(["template", data, rng.choice(["direct_typst", "placeholder"]), rng.choice([old, old, old, None, "{", "[1]"])])
        requests.append(["run", script(rng), journal_text(rng)])
        listing = {"schema": "translation_manifest_v1", "pages": [{"page_index": index, "path": rng.choice(["page-001.json", "a/b.json", "../x.json", "/tmp/x", ""] + ["p.json"] * 8)} for index in range(3)]}
        requests.append(["manifest", dump(rng.choice([listing, mutate(rng, listing, ["schema", "path", "page_index"])]))])
        requests.append(["document", dump(mutate(rng, {"schema": "normalized_document_v1", "pages": [{}, {}]}, ["schema", "pages", "schema_version"]))])
        requests.append(["review", mutate(rng, {"issues": [{"severity": "error", "kind": "x", "item_id": "a", "message": "m"}], "summary": {"error_count": 1}}, ["severity", "kind", "final_status", "should_translate", "issues"])])
    return requests


def main(build=build, expected=expected, clean=str):
    """别的包的对照脚本也用它，给自己的造输入、算答案的函数；`clean` 抹掉两边答案里本来就会不同的东西（时间）。"""
    parser = argparse.ArgumentParser()
    parser.add_argument("binary")
    parser.add_argument("jobs", type=Path)
    parser.add_argument("scratch", type=Path)
    parser.add_argument("--count", type=int, default=1500)
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--show", type=int, default=3)
    parser.add_argument("--extra", type=Path, help="另外的输入，一行一个，capture_test_inputs.py 写的")
    args = parser.parse_args()
    requests = build(args.jobs, random.Random(args.seed), args.count)
    if args.extra:
        requests += [json.loads(line) for line in args.extra.read_text(encoding="utf-8").splitlines()]
    folders = [args.scratch / name for name in ("rs", "py")]
    for folder in folders:
        folder.mkdir(parents=True, exist_ok=True)
    source = args.scratch / "requests.jsonl"
    source.write_text("".join(dump(request) + "\n" for request in requests), encoding="utf-8")
    with source.open() as lines:
        output = subprocess.run([args.binary, str(folders[0])], stdin=lines, capture_output=True, text=True, check=True).stdout
    source.unlink()
    answers = [line[1:] for line in output.split("\n") if line.startswith("\x01")]
    assert len(answers) == len(requests), (len(answers), len(requests))
    counts, wrong = Counter(), Counter()
    for request, answer in zip(requests, answers):
        name = request[0]
        counts[name] += 1
        with contextlib.redirect_stdout(io.StringIO()):
            want = dump(expected(folders[1], *json.loads(dump(request))))
        want, answer = clean(want.replace(str(folders[1]), "@")), clean(answer.replace(str(folders[0]), "@"))
        if want != answer:
            wrong[name] += 1
            if wrong[name] <= args.show:
                at = next((i for i, (a, b) in enumerate(zip(want, answer)) if a != b), min(len(want), len(answer)))
                print(name, "第", at, "字起不同：", want[max(0, at - 90):at + 90], "|||", answer[max(0, at - 90):at + 90])
    print("比了", dict(counts), "不一致", dict(wrong))
    raise SystemExit(bool(wrong))


if __name__ == "__main__":
    main()
