"""把 Python 版普通翻译碰上各种坏回答时怎么走录下来，写成 `tests/flows.jsonl`，`tests/flows.rs` 照着放给 Rust 版看。不发真请求。

    PYTHONPATH=<backend 下 base、math、pipeline、translation、translation-classic 的绝对路径> python tools/record_flows.py [--only 名字里的字] [--show]

一行一本小书：几段原文、每段依次收到的回答（`tape`）、Python 版问了什么（`asked`）、最后每块什么样（`items`）。
录完再 `UPDATE_FLOWS=1 cargo test -p retainpdf-translation-classic --test flows`，换成 Rust 版的答案；两份的差别只该有这几处有意不同的：
一块怎么问都不行时整本不停、只算这一块没翻成；公式占位符丢了能换带标签的写法再问，带标签的译文收得下（Python 版前一处必出错、后一处必不收）；
换个问法、逐句翻才翻成的，术语和公式的占位符也还原（Python 版会把 `<t1-513/>` 留在译文里，有公式的块逐句翻必不收）；几块并着问的提示词、
串到别的块的译文不收、列表项补回圆点（2026-12-28 只改了 Rust 版）；诊断里命中的术语条数。Python 版删掉以后这个脚本一起删。
"""
from __future__ import annotations

import collections
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler
from http.server import ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import compare  # noqa: E402

HERE = Path(__file__).resolve().parents[1]

APPLE = "The apple tree grows slowly in cold regions and rarely bears fruit before its tenth year of life."
PEAR = "The pear tree prefers a warm valley and needs careful pruning at the end of every single winter."
PLUM = "The plum tree tolerates poor soil and will flower early whenever the spring turns out to be mild."
OLIVE = "The olive tree survives long droughts, because the olive root reaches water far below the dry surface."
SHORT = "The apple tree grows slowly in cold regions near the northern mountain lakes."
SENTENCES = f"{APPLE} Every apple picked before the first frost keeps its taste for months. Farmers sort the apple harvest by hand."
MATH = "The apple mass $m_1$ exceeds the apple weight $m_2$ when the orchard is watered twice a week during summer."
CITED = " ".join(
    f"In study {n} the apple harvest was measured again under a very different climate and soil, and the result was confirmed [{n}]." for n in range(11, 19)
)
SEGMENTS = "The apple energy $E_1$ is defined as the sum of $E_2$ and $E_3$, where the apple constant $k$ is the ratio (abbreviated as AC) of both."
HEAVY = " ".join(f"The apple state $s_{{{n}}}$ depends on the apple rate $r_{{{n}}}$ and on time." for n in range(14))
TAGS = " ".join(f"The apple yield of the {name} valley was estimated from the value $y_{{{n}}}$ after the harvest." for n, name in enumerate(["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"]))
LONG = " ".join(f"In year {n} the apple harvest of the northern valley was larger than the one before it, which surprised the growers a lot." for n in range(1900, 1940))
HALVES = ["The apple tree grows slowly in cold regions because the roots of the apple cannot reach the water that is stored in", "the deeper layers of the soil, and the apple therefore rarely bears fruit before its tenth year of life."]
GARBLED = "The apple AApple grows AApple slowly ASMALL in cold regions SMALL SMALL and rarely bears fruit before its tenth year of life, as every apple farmer knows well enough."
GARBLED_ON = {"RETAIN_TRANSLATION_GARBLED_RECONSTRUCTION": "1"}
ENDLESS = " ".join(f"apple number {n} of the crate weighs more than expected" for n in range(90))


def batch_of(user):
    """并在一起问的几块：（块号，原文）"""
    if items := re.findall(r"原文 (p\d+-b\d+):\n(.*?)(?=\n\n原文 p|\Z)", user, re.S):
        return items
    start = user.find('{"')
    items = json.JSONDecoder().raw_decode(user[start:])[0].get("items", []) if start >= 0 and '"item_id"' in user else []
    return [(item["item_id"], item["source_text"]) for item in items]


