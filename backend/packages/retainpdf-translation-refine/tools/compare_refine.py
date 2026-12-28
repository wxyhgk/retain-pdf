"""和 Python 版对着同一个本机假模型服务跑同样的场景，比：发出的请求（整个请求体）、标准输出、阶段事件、任务目录里的每个文件、返回值。

    cargo build --release -p retainpdf-translation-refine --example compare_refine
    PYTHONPATH=<backend 下 base、math、pipeline、translation、translation-classic 的绝对路径> \
        python tools/compare_refine.py <data/jobs 目录> <临时目录> [--count 300] [--seed 1] [--only prepare|refine|editorial|repair] [--workers 6]

任务文件只读，拷到临时目录再跑；不一致的只打印场景号和差在哪一小段，两边的结果留在临时目录里。
Python 版删掉以后这个脚本一起删。
"""
from __future__ import annotations

import argparse
import contextlib
import copy
import hashlib
import io
import json
import multiprocessing
import os
import random
import re
import shutil
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "retainpdf-translation-core/tools"))

from compare import mutate, regroup, untranslate  # noqa: E402

RUST = Path(__file__).resolve().parents[4] / "target/release/examples/compare_refine"
KEYS = ["item_id", "page_idx", "block_type", "source_text", "translated_text", "protected_translated_text", "protected_source_text",
        "final_status", "translation_diagnostics", "formula_map", "protected_map", "terms", "source", "target", "treatment"]
FORMULA = r"$\{\bf x\} {\rm y} \alpha\alpha$"

# ── 假模型 ──────────────────────────────────────────────────────────────────

CHINESE = ["谐振子", "波函数", "哈密顿量", "能级", "热力学极限", "位力定理", "格林函数", "自旋轨道耦合", "测量结果", "简谐振子"]


