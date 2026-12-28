"""表格 agent 的 Rust 版和 Python 版对照：同样的表格、同一个假模型，比发出的请求和结果 JSON 的每个字节。

    cargo build --release -p retainpdf-table-agent --example table_replay
    PYTHONPATH=backend/base:…:backend/table-agent python compare.py --data <data/jobs> --work <临时目录> [--rounds 2000] [--seed 1]

一个用例是一本书里的几张表：先定结构再翻，术语记忆跨表。表格模型、结构初稿取自真实任务的 document.v1 和原文 PDF，再随手改坏；
按新结构重建用流水线自己的代码，结果录下来给 Rust 用。假模型多数像样，一部分不是 JSON、交错格子、参数类型不对、放弃、请求失败。
"""

from __future__ import annotations

import argparse
import copy
import hashlib
import json
import pickle
import random
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

from retainpdf_pipeline.ocr.tables import build_table_model
from retainpdf_pipeline.ocr.tables import table_structure
from retainpdf_table_agent import StructureSource
from retainpdf_table_agent import TableContext
from retainpdf_table_agent import TableResult
from retainpdf_table_agent import TableTermMemory
from retainpdf_table_agent import cache_key
from retainpdf_table_agent import fix_structure
from retainpdf_table_agent import needs_structure_fix
from retainpdf_table_agent import structure_fingerprint
from retainpdf_table_agent import translate_table
from retainpdf_table_agent import translated_table_html

ROOT = Path(__file__).resolve().parents[4]
ODD = [None, "", 0, 1, -3, 2.5, True, [], {}, "r0c0", "x", "2", " 3 ", "一", 1e400, float("nan"), 10**18, 10**30, [1, "2", None], "99", [0], ["r1c1"]]
IMAGE = {"type": "image_url", "image_url": {"url": "data:image/png;base64,AAAA"}}


def collect(data: Path) -> list[tuple]:
    import fitz

    tables, books = [], set()
    for job in sorted(data.iterdir()):
        path = job / "ocr" / "normalized" / "document.v1.json"
        pdfs = sorted((job / "source").glob("*.pdf"))
        if not path.exists() or not pdfs or pdfs[0].stat().st_size in books:  # 同一本书重跑过的任务只取一次
            continue
        books.add(pdfs[0].stat().st_size)
        with fitz.open(pdfs[0]) as pdf:
            start = len(tables)
            for index, page in enumerate(json.loads(path.read_text(encoding="utf-8")).get("pages") or []):
                index = int(page.get("page_index", index))
                for block in page.get("blocks") or []:
                    if "table" in (block.get("type"), block.get("block_class")) and index < pdf.page_count and len(tables) < start + 60:
                        structure = table_structure(block, pdf[index])
                        tables.append((build_table_model(block, pdf[index]), structure))
    return tables


def dumps(value) -> str:
    return json.dumps(value, ensure_ascii=False)


def digest(value) -> str:
    return hashlib.sha256(dumps(value).encode()).hexdigest()


def chinese(text: str) -> str:
    """像样的译文：词换成汉字，数字、上下标照抄。"""
    return re.sub(
        r"<[^>]+>|[^\W\d_]+",
        lambda m: m[0] if m[0][0] == "<" else "大小高低方法结果研究数据"[int(hashlib.md5(m[0].lower().encode()).hexdigest()[:4], 16) % 12],
        text,
    )


