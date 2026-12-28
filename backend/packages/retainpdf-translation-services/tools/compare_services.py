"""和 Python 版（翻译包的 services、llm/validation）逐个对照，输出一个字节都不许差。

用法：PYTHONPATH=<仓库>/backend/{base,math,pipeline,translation} python tools/compare_services.py <compare_services 可执行文件> <data/jobs 目录> <临时目录>
只读任务文件；不一致的只打印函数组和差在哪一小段。
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "retainpdf-translation-core/tools"))

import compare  # noqa: E402
from compare import mutate, regroup, run, scramble, untranslate  # noqa: E402,F401

from retainpdf_translation.llm.result_payload import normalize_decision  # noqa: E402
from retainpdf_translation.llm.validation import english_residue, protocol_shell, quality, self_correction  # noqa: E402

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


def expected(folder, name, *args):
    return {"review": review, "leaks": leaks}[name](*args)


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


def build(root, rng, count):
    books, _ = compare.load(root, rng, 40)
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
        requests += [["leaks", source, leak(rng, translated)], ["leaks", scramble(rng, source), leak(rng, leak(rng, text))]]
    return requests


if __name__ == "__main__":
    compare.main(build, expected)
