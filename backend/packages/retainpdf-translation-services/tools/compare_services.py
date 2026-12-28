"""和 Python 版（翻译包的 services、llm/validation）逐个对照，输出一个字节都不许差。

用法：PYTHONPATH=<仓库>/backend/{base,math,pipeline,translation} python tools/compare_services.py <compare_services 可执行文件> <data/jobs 目录> <临时目录>
只读任务文件；不一致的只打印函数组和差在哪一小段。
"""
import json
import sys
import threading
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "retainpdf-translation-core/tools"))

import compare  # noqa: E402
from compare import mutate, run, scramble  # noqa: E402

from retainpdf_translation.llm.result_payload import normalize_decision  # noqa: E402
from retainpdf_translation.llm.validation import english_residue, protocol_shell, quality, self_correction  # noqa: E402
from retainpdf_translation.llm import domain_context  # noqa: E402
from retainpdf_translation.core.orchestration.abstract_groups import annotate_abstract_translation_groups  # noqa: E402
from retainpdf_translation.services import continuation as continuations  # noqa: E402
from retainpdf_translation.services.continuation import orchestrator  # noqa: E402
from retainpdf_translation.services import finalization  # noqa: E402
from retainpdf_translation.services.context.windows import annotate_translation_context_windows  # noqa: E402
from retainpdf_translation.services.results.applier import TranslationResultApplier, expand_duplicate_results  # noqa: E402
from retainpdf_translation.services.terms import summarize_glossary_usage  # noqa: E402
from retainpdf_translation.services.policy import build_book_translation_policy_config, build_translation_policy_config, extract_ocr_preview_text  # noqa: E402
from retainpdf_translation.services.policy.flow import apply_translation_policies  # noqa: E402
from retainpdf_translation.services.policy.verdict import translation_policy_verdict  # noqa: E402

LEAKS = ["Wait — \"x\" should not be translated as 甲. Correct it.\n", "\n等等，这里译错了，改正：\n", "\n等等，都行。\n", "这段原文是OCR损坏的俄文，我需要按字面翻译。\n",
         "（译者注：原文“x”疑为“y”之误，按语义译出）", "\nHmm, let me fix\n", "\n更正：乙\n", "上述译文有误", "请提供原文。", "I'll use 甲", "根据规则", "以下为正确译文：如下：",
         "{\"translated_text\": \"x\"}", "Actually, ", "保持原样输出"]


# ── Python 这边 ─────────────────────────────────────────────────────────────


def issues(found):
    return [issue.as_dict() for issue in found]


def review(item, answer, glossary):
    keeps = lambda: quality.should_reject_keep_origin(item, normalize_decision(answer.get("decision")), answer)
    return [run(lambda: issues(quality.review_translation_item(item, answer, glossary_entries=glossary).issues)),
            run(english_residue.should_force_translate_body_text, item), run(keeps)]


def leaks(source, translated):
    return [run(self_correction.self_correction_leak, source, translated), run(self_correction.text_after_self_correction, source, translated),
            run(protocol_shell.looks_like_protocol_shell_output, translated), run(english_residue.looks_like_english_prose, translated),
            run(lambda: issues(quality.review_placeholders("x", source, translated)))]


def policies(page, skip_titles):
    config = build_translation_policy_config(mode="sci", skip_title_translation=skip_titles)
    done = run(lambda: apply_translation_policies(
        payload=page, mode="sci", classify_batch_size=1, workers=1, api_key="", model="", base_url="", skip_title_translation=skip_titles, page_idx=0,
        sci_cutoff_page_idx=None, sci_cutoff_block_idx=None, policy_config=config) and None)
    return [done, page]


def config(options, data, domain):
    def infer(**_kwargs):
        if domain is None:
            raise RuntimeError("x")
        return domain

    with mock.patch.object(domain_context, "infer_domain_context", infer):
        made = build_book_translation_policy_config(
            data=data, mode=options["mode"], math_mode=options["math_mode"], skip_title_translation=False, source_pdf_path=Path("x"), api_key="", model="", base_url="",
            output_dir=Path("x"), rule_profile_name=options["rule"], custom_rules_text=options["custom"])
    return [vars(made), run(lambda: made.domain_guidance), made.rule_guidance, run(lambda: made.document_domain_guidance), run(extract_ocr_preview_text, data)]


