"""逐块和两份 Python（翻译的 core、渲染的 render/semantics）对照，输出一个字节都不许差。

渲染那份 2026-12-28 删了，仓库取删掉以前的提交。
用法：PYTHONPATH=<仓库>/backend/{base,math,pipeline,translation} python tools/compare.py <compare_blocks 可执行文件> <data/jobs 目录> [--mutations N]
只读这些文件；不一致的只打印函数组和差在哪，不打印正文。
"""
import argparse
import copy
import json
import random
import subprocess
from collections import Counter
from dataclasses import asdict
from pathlib import Path

from retainpdf_pipeline.render.semantics import continuation_hints as render_hints, document_reader, item_view, legacy_compat as render_legacy
from retainpdf_pipeline.render.semantics import provider_signals as render_signals, text_flow as render_flow
from retainpdf_pipeline.render.workflow import item_reader as render_items, source_page_records
from retainpdf_translation.core import continuation_hints, item_reader, legacy_compat, provider_signals, text_flow
from retainpdf_translation.core.ocr import json_extractor, normalized_reader

JUNK = [None, "", 0, 1, -3, 1.5, True, False, "x", " Title ", [], {}, ["algorithm"], {"kind": "text"}, {"kind": "Figure"}, "unknown", "reference_zone", 10**30]
ROLES = ["title", "heading", "paragraph", "caption", "footnote", "header", "body", "abstract", "reference", "metadata", "reference_entry",
         "reference_heading", "document_title", "figure_caption", "algorithm", "code_block", "unknown", "", "doc_title", "formula", "code",
         "table_of_contents", "skip_translation", "keep_origin", "image_body", "text", "toc_entry", "ref_text", "list_item"]
KEYS = ["layout_role", "semantic_role", "structure_role", "block_class", "block_kind", "block_type", "raw_block_type", "type", "sub_type",
        "normalized_sub_type", "tags", "metadata", "content", "policy", "policy_translate", "derived", "provenance", "source", "raw_label",
        "bbox", "text", "reading_order", "lines", "continuation_hint", "body_repair_role", "provider_body_repair_applied", "schema", "blocks"]


def run(function, *args):
    try:
        return function(*args)
    except Exception as error:
        return {"error": [type(error).__name__, str(error)]}


def both(first, second, *args):
    a, b = run(first, *args), run(second, *args)
    assert dump(a) == dump(b), (first, "两份 Python 自己就不一样")
    return a


def semantics(item):
    def fields():
        profile = item_reader.from_flat_item(item)
        r, w = item_reader, render_items
        same = lambda name: both(getattr(r, name), getattr(w, name), item)
        tags = legacy_compat.legacy_tags(item)
        return [
            [profile.content_kind, profile.block_class, item_view.layout_role(item), item_view.semantic_role(item), item_view.structure_role(item),
             same("item_policy_translate")],
            [same("item_block_kind"), same("item_raw_block_type"), same("item_layout_role"), same("item_semantic_role"),
             same("item_structure_role"), same("item_effective_role")],
            [same(name) for name in (
                "item_is_caption_like", "item_is_footnote_like", "item_is_reference_like", "item_is_reference_compatible",
                "item_is_reference_heading_like", "item_is_algorithm_like", "item_is_title_like", "item_is_metadata_like", "item_is_textual",
                "item_is_plain_text_block", "item_is_bodylike")],
            [item_view.has_canonical_roles(item), sorted(item_view.role_values(item)), run(item_view.is_document_title, item),
             run(item_view.is_reference_entry_semantic, item), item_view.is_bodylike_block(item), run(item_view.is_plain_text_block, item),
             run(item_view.is_plain_bodylike_block, item), item_view.source_item_kind(item)],
            [same("item_normalized_sub_type"), sorted(tags), run(render_legacy.legacy_has_skip_translation_tag, item)],
        ]

    return run(fields)


def repair(item):
    names = ("body_repair_applied", "body_repair_role", "body_repair_peer_block_id")
    return both(*[lambda value, module=module: [getattr(module, name)(value) for name in names] for module in (provider_signals, render_signals)], item)


def reader(block):
    names = ("raw_block_type", "block_bbox", "block_text", "block_line_texts", "block_text_flow", "block_toc_entries", "block_kind",
             "block_asset_id", "block_reading_order", "block_policy_translate")
    return [both(getattr(normalized_reader, name), getattr(document_reader, name), block) for name in names]


def extract(module, data, page):
    return [asdict(item) for item in module.extract_text_items(data, page)]


def expected(name, a, b=None):
    if name == "semantics":
        return semantics(a)
    if name == "repair":
        return repair(a)
    if name == "hint":
        return both(continuation_hints.normalize_block_continuation_hint, render_hints.normalize_block_continuation_hint, a)
    if name == "reader":
        return reader(a)
    if name == "flow":
        return [both(lambda: text_flow.classify_text_flow(text=a, lines=b), lambda: render_flow.classify_text_flow(text=a, lines=b)),
                both(text_flow.line_texts_from_lines, render_flow.line_texts_from_lines, b)]
    # 不是归一化文档时，两份 Python 的报错文字不同；Rust 用渲染那份。
    translated, rendered = (run(extract, module, a, b) for module in (json_extractor, source_page_records))
    assert dump(translated) == dump(rendered) or translated["error"][0] == rendered["error"][0] == "RuntimeError"
    return rendered


def dump(value):
    return json.dumps(value)


