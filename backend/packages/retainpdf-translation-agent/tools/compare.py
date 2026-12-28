"""翻译 agent 的 Rust 版和 Python 版对照：同样的书、同一个假模型，比发出的请求、每页的结果、状态目录和请求缓存的每个字节。

    cargo build --release -p retainpdf-translation-agent --example translation_replay
    PYTHONPATH=backend/base:…:backend/translation-agent python compare.py --data <data/jobs> --work <临时目录> [--rounds 200] [--seed 1]

假模型按请求内容的哈希回答：多数像样，一部分坏掉（漏交、截断、改公式、乱码、不调工具、限流、被拒……）。Python 先跑，
录下每个请求的回答；Rust 拿着录音跑，发的请求对不上就报错。停下来的再用两边互换的断点接着跑一遍。
"""

from __future__ import annotations

import argparse
import hashlib
import json
import pickle
import random
import re
import shutil
import subprocess
import sys
import traceback
from collections import Counter
from dataclasses import asdict
from pathlib import Path

from retainpdf_translation_agent import agent as core
from retainpdf_translation_agent.contract import BlockInput
from retainpdf_translation_agent.contract import PageInput
from retainpdf_translation_agent.memory import glossary_from_entries
from retainpdf_translation_agent.runner import DocumentRun

ROOT = Path(__file__).resolve().parents[4]
WORDS = {
    "not": "不", "no": "没有", "never": "从未", "may": "可能", "might": "或许", "perhaps": "也许", "we": "我们", "our": "我们的",
    "the": "", "a": "", "an": "", "of": "的", "and": "和", "is": "是", "are": "是", "to": "", "in": "在", "with": "同", "for": "为",
}
CHARS = "大小高低方法结果研究数据模型函数能量系统理论测量实验表面结构过程时间温度电子原子计算近似分析社会田野访问人类学家政府历史语言"
TOKEN = re.compile(
    r"(?P<keep>⟦[FC]\d+⟧|\{\{fn:[^}]+\}\}|`[^`\n]+`|(?<!\\)\$\$[^$]+\$\$|(?<!\\)\$[^$]+(?<!\\)\$|\[\d+(?:\s*[,–-]\s*\d+)*\]|\d+(?:\.\d+)*)"
    r"|(?P<word>[A-Za-z][A-Za-z'’-]*)|(?P<rest>\s+|.)", re.S)
MARKS = {".": "。", ",": "，", "?": "？", "!": "！", ";": "；", ":": "：", "(": "（", ")": "）"}
STOPS = [core.QuotaExhausted, core.AuthFailed, core.RateLimited, core.NetworkFailed, core.ModelUnavailable, core.RegionUnsupported]


def digest(text: str) -> int:
    return int(hashlib.sha256(text.encode()).hexdigest()[:12], 16)


def chinese(word: str) -> str:
    known = WORDS.get(word.lower())
    if known is not None:
        return known
    n = digest(word.lower())
    return "".join(CHARS[(n >> (6 * i)) % len(CHARS)] for i in range(1 + n % 2 + (len(word) > 6)))


def pseudo(text: str, rng: random.Random, terms: dict[str, str]) -> str:
    """像样的译文：公式、标记、数字照抄，词换成汉字。"""
    for source, target in sorted(terms.items(), key=lambda t: -len(t[0])):
        if source and rng.random() < 0.85:
            text = re.sub(rf"(?<![\w-]){re.escape(source)}(?![\w-])", target.replace("\\", ""), text, flags=re.I)
    out = []
    keep_words = rng.random() < 0.1
    for match in TOKEN.finditer(text):
        if match["keep"]:
            out.append(match["keep"])
        elif match["word"]:
            word = match["word"]
            out.append(word if keep_words and rng.random() < 0.3 or (word.isupper() and len(word) > 1) else chinese(word))
        else:
            rest = match["rest"]
            out.append("" if rest.isspace() else MARKS.get(rest, rest))
    return "".join(out)