def answer(rng, messages):
    """按请求的样子编一个回答，好的、坏的都有。同一个请求第几次问，回答都是定好的。"""
    system, text = messages[0]["content"], messages[-1]["content"]
    try:
        user = json.loads(text)
    except ValueError:
        user = {}
    items = user.get("items") or []
    pick = lambda values, count: rng.sample(values, min(count, len(values)))
    if "segments" in user:
        terms = []
        for segment in user["segments"]:
            words = re.findall(r"[A-Za-z][\w-]+", segment["text"])
            for _ in range(rng.randint(0, 3)):
                if words:
                    at = rng.randrange(len(words))
                    source = " ".join(words[at : at + rng.randint(1, 3)])
                    target = rng.choice([*CHINESE, *CHINESE, source, "一个，句子", "", "word"])
                    terms.append({"source": rng.choice([source, source, source.upper(), f"({source}).", "nowhere"]), "target": target,
                                  "kind": rng.choice(["proper_noun", "domain_term", "x"])})
        return {"terms": terms}
    if "baseline_rules" in user:
        rule = lambda: {"category": rng.choice(["terminology", "names", "怪"]), "rule": rng.choice(["译名  统一。", "", "数字照抄。" * 90]), "example": "例"}
        return {"register": "书面 语", "audience": "研究者", "rules": [rule() for _ in range(rng.randint(0, 15))],
                "do_not_translate": pick(["DFT", "GROMACS", "x" * 90, "DFT", 3, ""], 6), "notes": rng.choice(["", "注意"])}
    if "terms" in user and "domain" in user:
        kinds = ["technical", "technical", "person", "organization", "publication", "common", "?"]
        return {"terms": [{"source": term["source"], "category": rng.choice(kinds), "target": rng.choice([*CHINESE, term["target"], "", "bad"]),
                           "annotate": rng.random() < 0.4} for term in user["terms"] if rng.random() < 0.9]}
    if "terms" in user:
        return {"decisions": [{"term_source": term["term_source"], "decision": rng.choice(["keep_original", "translate", "translate", "leave", "?"]),
                               "target": rng.choice([*CHINESE, ""]), "reason": "“常用”译名"} for term in user["terms"] if rng.random() < 0.9]}
    if "requests" in user:
        return {"decisions": [{"term_source": it["term_source"], "decision": rng.choice(["keep", "change", "change", "escalate", "?"]),
                               "target": rng.choice([*CHINESE, it["current_target"], "bad"]), "reason": "理由"} for it in user["requests"] if rng.random() < 0.9]}
    if "style_notes" in user:
        findings = []
        for item in items:
            shown = item["translation"]
            for _ in range(rng.choice([0, 0, 1, 1, 2])):
                at = rng.randrange(max(1, len(shown)))
                span = shown[at : at + rng.randint(1, 8)]
                source = item["source"][: rng.randint(0, 60)]
                locked = [term for term in item.get("locked_terms") or [] if term["target"] and term["target"] in shown]
                category = rng.choice(["mistranslation", "omission", "omission", "addition", "untranslated", "number_unit", "terminology", "style"])
                if locked and rng.random() < 0.7:
                    category, span = "terminology", rng.choice(locked)["target"]
                findings.append({"item_id": rng.choice([item["item_id"]] * 9 + ["nope"]), "category": category,
                                 "severity": rng.choice(["critical", "major", "major", "minor", "?"]), "target_span": rng.choice([span] * 6 + ["不存在的片段", ""]),
                                 "source_span": source, "explanation": "这里  “错”了" + "。" * rng.randint(0, 3), "suggestion": rng.choice(["", "改成 " + rng.choice(CHINESE)])})
        return rng.choice([{"findings": findings}] * 6 + [findings, {}])
    if items and "allowed_actions" in items[0]:
        return {"decisions": [{"item_id": it["item_id"], "action": rng.choice([*it["allowed_actions"], "patch", "rewrite", "keep", "怪"]),
                               "reason": rng.choice(["", "值得改"]), "note": rng.choice(["", "小心数字"])} for it in items if rng.random() < 0.93]}
    if items and "max_chars" in items[0] and "issues" in items[0]:
        fixes = []
        for item in items:
            shown, edits = item["translation"], []
            for _ in range(rng.choice([0, 1, 1, 1, 2, 7])):
                at = rng.randrange(max(1, len(shown)))
                find = shown[at : at + rng.randint(1, 10)]
                new = rng.choice([rng.choice(CHINESE), "", "的", "译文" * 60, "word", "<f1-abc/>", find, "补上的一小段"])
                edits.append(rng.choice([{"op": "replace", "find": find, "replace": new}] * 3 + [
                    {"op": "insert_after", "anchor": find, "text": new}, {"op": "delete", "find": find}, "x", {"op": "replace", "find": "找不到", "replace": "x"}]))
            found = re.findall(r"[\u4e00-\u9fff]{3,6}", shown)
            if found and rng.random() < 0.5:
                edits = [{"op": "replace", "find": rng.choice(found), "replace": rng.choice(["改好的", rng.choice(CHINESE)])}]
            row = {"item_id": item["item_id"], "edits": edits, "note": rng.choice(["", "改好 了"])}
            if "rewrites" in system and rng.random() < 0.85:
                row["translation"] = altered(rng, shown)
            fixes.append(row)
        return {"fixes": fixes, "rewrites": fixes}
    if items and "note" in items[0]:
        return {"rewrites": [{"item_id": it["item_id"], "translation": altered(rng, it["translation"]), "note": rng.choice(["", "重写"])}
                             for it in items if rng.random() < 0.95]}
    if "formula_hints" in user:
        return {"translated_text": rng.choice(["", "修好的一段中文，讲 α-Al2O3 的性质。", "修好的 word 与 @@P9@@。", "我们需要翻译这段。译文：修好的中文。", FORMULA])}
    if "current_translation" in user:
        marks = "".join(user["source_placeholders"])
        kinds = [it["kind"] for it in user["issues"]]
        fixed = {"repaired_text": rng.choice(["修好的译文。" + marks] * 5 + ["", "This is still English text and nothing was translated here " + marks, "占位符丢了" + marks[:3]]),
                 "applied_issue_kinds": rng.choice([kinds, "x", None, ["", 3]]), "confidence": rng.choice([0.9, "0.5", 7, None, "x"]), "notes": rng.choice(["", " 好 "])}
        if rng.random() < 0.3:
            fixed["needs_manual_review"] = rng.choice([True, False, "", "no"])
        return rng.choice([fixed, fixed, {"result": fixed}, {"repair": fixed}])
    marks = "".join(re.findall(r"<[a-z]\d+-\w+/>|@@P\d+@@|\[\[FORMULA_\d+\]\]", text))
    return rng.choice(["补上的译文。" + marks] * 6 + [" ", "This is English again, nothing translated.", "占位符 <f9-abc/>", marks])


