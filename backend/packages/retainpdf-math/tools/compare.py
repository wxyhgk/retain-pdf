"""逐个函数和 Python 版 retainpdf_math 对照，输出一个字节都不许差。

用法：PYTHONPATH=<仓库>/backend/math python tools/compare.py <compare_math 可执行文件> <JSON 文件或目录>… [--mutations N] [--render]
从 JSON 里挑出带 `$` 或反斜杠的文字当输入，再随机改坏一些。只读这些文件；不一致的只打印函数名和前几条。
"""
import argparse
import concurrent.futures
import json
import random
import subprocess
from collections import Counter
from pathlib import Path

from retainpdf_math import checks, direct_typst, normalize, render_check, render_prep, source_repair, spans

ONE = {
    "balanced_inline": spans.has_balanced_inline_math_delimiters,
    "formula_spans": spans.formula_spans,
    "compact_tex": spans.compact_tex,
    "collapse": source_repair.collapse_doubled_command_backslashes,
    "separate": source_repair.separate_double_scripts,
    "balance": source_repair.balance_left_right,
    "balanced_dollars": direct_typst.has_balanced_unescaped_dollars,
    "close_trailing": direct_typst.close_trailing_inline_math,
    "direct_typst": direct_typst.normalize_direct_typst_translation,
    "rewrites": direct_typst.find_mitex_rewrites,
    "fullwidth": lambda text: [direct_typst.is_fullwidth_punctuation(char) for char in text],
    "angstrom_text": render_prep.normalize_angstrom_in_text,
    "normalize": normalize.normalize_formula_for_latex_math,
    "simplify": normalize.aggressively_simplify_formula_for_latex_math,
}
PAIR = {
    "unbalanced_brace": checks.unbalanced_brace_math_spans,
    "dropped": lambda a, b: list(checks.dropped_latex_commands(a, b).items()),
    "prepare": lambda text, display: render_prep.prepare_formula_for_render(text, display=display),
}
PIECES = [
    "$", "$$", "\\", "\\\\", "{", "}", "_", "^", " ", "\n", "\r\n", "\t", "`", "，", "。", "中", "（", "\\left", "\\right", "\\AA", "\\r A",
    "\\mathring{A}", "\\text{", "\\mbox{", "\\textbf {", "\\bf ", "{\\rm x}", "\\circled{R}", "\\circled{\\times}", "\\mathrm{ a b }", "\\cal L", "\\dot",
    "\\langlen", "\\angle", "\\limits", "\\begin{cases}", "\\cases", "_1_2", "^a^b", "\\-", "-", ".", " . ", "1 2", "é", "²", "一", "\u00a0", "\x1c",
    "\\mathrm { COOH ^ { * } }", "C 0 0 H ^ { * }", "~ \\mathrm { e V }", "[2]", "|", "'", "\\pmb", "\\textsuperscript { 1 }", "\\em{x}", "\u2028",
]


def texts(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, list):
        for item in value:
            yield from texts(item)
    elif isinstance(value, dict):
        for item in value.values():
            yield from texts(item)


def read(path):
    found = set()
    try:
        document = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return found
    for text in texts(document):
        if ("$" in text or "\\" in text) and len(text) < 20000:
            found.add(text)
            found.update(spans.math_spans(text))
    return found


def mutate(rng, text, other):
    for _ in range(rng.randint(1, 4)):
        at, end = sorted((rng.randint(0, len(text)), rng.randint(0, len(text))))
        kind = rng.randrange(6)
        if kind == 0:
            text = text[:at] + text[min(at + rng.randint(1, 3), len(text)):]
        elif kind == 1:
            text = text[:at] + text[at:end][:40] + text[at:]
        elif kind == 2:
            cut = rng.randint(0, len(other))
            text = text[:at] + other[cut:cut + rng.randint(1, 30)] + text[at:]
        else:
            text = text[:at] + rng.choice(PIECES) + text[at:]
    return text


def run(call, args):
    try:
        return json.dumps(call(*args))
    except RecursionError:
        return None
    except Exception as error:  # noqa: BLE001
        return json.dumps({"error": [type(error).__name__, str(error)]})


def compare(binary, chunk, render):
    calls = []
    for text, other, display in chunk:
        calls += [(name, call, (text,)) for name, call in ONE.items()]
        calls += [(name, call, (text, display if name == "prepare" else other)) for name, call in PAIR.items()]
        if render:
            calls.append(("unrenderable", lambda a, b: (lambda r: r and [[x.tex, x.error] for x in r])(render_check.unrenderable_formulas(a, b)), (text, other)))
    request = "".join(json.dumps([name, *args]) + "\n" for name, _, args in calls)
    answer = subprocess.run([binary], input=request.encode(), stdout=subprocess.PIPE, check=True).stdout.decode().split("\n")
    total, errors, bad = Counter(), Counter(), []
    for (name, call, args), got in zip(calls, answer, strict=False):
        want = run(call, args)
        total[name] += 1
        if want is None or '{"error"' in want[:9]:
            errors[name] += 1
        if want is not None and want != got:
            bad.append((name, args, want, got))
    return total, errors, bad


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("binary")
    parser.add_argument("paths", nargs="+", type=Path)
    parser.add_argument("--mutations", type=int, default=0)
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--jobs", type=int, default=3)
    parser.add_argument("--render", action="store_true")
    options = parser.parse_args()
    files = [file for path in options.paths for file in (sorted(path.rglob("*.json")) if path.is_dir() else [path])]
    rng = random.Random(options.seed)
    with concurrent.futures.ProcessPoolExecutor(options.jobs) as pool:
        corpus = sorted(set().union(*pool.map(read, files, chunksize=16)))
        if options.limit and len(corpus) > options.limit:
            corpus = rng.sample(corpus, options.limit)
        short = [text for text in corpus if len(text) < 2000]
        cases = [(text, rng.choice([text, corpus[index - 1], mutate(rng, text, text)]), rng.random() < 0.6) for index, text in enumerate(corpus)]
        for _ in range(options.mutations):
            text, other = rng.choice(short), rng.choice(short)
            broken = mutate(rng, text, other)
            cases.append((broken, mutate(rng, broken, other), rng.random() < 0.6))
        chunks = [cases[start:start + 500] for start in range(0, len(cases), 500)]
        total, errors, bad = Counter(), Counter(), []
        for part in pool.map(compare, [options.binary] * len(chunks), chunks, [options.render] * len(chunks)):
            total += part[0]
            errors += part[1]
            bad += part[2]
    print(f"{len(files)} files, {len(corpus)} texts, {options.mutations} mutations")
    for name, count in total.items():
        print(f"{name:18} {count:9} calls  {errors[name]:6} raised  {sum(1 for item in bad if item[0] == name)} different")
    for name, args, want, got in bad[:5]:
        print(name, json.dumps(args)[:600], "\n  python", want[:600], "\n  rust  ", got[:600])


if __name__ == "__main__":
    main()