class Fake:
    def __init__(self, seed: int, mood: float) -> None:
        self.seed, self.mood = seed, mood
        self.replies: dict[str, dict] = {}
        self.sent: list[str] = []
        self.seen: Counter = Counter()

    def __call__(self, messages, *, purpose, response_format) -> str:
        assert response_format == {"type": "json_object"}
        key = digest([purpose, messages])
        self.sent.append(key)
        rng = random.Random(f"{key}{self.seed}")
        if rng.random() < self.mood * 0.02:
            self.replies[key] = {"error": ["RuntimeError", "上游 500"]}
            raise RuntimeError("上游 500")
        content = dumps(self.structure(messages, rng) if purpose == "table_structure" else self.cells(messages, rng))
        if rng.random() < self.mood * 0.2:
            content = rng.choice([
                content[: rng.randrange(len(content))], "", "看不懂", "{}", "[]", "{{" + content, content + "}", "null", content.replace('"', "“"),
                content.replace('": ', '"：'), content.replace("大", r"\beta"), content.replace("小", r"\“"), content.replace("r1", "\u2028r1"),
                "好的：\n" + content + "\n请看。",
            ])
        if rng.random() < 0.3:
            content = f"```json\n{content}\n```"
        self.replies[key] = {"ok": content}
        for name in ("没有这个格子", "上下标（", "数字和原文", "没有中文", "译法不一致", "译文要是字符串", "已知译法", "查到的", "只回一个", "还没给的", "  → ", "跨度比", "参数不对",
                     "没落进任何格子（", "改完列数", "改完结构不成立", "不在这一行里", "切不出新行", "拼不成", "已经不在了", "至少给两个", "在表格中间", "不能把表格", "不用确认",
                     "没有这个工具", "没有格子", "没有第", "至少是 1", "表头行数要在", "只剩一列", "规则检查都过了", "每条改动是", "已确认是", "你定的", "columns_not_found：", "OCR: "):
            last = messages[-1]["content"]
            self.seen[name] += name in (last if isinstance(last, str) else last[1]["text"])
        return content

    def cells(self, messages, rng) -> dict:
        rows = re.findall(r"^(r\d+c\d+) (.) ([?=])(?: \(跨\d+行\d+列\))? (.*?)(?:  → .*)?$", messages[1]["content"], re.M)
        if len(messages) > 2 and rng.random() < 0.7:
            rows = [row for row in rows if row[0] in messages[-1]["content"]] or rows
        if rng.random() < 0.15:
            words = re.findall(r"[^\W\d]{3,}", messages[1]["content"])
            terms = rng.choices(words + ["x"], k=rng.choice([1, 4, 25])) + [None, " ", 5, {"a": 1}][: rng.randrange(5)]
            return {"action": "lookup_terms", "terms": rng.choice([terms] * 12 + [None, "ab", {"a": 1}, 5 if self.mood > 1 else []])}
        out = {}
        for cell, role, flag, text in rows:
            if flag == "=" and rng.random() > 0.03 or rng.random() < self.mood * 0.03:
                continue
            answer = chinese(text) if rng.random() < 0.9 else rng.choice(["keep", "Keep ", None, "", text])
            if rng.random() < self.mood * 0.05:
                answer = rng.choice([answer or "" + "7", re.sub(r"\d", "", text), re.sub(r"<[^>]+>", "", text), "english", 5, [], "另" + chinese(text), " " + chinese(text) + "\x1c", "٣大", text.lower()])
            out[cell] = answer
        if rng.random() < self.mood * 0.03:
            out[rng.choice(["r99c0", "", "r0c0"])] = rng.choice(["大", "大", None, 3])
        terms = {rng.choice(rows)[3]: rng.choice(["大小", None, " 术语 ", 5])} if rows and rng.random() < 0.3 else rng.choice([{}, None, [], "x"])
        return {"action": rng.choice(["submit"] * 30 + ["提交", None, 3]), "cells": out if rng.random() < 0.98 else [], "terms": terms}

    def structure(self, messages, rng) -> dict:
        last = messages[-1]["content"]
        view = last if isinstance(last, str) else last[1]["text"]
        view = view if "表格的行和格子" in view else messages[1]["content"][1]["text"]
        cells = re.findall(r"(?:^  |\| )(r\d+c\d+)", view, re.M) or ["r0c0"]
        rows = {int(row): [int(line) for line in re.findall(r"L(\d+)", lines)] for row, lines in re.findall(r"^第 (\d+) 行 ← (.*)$", view, re.M)}
        suspects = [int(row) for row in re.findall(r"^第 (\d+) 行 ←.*可能吞", view, re.M)]
        n_cols = int(re.search(r"× (\d+) 列", view)[1])
        first, last_line = min(sum(rows.values(), [0])), max(sum(rows.values(), [0]))
        edits = []
        if rng.random() < 0.6:  # 像样的：吞行的，要么确认，要么切开
            for row in suspects:
                low, *high = rows[row] or [0]
                edits.append(rng.choice([
                    {"tool": "confirm_rows", "rows": [row]}, {"tool": "confirm_rows", "rows": [row]},
                    {"tool": "split_row", "row": row, "at_lines": [rng.randint(low, (high or [low])[0]) for _ in range(rng.randrange(1, 3))]},
                ]))
        for _ in range(rng.choice([0, 0, 1, 2, 5, 65 if rng.random() < 0.05 else 3])):
            row = rng.choice(list(rows) or [0])
            cell = rng.choice(cells)
            r, c = map(int, re.findall(r"\d+", cell))
            low = (rows[row] or [0])[0] if rows else 0
            edit = rng.choice([
                {"tool": "move_to_caption", "lines": rng.choice([[first], [first, first + 1], [last_line], [low], list(range(first, last_line + 1)), list(range(first, first + 5))])},
                {"tool": "split_row", "row": row, "at_lines": [low + rng.randrange(4)]},
                {"tool": "confirm_rows", "rows": [row]},
                {"tool": "set_span", "cell": cell, "rowspan": rng.randrange(4), "colspan": rng.choice([1, 1, 2, 3, None])},
                {"tool": "set_span", "cell": cell, "colspan": rng.randrange(1, 4)},
                {"tool": "delete_cell", "cell": cell},
                {"tool": "delete_column", "col": rng.randrange(n_cols + 1)},
                {"tool": "merge_cells", "cells": rng.choice([[cell, f"r{r}c{c + 1}"], [cell, f"r{r + 1}c{c}"], [cell, cell], [cell, rng.choice(cells)], [f"r{r}c{c + 1}", cell, f"r{r + 1}c{c}", f"r{r + 1}c{c + 1}"]])},
                {"tool": "set_header_rows", "rows": rng.randrange(-1, len(rows) + 2)},
            ])
            if rng.random() < self.mood * 0.05:
                edit[rng.choice(list(edit))] = rng.choice(ODD)
            edits.append(edit if rng.random() > self.mood * 0.02 else rng.choice([None, "x", {"tool": "rewrite"}, {}, 5]))
        rng.random() < 0.3 and rng.shuffle(edits)
        if rng.random() < 0.03:
            return {"action": "give_up", "reason": "看不清"}
        return {"action": rng.choice(["edit"] * 30 + ["改", None]), "edits": edits if rng.random() < 0.98 else None, "done": rng.choice([True, True, True, False, 1])}


