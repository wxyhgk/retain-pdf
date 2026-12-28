"""目录 agent 的 Rust 版和 Python 版对照：同样的目录、同一个假模型，比发出的请求和结果 JSON 的每个字节。

    cargo build --release -p retainpdf-toc-agent --example toc_replay
    PYTHONPATH=backend/base:…:backend/toc-agent python compare.py --data <data/jobs> --work <临时目录> [--rounds 3000] [--seed 1]

目录页草稿和标题取自真实任务，再随手改坏；假模型多数像样，一部分不是 JSON、漏条、编片段号、参数类型不对、放弃、请求失败。
"""

from __future__ import annotations

import argparse
import copy
import hashlib
import json
import random
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

from retainpdf_toc_agent import ChatResult
from retainpdf_toc_agent import GlossaryTerm
from retainpdf_toc_agent import Heading
from retainpdf_toc_agent import SymbolEntry
from retainpdf_toc_agent import TocEntry
from retainpdf_toc_agent import translate_symbols
from retainpdf_toc_agent import translate_toc
from retainpdf_toc_agent.context import PageDraft
from retainpdf_toc_agent.context import PageOutcome
from retainpdf_toc_agent.context import heading_keys_of
from retainpdf_toc_agent.context import page_signals
from retainpdf_toc_agent.context import resolve_page
from retainpdf_toc_agent.match import title_key

ROOT = Path(__file__).resolve().parents[4]
ROLES = ["title", "number", "label", "leader", "page", "author", "header", "other"]
ODD = [None, "", 0, 1, -3, 2.5, True, [], {}, "e1", "f1", "x", "2", " 3 ", "一", 1e400, float("nan"), 10**18, [1, "f2", None], "99"]


def collect(data: Path) -> dict:
    import fitz
    from retainpdf_pipeline.ocr.document_schema.toc_pages import context_drafts

    titles, drafts = [], []
    for job in sorted(data.iterdir()):
        path = job / "ocr" / "normalized" / "document.v1.json"
        if not path.exists():
            continue
        document = json.loads(path.read_text(encoding="utf-8"))
        blocks = [b for page in document.get("pages") or [] for b in page.get("blocks") or []]
        titles.append([
            (b.get("content") or {}).get("text") or b.get("text") or "" for b in blocks
            if b.get("structure_role") in ("heading", "document_title", "toc_entry")
        ])
        for pdf_path in list((job / "source").glob("*.pdf"))[:1]:
            with fitz.open(pdf_path) as pdf:
                drafts += context_drafts(document, pdf)[0]
    return {"titles": [t for t in titles if t], "drafts": drafts}


def chinese(text: str, rng: random.Random) -> str:
    """像样的译名：词换成汉字，数字照抄。"""
    words = re.findall(r"\d+|[^\W\d]+", text)
    out = "".join(w if w.isdigit() else "大小高低方法结果研究数据"[int(hashlib.md5(w.lower().encode()).hexdigest()[:4], 16) % 12] for w in words)
    return out if rng.random() < 0.9 else f"“{out}”。"