def containers(value, out):
    if isinstance(value, (dict, list)) and value:
        out.append(value)
        for child in value.values() if isinstance(value, dict) else value:
            containers(child, out)
    return out


def mutate(rng, value):
    value = copy.deepcopy(value)
    for _ in range(rng.randint(1, 4)):
        places = containers(value, [])
        if not places:
            return value
        place = rng.choice(places[:12]) if rng.random() < 0.5 else rng.choice(places)
        new = rng.choice([rng.choice(ROLES), rng.choice(ROLES), rng.choice(JUNK)])
        new = copy.deepcopy(new)
        if isinstance(place, list):
            at = rng.randrange(len(place))
            kind = rng.randrange(4)
            if kind == 0:
                del place[at]
            elif kind == 1:
                place.insert(at, copy.deepcopy(place[rng.randrange(len(place))]))
            elif kind == 2 and isinstance(place[at], str):
                cut = rng.randint(0, len(place[at]))
                place[at] = place[at][:cut] + rng.choice(["\x08", "\x1c", "\n", "• ", "=", ":", "angle \x01"]) + place[at][cut:]
            else:
                place[at] = new
        else:
            key = rng.choice(list(place)) if rng.random() < 0.4 else rng.choice(KEYS)
            if rng.random() < 0.25:
                place.pop(key, None)
            elif isinstance(place.get(key), str) and rng.random() < 0.3:
                cut = rng.randint(0, len(place[key]))
                place[key] = place[key][:cut] + rng.choice(["\x08", "\n", " ", "• ", ":", "angle \x01"]) + place[key][cut:]
            else:
                place[key] = new
    return value


def blocks_of(page):
    stack = [block for block in page.get("blocks") or []]
    while stack:
        block = stack.pop()
        yield block
        stack.extend(block.get("blocks") or [])


def load(root, rng, mutations):
    requests = []
    blocks = []
    pages = []
    for path in sorted(root.glob("*/ocr/normalized/document.v1.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for page in data.get("pages") or []:
            pages.append({"schema": data.get("schema"), "pages": [page]})
            blocks.extend(blocks_of(page))
    items = []
    for path in sorted(root.glob("*/translated/page-*.json")):
        payload = json.loads(path.read_text(encoding="utf-8"))
        items.extend(item for item in payload if isinstance(item, dict))
    print(f"{len(pages)} 页、{len(blocks)} 个文档块、{len(items)} 个译文块")
    requests += [["items", page, 0] for page in pages]
    per_block = ("semantics", "reader", "repair")
    # 只比字段的函数不看正文，形状一样的块留几个就够。
    shapes = Counter()
    for item in blocks + items:
        shape = dump([sorted(item), [item.get(key) for key in KEYS if key not in ("bbox", "text", "lines", "reading_order", "content", "metadata", "provenance", "source", "continuation_hint")]])
        shapes[shape] += 1
        if shapes[shape] <= 3:
            requests += [[name, item] for name in per_block]
    requests += [["flow", str(item.get("source_text") or ""), item.get("lines")] for item in items[:: max(1, len(items) // 4000)]]
    requests += [["hint", item.get("continuation_hint")] for item in blocks[:2000]]
    print(f"真实输入 {len(requests)} 个")
    small = [page for page in pages if len(dump(page)) < 60000]
    for _ in range(mutations):
        kind = rng.randrange(6)
        if kind == 0:
            requests.append(["items", mutate(rng, rng.choice(small)), rng.choice([0, 0, 0, 0, 1])])
        elif kind == 1:
            item = rng.choice(items)
            requests.append(["flow", str(item.get("source_text") or ""), mutate(rng, item.get("lines") or [])])
        elif kind == 2:
            hint = {"source": " a ", "group_id": "g", "role": "head", "scope": 3, "reading_order": 2, "confidence": 0.5}
            hint[rng.choice(list(hint))] = rng.choice(JUNK + [2.5, float("inf"), -1.0])
            requests.append(["hint", rng.choice([hint, rng.choice(JUNK)])])
        else:
            source = rng.choice(blocks if kind == 3 else items)
            source = mutate(rng, {key: value for key, value in source.items() if rng.random() < 0.7})
            requests.append([rng.choice(per_block), rng.choice([source, source, source, rng.choice(JUNK)])])
    return requests


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("binary")
    parser.add_argument("jobs", type=Path)
    parser.add_argument("--mutations", type=int, default=20000)
    parser.add_argument("--seed", type=int, default=1)
    args = parser.parse_args()
    requests = load(args.jobs, random.Random(args.seed), args.mutations)
    answers = subprocess.run([args.binary], input="".join(dump(request) + "\n" for request in requests), capture_output=True, text=True, check=True).stdout.splitlines()
    assert len(answers) == len(requests)
    counts, wrong = Counter(), Counter()
    for request, answer in zip(requests, answers):
        counts[request[0]] += 1
        want = dump(expected(*request))
        if want != answer:
            wrong[request[0]] += 1
            if wrong[request[0]] <= 4:
                at = next((i for i, (a, b) in enumerate(zip(want, answer)) if a != b), min(len(want), len(answer)))
                print(request[0], "第", at, "字起不同：", want[max(0, at - 60):at + 60], "|||", answer[max(0, at - 60):at + 60])
    print("比了", dict(counts), "不一致", dict(wrong))
    raise SystemExit(bool(wrong))


if __name__ == "__main__":
    main()