def damage(text: str, rng: random.Random) -> str:
    """改坏一处。"""
    kind = rng.randrange(20)
    spans = [m for m in re.finditer(r"\$[^$]+\$", text)]
    if kind == 0 and spans:
        m = rng.choice(spans)
        return text[: m.start()] + m.group(0).replace("\\", "\\\\") + text[m.end():]
    if kind == 1 and spans:
        m = rng.choice(spans)
        inner = list(m.group(0))
        inner[rng.randrange(1, len(inner) - 1) if len(inner) > 2 else 0] = rng.choice("xyzαβ. ,")
        return text[: m.start()] + "".join(inner) + text[m.end():]
    if kind == 2:
        return text.replace("$", "", 1) if "$" in text else text + "$"
    if kind == 3:
        return re.sub(r"\[\d+[^\]]*\]|\{\{fn:[^}]+\}\}|⟦[FC]\d+⟧", "", text, count=1)
    if kind == 4:
        return text[: len(text) // 2]
    if kind == 5:
        at = rng.randrange(len(text) + 1)
        return text[:at] + rng.choice(["those", "привет", "かな", "ＡＢ", "\"引号\"", "'中文'", "\\$5", "$12.50", "；", "\u3000", "［8，14］", "<b>"]) + text[at:]
    if kind == 6:
        return text + "\n[[BREAK]]\n" + text[:20]
    if kind == 7:
        return text.replace("，", ", ").replace("。", "。。")
    if kind == 8:
        return re.sub(r"\d", "7", text, count=1)
    if kind == 9:
        return ""
    if kind == 10:
        return text.replace("不", "").replace("可能", "").replace("我们", "")
    if kind == 11:
        return "This is an entirely untranslated sentence left in the answer by mistake."
    if kind == 12:
        return text + text
    if kind == 13:
        return text[: max(1, len(text) // 8)]
    if kind == 14:
        return text + "\nWait — the heading above is actually wrong, let me rewrite it."
    if kind == 15:
        return text + "\n\n\n\n§ Heading → 标题"
    if kind == 16:
        return re.sub(r"[（(][^（）()]*[)）]", "", text)
    return text


class Fake:
    """`mood`：一次请求出毛病的概率。"""

    def __init__(self, seed: int, mood: float, stop: float, genre: str | None) -> None:
        self.seed, self.mood, self.stop, self.genre = seed, mood, stop, genre
        self.replies: dict[str, dict] = {}
        self.sent: list[str] = []
        self.kinds: Counter = Counter()

    def __call__(self, body: dict) -> dict:
        key = hashlib.sha256(json.dumps(body, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:24]
        self.sent.append(hashlib.sha256(json.dumps(body, ensure_ascii=False).encode()).hexdigest())
        rng = random.Random(f"{key}{self.seed}")
        if rng.random() < self.stop:
            if rng.random() < 0.05:
                self.replies[key] = {"rejected": 400, "message": "model API HTTP 400: 坏请求"}
                raise core.RequestRejected("model API HTTP 400: 坏请求", status_code=400)
            kind = rng.choice(STOPS)
            message = "停下了" * rng.randrange(1, 200)
            self.replies[key] = {"stop": kind.reason, "message": message}
            raise kind(message)
        response = self.answer(body, rng)
        self.replies[key] = {"response": json.loads(json.dumps(response))}
        return response

    def answer(self, body: dict, rng: random.Random) -> dict:
        usage = {"input_tokens": rng.randrange(9000), "output_tokens": rng.randrange(3000)}
        if rng.random() < 0.3:
            usage["cache_read_input_tokens"] = rng.randrange(3000)
        if rng.random() < 0.05:
            usage = rng.choice([None, {}, {"input_tokens": None}])
        out = {"content": [], "stop_reason": "end_turn", "usage": usage}
        if rng.random() < 0.02:
            del out["usage"]
        tool = (body.get("tool_choice") or {}).get("name")
        if tool:
            payload = json.loads(body["messages"][0]["content"])
            self.kinds[tool] += 1
            data = getattr(self, tool)(payload, rng)
            if rng.random() < self.mood * 0.1 and tool != "submit_reading":
                out["content"] = [{"type": "text", "text": "没有要改的。"}]
                return out
            if rng.random() < 0.05:
                data = {k: json.dumps(v, ensure_ascii=False) + rng.choice(["", "", "x"]) if isinstance(v, list) else v for k, v in data.items()}
            out["content"] = [{"type": "tool_use", "id": "t", "name": tool, "input": data}]
            return out
        first = body["messages"][0]["content"]
        if isinstance(first, str) and "下面是这一节的原稿：" in first:
            self.kinds["section" if len(body["messages"]) == 1 else "section retry"] += 1
            text = self.section(body, rng)
        else:
            payload = json.loads(first)
            self.kinds["retry" if "retry" in payload else "page"] += 1
            text = self.page(payload, rng)
        if rng.random() < self.mood * 0.15:
            text = text[: rng.randrange(len(text) + 1)]
            if rng.random() < 0.7:
                out["stop_reason"] = rng.choice(["max_tokens", "model_context_window_exceeded"])
        parts = [{"type": "text", "text": text}]
        if rng.random() < 0.3:
            parts.insert(0, {"type": "thinking", "thinking": "……", "signature": "x"})
        if rng.random() < 0.1 and len(text) > 4:
            parts[-1:] = [{"type": "text", "text": text[:4]}, {"type": "text", "text": text[4:]}]
        out["content"] = parts if rng.random() > 0.01 else None
        return out

    # ── 通读 ──
    def submit_reading(self, payload: dict, rng: random.Random) -> dict:
        terms = []
        for c in payload.get("candidates") or []:
            if rng.random() < 0.35:
                name = c["phrase"][:1].isupper()
                category = rng.choice(["keep", "name", "term"]) if name else rng.choice(["term", "term", "term", "keep"])
                term = {"source": c["phrase"], "target": "".join(chinese(w) for w in c["phrase"].split()) + rng.choice(["", "", "（说明）"]), "category": category}
                if rng.random() < 0.2:
                    term["chapters"] = [e["chapter"] for e in c["examples"]][:1] + rng.choice([[], ["没有这章"]])
                if rng.random() < 0.3:
                    term["note"] = "注" * rng.randrange(200)
                terms.append(term)
        if rng.random() < 0.2:
            terms += [{"source": "", "target": "x"}, "坏的", {"source": 5, "target": ["a"]}, {"target": "只有译法"}]
        headings = []
        for h in payload["headings"]:
            if rng.random() < 0.95:
                text = pseudo(h["text"], rng, {})
                headings.append({"id": h["id"], "translation": damage(text, rng) if rng.random() < self.mood * 0.5 else text})
        if rng.random() < 0.1:
            headings += [{"id": "没有这块", "translation": "x"}, {"id": None}, 7, {"id": h["id"] if payload["headings"] else "", "translation": "  "}]
        rng.random() < 0.2 and rng.shuffle(headings)
        genre = self.genre or rng.choice(core_genres())
        data = {
            "genre": genre, "domain": rng.choice(["物理", "", "人类学"]),
            "name_policy": rng.choice(["keep", "transliterate"]), "style": "用“我们”。" * rng.randrange(1, 200), "terms": terms, "headings": headings,
            "book_title": rng.choice(["", "《书名》", " 闯入者 ", "书"]),
        }
        if rng.random() < 0.05:
            for key in rng.sample(list(data), 3):
                data[key] = rng.choice([None, "", 0])
        return data

    # ── 逐页 ──
    def page(self, payload: dict, rng: random.Random) -> str:
        context = payload.get("context") or {}
        terms = {t["source"]: t["target"] for name in ("terms", "keep", "names") for t in context.get(name) or []}
        for a in context.get("abbreviations") or []:
            if a["first_use"] and rng.random() < 0.8:
                terms[a["abbr"]] = f"全称（{a['abbr']}）"
        for t in context.get("names") or []:
            if t["first_use"] and rng.random() < 0.8:
                terms[t["source"]] = f"{t['target']}（{t['source']}）"
        texts = {b["id"]: b["text"] for b in payload["blocks"]}
        out = []
        if rng.random() < 0.1:
            out.append("好的，译文如下：")
        for key in payload["required_ids"]:
            if rng.random() < self.mood * 0.12:
                continue
            text = pseudo(texts[key], rng, terms)
            if rng.random() < self.mood * 0.4:
                text = damage(text, rng)
            out.append(f"@@ {key}\n{text}")
            if rng.random() < self.mood * 0.03:
                out.append(f"@@ {key} @@\n{pseudo(texts[key], rng, terms)}")
        if rng.random() < 0.1:
            out.append(f"@@ {rng.choice(list(texts) + ['多出来的'])}\n多出来的译文")
        words = [(key, w) for key in payload["required_ids"] for w in re.findall(r"[A-Za-z][A-Za-z-]{4,}(?: [a-z]{4,})?", texts[key])]
        if words and rng.random() < 0.7:
            rows = []
            for key, w in rng.sample(words, min(len(words), 6)):
                target = "".join(chinese(p) for p in w.split()) + rng.choice(["", "", "", "（OCR）", "甲"])
                rows.append(" | ".join([w, rng.choice([target, target, target, w]), key] + rng.choice([[], [], ["保留"]])))
            rows += rng.choice([[], ["坏行"], ["| a | b |"], ["|x|y|z|"]])
            out.append("@@ 术语\n" + "\n".join(rows))
        if terms and rng.random() < 0.3:
            source = rng.choice(list(terms))
            rows = [f"{key} | {source} | 别的译法 | 意思不同 | 真的" for key in payload["required_ids"] if source.lower() in texts[key].lower()][:3]
            out.append("@@ 例外\n" + "\n".join(rows or ["没有 | 例外"]))
        if rng.random() < 0.3:
            out.append("@@ 备注\n拿不准的地方")
        text = "\n\n".join(out)
        return f"```text\n{text}\n```" if rng.random() < 0.05 else text

    # ── 按节 ──
    def section(self, body: dict, rng: random.Random) -> str:
        first = body["messages"][0]["content"]
        manuscript = first.split("下面是这一节的原稿：\n\n", 1)[1]
        terms = dict(re.findall(r"^- ([^\n→：]+?) → ([^（\n]+)", first, re.M))
        paragraphs = re.findall(r"^¶(\d+)(?:（(?:标题|脚注|图注)）)? (.*?)(?=^¶\d+|^§ |\Z)", manuscript, re.M | re.S)
        again = None
        if len(body["messages"]) > 1:
            again = set(re.findall(r"^¶(\d+)：", body["messages"][-1]["content"], re.M))
        out, words = [], []
        for number, text in paragraphs:
            if again is not None and number not in again or rng.random() < self.mood * 0.05:
                continue
            done = pseudo(text.strip(), rng, terms)
            words += re.findall(r"[A-Z][A-Za-z]{2,}(?: [A-Z][a-z]{2,})?|[a-z]{6,}", text)
            if rng.random() < self.mood * 0.4:
                done = damage(done, rng)
            out.append(f"¶{number}{rng.choice([' ', '', '（标题）', chr(9)])}{done}")
            if rng.random() < self.mood * 0.05:
                out.append(f"¶{number} {done}")
        if words and rng.random() < 0.7:
            rows = [f"{w} | {rng.choice([''.join(chinese(p) for p in w.split()), '甲乙', w, '译名（原文）'])}" for w in rng.sample(words, min(6, len(words)))]
            out.append("@@ 新词：\n" + "\n".join(rows))
        if rng.random() < 0.5:
            out.append("@@ 拿不准\n" + "\n".join(f"{rng.choice(['¶', '- ¶', ''])}{rng.randrange(1, 12)}{rng.choice([' ', '：', '，'])}{rng.choice(['原文不清楚', ''])}" for _ in range(3)))
        if rng.random() < 0.7:
            out.append("@@ 梗概：讲了\n田野" + "很长" * rng.randrange(150))
        return "\n\n".join(out)

    # ── 审校、编辑 ──
    def submit_review(self, payload: dict, rng: random.Random) -> dict:
        tickets = []
        for block in payload["blocks"]:
            for _ in range(rng.choice([0, 0, 1, 1, 2, 4])):
                source, text = block["source"], block["translation"]
                a, b = rng.randrange(len(source)), rng.randrange(len(text))
                old = text[b : b + rng.randrange(1, 14)]
                fix = rng.choice([old, chinese(old), old[:-1], old + text[b + len(old):][: rng.randrange(20)], text[max(0, b - 9):b] + chinese(old), old + "。", "其实" + old, "改法", ""])
                ticket = {
                    "block_id": block["id"], "category": rng.choice(["mistranslation", "omission", "number_term", "fluency", "tone"]),
                    "source_quote": source[a : a + rng.randrange(3, 30)], "translation_quote": old, "reason": "理由" * rng.randrange(90),
                    "must_fix": rng.random() < 0.9, "fix": fix,
                }
                names = re.findall(r"\b[A-Z][a-z]{3,}\b", source)
                if names and rng.random() < 0.3:
                    ticket.update(source_quote=rng.choice(names), fix="改名")
                if rng.random() < 0.08:
                    key = rng.choice(list(ticket))
                    rng.random() < 0.5 and ticket.pop(key) or ticket.update({key: rng.choice([None, "", "没有的", 3])})
                tickets.append(ticket)
        return {"issues": tickets + rng.choice([[], [], ["坏的", None]])}

    def submit_rewrite(self, payload: dict, rng: random.Random) -> dict:
        edits = []
        for block in payload["blocks"]:
            for _ in range(rng.choice([0, 1, 1, 2])):
                text = block["translation"]
                at = rng.randrange(len(text) + 1)
                new = text[:at] + rng.choice(["说道", "其实", "大概", "", "改" * 30, "[[BREAK]]", "，"]) + text[at + rng.randrange(4):]
                edits.append({"block_id": block["id"], "category": rng.choice(["fluency", "meaning", "x"]), "translation": rng.choice([new, new, new, damage(text, rng), None]), "changes": "改了" * rng.randrange(100)})
        return {"blocks": edits}


def core_genres() -> list[str]:
    return ["science_paper", "textbook", "technical_manual", "humanities", "popular_book", "other", "humanities", "popular_book"]


# ── 书 ──────────────────────────────────────────────────────────────────────


def books(data: Path):
    """真实任务的分页译文记录 → agent 的页，和正式流程一样换算。"""
    from retainpdf_translation_agent_engine.agent_flow import build_agent_pages

    for job in sorted(data.iterdir()):
        document = job / "ocr" / "normalized" / "document.v1.json"
        files = sorted((job / "translated").glob("page-*.json"))
        if not document.exists() or not files:
            continue
        try:
            payloads = {int(f.stem.split("-")[1]) - 1: json.loads(f.read_text(encoding="utf-8")) for f in files}
            payloads = {k: v if isinstance(v, list) else v.get("items") or [] for k, v in payloads.items()}
            pages, _ = build_agent_pages(payloads, json.loads(document.read_text(encoding="utf-8")), document_title=job.name)
        except Exception as error:
            print(f"跳过 {job.name}：{type(error).__name__}: {error}")
            continue
        if any(page.to_translate() for page in pages):
            yield job.name, pages


def mutate(pages: list[PageInput], rng: random.Random) -> list[PageInput]:
    """取一段页，随手改几处原文。"""
    size = rng.choice([1, 2, 3, 5, 8, 14])
    start = rng.randrange(max(1, len(pages) - size + 1))
    out = []
    for page in pages[start : start + size]:
        blocks = [BlockInput(**asdict(b)) for b in page.blocks]
        for block in blocks:
            roll = rng.random()
            if roll < 0.02:
                block.text = rng.choice(["CHAPTER TWO", "Part 3", "BOOK IV", "Chapter forty-two", "“CATCH,” HE CALLED OUT LOUDLY. I was there and saw nothing at all."])
            elif roll < 0.04:
                block.text += rng.choice([" It costs $12.59 to $17 now.", " The \"foot in the door\" idea (FITD) and Hartree–Fock may not work.", " `a $x$ b`", " $$ E = mc^{2}. $$", " [1, 2]", " {{fn:7}}", " Optical Character Recognition (OCR) is used."])
            elif roll < 0.05:
                words = block.text.split()
                rng.shuffle(words)
                block.text = " ".join(words)
            elif roll < 0.06 and block.translate:
                block.fixed_translation = pseudo(block.text, rng, {})
        out.append(PageInput(page_label=page.page_label, blocks=blocks, section_path=page.section_path, document=page.document, chapter=page.chapter))
    return out


# ── 跑和比 ──────────────────────────────────────────────────────────────────


def run_python(case: dict, fake: Fake) -> dict:
    agent = core.TranslationAgent(
        model=case["model"], models={"reviewer": case["reviewer"]} if case["reviewer"] else None, transport=fake,
        cache_dir=Path(case["cache_dir"]), effort=case["effort"] or None, instructions=case["instructions"],
    )
    run = DocumentRun(
        agent, Path(case["state_dir"]), glossary=glossary_from_entries(case["glossary"], book_note=case["book_note"]), read_first=True,
        review=True, structure=case["structure"],
    )
    done = []

    def on_page(index, page, results):
        done.append([index, page.page_label, [r.to_dict() for r in results.values()], len(agent.calls), agent.usage.requests])

    pages = [PageInput(**{**p, "blocks": [BlockInput(**b) for b in p["blocks"]]}) for p in case["pages"]]
    try:
        got = run.run(pages, on_page=on_page)
        outcome = {"stop": got.stop_reason, "message": got.stop_message, "glossary": got.glossary.to_dict(), "pages_done": got.pages_done, "pages_total": got.pages_total}
    except Exception as error:
        if type(error).__name__ in ("AssertionError", "NameError"):
            raise
        outcome = {"error": type(error).__name__, "message": str(error), "trace": traceback.format_exc()[-600:]}
    usage = agent.usage
    return {"outcome": outcome, "pages": done, "usage": [usage.requests, usage.cached, usage.input_tokens, usage.output_tokens], "sent": fake.sent}


def files(root: Path) -> dict[str, str]:
    out = {}
    for path in sorted(root.rglob("*")) if root.exists() else []:
        if path.is_file():
            text = path.read_text(encoding="utf-8")
            text = re.sub(r'"ts": [\d.]+', '"ts": 0', text)
            out[str(path.relative_to(root))] = re.sub(r'"latency_ms": \d+', '"latency_ms": 0', text)
    return out


def difference(a, b, where="") -> str:
    """第一处不一样在哪。"""
    if type(a) is not type(b):
        return f"{where}: {a!r:.200} / {b!r:.200}"
    if isinstance(a, dict):
        if list(a) != list(b):
            return f"{where}: 键 {[k for k in a if k not in b]} / {[k for k in b if k not in a]}"
        pairs = [(k, a[k], b[k]) for k in a]
    elif isinstance(a, list):
        if len(a) != len(b):
            return f"{where}: 长度 {len(a)} / {len(b)}"
        pairs = [(i, x, y) for i, (x, y) in enumerate(zip(a, b))]
    else:
        if a == b:
            return ""
        if isinstance(a, str):
            at = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
            return f"{where}@{at}: …{a[max(0, at - 60):at + 100]!r} / …{b[max(0, at - 60):at + 100]!r}"
        return f"{where}: {a!r} / {b!r}"
    return next((d for k, x, y in pairs if (d := difference(x, y, f"{where}/{k}"))), "")


class Pair:
    """一个用例的两边。"""

    def __init__(self, name: str, work: Path, case: dict, fake: Fake) -> None:
        self.name, self.dir, self.case, self.fake = name, work / name, case, fake

    def side(self, side: str) -> dict:
        return {**self.case, "state_dir": str(self.dir / side / "state"), "cache_dir": str(self.dir / side / "cache")}

    def python(self) -> Path:
        self.expected = run_python(self.side("py"), self.fake)
        path = self.dir / "case.json"
        path.write_text(json.dumps({**self.side("rs"), "replies": self.fake.replies}, ensure_ascii=False), encoding="utf-8")
        return path

    def check(self) -> str:
        got = json.loads((self.dir / "case.json.out").read_text(encoding="utf-8"))
        expected = json.loads(json.dumps(self.expected))
        expected["outcome"].pop("trace", None)
        return difference(expected, got) or difference(files(self.dir / "py"), files(self.dir / "rs"))


def replay(binary: Path, paths: list[Path], jobs: int) -> None:
    chunks = [paths[i::jobs] for i in range(jobs)]
    running = [subprocess.Popen([binary], stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, text=True) for _ in chunks]
    for process, chunk in zip(running, chunks):
        process.stdin.write("".join(f"{p}\n" for p in chunk))
        process.stdin.close()
    for process in running:
        if process.wait():
            print("replay 崩了", process.returncode)


GLOSSARY = [
    {"source": "electron", "target": "电子", "note": "", "level": "canonical"}, {"source": "Hartree-Fock", "target": "哈特里-福克", "level": ""},
    {"source": "token", "target": "", "level": "preserve"}, {"source": "energy", "target": "能", "note": "符号表", "level": ""},
    {"source": "social", "target": "社会的", "level": ""}, {"source": "data", "target": "数据集", "note": "用户说", "level": "canonical"},
]


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, required=True)
    parser.add_argument("--work", type=Path, required=True)
    parser.add_argument("--binary", type=Path, default=ROOT / "target/release/examples/translation_replay")
    parser.add_argument("--rounds", type=int, default=100)
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--jobs", type=int, default=4)
    parser.add_argument("--whole", action="store_true", help="整本书不改原文，一本一遍")
    args = parser.parse_args()
    saved = args.work / "shelf.pickle"  # 换算一遍要半分钟，存下来下次直接用
    if not saved.exists():
        args.work.mkdir(parents=True, exist_ok=True)
        saved.write_bytes(pickle.dumps(list(books(args.data))))
    shelf = pickle.loads(saved.read_bytes())
    print(f"{len(shelf)} 本书，{sum(len(p) for _, p in shelf)} 页")
    kinds, outcomes, bad = Counter(), Counter(), 0
    rounds = list(range(len(shelf) if args.whole else args.rounds))
    for batch in [rounds[i : i + 24] for i in range(0, len(rounds), 24)]:
        pairs = []
        for number in batch:
            rng = random.Random(f"{args.seed}/{number}")
            name, pages = shelf[number] if args.whole else rng.choice(shelf)
            pages = pages if args.whole else mutate(pages, rng)
            case = {
                "model": rng.choice(["claude-haiku-5-5", "m"]), "reviewer": rng.choice(["", "", "r"]), "effort": rng.choice(["", "low"]),
                "instructions": rng.choice(["", "", " 用台湾用语 "]), "structure": rng.choice(["page", "section"]),
                "glossary": rng.sample(GLOSSARY, rng.randrange(len(GLOSSARY) + 1)), "book_note": rng.choice(["", "符号表"]), "pages": [asdict(p) for p in pages],
            }
            fake = Fake(number, rng.choice([0.1, 0.5, 1, 1]), rng.choice([0, 0, 0.05, 0.2]), rng.choice([None, None, "humanities"]))
            pair = Pair(f"{args.seed}-{number}-{name}", args.work, case, fake)
            shutil.rmtree(pair.dir, ignore_errors=True)
            pair.dir.mkdir(parents=True)
            pairs.append(pair)
        while pairs:
            replay(args.binary, [pair.python() for pair in pairs], args.jobs)
            again = []
            for pair in pairs:
                kinds.update(pair.fake.kinds)
                outcome = pair.expected["outcome"]
                outcomes[outcome.get("error") or outcome["stop"] or "done"] += 1
                if outcome.get("error") and outcome["error"] not in ("RequestRejected",):
                    print(pair.name, "Python 出错", outcome["error"], outcome["message"][:200], outcome["trace"][-300:])
                found = pair.check()
                if found:
                    bad += 1
                    print("不一样", pair.name, found[:1500])
                elif outcome.get("stop") or outcome.get("error"):
                    # 断点互换：Python 接 Rust 的，Rust 接 Python 的
                    (pair.dir / "py").rename(pair.dir / "x")
                    (pair.dir / "rs").rename(pair.dir / "py")
                    (pair.dir / "x").rename(pair.dir / "rs")
                    pair.fake = Fake(pair.fake.seed + 1000, pair.fake.mood, pair.fake.stop / 2, pair.fake.genre)
                    again.append(pair)
                    continue
                if not found:
                    shutil.rmtree(pair.dir, ignore_errors=True)
            pairs = again
        print(f"{batch[-1] + 1}/{len(rounds)} 不一样 {bad}", flush=True)
    print("请求", dict(kinds), "结局", dict(outcomes), "不一样", bad)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