TAGS_DONE = {"text": "<<<ITEM item_id=p001-b000>>>\n" + "".join(f"第 {n} 个山谷的苹果产量由 @@P{n}@@ 估出。" for n in range(1, 9)) + "\n<<<END>>>"}
TAGGED = {"text": "<<<ITEM item_id=p001-b000>>>\n苹果质量 @@P1@@ 大于苹果重量 @@P2@@，那时果园一周浇两次水。\n<<<END>>>"}


def said(text):
    return 200, text, "stop", None


def structured(kind, user):
    """译前准备、领域判断、修补这几种问法：要的是各自的 JSON。"""
    try:
        asked = json.loads(user)
    except ValueError:
        return None
    if "segments" in asked and "segment_count" not in asked:
        words = [(w, zh) for w, zh in (("apple", "苹果"), ("pear", "梨"), ("plum", "李子"), ("olive", "橄榄")) if w in user]
        return {"terms": [{"source": f"{w} tree", "target": f"{zh}树", "kind": "domain_term"} for w, zh in words if f"{w} tree" in user]}
    if "baseline_rules" in asked:
        return {"register": "书面语", "audience": "果农", "rules": [{"category": "terminology", "rule": "树名统一。", "example": "苹果树"}],
                "do_not_translate": ["DFT"], "notes": "数字照抄。"}
    if "terms" in asked:
        return {"terms": [{"source": term["source"], "category": "technical", "target": f"{term['target']}木", "annotate": True} for term in asked["terms"]]}
    good = compare.translate(asked.get("source_text", ""), compare.random.Random(0))
    if "formula_hints" in asked:
        return {"translated_text": {"english": user, "hollow": ""}.get(kind, good)}
    if "current_translation" in asked:
        text = {"english": asked["source_text"], "hollow": "", "stranger": good + "<f9-zzz/>"}.get(kind, good)
        return {"repaired_text": text, "applied_issue_kinds": [issue["kind"] for issue in asked["issues"]], "confidence": 0.9, "notes": "补上了"}
    return None