class Fake:
    def __init__(self, seed: int, mood: float) -> None:
        self.seed, self.mood = seed, mood
        self.replies: dict[str, dict] = {}
        self.sent: list[str] = []

    def __call__(self, messages, *, purpose, response_format) -> ChatResult:
        assert response_format == {"type": "json_object"}
        key = hashlib.sha256(json.dumps([purpose, messages], ensure_ascii=False).encode()).hexdigest()
        self.sent.append(key)
        rng = random.Random(f"{key}{self.seed}")
        if rng.random() < self.mood * 0.05:
            self.replies[key] = {"error": "上游 500 " * rng.randrange(1, 120)}
            raise RuntimeError(self.replies[key]["error"])
        answer = self.context(messages, rng) if purpose == "toc_context" else self.titles(messages, rng)
        content = json.dumps(answer, ensure_ascii=rng.random() < 0.5)
        if rng.random() < self.mood * 0.2:
            content = rng.choice([content[: rng.randrange(len(content))], "", "看不懂", "{}", "[]", "{{" + content, content + "}", "[" * 3000 + "{}", "null"])
        if rng.random() < 0.3:
            content = f"```json\n{content}\n```"
        usage = rng.choice([None, {}, {"total_tokens": rng.randrange(9000), "ok": True, "cost": 0.1, "prompt_tokens": 5}])
        self.replies[key] = {"content": content, "usage": usage}
        return ChatResult(content, usage)

    def titles(self, messages, rng) -> dict:
        text = messages[-1]["content"]
        rows = json.loads(text[text.index("["):]) if len(messages) > 2 else json.loads(text)["entries"]
        out = []
        for row in rows:
            source = row.get("title") or row.get("description")
            answer = chinese(source, rng)
            if rng.random() < self.mood * 0.4:
                answer = rng.choice([source, "", " ", answer + "7", re.sub(r"\d", "", answer), answer * 9, "“", "a\nb", None, 5, "术语" + answer, "\u3000译\x1c名。.", "٣" + answer])
            if rng.random() < self.mood * 0.1:
                continue
            out.append({"k": rng.choice([row["k"]] * 30 + [True, "1", 1.0, 10**20, -1]), "zh": answer})
        if rng.random() < 0.1:
            out += [None, [], {"k": 0, "zh": "重复"}]
        return {"translations": out if rng.random() < 0.97 else rng.choice([None, {}, "x"])}

    def context(self, messages, rng) -> dict:
        text = messages[-1]["content"]
        text = text[-1]["text"] if isinstance(text, list) else text
        view = json.loads(text[text.index("{"):])
        view = view.get("now") or view
        frags = [f["id"] for line in view["lines"] for f in line["frags"]] or ["f1"]
        lines = [line["line"] for line in view["lines"]] or [1]
        entries = [e["id"] for e in view["entries"]] + ["e1", "没有"][: rng.randrange(3)] or ["e1"]
        some = lambda items: [rng.choice(items) for _ in range(rng.randrange(1, 4))]  # noqa: E731
        actions = []
        for _ in range(rng.choice([0, 1, 2, 3, 6, 205 if rng.random() < 0.1 else 4])):
            entry = rng.choice(entries)
            action = rng.choice([
                {"tool": "set_role", rng.choice(["fragments", "fragment"]): rng.choice([some(frags), rng.choice(frags)]), "role": rng.choice(ROLES)},
                {"tool": "set_role", "line": rng.choice(lines), "role": rng.choice(ROLES)},
                {"tool": "merge", "entries": some(entries)},
                {"tool": "split", "entry": entry, "at": rng.choice(frags)},
                {"tool": "split", "entry": entry, "line": rng.choice(lines)},
                {"tool": "attach", "fragments": some(frags), "entry": rng.choice(entries + ["new"] * 5), "level": rng.randrange(8)},
                {"tool": "attach", "line": rng.choice(lines), "entry": rng.choice(entries + ["new"] * 5)},
                {"tool": "keep", "entry": entry, "reason": "人名" * rng.randrange(40)},
                {"tool": "set_level", "entry": entry, "level": rng.randrange(9)},
                {"tool": "continue_from_prev_page", "entry": rng.choice([entry, entries[0]])},
                {"tool": "move", "entry": entry, "after": rng.choice(entries + ["start"])},
                {"tool": "done"},
            ])
            if rng.random() < self.mood * 0.05:
                action[rng.choice(list(action))] = rng.choice(ODD)
            if rng.random() < self.mood * 0.03:
                action = rng.choice([{"tool": "not_toc"}, {"tool": "give_up", "reason": "看不清" * rng.randrange(90)}, None, "x", {"tool": "rewrite"}])
            actions.append(action)
        return {"actions": actions}


def damage(draft: dict, rng: random.Random) -> dict:
    """真实草稿随手改几处。"""
    draft = copy.deepcopy(draft)
    if rng.random() < 0.5:
        keep = rng.randrange(1, 12)
        draft["entries"] = draft["entries"][:keep]
        used = {f for e in draft["entries"] for f in e["fragments"]}
        draft["fragments"] = [f for f in draft["fragments"] if f["id"] in used or rng.random() < 0.05]
    for part in draft["fragments"]:
        if rng.random() < 0.05:
            part["role"] = rng.choice(ROLES + ["chapter"])
        if rng.random() < 0.03:
            part["text"] = rng.choice(["XVli", "4]", "xii", "A-3", "12a", "٣", "§3", "IV.", "a b", "1-7", ""])
        if rng.random() < 0.03:
            part["italic"], part["size"] = True, part.get("size", 10) - 1.5
        if rng.random() < 0.05:
            part["font"] = rng.choice(["ABCDEF+Times-Roman", "LMRoman12", "CMSY10", "ArialMT", "Garamond,Bold", "book", "12"])
    if rng.random() < 0.2:
        draft["entries"].append({"fragments": [f["id"] for f in rng.sample(draft["fragments"], min(3, len(draft["fragments"])))], "level": rng.randrange(8)})
    if rng.random() < 0.2:
        rng.shuffle(draft["entries"])
    draft["text_layer"] = rng.choice(["visible", "visible", "invisible", "none"])
    draft["accepted"] = rng.random() < 0.8
    if rng.random() < 0.2:
        region = draft.get("region") or [0, 0, 400, 600]
        draft["column_cut"] = (region[0] + region[2]) / 2
    if rng.random() < 0.05:
        draft[rng.choice(["region", "page_size", "reason", "box_source", "page_index"])] = None
    return draft