def damage(model: dict, rng: random.Random) -> dict:
    """真实的表格模型随手改几处。"""
    model = copy.deepcopy(model)
    if rng.random() < 0.3:
        model["issues"] = []
    for cell in model["cells"]:
        if rng.random() < 0.03:
            cell["text"] = rng.choice(["", "Yield<sup>a</sup> (%)", "toluene", "Toluene ", "a < b & c", "H<sub>2</sub>O\n<sup> 1 </sup>", "1,5.3 mm", "ΣΑΣ Straße", "٣ x", "keep", None, 5])
        if rng.random() < 0.03:
            cell["suggested_action"] = "translate"
        if rng.random() < 0.02:
            cell["role"] = rng.choice(["header", "stub", "data", "empty", "", "odd"])
        if rng.random() < 0.01:
            cell["rowspan"], cell["colspan"] = rng.choice([(None, 2), (3, "2"), (0, 0), (2.9, 1)])
        if rng.random() < 0.003:
            cell["id"] = None
    return model


def make_case(real: list[tuple], broken: list[tuple], rng: random.Random) -> tuple[dict, list]:
    tables, sources = [], []
    for _ in range(rng.choice([1, 1, 2, 4])):
        model, structure = rng.choice(broken if broken and rng.random() < 0.6 else real)
        draft, lines = {}, []
        if structure is not None:
            draft, lines = copy.deepcopy(structure.draft()), structure.line_texts()
            if rng.random() < 0.4 and draft["n_rows"] > 1:  # 把相邻两行并成一行，造出吞行的表
                row = rng.randrange(draft["n_rows"] - 1)
                draft["row_lines"][row: row + 2] = [draft["row_lines"][row] + draft["row_lines"][row + 1]]
                draft["cells"] = [{**c, "row": c["row"] - (c["row"] > row), "rowspan": 1} for c in draft["cells"] if c["row"] != row + 1]
                draft["n_rows"] -= 1
                try:
                    model = structure.rebuild(draft)
                except Exception:  # noqa: BLE001
                    draft = structure.draft()
        words = re.findall(r"[^\W\d]{3,}", " ".join(str(c.get("text")) for c in model["cells"])) or ["x"]
        tables.append({
            "model": damage(model, rng) if rng.random() < 0.7 else model, "draft": draft, "lines": lines, "image": rng.choice([IMAGE] * 20 + [None]),
            "caption": rng.choice(["", "Table 1 “x”"]), "footnotes": rng.choice(["", "a: b"]), "rebuilds": {},
        })
        sources.append(structure)
    terms = [[rng.choice(words), rng.choice(["译法", "", " 术语"])] for _ in range(rng.choice([0, 3, 60]))]
    return {"tables": tables, "glossary": terms[::2], "body": terms[1::2]}, sources


