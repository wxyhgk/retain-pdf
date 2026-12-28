"""把 Python 版整本跑的过程录成 Rust 测试读的用例 `tests/runs.jsonl`：四份人造样例，`compare.py` 里的假模型。

    PYTHONPATH=<backend 下 base、math、pipeline、translation、translation-agent、translation-agent-engine> python record_runs.py

一行一本：书、几趟（停下以后接着跑）、每趟模型依次怎么回答、结果。结果里大的只记 sha256。
只有 Python 的行为有意改了、Rust 跟着改的时候才重新录。Python 版删掉以后这个脚本一起删，用例留着。
"""
import hashlib
import json
import random
import tempfile
from dataclasses import MISSING, asdict, fields
from pathlib import Path

import compare
from devtools.agent_lab import sample_conference, sample_essay, sample_manual, sample_textbook
from devtools.agent_lab.pages import build_pages

HERE = Path(__file__).resolve().parents[1]
CASES = 40


class Recorder(compare.Fake):
    """按先后记下请求的摘要和回答。"""

    def __call__(self, body):
        self.replies = {}
        try:
            return super().__call__(body)
        finally:
            self.log.append([self.sent[-1][:16], *self.replies.values()])


def digest(value):
    text = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
    return hashlib.sha256(text.encode()).hexdigest()[:16]


def slim(value):
    """空的、和默认一样的字段不写。"""
    out = asdict(value)
    for field in fields(value):
        default = field.default_factory() if field.default_factory is not MISSING else field.default
        if out[field.name] == default:
            del out[field.name]
    return out


def shelf():
    for module in (sample_conference, sample_essay, sample_manual, sample_textbook):
        document = module.build()
        with tempfile.TemporaryDirectory() as folder:
            truth = json.loads(document.save(Path(folder))[1].read_text(encoding="utf-8"))
        pages = [page.to_input({"title": module.__name__}) for page in build_pages(truth, page_labels=document.page_labels)]
        yield module.__name__.split("sample_")[-1], pages


def main():
    books, lines = list(shelf()), []
    for number in range(CASES):
        rng = random.Random(f"runs/{number}")
        name, pages = books[number % len(books)]
        start = rng.randrange(max(1, len(pages) - 3))
        pages = compare.mutate(pages[start : start + rng.choice([2, 3, 4])], rng)
        case = {
            "name": f"{number} {name}", "model": "m", "reviewer": rng.choice(["", "", "r"]), "effort": rng.choice(["", "low"]),
            "instructions": rng.choice(["", "", " 用台湾用语 "]), "structure": rng.choice(["page", "section"]),
            "glossary": rng.sample(compare.GLOSSARY, rng.randrange(len(compare.GLOSSARY) + 1)), "book_note": rng.choice(["", "符号表"]),
            "pages": [{**slim(page), "blocks": [slim(block) for block in page.blocks]} for page in pages],
        }
        genre = "humanities" if number % 2 else None
        mood, stop, legs = rng.choice([0.1, 0.5, 1]), rng.choice([0, 0, 0.1, 0.3]), []
        with tempfile.TemporaryDirectory() as folder:
            for leg in range(4):
                fake = Recorder(number * 10 + leg, mood, stop / (1 + leg), genre)
                fake.log = []
                full = {**case, "pages": [asdict(page) for page in pages], "state_dir": f"{folder}/state", "cache_dir": f"{folder}/cache"}
                done = json.loads(json.dumps(compare.run_python(full, fake)))
                done["outcome"].pop("trace", None)
                expected = {"outcome": done["outcome"] | {"glossary": digest(done["outcome"].get("glossary"))}, "usage": done["usage"]}
                expected["pages"] = [[*page[:2], [[block["id"], block["status"], block["translation"], digest(block)] for block in page[2]], *page[3:]] for page in done["pages"]]
                expected["files"] = {name: digest(text) for name, text in compare.files(Path(folder)).items() if not name.startswith("cache")}
                legs.append({"replies": fake.log, "expected": expected})
                if done["outcome"].get("stop", "") == "":
                    break
        lines.append(json.dumps({**case, "legs": legs}, ensure_ascii=False) + "\n")
    (HERE / "tests/runs.jsonl").write_text("".join(lines), encoding="utf-8")
    print(len(lines), sum(map(len, lines)))


if __name__ == "__main__":
    main()