def altered(rng, text):
    at = rng.randrange(max(1, len(text)))
    return rng.choice([text[:at] + rng.choice(CHINESE) + text[at:], text[:at] + text[at + 3 :], text, "短", text + "补充说明。" * rng.randint(1, 30)])


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("content-length") or 0)).decode()
        server = self.server
        with server.lock:
            seen = [other for other in server.seen if other[2] == body]
            server.seen.append([self.path, self.headers.get("authorization") or "", body])
        sent = json.loads(body)
        # 两块原文一样，请求也一样；并发补翻时谁是第一个不一定，所以回答都一样。
        is_shared = len(server.troubles) == 6 and sent["messages"][-1]["content"][:1] != "{"
        rng = random.Random(f"{server.seed}{0 if is_shared else len(seen)}{hashlib.sha256(body.encode()).hexdigest()}")
        luck, status, extra = rng.random(), 200, {}
        reply = answer(rng, sent["messages"])
        content = reply if isinstance(reply, str) else json.dumps(reply, ensure_ascii=False)
        if luck < server.trouble:
            kind = rng.choice(server.troubles)
            if kind == "garbage":
                content = "对不起，我不能。{" if rng.random() < 0.5 else '{"terms": 1, "findings": 3, "decisions": "x"}'
            elif kind == "fence":
                content = f"```json\n{content}\n```"
            elif kind == "cut":
                content, extra = content[: len(content) // 2], {"finish_reason": "length"}
            elif kind == "empty":
                content = ""
            elif kind == "refused":
                status = server.refusal
            else:
                status = int(kind)
        choice = {"index": 0, "message": {"role": "assistant", "content": content}, "finish_reason": "stop", **extra}
        usage = {"prompt_tokens": len(body) // 4, "completion_tokens": len(content), "total_tokens": len(body) // 4 + len(content)}
        out = {"choices": [choice], "usage": usage} if status == 200 else {"error": {"message": "假的错误", "type": "fake"}}
        data = json.dumps(out, ensure_ascii=False).encode()
        self.close_connection = True
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Connection", "close")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


# ── Python 这边 ─────────────────────────────────────────────────────────────


def python(case, port):
    """每趟在新的子进程里跑：进度、限流、被拒的 Key 都记在模块里，会带到下一趟。"""
    import retainpdf_translation_classic.workflow.refine  # noqa: F401  先在这里导入好，子进程里就不用再导
    import retainpdf_translation_classic.workflow.phases.repair  # noqa: F401
    import retainpdf_translation_classic.workflow.preparation_step  # noqa: F401

    ours, theirs = multiprocessing.get_context("fork").Pipe()
    child = os.fork()
    if not child:
        try:
            theirs.send(python_child(case, port))
        except BaseException as error:  # noqa: BLE001
            theirs.send(([], {"crash": repr(error)}))
        finally:
            theirs.close()
            os._exit(0)
    theirs.close()
    try:
        return ours.recv()
    finally:
        os.waitpid(child, 0)


def python_child(case, port):
    import requests.adapters
    from retainpdf_base.events import PipelineEventWriter, pipeline_event_writer_scope
    from retainpdf_translation.llm.providers.deepseek import client

    random.uniform = lambda low, high: low + (high - low) * 0.5
    client._prewarm_dns = lambda *args, **kwargs: None

    direct = requests.adapters.HTTPAdapter.send

    def send(adapter, request, **options):
        url = request.url
        request.url = f"http://127.0.0.1:{port}/{url}"
        try:
            response = direct(adapter, request, **options)
            response.url = url
            return response
        finally:
            request.url = url

    root = Path(case["root"])
    out = io.StringIO()
    requests.adapters.HTTPAdapter.send, time.sleep = send, lambda seconds: None
    os.environ.update(case["env"])
    with contextlib.redirect_stdout(out):
        writer = PipelineEventWriter(job_id="job", job_root=root, logs_dir=root / "logs")
        with pipeline_event_writer_scope(writer):
            try:
                result = python_run(case, root)
            except Exception as error:  # noqa: BLE001
                result = {"error": [type(error).__name__, str(error)]}
    lines = [line for line in out.getvalue().splitlines() if '"event_type"' not in line]
    return lines, json.loads(json.dumps(result))


def python_run(case, root):
    from retainpdf_translation.artifacts.aggregator import TranslationRunDiagnostics, translation_run_diagnostics_scope
    from retainpdf_translation.artifacts.request_journal import TranslationRequestJournal
    from retainpdf_translation.core.payload import load_translations
    from retainpdf_translation.core.terms import normalize_glossary_entries
    from retainpdf_translation.llm.shared.control_context import TranslationControlContext
    from retainpdf_translation.services.policy import build_translation_policy_config
    from retainpdf_translation_classic.workflow.phases import repair
    from retainpdf_translation_classic.workflow.preparation_step import run_translation_preparation
    from retainpdf_translation_classic.workflow.refine import run_refine_for_render

    if case["op"] == "refine":
        return run_refine_for_render(root, root / "translated", case["config"])
    glossary = normalize_glossary_entries(case["glossary"])
    api = {name: case[name] for name in ("api_key", "model", "base_url", "workers")}
    diagnostics = TranslationRunDiagnostics(
        provider_family="fake", model=case["model"], base_url=case["base_url"], configured_workers=case["workers"], configured_batch_size=1,
        configured_classify_batch_size=1, request_journal=TranslationRequestJournal(root / "journal.jsonl", attempt_id="attempt"))
    if case["op"] == "prepare":
        policy = build_translation_policy_config(
            mode="sci", skip_title_translation=False, domain_context=case["domain"], rule_profile_name=case["rule_profile"], custom_rules_text=case["custom_rules"])
        request = SimpleNamespace(output_dir=root / "translated", source_json_path=root / "document.json", **api)
        prepared = run_translation_preparation(
            request, mode=case["mode"], data=json.loads((root / "document.json").read_text()), page_indices=range(case["start"], case["end"] + 1),
            policy_config=policy, glossary_entries=glossary, run_diagnostics=diagnostics)
        done = {"style": prepared.style_guidance, "terms": [{key: getattr(entry, key) for key in ("source", "target", "level", "match_mode", "context", "note")} for entry in prepared.term_base_entries],
                "identity": prepared.identity()}
    else:
        paths = {int(page): root / "translated" / name for page, name in case["pages"].items()}
        book = {page: load_translations(path) for page, path in paths.items()}
        context = TranslationControlContext(glossary_entries=glossary)
        shared = {"page_payloads": book, "translation_paths": paths}
        workers = api.pop("workers")
        with translation_run_diagnostics_scope(diagnostics):
            repair.run_garbled_reconstruction_stage(**shared, **api, workers=workers, run_diagnostics=diagnostics)
            repair.run_agent_repair_stage(**shared, **api, translation_context=context, run_diagnostics=diagnostics)
            repair.run_final_untranslated_recovery_stage(**shared, **api, translation_context=context, workers=workers)
        done = [book[page] for page in sorted(book)]
    return {"done": done, "summary": diagnostics.build_summary()}


def rust(case, port):
    path = Path(case["root"]).parent / "case.json"
    path.write_text(json.dumps(case, ensure_ascii=False), encoding="utf-8")
    env = {**os.environ, **case["env"]}
    done = subprocess.run([str(RUST), str(path), str(port)], env=env, capture_output=True, text=True, timeout=600)
    lines = [line for line in done.stdout.splitlines() if '"event_type"' not in line]
    if done.returncode or not lines or not lines[-1].startswith("RESULT "):
        return lines, {"crash": done.stderr[-2000:]}
    return lines[:-1], json.loads(lines[-1][7:])


# ── 比 ──────────────────────────────────────────────────────────────────────

SCRUB = [
    (re.compile(r"\d{8}T\d{12}Z"), "时间"),
    (re.compile(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|\+00:00)?"), "时间"),
    (re.compile(r"rev-[0-9a-f]{32}"), "修订"),
    (re.compile(r"ed-\d{8}T\d{6}Z-[0-9a-f]{6}"), "运行"),
    (re.compile(r"(in|after) \d+\.\d\ds"), r"\1 秒"),
    (re.compile(r'"(elapsed_ms|duration_ms|\w*latency\w*|\w*_ms|\w*elapsed\w*)": ?[\d.]+'), r'"\1":0'),
]


def scrub(text):
    for pattern, label in SCRUB:
        text = pattern.sub(label, text)
    return text


def snapshot(root):
    """目录里的文件；写着时间、随机编号的文件的哈希换成内容的。"""
    # 老任务里原来就有的时间也一起抹掉，两边一样抹，不影响比。
    files = {re.sub(r"\d{8}T\d{12}Z", "时间", path.relative_to(root).as_posix()): path.read_bytes().decode("utf-8", "replace") for path in sorted(root.rglob("*"))
             if path.is_file() and path.name != ".translation-checkpoint.lock"}
    # 并发时哪一批先做完不一定，做完的批按编号排好再比。
    prescan = "translated/term-prescan.checkpoint.v1.json"
    with contextlib.suppress(KeyError, ValueError, AttributeError):
        payload = json.loads(files[prescan])
        payload["batches"] = dict(sorted(payload["batches"].items()))
        files[prescan] = json.dumps(payload, ensure_ascii=False, indent=2)
    known = {}
    out = {}
    for name in sorted(files, key=lambda name: ("checkpoint.v1" in name, "editorial" in name or "artifacts" in name, name)):
        shown = files[name]
        for digest, label in known.items():
            shown = shown.replace(digest, label)
        shown = scrub(shown)
        known[hashlib.sha256(files[name].encode()).hexdigest()] = "哈希" + hashlib.sha256(shown.encode()).hexdigest()[:9]
        out[name] = shown
    return out, known


def events(text, lines):
    """并发时谁先做完不一定：带编号的进度只比有哪些，不比次序。"""
    rows, ids = [], []
    for line in [*text.splitlines(), *lines]:
        found = re.search(r"（([^（）]*)）", line) if "正在修复第" in line or "正在补翻第" in line else None
        if found:
            ids.append(found[1])
            line = re.sub(r'"item_id": ?"[^"]*"', "", line.replace(found[0], ""))
        if '"garbled_completed"' in line and "正在修复乱码" in line:
            line = re.sub(r'"dirty_pages": ?\[[^]]*\]', "", line)
        rows.append(line)
    return rows, sorted(ids)


def one_side(run, case, server):
    server.seen = []
    server.seed, server.trouble, server.troubles, server.refusal = (case[key] for key in ("seed", "trouble", "troubles", "refusal"))
    lines, result = run(case, server.server_address[1])
    files, known = snapshot(Path(case["root"]))
    stage, stage_ids = events(files.pop("logs/pipeline_events.jsonl", ""), [])
    journal = files.pop("journal.jsonl", "")
    summary = result.pop("summary", {}) if isinstance(result, dict) else {}
    # 有几行是工作线程打的。
    logs = sorted(scrub(line) for line in lines)
    counts = {key: summary.get(key) for key in ("request_counts", "garbled_reconstruction", "token_usage")}
    shown = json.dumps(result, ensure_ascii=False, sort_keys=True)
    for digest, label in known.items():
        shown = shown.replace(digest, label)
    return {
        "requests": sorted(server.seen),
        "result": scrub(shown),
        "events": [stage, stage_ids],
        "logs": logs,
        "files": files,
        "journal": len(journal.splitlines()),
        "summary": scrub(json.dumps(counts, ensure_ascii=False)),
    }


def difference(left, right, path=""):
    if type(left) is type(right) and isinstance(left, dict):
        for key in [*left, *(key for key in right if key not in left)]:
            if left.get(key) != right.get(key):
                return difference(left.get(key), right.get(key), f"{path}/{key}")
    if type(left) is type(right) and isinstance(left, list):
        for at, (one, other) in enumerate(zip(left, right)):
            if one != other:
                return difference(one, other, f"{path}/{at}")
        return f"{path}: {len(left)} 个对 {len(right)} 个；多出来的 {str((left + [''])[len(right) :][:1] or right[len(left) :][:1])[:300]}"
    left, right = str(left), str(right)
    at = next((at for at, pair in enumerate(zip(left, right)) if pair[0] != pair[1]), min(len(left), len(right)))
    return f"{path} 第 {at} 字\n    Python …{left[max(0, at - 120) : at + 120]!r}\n    Rust   …{right[max(0, at - 120) : at + 120]!r}"


# ── 场景 ────────────────────────────────────────────────────────────────────


def job_list(jobs):
    out = []
    for job in sorted(jobs.iterdir()):
        pages = sorted((job / "translated").glob("page-[0-9][0-9][0-9].json"))
        size = sum(page.stat().st_size for page in pages)
        if pages and size < 6_000_000:
            out.append((job, [page.name for page in pages]))
    return out


def dump(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding="utf-8")


def glossary_for(rng, texts):
    words = re.findall(r"[A-Za-z]{4,}", " ".join(texts)[:20000]) or ["word"]
    return [{"source": rng.choice(words), "target": rng.choice([*CHINESE, ""]), "level": rng.choice(["preserve", "canonical", "preferred", ""]), "note": "注"}
            for _ in range(rng.randint(0, 5))]


def setup(number, op, seed, jobs, folder):
    """摆好任务目录的样板，返回（样板目录，场景，几趟之间怎么改）。"""
    rng = random.Random(f"{seed}/{number}")
    base = folder / f"{number:05d}"
    shutil.rmtree(base, ignore_errors=True)
    template = base / "template"
    with_document = [entry for entry in jobs if (entry[0] / "ocr/normalized/document.v1.json").is_file()]
    job, names = rng.choice(with_document if op == "prepare" else jobs)
    case = {
        "op": "refine" if op == "editorial" else op, "seed": rng.randrange(10**9), "root": str(base / "job"), "env": {"FAKE_KEY": "k-main", "FAKE_REVIEW_KEY": "k-review"},
        "trouble": rng.choice([0, 0, 0.1, 0.3]), "refusal": rng.choice([400, 400, 401, 403]),
        "api_key": "k-main", "model": rng.choice(["fake-1", "deepseek-chat"]), "base_url": rng.choice(["https://api.fake.test/v1", "https://api.deepseek.com/v1"]),
        "workers": rng.choice([1, 1, 3, 8]),
    }
    if op == "prepare":
        document = json.loads((job / "ocr/normalized/document.v1.json").read_text())
        count = len(document["pages"])
        start = rng.randrange(count)
        end = min(count - 1, start + rng.randint(0, 9))
        document["pages"] = [page if start <= at <= end else {**page, "blocks": []} for at, page in enumerate(document["pages"])]
        if rng.random() < 0.2:
            document["pages"][start] = mutate(rng, document["pages"][start], KEYS)
        dump(template / "document.json", document)
        texts = [str(block.get("text") or "") for page in document["pages"] for block in page.get("blocks") or [] if isinstance(block, dict)]
        case.update(mode=rng.choice(["artifacts_only", "terms", "terms+style", "editorial", "editorial"]), start=start, end=end, glossary=glossary_for(rng, texts),
                    domain=rng.choice([{}, {"domain": " 量子力学 ", "summary": "讲谐振子", "translation_guidance": "直译"}]),
                    rule_profile=rng.choice(["general_sci", "computational_chemistry", ""]), custom_rules=rng.choice(["", "人名不译"]))
        (template / "translated").mkdir()
        return template, case, rng
    start = rng.randrange(len(names))
    kept = names[start : start + rng.randint(1, 8)]
    pages = {}
    for name in kept:
        items = json.loads((job / "translated" / name).read_text())
        if op == "repair":
            if rng.random() < 0.6:
                items = untranslate(rng, items, rng.choice([0.05, 0.3]))
            for item in items:
                if rng.random() < 0.15:
                    spoil(rng, item)
        elif rng.random() < 0.3:
            for item in items:
                if item.get("translated_text") and rng.random() < 0.15:
                    spoil(rng, item)
        if rng.random() < 0.15:
            items = regroup(rng, items)
        if rng.random() < 0.1:
            items = mutate(rng, items, KEYS)
        pages[name] = items
        dump(template / "translated" / name, items)
    texts = [str(item.get("source_text") or "") for items in pages.values() if isinstance(items, list) for item in items if isinstance(item, dict)]
    if op == "repair":
        case.update(pages={str(int(name[5:-5]) - 1): name for name in kept}, glossary=glossary_for(rng, texts))
        profile = rng.choice(["", "quality", " Strict ", "fast"])
        case["env"].update(RETAIN_TRANSLATION_REPAIR_PROFILE=profile, RETAIN_TRANSLATION_GARBLED_RECONSTRUCTION=rng.choice(["", "1", "yes", "0"]),
                           RETAIN_TRANSLATION_AGENT_REPAIR=rng.choice(["", "", "", "off"]), RETAIN_TRANSLATION_AGENT_REPAIR_LIMIT=rng.choice(["", "", "30", "x", "-2"]),
                           RETAIN_TRANSLATION_GARBLED_MAX_CANDIDATES=rng.choice(["", "", "2", "x"]), RETAIN_TRANSLATION_FINAL_RECOVERY_MAX_ITEMS=rng.choice(["", "", "2", "x"]))
        if rng.random() < 0.4:
            case["env"]["DEEPSEEK_API_KEY"] = "k-deepseek"
        return template, case, rng
    source = job / "translated"
    for name in ("translation-checkpoint.v1.json", "translation-manifest.json", "revisions.v1.jsonl", "term-base.v1.json", "style-guide.v1.json"):
        if (source / name).is_file() and rng.random() < 0.95:
            shutil.copyfile(source / name, template / "translated" / name)
    # 只拷了几页，清单、断点也只留这几页；偶尔不改，就是对不上的。
    manifest, checkpoint = (template / "translated" / name for name in ("translation-manifest.json", "translation-checkpoint.v1.json"))
    if manifest.is_file() and rng.random() < 0.95:
        payload = json.loads(manifest.read_text())
        payload["pages"] = [page for page in payload["pages"] if page["path"] in kept]
        dump(manifest, payload)
    if checkpoint.is_file() and rng.random() < 0.95:
        payload = json.loads(checkpoint.read_text())
        payload["pages"] = [page for page in payload["pages"] if page["path"] in kept]
        for page in payload["pages"]:
            page["page_hash"] = hashlib.sha256((template / "translated" / page["path"]).read_bytes()).hexdigest()
        dump(checkpoint, payload)
    if rng.random() < 0.6:
        words = [word for word in re.findall(r"[A-Za-z]{4,}(?: [a-z]{4,})?", " ".join(texts)[:30000])] or ["word"]
        # 译法从译文里取，审校说要改它时才算和术语库打架。
        used = []
        for items in pages.values():
            for item in items if isinstance(items, list) else []:
                word = re.findall(r"[A-Za-z]{5,}", str(item.get("source_text") or "")) if isinstance(item, dict) else []
                shown = re.findall(r"[\u4e00-\u9fff]{2,4}", str(item.get("protected_translated_text") or "")) if word else []
                if shown:
                    used.append((rng.choice(word), rng.choice(shown)))
        pair = lambda: rng.choice(used) if used and rng.random() < 0.7 else (rng.choice(words), rng.choice([*CHINESE, "word"]))
        terms = [{**dict(zip(("source", "target"), pair())), "frequency": 3, "origin": rng.choice(["extracted", "extracted", "user_glossary"]),
                  "level": "preferred", "treatment": rng.choice(["lock", "lock", "free", "drop"]), "category": "technical", "annotate": rng.random() < 0.3,
                  "conflict_candidates": [{"target": rng.choice(CHINESE), "votes": 1}]} for _ in range(rng.randint(1, 25))]
        dump(template / "translated/term-base.v1.json", {"schema": "term_base_v1", "schema_version": 1, "terms": terms})
    for name in ("translation_qa.v1.json", "fit_report.v1.json"):
        if (job / "artifacts" / name).is_file() and rng.random() < 0.7:
            (template / "artifacts").mkdir(exist_ok=True)
            shutil.copyfile(job / "artifacts" / name, template / "artifacts" / name)
    if (job / "specs/translate.spec.json").is_file():
        spec = json.loads((job / "specs/translate.spec.json").read_text())
        spec.setdefault("params", {})["glossary_entries"] = glossary_for(rng, texts)
        dump(template / "specs/translate.spec.json", spec)
    config = {
        "mode": "editorial" if op == "editorial" else rng.choice(["review_only"] * 3 + ["review_and_fix"] * 14 + ["off", "?"]),
        "trigger": rng.choice(["manual", "manual", "auto"]), "model": case["model"], "base_url": case["base_url"],
        "credential_ref": rng.choice(["env:FAKE_KEY"] * 50 + ["", "env:", "file:x"]), "api_protocol": "", "thinking": rng.choice(["", "off"]),
        "max_items": rng.choice([0, 0, 0, 5, "x"]), "max_tokens": 0 if op == "editorial" else rng.choice([0, 0, 0, 9000]),
    }
    if rng.random() < 0.3:
        config.update(reviewer_model="fake-review", reviewer_base_url=rng.choice(["", "https://review.fake.test/v1"]), reviewer_credential_ref=rng.choice(["", "env:FAKE_REVIEW_KEY"]))
    if rng.random() < 0.2:
        config.update(start_page=start + 1, end_page=start + 2)
    case["config"] = config
    return template, case, rng


def spoil(rng, item):
    """弄出要修的样子：英文残留、占位符丢了、乱码公式、失败、协议外壳。"""
    english = "However this sentence was left entirely in English because the model failed to translate it properly"
    kind = rng.choice(["english", "mixed", "garbled", "failed", "shell", "number", "glued"])
    text = str(item.get("translated_text") or "")
    if kind == "english":
        text = english
    elif kind == "mixed":
        text += " " + english
    elif kind == "shell":
        text = '{"translated_text": "' + text + '"}'
    elif kind == "number":
        text = re.sub(r"\d", "7", text)
    if kind in ("garbled", "failed", "glued"):
        item["final_status"] = "failed"
    if kind == "garbled":
        for key in ("formula_map", "translation_unit_formula_map"):
            item[key] = [{"placeholder": "<f1-abc/>", "formula_text": rng.choice([r"{\bf x}{\rm y}", r"\alpha" * 9, r"{ { \alpha } } {{α}}", r"\mathrm{ok}"])}]
    if kind == "glued":
        for key in ("source_text", "protected_source_text", "translation_unit_protected_source_text"):
            item[key] = "ASMALL TThermal DFT DFT " + str(item.get("source_text") or "") * 3
    for key in ("translated_text", "protected_translated_text", "translation_unit_protected_translated_text", "translation_unit_translated_text"):
        if key in item:
            item[key] = text
    if rng.random() < 0.2:
        item["translation_diagnostics"] = {**(item.get("translation_diagnostics") if isinstance(item.get("translation_diagnostics"), dict) else {}),
                                           "degradation_reason": rng.choice(["english_residue_repeated", "typst_math_repaired", "x"]), "route_path": ["block_level", "failed"]}


def interrupt(cut, op, root):
    """像是上次跑到一半断了：台账截短、报告没写；译前准备删掉一份产物。"""
    rng = random.Random(cut)
    if op == "prepare":
        for name in ("term-base.v1.json", "style-guide.v1.json"):
            if rng.random() < 0.5:
                (root / "translated" / name).unlink(missing_ok=True)
        path = root / "translated/term-prescan.checkpoint.v1.json"
        if path.is_file() and rng.random() < 0.3:
            path.write_text(path.read_text()[: rng.randrange(60)])
        return
    if rng.random() < 0.8:
        (root / "artifacts/refine_report.v1.json").unlink(missing_ok=True)
    path = root / "artifacts/editorial/ledger.jsonl"
    if path.is_file():
        lines = path.read_text().splitlines(keepends=True)
        kept = lines[: rng.randint(1, len(lines))]
        path.write_text("".join(kept) + ("" if rng.random() < 0.7 else '{"kind": "iss'))


def compare_one(args):
    number, op, seed, jobs, folder = args
    if not hasattr(compare_one, "server"):
        ThreadingHTTPServer.request_queue_size = 128
        compare_one.server = server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        server.daemon_threads, server.lock = True, threading.Lock()
        threading.Thread(target=server.serve_forever, daemon=True).start()
    server = compare_one.server
    template, case, rng = setup(number, op, seed, jobs, folder)
    root = Path(case["root"])
    # 并发时，限流的等待、Key 被拒以后哪几个还没发，都看谁先谁后；只在一个一个来的场景里试。
    is_serial = op == "refine" or case["workers"] == 1 and (op == "prepare" or case["env"].get("RETAIN_TRANSLATION_AGENT_REPAIR") == "off")
    case["troubles"] = ["500", "400", "garbage", "fence", "cut", "empty", *(["429", "refused"] if is_serial else [])]
    runs = 1 if op == "repair" else rng.choice([1, 2, 2])
    cut = rng.randrange(10**9)
    sides, stats = [], {"requests": 0, "files": 0, "events": 0}
    for run in (python, rust):
        shutil.rmtree(root, ignore_errors=True)
        shutil.copytree(template, root)
        results = []
        for at in range(runs):
            if at:
                interrupt(cut, op, root)
            here = {**case, "seed": case["seed"] + at, "trouble": case["trouble"] if at == 0 else 0}
            results.append(one_side(run, here, server))
        sides.append(results)
    for result in sides[0]:
        stats["requests"] += len(result["requests"])
        stats["files"] += len(result["files"])
        stats["events"] += len(result["events"][0])
    if sides[0] == sides[1]:
        shutil.rmtree(template.parent)
        return number, op, None, stats
    dump(template.parent / "python.json", sides[0])
    dump(template.parent / "rust.json", sides[1])
    return number, op, difference(sides[0], sides[1]), stats


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("jobs", type=Path)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--count", type=int, default=300)
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--only", default="")
    parser.add_argument("--case", type=int)
    parser.add_argument("--workers", type=int, default=6)
    options = parser.parse_args()
    jobs, kinds = job_list(options.jobs), ["prepare", "refine", "editorial", "repair"]
    work = [(at, options.only or kinds[at % 4], options.seed, jobs, options.folder) for at in range(options.count)]
    if options.case is not None:
        work = [work_item for work_item in work if work_item[0] == options.case]
    totals, bad = {}, 0
    with multiprocessing.get_context("spawn").Pool(options.workers) as pool:
        for number, op, found, stats in pool.imap_unordered(compare_one, work):
            row = totals.setdefault(op, {"scenes": 0, "bad": 0, "requests": 0, "files": 0, "events": 0})
            row["scenes"] += 1
            row["bad"] += found is not None
            for key, count in stats.items():
                row[key] += count
            if found is not None:
                bad += 1
                if bad <= 15:
                    print(f"[{number} {op}] {found}\n", flush=True)
    for op, row in sorted(totals.items()):
        print(op, row)
    sys.exit(bool(bad))


if __name__ == "__main__":
    main()