def continuation(book, known, workers, fails):
    book = {page: items for page, items in book}
    out, asked, progress, saved, lock = [], [], [], [], threading.Lock()
    known = {(a, b): joins for a, b, joins in known}

    def ask(messages, *, request_label, **_):
        with lock:
            asked.append([request_label, messages[0]["content"], messages[1]["content"]])
        if fails and " 2/" in request_label:
            raise RuntimeError("boom")
        kind = lambda pair: (len(pair["prev_text"]) + len(pair["next_text"])) % 5
        pairs = [pair for pair in json.loads(messages[1]["content"])["pairs"] if kind(pair) < 4]
        return json.dumps({"decisions": [{"pair_id": pair["pair_id"], "decision": "join" if kind(pair) < 2 else "break"} for pair in pairs]})

    def whole():
        orchestrator.annotate_layout_zones_by_page(book)
        flat = [item for items in book.values() for item in items]
        annotate_abstract_translation_groups(flat)
        out.append(run(continuations.annotate_continuation_context_global, book))
        summary = continuations.summarize_continuation_decisions(flat)
        out.append([summary[key] for key in ("joined_items", "provider_joined_items", "rule_joined_items", "candidate_break_items")])
        done = run(lambda: orchestrator.review_candidate_continuation_pairs(
            page_payloads=book, translation_paths={}, api_key="", model="", base_url="", workers=workers, save_pages_fn=lambda *_: saved.append(1), request_chat_content_fn=ask,
            progress_callback=lambda *done: progress.append(list(done)), review_memo=known))
        out.append([done, sorted(asked), progress, len(saved), [[*key, joins] for key, joins in sorted(known.items())]])

    done = run(whole)
    return [done, out, [[page, items] for page, items in book.items()]]


def windows(book, mode):
    return [run(lambda: annotate_translation_context_windows({page: items for page, items in book}, mode=mode)), book]


def usage(glossary, book, options):
    return run(lambda: summarize_glossary_usage(entries=glossary, translated_pages_map=dict(book), glossary_id=options[0], glossary_name="名字", resource_entry_count=3,
                                                inline_entry_count=options[1], overridden_entry_count=-1))


def apply(book, batches, duplicates):
    flat = [item for _, items in book for item in items]
    duplicates = {key: [{"item_id": item_id, "page_idx": page} for item_id, page in copies] for key, copies in duplicates}
    changes, out = [], []
    flush = mock.Mock(mark_dirty=lambda pages, changed: changes.append([[page, sorted(changed[page])] for page in sorted(changed)]))

    def whole():
        applier = TranslationResultApplier(flat_payload=flat, item_to_page={}, duplicate_items_by_rep_id=duplicates, flush_state=flush, memory_store=None)
        for batch in batches:
            expanded = expand_duplicate_results(batch, duplicate_items_by_rep_id=duplicates)
            applier.apply_batch([], batch)
            out.append([expanded, changes.pop()])

    return [run(whole), out, book]


def recover(book):
    progress, pages = [], {page: items for page, items in book}

    def ask(messages, *, request_label, **_):
        user, kind = messages[1]["content"], len(messages[1]["content"]) % 5
        if kind == 0:
            raise RuntimeError("boom")
        return [None, " ", user][kind] if kind < 3 else f"译文{len(messages[0]['content']) + len(request_label)}"

    def whole():
        summary = finalization.recover_blocking_untranslated_items(pages, api_key="", model="", base_url="", workers=1, request_chat_content_fn=ask, on_progress=lambda *done: progress.append(list(done)))
        touched = {}
        for page, items in pages.items():
            ids = sorted({item["item_id"] for item in items} & set(summary.touched_item_ids))
            if ids:
                touched[page] = ids
        return [summary.as_dict(), [[page, ids] for page, ids in touched.items()]]

    return [run(whole), progress, book]