def make_case(real: dict, rng: random.Random) -> dict:
    kind = rng.choice(["toc", "symbols", "page", "page", "page"])
    titles = rng.choice(real["titles"])
    picked = rng.choices(titles, k=rng.choice([1, 3, 12, 30, 100, 170]))
    glossary = [{"source": w, "target": "术语"} for w in rng.sample(re.findall(r"[A-Za-z]{4,}", " ".join(picked)) or ["x"], 1) if rng.random() < 0.5]
    case = {"kind": kind, "glossary": glossary}
    headings = [rng.choice(["", "", "3 ", "2.3 ", "4-2. ", "Chapter 1: ", "appendix a ", "Schr ̈"]) + t for t in rng.choices(picked + titles[:20], k=15)]
    case["headings"] = [{"id": f"h{i}", "text": t} for i, t in enumerate(headings)]
    if kind == "toc":
        case["entries"] = [{"id": f"b{i}", "title": t, "number": rng.choice(["", "1", "2.3"]), "level": rng.randrange(4)} for i, t in enumerate(picked)]
        case["headings"] += [{"id": "b0", "text": picked[0]}]
    elif kind == "symbols":
        case["entries"] = [{"id": f"b{i}", "description": t, "symbol": "α", "unit": rng.choice(["", "m/s"])} for i, t in enumerate(picked)]
    else:
        draft = rng.choice(real["drafts"])
        case["draft"] = damage(draft, rng) if rng.random() < 0.8 else draft
        case["rejected"] = [" ".join(f["text"] for f in draft["fragments"][:3])] if rng.random() < 0.2 else []
        if rng.random() < 0.6:
            case["headings"] += [{"id": "", "text": f["text"]} for f in draft["fragments"] if f["role"] == "title"]
        case["image"] = rng.choice([None, {"type": "image_url", "image_url": {"url": "data:image/png;base64,AAAA"}}])
        case["ask"] = rng.random() < 0.95
    return case


def run_python(case: dict, fake: Fake):
    glossary = [GlossaryTerm(**t) for t in case["glossary"]]
    if case["kind"] == "toc":
        result = translate_toc([TocEntry(**e) for e in case["entries"]], [Heading(**h) for h in case["headings"]], chat_fn=fake, glossary=glossary)
        return result.to_record()
    if case["kind"] == "symbols":
        return translate_symbols([SymbolEntry(**e) for e in case["entries"]], chat_fn=fake, glossary=glossary).to_record()
    draft = PageDraft.from_dict(case["draft"])
    headings = heading_keys_of([h["text"] for h in case["headings"]])
    signals = page_signals(draft, heading_keys=headings, rejected_title_keys={title_key(t) for t in case["rejected"]})
    outcome = resolve_page(draft, signals=signals, chat_fn=fake, image=case["image"], ask_model=case["ask"], always_ask=True)
    record = json.loads(json.dumps(outcome.to_record()))
    return [record, PageOutcome.from_record(record).to_record(), sorted(headings)]


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, required=True)
    parser.add_argument("--work", type=Path, required=True)
    parser.add_argument("--binary", type=Path, default=ROOT / "target/release/examples/toc_replay")
    parser.add_argument("--rounds", type=int, default=3000)
    parser.add_argument("--seed", type=int, default=1)
    args = parser.parse_args()
    saved = args.work / "real.json"
    if not saved.exists():
        args.work.mkdir(parents=True, exist_ok=True)
        saved.write_text(json.dumps(collect(args.data), ensure_ascii=False), encoding="utf-8")
    real = json.loads(saved.read_text(encoding="utf-8"))
    print(f"{len(real['drafts'])} 页目录草稿，{sum(map(len, real['titles']))} 个标题")
    cases, expected, seen, requests = [], [], Counter(), 0
    for number in range(args.rounds):
        rng = random.Random(f"{args.seed}/{number}")
        case = make_case(real, rng)
        fake = Fake(number, rng.choice([0, 0.3, 1, 2]))
        result = run_python(case, fake)
        record = result[0] if isinstance(result, list) else result
        seen[f"{case['kind']} {record['status']}"] += 1
        seen.update(problem["code"] for problem in record.get("problems") or [])
        seen.update(record.get("signals") or [])
        seen.update((record.get("rejected") or {}).values())
        requests += len(fake.sent)
        cases.append(json.dumps({**case, "replies": fake.replies}, ensure_ascii=False))
        expected.append(json.dumps({"result": result, "sent": fake.sent}, ensure_ascii=False))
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