def run_python(case: dict, structures: list, fake: Fake) -> list:
    memory = TableTermMemory()
    memory.add_glossary(case["glossary"])
    memory.add_body_terms(case["body"])
    out = []
    for table, structure in zip(case["tables"], structures):
        def rebuild(draft: dict, table=table, structure=structure) -> dict:
            key = digest(draft)
            try:
                if random.Random(f"{key}{fake.seed}").random() < 0.01:
                    raise KeyError("x")
                model = json.loads(dumps(structure.rebuild(draft)))
            except (KeyError, ValueError) as error:
                table["rebuilds"][key] = {"error": [type(error).__name__, "x"]}
                raise type(error)("x") from error
            table["rebuilds"][key] = {"ok": model}
            return model

        model = table["model"]
        source = StructureSource(lines=table["lines"], draft=table["draft"], rebuild=rebuild, screenshot=lambda table=table: table["image"])
        context = TableContext(caption=table["caption"], footnotes=table["footnotes"])
        try:
            key = cache_key(model, context, engine="haiku@http://x", structure=structure_fingerprint(source) if needs_structure_fix(model) else "")
            fixed = fix_structure(model, source=source, chat_fn=fake, caption=context.caption, footnotes=context.footnotes)
            fake.seen[f"结构 {fixed.reason.split(':')[0] or fixed.status}"] += 1
            model = fixed.model or model
            result = translate_table(model, chat_fn=fake, memory=memory, context=context)
            fake.seen[f"翻译 {result.reason.split(':')[0] or result.status}"] += 1
            fake.seen["分段"] += result.chunks > 1
            result.structure, result.cache_key = fixed.as_dict(), key
            for cell, text in result.translations().items():
                memory.add(result.cells[cell]["source"], text)
            result = TableResult.from_dict(json.loads(dumps(result.as_dict())))
            out.append([result.as_dict(), model, translated_table_html(model, result)])
        except Exception as error:  # noqa: BLE001
            message = str(error)
            fake.seen[f"错误 {type(error).__name__} {message[:40]}"] += 1
            out.append({"error": [type(error).__name__, message]})
    return out


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, required=True)
    parser.add_argument("--work", type=Path, required=True)
    parser.add_argument("--binary", type=Path, default=ROOT / "target/release/examples/table_replay")
    parser.add_argument("--rounds", type=int, default=2000)
    parser.add_argument("--seed", type=int, default=1)
    args = parser.parse_args()
    saved = args.work / "tables.pickle"
    if not saved.exists():
        args.work.mkdir(parents=True, exist_ok=True)
        saved.write_bytes(pickle.dumps(collect(args.data)))
    real = pickle.loads(saved.read_bytes())
    real = [(json.loads(dumps(model)), structure) for model, structure in real]
    broken = [table for table in real if table[1] is not None and needs_structure_fix(table[0])]
    print(f"{len(real)} 张真实的表，结构要修的 {len(broken)}")
    cases, expected, seen, requests = [], [], Counter(), 0
    for number in range(args.rounds):
        rng = random.Random(f"{args.seed}/{number}")
        case, structures = make_case(real, broken, rng)
        fake = Fake(number, rng.choice([0, 0.3, 1, 2]))
        result = run_python(case, structures, fake)
        seen += fake.seen
        requests += len(fake.sent)
        cases.append(dumps({**case, "replies": fake.replies}))
        expected.append(dumps({"result": result, "sent": fake.sent}))
    done = subprocess.run([args.binary], input="\n".join(cases), capture_output=True, text=True)
    got = done.stdout.split("\n")[:-1]
    bad = [i for i, want in enumerate(expected) if i >= len(got) or got[i] != want]
    for i in bad[:8]:
        a, b = expected[i], got[i] if i < len(got) else done.stderr[-500:]
        at = next((k for k, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
        print("不一样", i, a[max(0, at - 150):at + 150], "\n  /", b[max(0, at - 150):at + 150])
    print(f"{args.rounds} 个用例，{requests} 次请求，不一样 {len(bad)}\n{dict(seen)}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