def reason(item):
    return translation_policy_verdict(item).reason or None


def expected(folder, name, *args):
    return {"windows": windows, "usage": usage, "apply": apply, "recover": recover, "continuation": continuation, "review": review, "leaks": leaks, "policies": policies, "config": config, "verdict": lambda item: run(reason, item)}[name](*args)


# ── 造输入 ──────────────────────────────────────────────────────────────────


def bad_translation(rng, source, translated, other):
    """各种不合格的译文。"""
    half = len(source) // 2
    return rng.choice([
        translated, source, scramble(rng, translated), scramble(rng, source), translated[: len(translated) // 8], translated + " " + source[:half], source[:half] + translated,
        translated + other, translated + " Scheme 18 图 3 Figure 2", "", "  ", translated.replace("$", "", 1), translated.replace("}", "", 1), translated.replace("\\", "\\x", 1),
        translated + "$\\mathbb{R$", leak(rng, translated), leak(rng, translated), leak(rng, source)])


def leak(rng, text):
    at = rng.choice([0, len(text), rng.randint(0, len(text))])
    return text[:at] + rng.choice(LEAKS) + text[at:]


def with_placeholders(rng, source, translated):
    """原文带占位符，译文里的少了、多了、换了位置、写坏了。"""
    tokens = [rng.choice(["<f{}-a1b/>", "<t{}-x9z/>", "[[FORMULA_{}]]", "@@P{}@@"]).format(number) for number in range(1, rng.randint(2, 5))]
    kept = list(tokens)
    for _ in range(rng.choice([0, 0, 1, 2])):
        rng.choice([lambda: rng.shuffle(kept), lambda: kept.append(rng.choice(tokens + ["<f9-zzz/>"])), lambda: kept and kept.pop(), lambda: kept.append("<f1-a1b>")])()

    def spread(text, tokens):
        words = text.split(" ")
        for token in tokens:
            words.insert(rng.randint(0, len(words)), token)
        return " ".join(words)

    return spread(source, tokens), spread(translated, kept)


def odd_source(rng, text):
    """命令、名单、报文、结构化条目。"""
    tokens = ["-lockup on", "tap_i/tap_x", "set_edt_pins", "$spec", "{a b}", "SETUP>", "%", "read_file", "output", "\"the of\"", "a.b_c", "x=1;", "volt/meter", "the"]
    return rng.choice([
        " ".join(rng.choice(tokens) for _ in range(rng.randint(1, 30))), text[:60] + " " + " ".join(rng.choice(tokens) for _ in range(rng.randint(1, 8))),
        "Authors: " + " ".join(f"{rng.choice(['Alice', 'Bob', '1.', '$^{1,2}$', 'Li,', 'Wang,'])}" for _ in range(rng.randint(100, 400))),
        " ".join(rng.choice(["0A", "ff", "3", "len"]) for _ in range(rng.randint(20, 300))), "• Name: x • Type: <int> - Default: 3", "Mode: true", "Note: this is", "x: [1, 2]", "ab", "A1", text])


def policy_page(rng, page, keys):
    page = [dict(item) for item in page]
    for item in page:
        if rng.random() < 0.3:
            item.update(rng.choice([
                {"classification_label": rng.choice(["skip_title", "skip_model_keep_origin", "skip_no_prose", "code", "translate", "x"]), "final_status": rng.choice(["kept_origin", ""]), "should_translate": rng.random() < 0.5},
                {"mixed_original_protected_source_text": "orig <f1-abc/>"}, {"source_text": odd_source(rng, "x y")}, {"translation_style_hint": "a\nb\n\na"},
                {"block_class": rng.choice(["image", "table", "code", "formula", "unknown"]), "raw_block_type": rng.choice(["image_body", "chart", "", "text", "Table"]), "policy_translate": rng.choice([None, False, True])}]))
    return rng.choice([page, mutate(rng, page, keys)])


def cut_book(rng, book):
    """几页，正文在页边上断开，换栏、标 OCR 接续组。"""
    pages = sorted(book)
    at = rng.randrange(len(pages))
    pages = pages[at : at + rng.randint(1, 40)]
    book = [[page, [dict(item) for item in book[page]]] for page in pages if rng.random() < 0.97]
    change = rng.choice([0, 0.02, 0.2])
    for page, items in book:
        for item in items:
            for key in [key for key in item if key.startswith(("continuation_", "translation_unit", "group_"))]:
                item.pop(key)
            if rng.random() >= change:
                continue
            text = str(item.get("protected_source_text") or "")
            item.update(rng.choice([
                {"protected_source_text": text.rstrip(".") + rng.choice([" of", "-", ",", " is", ":", "!"])}, {"protected_source_text": rng.choice(["and ", "2.1 The ", "Table 3 shows ", "Figure 3. ", "图 3 ", "• ", "ABCDEF ", "x@y.com ", "$"]) + text},
                {"bbox": rng.choice([[], [1, 2, 3], [rng.randint(0, 600) for _ in range(4)]])}, {"layout_mode": rng.choice(["double", "single", ""]), "layout_zone": rng.choice(["left_column", "right_column", "full_width", "single_column", ""])},
                {"ocr_continuation_source": "provider", "ocr_continuation_scope": rng.choice(["intra_page", "cross_page"]), "ocr_continuation_group_id": rng.choice(["g1", "g2"]), "ocr_continuation_reading_order": rng.choice([rng.randint(0, 99), -1, None, True])},
                {"block_kind": rng.choice(["image", "table", "text"])}, {"continuation_group": "cg-9"}, {"provider_body_repair_applied": True}]))
    return book


def translated_book(rng, book):
    """几页译好的，随机有几块没译成。"""
    pages = sorted(book)
    at = rng.randrange(len(pages))
    book = [[page, [dict(item) for item in book[page]]] for page in pages[at : at + rng.randint(1, 6)] if rng.random() < 0.95]
    share = rng.choice([0, 0.1, 0.5])
    for _, items in book:
        for item in items:
            if rng.random() < share:
                item.update(dict.fromkeys(compare.EMPTY, ""))
                item.update(rng.choice([{"final_status": "failed"}, {"final_status": "kept_origin", "should_translate": True, "classification_label": ""}, {"final_status": ""}, {"final_status": "translated"}]))
                if rng.random() < 0.3:
                    item["translation_diagnostics"] = {"degradation_reason": rng.choice(["x", "", "dead_letter_queue"]), "fallback_to": rng.choice(["", "dead_letter_queue"])}
                if rng.random() < 0.2:
                    item["source_text"] = item["protected_source_text"] = rng.choice(["12.5", "x = 1", "https://a.b/c", ""])
    return book


def batches_of(rng, book, translated_of):
    """像模型返回的几批结果：块、组，译好的、失败的、保留原文的。"""
    items = [item for _, items in book for item in items]
    ids = [item["item_id"] for item in items] + [item.get("translation_unit_id") or "" for item in items]
    copies = [[rng.choice(ids), [[rng.choice(ids + ["nope"]), rng.choice([0, 3, None])] for _ in range(rng.randint(1, 3))]] for _ in range(rng.randint(0, 3))]
    batches = []
    for _ in range(rng.randint(1, 3)):
        batch = {}
        for item in rng.sample(items, min(len(items), rng.randint(1, 8))):
            result = {"decision": rng.choice(["translate"] * 5 + ["keep_origin", ""]), "translated_text": rng.choice([translated_of(item), translated_of(rng.choice(items)), "", "译文。"])}
            result.update(rng.choice([{}, {"final_status": rng.choice(["translated", "failed", "kept_origin", ""])}]))
            result.update(rng.choice([{}, {"translation_diagnostics": {"item_id": "x", "final_status": "x", "degradation_reason": rng.choice(["", "r"]), "error_trace": rng.choice([None, [{"type": "t"}]])}}]))
            batch[rng.choice([item["item_id"], item.get("translation_unit_id") or item["item_id"]])] = result
        batches.append(batch)
    return [batches, list(dict(map(lambda pair: (pair[0], pair), copies)).values())]


def build(root, rng, count):
    books, documents = compare.load(root, rng, 40)
    pages = [items for book in books for items in book.values()]
    items = [item for page in pages for item in page if item.get("source_text")]
    keys = sorted({key for item in items[:3000] for key in item} | {"translation_group_id", "continuation_group", "translation_unit_member_ids"})
    print(f"{len(books)} 本、{len(pages)} 页、{len(items)} 块")
    source_of = lambda item: str(item.get("translation_unit_protected_source_text") or item.get("source_text") or "")
    translated_of = lambda item: str(item.get("translated_text") or item.get("translation_unit_translated_text") or "")
    requests = []
    for item in rng.sample(items, min(len(items), count * 4)):
        answer = {"decision": item.get("decision") or "translate", "translated_text": translated_of(item), "translation_diagnostics": item.get("translation_diagnostics")}
        requests.append(["review", item, answer, []])
    for _ in range(count):
        item, other = rng.choice(items), rng.choice(items)
        source, translated = source_of(item), translated_of(item)
        text = bad_translation(rng, source, translated, translated_of(other))
        item = {**item, **rng.choice([{}, {"translation_context_after": source_of(other)}, {"continuation_next_text": source_of(other) + " Scheme 18 Figure 2a", "math_mode": "direct_typst"}])}
        if rng.random() < 0.3:
            item["translation_unit_protected_source_text"] = source[: rng.randint(0, len(source))]
        answer = {"decision": rng.choice(["translate"] * 6 + ["keep-origin", "KEEP", None, ""]), "translated_text": text}
        glossary = compare.glossary_entries(rng, source) if rng.random() < 0.3 else []
        requests.append(["review", item, answer, glossary if isinstance(glossary, list) else []])
        requests.append(["review", mutate(rng, item, keys), mutate(rng, answer, ["decision", "translated_text", "translation_diagnostics", "_internal_reason"]), []])
        requests += [["verdict", item], ["verdict", mutate(rng, {**item, "source_text": rng.choice([source, odd_source(rng, source)])}, keys)]]
        marked, broken = with_placeholders(rng, source, translated)
        requests += [["leaks", marked, broken], ["review", {**item, "source_text": marked, "protected_source_text": marked, "translation_unit_protected_source_text": ""}, {"translated_text": broken}, []]]
        page = rng.choice(pages)
        requests += [["policies", page, rng.random() < 0.3], ["policies", policy_page(rng, page, keys), rng.random() < 0.3]]
        requests += [["leaks", source, leak(rng, translated)], ["leaks", scramble(rng, source), leak(rng, leak(rng, text))]]
    for _ in range(count):
        book = cut_book(rng, rng.choice(books))
        ids = [item["item_id"] for _, items in book for item in items]
        known = [[*pair, rng.random() < 0.5] for pair in zip(ids, ids[1:]) if rng.random() < rng.choice([0, 0.3])]
        requests.append(["windows", book, rng.choice(["needed", "", "all", "off", " All "])])
        done = translated_book(rng, rng.choice(books))
        requests.append(["recover", done])
        requests.append(["usage", compare.glossary_entries(rng, " ".join(source_of(item) for _, items in done for item in items)[:3000]), done, [rng.choice(["", "g"]), rng.choice([0, 2])]])
        if any(items for _, items in done):
            requests.append(["apply", done, *batches_of(rng, done, translated_of)])
        requests.append(["continuation", book, known, rng.choice([1, 3]), rng.random() < 0.1])
    for document, _ in documents[: count // 4]:
        domain = rng.choice([None, {}, {"summary": " 物理 ", "translation_guidance": "", "domain": "x"}, {"summary": None, "translation_guidance": " g\n"}, {"summary": 3}])
        options = {"mode": rng.choice(["sci", "sci", "fast", ""]), "math_mode": rng.choice(["", " placeholder ", "direct_typst"]), "rule": rng.choice(["", "general", "Software-Manual", " computational_chemistry", "zz"]), "custom": rng.choice(["", " 用“甲”\n第二行 "])}
        requests.append(["config", options, document, domain])
    return requests


if __name__ == "__main__":
    compare.main(build, expected)