def answer(kind, messages):
    """（状态码，回答，停下的原因，错误）"""
    if isinstance(kind, tuple):
        return kind
    if kind in ERRORS:
        status, error = ERRORS[kind]
        return status, "", "stop", error
    system, user = messages[0]["content"], messages[-1]["content"]
    if kind in ("good", "english", "hollow", "stranger") and (reply := structured(kind, user)) is not None:
        return 200, json.dumps(reply, ensure_ascii=False), "stop", None
    source = compare.source_of(user)
    dice = compare.random.Random(0)
    good = compare.translate(source, dice)
    if "segment_id" in system:
        segments = [[s["segment_id"], compare.translate(s["source_text"], dice)] for s in json.loads(user)["segments"]]
        if kind == "missing":
            segments.pop()
        elif kind == "doubled":
            segments.append(segments[0])
        elif kind == "hollow":
            segments[0][1] = ""
        elif kind == "leaky":
            segments[0][1] += "<f1-abc/>"
        if kind == "chat" or (kind == "json" and "<<<SEG" in system):
            return 200, "段落翻译如下", "stop", None
        if "<<<SEG" in system:
            return 200, "\n".join(f"<<<SEG id={i}>>>\n{t}\n<<<END>>>" for i, t in segments), "stop", None
        return 200, json.dumps({"segments": [{"segment_id": i, "translated_text": t} for i, t in segments]}, ensure_ascii=False), "stop", None
    if items := batch_of(user):
        blocks = [[i, compare.translate(t, dice)] for i, t in items]
        if kind == "missing":
            blocks.pop()
        elif kind == "doubled":
            blocks.append(blocks[0])
        elif kind == "foreign":
            blocks.append(["p999-b999", "多出来的"])
        elif kind == "hollow":
            blocks[0][1] = ""
        elif kind == "same":
            blocks[-1][1] = items[-1][1]
        elif kind == "swapped":
            blocks[0][1], blocks[-1][1] = "使用 set_apple_mode 命令。", blocks[0][1]
        elif kind == "json":
            return 200, json.dumps({"translations": [{"item_id": i, "translated_text": t} for i, t in blocks]}, ensure_ascii=False), "stop", None
        elif kind == "chat":
            return 200, "译文如下", "stop", None
        text = "\n".join(f"<<<ITEM item_id={i}>>>\n{t}\n<<<END>>>" for i, t in blocks)
        if kind == "badend":
            text = text.replace("<<<END>>>", "<<<END>>")
        return 200, text[: len(text) * 2 // 3] if kind == "cut" else text, "length" if kind == "cut" else "stop", None
    half = len(source) // 2
    text = {
        "good": good, "empty": "", "same": source, "chat": "好的",
        "english": good + " the remaining sentences of this paragraph were left in English by the model without any reason at all",
        "dollar": good + " $x_1", "lost": re.sub(r"<[ft]\d+-\w{3}/>|\$[^$]+\$|@@P\d+@@", "", good, count=1),
        "twice": re.sub(r"(<[ft]\d+-\w{3}/>|@@P\d+@@)", r"\1 \1", good, count=1), "stranger": good + "<f9-zzz/>",
        "wrapped": json.dumps({"translated_text": good}, ensure_ascii=False), "fenced": "```json\n" + json.dumps({"answer": good}, ensure_ascii=False) + "\n```",
        "broken": '{"translated_text": "' + good[:12], "rethink": good + "\n\n等等，更正一下：\n\n" + good,
        "half": compare.translate(source[:half], dice), "tenth": compare.translate(source[: half // 4], dice),
        "cut": good[: len(good) // 2], "tagged": f"<<<ITEM item_id=x>>>\n{good}\n<<<END>>>",
    }.get(kind, good)
    return 200, text, "length" if kind == "cut" else "stop", None


ERRORS = {
    "502": (502, {"message": "bad gateway"}),
    "400": (400, {"message": "bad things"}),
    "review": (400, {"code": "data_inspection_failed", "message": "Input data may contain inappropriate content."}),
    "long": (400, {"message": "maximum context length is 8192 tokens", "code": "context_length_exceeded"}),
}


def book(name, paragraphs, replies, **options):
    """`replies` 是那一段（用原文里的 apple、pear 认）依次收到哪种回答，最后一种一直重复；没写的都答得好好的。"""
    return {"name": name, "paragraphs": [paragraphs] if isinstance(paragraphs, str) else paragraphs, "replies": replies,
            "math_mode": "direct_typst", "batch_size": 1, "glossary": [], "mode": "fast", "preparation": "off", "env": {}, "is_paged": False, **options}


# 引用编号认得出漏了后半段的长段
FIRST, LATER, THIRD = [
    "The first apple methods were slow and needed a large amount of material for every single run [1-3]. " * 5,
    "Later work removed that limit with a small flow cell and a much shorter reaction time [6,7]. " * 3,
    "A second group reached the same result with a simple lamp and no special equipment at all [8]. " * 3,
]
LEFT = "最早的方法很慢，每次实验都要用掉大量昂贵的原料，还常常失败[1-3]。" * 8
WHOLE = LEFT + "后来的工作用小型流动池去掉了这个限制，反应时间也短得多[6,7]。" * 3 + "另一个小组只用一盏灯就得到了同样的结果[8]。" * 3
KEPT = [{"source": word, "target": word, "level": "preserve"} for word in ("fruit", "frost")]
HELD = {"math_mode": "placeholder"}
BATCH = {"batch_size": 8}
FOUR = [APPLE, PEAR, PLUM, OLIVE]
BOOKS = [
    # 公式由模型自己写的块
    *(book(f"direct {kind} then good", SENTENCES, {"apple": [kind, "good"]})
      for kind in ["empty", "english", "dollar", "broken", "same", "wrapped", "fenced", "rethink", "chat", "502", "tagged", "cut"]),
    *(book(f"direct always {kind}", [SENTENCES, PEAR], {"apple": [kind]})
      for kind in ["empty", "english", "dollar", "broken", "same", "502", "400", "review", "long", "cut", "chat"]),
    book("direct dollar then repaired", MATH, {"apple": ["dollar", "good"]}),
    book("direct dollar then bad repair", MATH, {"apple": ["dollar", "empty", "dollar", "dollar", "good"]}),
    book("direct dollar till raw", MATH, {"apple": ["dollar", "dollar", "dollar", "dollar", "good"]}),
    book("direct short stays empty", [SHORT, "The apple tree grows.", PEAR], {"apple": ["empty"]}),
    book("direct short empty then answered", SHORT, {"apple": ["empty", "empty", "empty", "good"]}),
    book("direct sentences partly", SENTENCES, {"apple": ["empty", "empty", "empty", "good", "empty", "empty", "good"]}),
    book("direct lost tail then good", CITED, {"apple": ["tenth", "good"]}),
    book("direct lost tail twice", [CITED, PEAR], {"apple": ["tenth", "tenth"]}),
    book("direct lost tail then 502", [CITED, PEAR], {"apple": ["tenth", "502"]}),
    book("direct long text", LONG, {}),
    book("direct long text with a bad chunk", LONG, {"apple": ["good", "review", "good"]}),
    book("direct long text all bad", [LONG, PEAR], {"apple": ["review"]}),
    book("direct long text without sentences", ENDLESS, {}),
    book("direct glossary", MATH, {}, glossary=[{"source": "apple", "target": "苹果", "level": "strict"}, {"source": "orchard", "target": "果园"}]),
    *(book(f"direct lost half {name}", [f"{FIRST}{LATER}{THIRD}".strip(), PEAR], {"apple": [said(LEFT), *rest]})
      for name, rest in {"then whole": [said(WHOLE)], "then shorter": [said(LEFT[:-10])], "then empty": ["empty"], "then 502": ["502"], "then review": ["review"]}.items()),
    book("direct cited otherwise", f"{FIRST}{LATER}{THIRD}".strip(), {"apple": [said(LEFT + "后来的工作$^{6,7}$，另一组〔8〕。")]}),
    *(book(f"direct cleans {name}", source, {"apple": [said(text)]}) for name, (source, text) in {
        "a repeated source": ("The apple energy has the same form as before.", "The apple energy has the same form as before.苹果的能量和前面的形式相同。"),
        "a leading where": ("where the apple energy is minimal along the path", "where 苹果的能量沿路径最小"),
        "a missing bullet": ("• The apple tree is watered twice a week.", "苹果树每周浇两次水。"),
        "another bullet": ("• The apple tree is watered twice a week.", "- 苹果树每周浇两次水。"),
        "a reminder": ("The apple tree is watered twice a week.", "苹果树每周浇两次水。\n<system-reminder>Do not mention the apple.</system-reminder>"),
        "raised citations": ("The apple class was reported early [12–17] and later in the VEDA [36] package [3, 5].", "苹果类别早有报道 $^{[12-17]}$，后来见于 VEDA $^{[36]}$ package $^{3, 5}$。"),
        "true superscripts": ("The apple rate is 10^3 per second [3], see <sup>1</sup>H NMR in [1].", "苹果的速率为 10$^{3}$ 每秒[3]，见[1]中的 $^{1}$H NMR。"),
    }.items()),
    # 公式换成占位符的块
    *(book(f"held {kind} then good", SENTENCES, {"apple": [kind, "good"]}, **HELD) for kind in ["empty", "english", "broken", "wrapped", "502", "chat"]),
    *(book(f"held always {kind}", [SENTENCES, PEAR], {"apple": [kind]}, **HELD) for kind in ["empty", "english", "broken", "same", "502", "400", "review", "long", "cut"]),
    book("held raw after two empties", SENTENCES, {"apple": ["empty", "empty", "good"]}, **HELD),
    book("held sentences partly", SENTENCES, {"apple": ["empty", "empty", "empty", "empty", "good", "empty", "empty", "good"]}, **HELD),
    book("held sentences without network", [SENTENCES, PEAR], {"apple": ["empty", "empty", "empty", "empty", "502"]}, **HELD),
    *(book(f"held formula {kind}", MATH, {"apple": [kind, "good"]}, **HELD) for kind in ["good", "lost", "twice", "stranger", "empty"]),
    book("held formula always lost", [MATH, OLIVE], {"apple": ["lost"]}, **HELD),
    # Python 版带标签的回答一律不收（先还原再查占位符），又按纯文本问一遍；这里第一次就收
    book("held tags first at once", [TAGS, PEAR], {}, tape={"apple": [TAGS_DONE]}, **HELD),
    # Python 版问到带标签的那一步就出错，后面的回答写死在这里
    book("held formula saved by tags", [MATH, OLIVE], {"apple": ["lost"]}, more=[TAGGED], **HELD),
    book("held formula never comes back", [MATH, OLIVE], {"apple": ["lost"]}, more=[{"text": TAGGED["text"].replace("@@P2@@", "")}, {"text": "占位符都丢了的译文。"}], **HELD),
    book("held formula tags without network", [MATH, OLIVE], {"apple": ["lost"]}, more=[{"error": {"message": "bad gateway"}, "status": 502}], **HELD),
    book("held strict term", APPLE, {}, glossary=[{"source": "apple tree", "target": "苹果树", "level": "strict"}, {"source": "fruit", "target": "fruit", "level": "preserve"}], **HELD),
    book("held raw keeps the term", SENTENCES, {"apple": [*["empty"] * 3, "good"]}, glossary=KEPT, **HELD),
    book("held sentence asked twice keeps the term", SENTENCES, {"apple": [*["empty"] * 5, "good"]}, glossary=KEPT, **HELD),
    book("held sentence left in English keeps the formula", [f"{MATH} {SENTENCES}", PEAR], {"apple": ["empty"]},
         tape={"apple": [*[{"text": ""}] * 8, {"text": "这一句译好了，说的是苹果的收成和保存。"}]}, **HELD),
    book("direct raw keeps the term", SENTENCES, {"apple": ["empty", "empty", "good"]}, glossary=KEPT),
    book("direct sentence asked twice keeps the term", SENTENCES, {"apple": [*["empty"] * 4, "good"]}, glossary=KEPT),
    *(book(f"held segments {kind}", SEGMENTS, {"apple": [kind, "good"]}, **HELD) for kind in ["good", "json", "missing", "doubled", "hollow", "leaky", "502"]),
    *(book(f"held segments always {kind}", [SEGMENTS, PEAR], {"apple": [kind]}, **HELD) for kind in ["chat", "hollow", "502", "review"]),
    book("held heavy formulas", HEAVY, {}, **HELD),
    book("held heavy formulas with a bad chunk", [HEAVY, PEAR], {"apple": ["good", "empty"]}, **HELD),
    *(book(f"held tags first {kind}", [TAGS, PEAR], {"apple": [kind, "good"]}, **HELD) for kind in ["good", "chat", "502", "review"]),
    book("held tags first always bad", [TAGS, PEAR], {"apple": ["chat"]}, **HELD),
    # 几块并在一起问
    *(book(f"batch {kind}", FOUR, {"apple+pear+plum+olive": [kind]}, **BATCH)
      for kind in ["good", "missing", "doubled", "foreign", "hollow", "same", "swapped", "json", "chat", "badend", "cut", "502", "long", "review"]),
    book("batch missing one that never comes", FOUR, {"apple+pear+plum+olive": ["missing"], "olive": ["empty"]}, **BATCH),
    book("batch held", FOUR, {"apple+pear+plum+olive": ["missing"], "olive": ["english"]}, **BATCH, **HELD),
    book("one of two never comes", [APPLE, PEAR], {"pear": ["502"]}),
    # 跨页接着的一句
    *(book(f"continued {kind}", HALVES, {"apple": [kind, "good"]}, is_paged=True) for kind in ["good", "empty", "same", "broken", "wrapped", "review"]),
    *(book(f"continued always {kind}", [*HALVES, PEAR], {"apple": [kind]}, is_paged=True) for kind in ["empty", "english", "dollar", "broken", "same", "502"]),
    *(book(f"continued held always {kind}", [*HALVES, PEAR], {"apple": [kind]}, is_paged=True, **HELD) for kind in ["empty", "english", "broken", "lost", "502"]),
    # 收尾修补
    book("repaired at the end", [SENTENCES, PEAR], {"apple": ["same", "same", "same", "good"]}),
    book("repaired by the last question", [SENTENCES, PEAR], {"apple": ["same", "same", "same", "same", "good"]}),
    *(book(f"repair answers {kind}", [SENTENCES, PEAR], {"apple": [*["empty"] * 9, kind]}) for kind in ["good", "stranger", "hollow", "english", "chat", "502"]),
    *(book(f"garbled {kind}", [GARBLED, PEAR], {"apple": ["empty", "empty", "empty", kind]}, env=GARBLED_ON) for kind in ["good", "english", "hollow", "broken", "502"]),
    # 译前准备
    *(book(f"preparation {mode}", FOUR, {}, preparation=mode, glossary=[{"source": "plum tree", "target": "梅树"}]) for mode in ["artifacts_only", "terms", "terms+style", "editorial"]),
    *(book(f"preparation {kind}", FOUR, {"apple+pear+plum+olive": [kind]}, preparation="editorial") for kind in ["chat", "broken"]),
    book("preparation chat once", FOUR, {"apple+pear+plum+olive": ["chat", "good"]}, preparation="editorial"),
    # 先认领域
    book("sci", [APPLE, PEAR], {}, mode="sci"),
    book("the same paragraph twice", [APPLE, APPLE], {"apple": ["502", "good"]}),
]


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_POST(self):
        sent = json.loads(self.rfile.read(int(self.headers["content-length"])))
        server, messages = self.server, sent["messages"]
        user = messages[-1]["content"]
        with server.lock:
            key = "+".join(word for word in ("apple", "pear", "plum", "olive") if re.search(rf"\b{word}\b", server.own(user))) or "?"
            nth = len(server.asked[key])
            server.asked[key].append("同上" if user == server.last.get(key) else user)
            server.last[key] = user
            kinds = server.replies.get(key) or ["good"]
            status, text, stop, error = answer(kinds[min(nth, len(kinds) - 1)], messages)
            server.tape[key].append({"error": error, "status": status} if error else {"text": text, **({"stop": stop} if stop != "stop" else {})})
        reply = {"error": error} if error else {"choices": [{"message": {"role": "assistant", "content": text}, "finish_reason": stop}]}
        data = json.dumps(reply, ensure_ascii=False).encode()
        self.send_response(status)
        for name, value in {"Content-Type": "application/json", "Connection": "close", "Content-Length": str(len(data))}.items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(data)
        self.close_connection = True

    def log_message(self, *args):
        pass


def document(paragraphs, is_paged):
    """`is_paged` 是一段一页，不然都在一页里。"""
    if is_paged:
        pages = [document([text], False)["pages"][0] for text in paragraphs]
        for at, page in enumerate(pages):
            page["page_index"] = page["blocks"][0]["page_index"] = at
            page["blocks"][0]["block_id"] = f"p{at}b0"
        return {"schema": "normalized_document_v1", "schema_version": "1.1", "page_count": len(pages), "pages": pages}
    blocks = []
    for at, text in enumerate(paragraphs):
        bbox = [50, 100 * at, 500, 100 * at + 60]
        spans = [{"type": "inline_formula" if n % 2 else "text", "text": part, "bbox": bbox} for n, part in enumerate(text.split("$")) if part]
        blocks.append({
            "block_id": f"p0b{at}", "page_index": 0, "order": at, "type": "text", "sub_type": "body", "layout_role": "paragraph", "semantic_role": "body",
            "bbox": bbox, "content": {"kind": "text", "text": text}, "text": text, "lines": [{"bbox": bbox, "spans": spans}],
            "policy": {"translate": True, "translate_reason": "body"},
        })
    page = {"page_index": 0, "width": 600, "height": 800, "unit": "pt", "blocks": blocks}
    return {"schema": "normalized_document_v1", "schema_version": "1.1", "page_count": 1, "pages": [page]}


ITEM_KEYS = ["item_id", "final_status", "translated_text", "protected_translated_text", "translation_diagnostics"]


def record(it, work, is_shown):
    shutil.rmtree(work, ignore_errors=True)
    (work / "translated").mkdir(parents=True)
    (work / "logs").mkdir()
    (work / "document.json").write_text(json.dumps(document(it["paragraphs"], it["is_paged"]), ensure_ascii=False))
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    server.lock, server.daemon_threads = threading.Lock(), True
    server.last = {}
    server.asked, server.tape, server.replies = collections.defaultdict(list), collections.defaultdict(list), it.pop("replies")
    server.own = lambda user: user if batch_of(user) or "segment_id" in user else compare.source_of(user)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    config = {
        "document": str(work / "document.json"), "output_dir": str(work / "translated"), "logs_dir": str(work / "logs"), "ocr_dir": "",
        "model": "fake", "base_url": f"http://127.0.0.1:{server.server_port}/v1", "workers": 1, "batch_size": it["batch_size"], "mode": it["mode"], "preparation": it["preparation"],
        "math_mode": it["math_mode"], "rules": "", "context_mode": "off", "memory_mode": "off", "glossary": it["glossary"],
    }
    (work / "config.json").write_text(json.dumps(config))
    clean = {k: v for k, v in os.environ.items() if not k.startswith(("RETAIN_", "RUST_API", "OUTPUT_ROOT", "PDF_TRANSLATOR", "DEEPSEEK"))}
    ran = subprocess.run([sys.executable, compare.__file__, "--python", str(work / "config.json"), str(work / "result.json")],
                         capture_output=True, text=True, env={**clean, **it["env"], "OUTPUT_ROOT": str(work / "out")}, timeout=600)
    server.shutdown()
    if is_shown:
        print(ran.stdout, ran.stderr)
    if ran.returncode:
        raise SystemExit(f"{it['name']}\n{ran.stderr[-3000:]}")
    result = json.loads((work / "result.json").read_text())
    server.tape["apple"] += it.pop("more", [])
    it |= {"tape": {**server.tape, **it.get("tape", {})}, "asked": server.asked}
    if "error" in result:
        return {**it, "error": f"{result['error']}: {result['message']}".replace(str(server.server_port), "9").split(" | request_meta")[0]}
    items = [item for page in sorted((work / "translated").glob("page-*.json")) for item in json.loads(page.read_text())]
    for name in ("term-base", "style-guide"):
        if (file := work / f"translated/{name}.v1.json").exists():
            it[name] = {key: value for key, value in json.loads(file.read_text()).items() if key not in ("generated_at", "inputs_fingerprint")}
    items = [{key: item.get(key) for key in ITEM_KEYS} for item in items]
    return {**it, "items": json.loads(json.dumps(items).replace(f"127.0.0.1:{server.server_port}", "127.0.0.1:9"))}


def main():
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else ""
    lines = []
    with tempfile.TemporaryDirectory(dir=os.environ.get("TMPDIR")) as root:
        for it in BOOKS:
            if only in it["name"]:
                case = record(dict(it), Path(root) / "job", "--show" in sys.argv)
                ends = [f"{item['final_status']}:{(item['translation_diagnostics'] or {}).get('degradation_reason', '')}" for item in case.get("items", [])]
                print(case["name"], {key: len(asked) for key, asked in case["asked"].items()}, case.get("error") or ends, flush=True)
                lines.append(json.dumps(case, ensure_ascii=False))
    if not only:
        (HERE / "tests/flows.jsonl").write_text("\n".join(lines) + "\n")


if __name__ == "__main__":
    main()
