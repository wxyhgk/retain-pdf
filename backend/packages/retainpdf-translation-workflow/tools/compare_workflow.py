"""和 Python 版（翻译包的 workflow）逐个对照，输出、落盘的文件一个字节都不许差（时间除外）。

用法：PYTHONPATH=<仓库>/backend/{base,math,pipeline,translation} python tools/compare_workflow.py <compare_workflow 可执行文件> <data/jobs 目录> <临时目录>
只读任务文件，拷到临时目录里再跑；不一致的只打印函数组和差在哪一小段。
"""
import copy
import datetime
import hashlib
import json
import random
import re
import shutil
import sys
import tempfile
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "retainpdf-translation-core/tools"))

import compare  # noqa: E402
from compare import EMPTY, mutate, run  # noqa: E402

from retainpdf_translation.core.payload import load_translations, save_translations  # noqa: E402
from retainpdf_translation.services.policy import build_translation_policy_config  # noqa: E402
from retainpdf_translation.services.terms import normalize_glossary_entries  # noqa: E402
from retainpdf_translation.workflow import fixed_translations, page_policies, pages as page_files, revision  # noqa: E402
from retainpdf_translation.workflow.checkpoint import resume, session as session_module  # noqa: E402
from retainpdf_translation.workflow.execution_plan import _with_book_terms  # noqa: E402
from retainpdf_translation.workflow.page_range import resolve_page_range  # noqa: E402
from retainpdf_translation.workflow.scheduling import allocation  # noqa: E402
from retainpdf_translation.workflow.checkpoint.identity import build_translation_identity, legacy_translation_identities  # noqa: E402

CHECKPOINT = "translation-checkpoint.v1.json"
TODAY = re.compile(r"(?:%s)T\d\d:\d\d:\d\d(?:\.\d+)?Z" % "|".join(str(datetime.datetime.now(datetime.timezone.utc).date() + datetime.timedelta(days=days)) for days in (0, 1)))


REVISION = re.compile(r"rev-[0-9a-f]{32}")


def clean(text):
    """抹掉今天的时间、随机的修订编号，和内容里有这两样的文件的哈希。"""
    if text.startswith('{"revise"'):
        files = {file: name for _, _, _, files in json.loads(text)["revise"] for name, file in files.items()}
        known = {}
        # 断点里写着页哈希，所以页先换。
        for file in sorted(files, key=lambda file: "checkpoint.v1" in files[file]):
            shown = scrub(file)
            for digest, label in known.items():
                shown = shown.replace(digest, label)
            known[hashlib.sha256(file.encode()).hexdigest()] = "哈希" + hashlib.sha256(shown.encode()).hexdigest()[:9]
        for digest, label in known.items():
            text = text.replace(digest, label)
    return scrub(text)


def scrub(text):
    return REVISION.sub("修订", TODAY.sub("时间", text))


# ── Python 这边 ─────────────────────────────────────────────────────────────


def listing(folder, full=False):
    out = {}
    for path in folder.rglob("*"):
        name = path.relative_to(folder).as_posix()
        if path.is_file() and name != ".translation-checkpoint.lock":
            data = path.read_bytes()
            out[name] = data.decode() if full or "checkpoint.v1" in name else hashlib.sha256(data).hexdigest()
    return dict(sorted(out.items()))


def write_files(folder, files):
    for name, content in (files or {}).items():
        (folder / name).parent.mkdir(parents=True, exist_ok=True)
        (folder / name).write_text(content, encoding="utf-8")


def prepare(folder, case):
    folder = folder / case["name"] / "translated"
    folder.mkdir(parents=True)
    for name in case.get("copy") or []:
        shutil.copyfile(Path(case["source"]) / name, folder / name)
    write_files(folder, case.get("files"))
    return folder


def edit(pages, paths, edits):
    for page, at, values in edits or []:
        if at >= len(pages[page]):
            continue
        pages[page][at].update(values)
        save_translations(paths[page], pages[page])


def checkpoint(folder, case):
    folder = prepare(folder, case)
    out = []
    for go in case["runs"]:
        write_files(folder, go.get("files"))
        events, results = [], []

        def whole():
            pdf = go.get("source_pdf")
            session = session_module.TranslationCheckpointSession(
                output_dir=folder, identity=go["identity"], attempt_id=folder.parent.name or folder.name, source_pdf_path=pdf and folder / pdf,
                legacy_identities=lambda: go.get("legacy") or [])
            session._emit_pipeline_checkpoint = lambda payload: events.append({"event_type": "pipeline_checkpoint", "payload": copy.deepcopy(payload)})
            session.store.acquire()
            try:
                try:
                    session._initialize()
                except session_module.ResumeCandidateFingerprintMismatch as mismatch:
                    results.append([mismatch.source_attempt_id, mismatch.reason])
                    resume.discard_copied_resume_candidate(folder, source_attempt_id=mismatch.source_attempt_id, store=session.store)
                    return
                paths = {int(page): folder / name for page, name in go["pages"].items()}
                pages = {page: load_translations(path) for page, path in paths.items()}
                for step in go["steps"]:
                    results.append(run(one, session, pages, paths, step))
                results.append(session.payload["progress"])
            finally:
                session.close()

        out.append([run(whole), results, events, listing(folder)])
    shutil.rmtree(folder.parent)
    return out


def one(session, pages, paths, step):
    if step[0] == "complete":
        return session.complete(Path(step[1]))
    _, phase, changes, edits = step
    edit(pages, paths, edits)
    hint = {int(page): set(ids) for page, ids in changes.items()} if isinstance(changes, dict) else None
    return session.update(phase, pages, paths, hint, detect_item_changes=changes is True)


def identity(folder, options):
    document, pdf = folder / "document.bin", folder / "source.bin"
    document.write_text(options["document"], encoding="utf-8")
    pdf.write_text("pdf")
    policy = build_translation_policy_config(mode=options["mode"], math_mode=options["math_mode"], skip_title_translation=options["skip"], rule_profile_name=options["rule"],
                                             custom_rules_text=options["custom"], domain_context=options["domain"])
    request = SimpleNamespace(
        source_json_path=document, source_pdf_path=pdf, ocr_stream_dir=folder if options["streamed"] else None, mode=options["mode"], math_mode=options["math_mode"], batch_size=options["batch"],
        classify_batch_size=12, skip_title_translation=options["skip"], model=options["model"], base_url=options["base_url"], context_mode="needed", glossary_mode="matched", memory_mode="matched")
    preparation = options["preparation"]
    plan = SimpleNamespace(
        start=options["start"], stop=options["end"], policy_config=policy, glossary_entries=normalize_glossary_entries(options["glossary"]),
        preparation=SimpleNamespace(identity=lambda: preparation) if preparation else None, fixed_translations=options["fixed"], ocr_preview_text=options["preview"])
    return [run(build_translation_identity, request, plan), run(legacy_translation_identities, request, plan)]


def revise(folder, case):
    folder = prepare(folder, case)
    root, out, intents = folder.parent, [], []
    write = revision._atomic_write_bytes

    def keep_intent(path, data):
        if "intent" in path.name:
            intents.append(data.decode())
        write(path, data)

    def outcome(function, *args):
        try:
            return function(*args)
        except revision.RevisionOutcome as refusal:
            return refusal.as_dict()

    def preview(book, request):
        preview = revision.preview_translation_revision(root, book, request["item_id"], request["translated_text"])
        ids = sorted({request["item_id"].strip(), *(member["item_id"] for _, member in preview.members)})
        return [ids, {str(page): preview.revised_payloads[page] for page in preview.changed_pages}]

    for request in case["requests"]:
        write_files(folder, request.pop("files", None))
        try:
            book = {int(page): load_translations(folder / name) for page, name in case["pages"].items()}
        except (OSError, ValueError, RuntimeError):
            previews = []
        else:
            previews = [run(outcome, preview, copy.deepcopy(book), request), run(outcome, revision.split_unit_translation, book, request["item_id"], request["translated_text"])]
        intents.clear()
        had_intent = (folder / revision.TRANSLATION_REVISION_INTENT_FILE_NAME).exists()
        revision._atomic_write_bytes = keep_intent
        done = run(outcome, revision.revise_translation_item, root, revision.RevisionRequest(**request))
        revision._atomic_write_bytes = write
        out.append([previews, done, intents[0] if intents and not had_intent else None, listing(folder, True)])
    shutil.rmtree(root)
    return {"revise": out}


def allocate(folder, family, counts):
    workers, batched, single, slow = counts
    cap = allocation._slow_worker_cap(max(1, workers), slow)
    queues = allocation._allocate_translation_queue_workers(workers, batched_fast_count=batched, single_fast_count=single, single_slow_count=slow, slow_worker_limit=cap)
    limits = [allocation.adaptive_floor_limit(workers), allocation.provider_adaptive_initial_limit(workers=workers, provider_family=family), cap]
    return [[*queues.values(), *limits], allocation.prefix_cache_warmup_enabled(family)]


def begin(folder, case):
    folder = folder / "begin/translated"
    document, computed = case["document"], case["fixed"]
    glossary, prepared = normalize_glossary_entries(case["glossary"]), normalize_glossary_entries(case["prepared"])

    def compute(_document):
        if computed is None:
            raise RuntimeError("模型不在")
        return computed

    def terms():
        found = normalize_glossary_entries(fixed_translations.book_terms(document, glossary))
        return [[entry_json(entry) for entry in entries] for entries in (found, _with_book_terms(found, prepared) or [])]

    fixed = fixed_translations.finish_fixed_translations(fixed_translations.start_fixed_translations(compute, document))
    applied = run(fixed_translations.apply_fixed_translations, document, fixed)
    found = run(terms)
    write_files(folder, case["files"])
    progress = []

    def go():
        start, stop = resolve_page_range(len(document["pages"] if isinstance(document["pages"], list) else []), case["start"], case["end"])
        paths, book = page_files.load_page_payloads(data=document, output_dir=folder, page_indices=range(start, stop + 1), math_mode=case["math_mode"])
        policy = build_translation_policy_config(mode="sci", math_mode="direct_typst", skip_title_translation=case["skip"])
        page_policies.apply_page_policies(
            page_payloads=book, mode="sci", classify_batch_size=1, workers=1, api_key="", model="", base_url="", skip_title_translation=case["skip"],
            sci_cutoff_page_idx=None, sci_cutoff_block_idx=None, policy_config=policy, progress_callback=lambda at, total, page, _count: progress.append([at, total, page]))
        page_policies.finalize_page_payloads(page_payloads=book, translation_paths=paths)
        return [page_policies.build_page_summaries(translated_pages_map=book, translation_paths=paths), {str(page): items for page, items in book.items()}]

    done = run(go)
    files = listing(folder, True)
    shutil.rmtree(folder, ignore_errors=True)
    return [fixed, applied, document, found, done, progress, files]


def entry_json(entry):
    return {"source": entry.source, "target": entry.target, "level": entry.level, "match_mode": entry.match_mode, "context": entry.context or None, "note": entry.note}


def expected(folder, name, *args):
    return {"allocate": allocate, "begin": begin, "checkpoint": checkpoint, "identity": identity, "revise": revise}[name](folder, *args)


# ── 造输入 ──────────────────────────────────────────────────────────────────


def identity_of(checkpoint):
    return {key: checkpoint[key] for key in ("normalized_document_sha256", "ocr_stream_source_pdf_sha256", "parameters_sha256", "fingerprint") if key in checkpoint}


def new_identity(rng):
    return {"normalized_document_sha256": rng.choice("ab") * 64, "parameters_sha256": rng.choice("cd") * 64, "fingerprint": rng.choice("ef") * 64}


def odd_edits(rng, pages, share):
    edits = []
    for page, items in pages.items():
        for at in range(len(items)):
            if rng.random() < share:
                edits.append([page, at, rng.choice([
                    {key: "" for key in EMPTY} | {"final_status": ""}, {"translated_text": "译", "protected_translated_text": "译", "translation_unit_translated_text": "译", "final_status": "translated"},
                    {"translation_diagnostics": {"stage": rng.random()}}, {key: "" for key in EMPTY} | {"final_status": "failed", "translation_diagnostics": {"degradation_reason": "dead_letter_queue", "fallback_to": "dead_letter_queue"}},
                    {"should_translate": False, "final_status": "kept_origin"}, {"continuation_group": rng.choice(["cg-1", "cg-2", ""])}])])
    return edits


def changes(rng, pages):
    ids = lambda items: [str(item.get("item_id") or "") for item in rng.sample(items, min(len(items), 3))]
    return rng.choice([None, True, True, True, {str(page): ids(items) for page, items in pages.items() if rng.random() < 0.5}, {str(rng.randint(0, 9)): [rng.choice(["nope", ""])]}])


def scenario(rng, number, folder, keys):
    """一个任务的几页，断了又续几次。"""
    old = json.loads((folder / CHECKPOINT).read_text(encoding="utf-8"))
    entries = [entry for entry in old["pages"] if (folder / entry["path"]).exists()]
    at = rng.randrange(len(entries))
    entries = entries[at : at + rng.randint(1, 5)]
    names = {str(entry["page_index"]): entry["path"] for entry in entries}
    pages = {int(page): json.loads((folder / name).read_text(encoding="utf-8")) for page, name in names.items()}
    files = {}
    kind = rng.randrange(5)
    if kind:
        previous = {**old, "pages": entries}
        if kind == 2:
            previous = mutate(rng, previous, ["pages", "committed_pages", "generation", "attempt_id", "fingerprint", "schema"])
        if kind == 3:
            previous["attempt_id"] = "another"
        if kind == 4:
            previous["pages"] = [{key: value for key, value in entry.items() if key not in rng.choice([("item_fingerprints",), ("published_page_hash", "snapshot_path"), ("x",)])} for entry in entries]
        files[CHECKPOINT] = json.dumps(previous, ensure_ascii=False, indent=2)
    identity = identity_of(old)
    runs = []
    for _ in range(rng.randint(1, 3)):
        steps = []
        for phase in sorted(rng.choices(range(5), k=rng.randint(1, 4)), reverse=rng.random() < 0.05):
            name = ["preparing", "policy_ready", "translating", "repairing", "validating"][phase]
            steps.append(["update", name, changes(rng, pages), odd_edits(rng, pages, rng.choice([0, 0.02, 0.3]))])
        if rng.random() < 0.5:
            steps.append(["complete", "translation-manifest.json"])
        go = {"identity": identity if rng.random() < 0.85 else new_identity(rng), "pages": names, "steps": steps, "source_pdf": None}
        if rng.random() < 0.1:
            go["legacy"] = [new_identity(rng), identity]
        if runs and rng.random() < 0.4:
            # 断点之后、下一次断点之前崩溃：页文件里有断点不认的内容。
            go["files"] = {rng.choice(list(names.values())): rng.choice(["[]", "[", json.dumps(next(iter(pages.values())))])}
        runs.append(go)
    if rng.random() < 0.1:
        streamed = {"ocr_stream_source_pdf_sha256": hashlib.sha256(b"pdf").hexdigest(), "parameters_sha256": "c" * 64, "fingerprint": "1" * 64}
        runs[0]["identity"], files["source.pdf"] = streamed, "pdf"
        files.pop(CHECKPOINT, None)
        for go in runs[1:]:
            go["identity"], go["source_pdf"] = {**new_identity(rng), "parameters_sha256": rng.choice("cccd") * 64}, rng.choice(["source.pdf", "source.pdf", "none.pdf", None])
    return {"name": f"case-{number}", "source": str(folder), "copy": list(names.values()), "files": files, "runs": runs}


def whole_job(folder):
    """真实任务原样续跑：一步不改，走到收尾。"""
    old = json.loads((folder / CHECKPOINT).read_text(encoding="utf-8"))
    names = {str(entry["page_index"]): entry["path"] for entry in old["pages"]}
    steps = [["update", phase, True, []] for phase in ("translating", "validating")] + [["complete", "translation-manifest.json"]]
    go = {"identity": identity_of(old), "pages": names, "steps": steps}
    return {"name": folder.parent.name, "source": str(folder), "copy": [*names.values(), CHECKPOINT], "runs": [go]}


class Killed(BaseException):
    """装作进程在这里被杀。"""


def killed_after(folder, request, writes):
    """改到一半被杀，留下来的文件：文件名 → 内容。"""
    left = [writes]

    def counted(function):
        def call(*args):
            if left[0] == 0:
                raise Killed
            left[0] -= 1
            return function(*args)
        return call

    store = revision.CheckpointStore
    kept = revision._atomic_write_bytes, revision._rollback, store.save, store.snapshot_pages
    revision._atomic_write_bytes, revision._rollback = counted(kept[0]), lambda **_: None
    store.save, store.snapshot_pages = counted(kept[2]), counted(kept[3])
    try:
        revision.revise_translation_item(folder.parent, revision.RevisionRequest(**request))
    except (Killed, revision.RevisionOutcome):
        pass
    finally:
        revision._atomic_write_bytes, revision._rollback, store.save, store.snapshot_pages = kept
    return listing(folder, True)


def revision_request(rng, pages, generation):
    items = [item for items in pages.values() for item in items]
    item = rng.choice([item for item in items if item.get("should_translate")] or items) if rng.random() < 0.95 else rng.choice(items)
    grouped = [item for item in items if str(item.get("translation_unit_id") or "").startswith("__cg__")]
    if grouped and rng.random() < 0.4:
        item = rng.choice(grouped)
    texts = [str(item.get(key) or "") for key in ("translated_text", "protected_translated_text", "translation_unit_translated_text", "translation_unit_protected_translated_text")]
    text = rng.choice([*texts, texts[0] + "补一句。", texts[1].replace("的", "之"), texts[3].replace("的", "之") + "完。", item.get("source_text") or "", "", " 译文 ", "<f1-abc/> 占位", "字" * 20001])
    expected = rng.choice([None, None, None, *texts, " ".join(texts[0]), "别的"])
    return {
        "item_id": rng.choice([item["item_id"]] * 20 + ["nope", f" {item['item_id']} "]), "translated_text": text, "source": rng.choice(["user"] * 9 + ["agent", "x"]), "reason": rng.choice(["", " 顺一顺 ", "长" * 2001 if rng.random() < 0.1 else ""]),
        "expected_generation": rng.choice([None, None, None, None, generation]), "expected_translated_text": expected, "scope": rng.choice(["item", "item", "unit", "unit", "y"] if rng.random() < 0.1 else ["item", "unit"])}


def revision_case(rng, number, folder, scratch):
    checkpoint = json.loads((folder / CHECKPOINT).read_text(encoding="utf-8"))
    names = {str(entry["page_index"]): entry["path"] for entry in checkpoint["pages"]}
    pages = {int(page): json.loads((folder / name).read_text(encoding="utf-8")) for page, name in names.items()}
    kept = [name for name in (*names.values(), CHECKPOINT, "translation-manifest.json", "revisions.v1.jsonl") if (folder / name).exists()]
    generation = checkpoint["generation"]
    requests = [revision_request(rng, pages, generation + at) for at in range(rng.randint(1, 3))]
    spec = {"params": {"glossary_entries": compare.glossary_entries(rng, " ".join(str(item.get("source_text") or "") for item in next(iter(pages.values())))[:2000])}}
    files = {"../specs/translate.spec.json": rng.choice([json.dumps(spec, ensure_ascii=False), "{}", "["])}
    case = {"name": f"revise-{number}", "source": str(folder), "copy": kept, "files": files, "pages": names, "requests": requests}
    odd = rng.random()
    if odd < 0.45:
        work = prepare(scratch, case)
        left = killed_after(work, {**requests[0], "expected_translated_text": None, "scope": rng.choice(["item", "unit"])}, rng.randint(1, 8))
        shutil.rmtree(work.parent)
        files.update(left)
        if rng.random() < 0.2:
            files[".translation-revision-intent.v1.json"] = rng.choice(["{", "{}", "[]" if False else '{"record": {}}'])
        if rng.random() < 0.2:
            files[".page-001.json.abc.tmp"] = "x"
    elif odd < 0.5:
        files[rng.choice(list(names.values()))] = "[]"
    elif odd < 0.55:
        files[CHECKPOINT] = json.dumps({**checkpoint, **rng.choice([{"status": "in_progress"}, {"phase": "validating"}, {"generation": None}, {"pages": None}])})
    return case


def begin_case(rng, document):
    document = copy.deepcopy(document)
    at = rng.randrange(len(document["pages"]))
    document["pages"] = document["pages"][at:at + rng.randint(1, 5)]
    for index, page in enumerate(document["pages"]):
        page["page_index"] = index
    blocks = [block for page in document["pages"] for block in page["blocks"]]
    fixed = {}
    for block in rng.sample(blocks, min(len(blocks), rng.randint(0, 9))):
        fixed[block["block_id"]] = rng.choice(["分析受众", " 受 众。", "audience", "", "  ", "速度.", "半径。。"])
        term = rng.choice(["", "radius of the shell", "Radius of the  shell.", "ab", "电子 速度 v", "x " * 9, "ﬁeld Straße", block.get("text", "")[:40], None])
        block["metadata"] = rng.choice([{"fixed_translation_term_source": term}, {**(block.get("metadata") or {}), "fixed_translation_term_source": term}, None])
    text = " ".join(str(block.get("text", "")) for block in blocks[:5]) + " radius of the shell"
    glossary, prepared = ([{"source": source, "target": "已有"} for source in rng.sample(["RADIUS of the shell", "ab", "ﬁeld STRASSE", "x"], rng.randint(0, 3))] for _ in range(2))
    return {"document": mutate(rng, document, ["blocks", "metadata", "text", "bbox", "pages"]) if rng.random() < 0.3 else document, "fixed": rng.choice([fixed, fixed, fixed, None]),
            "glossary": glossary + compare.glossary_entries(rng, text), "prepared": prepared, "start": rng.choice([0, 0, -1, 1]), "end": rng.choice([-1, -1, 0, 1, 9]),
            "math_mode": rng.choice(["direct_typst", "direct_typst", "placeholder"]), "skip": rng.random() < 0.3, "files": rng.choice([{}, {}, {"page-001-deepseek.json": "[]"}, {"page-001.json": "[]"}, {"page-001.json": "{"}])}


def build(root, rng, count):
    requests = [["allocate", rng.choice(["", "deepseek_official", "other"]), [rng.choice([0, 1, 2, 3, 8, 9, 24, 25, 32, 33, 64, 200]), *(rng.choice([0, 0, 1, 2, 5, 40, 300]) for _ in range(3))]] for _ in range(count * 10)]
    documents = sorted(root.glob("*/ocr/normalized/document.v1.json"))
    documents = [json.loads(path.read_text(encoding="utf-8")) for path in rng.sample(documents, min(len(documents), 25))]
    documents = [document for document in documents if document.get("pages")]
    requests += [["begin", begin_case(rng, rng.choice(documents))] for _ in range(count)]
    return requests + build_stored(root, rng, count)


def build_stored(root, rng, count):
    folders = [path.parent for path in sorted(root.glob(f"*/translated/{CHECKPOINT}")) if len(list(path.parent.glob("page-*.json"))) <= 400]
    folders = [folder for folder in folders if json.loads((folder / CHECKPOINT).read_text(encoding="utf-8"))["pages"]]
    print(f"{len(folders)} 个有断点的任务")
    requests = [["checkpoint", whole_job(folder)] for folder in (folders if count >= 200 else rng.sample(folders, 5))]
    requests += [["checkpoint", scenario(rng, number, rng.choice(folders), [])] for number in range(count)]
    done = [folder for folder in folders if json.loads((folder / CHECKPOINT).read_text(encoding="utf-8"))["status"] == "complete" and len(list(folder.glob("page-*.json"))) <= 30]
    with tempfile.TemporaryDirectory() as scratch:
        requests += [["revise", revision_case(rng, number, rng.choice(done), Path(scratch))] for number in range(count)]
    for _ in range(count):
        requests.append(["identity", {
            "document": rng.choice(["{}", "中"]), "mode": rng.choice(["sci", "fast", ""]), "math_mode": rng.choice(["", " placeholder ", "direct_typst"]), "skip": rng.random() < 0.5, "rule": rng.choice(["", "software_manual", "zz"]),
            "custom": rng.choice(["", " 用“甲” "]), "domain": rng.choice([{}, {"domain": "物理", "summary": "s", "translation_guidance": "g", "preview_text": "p"}, {"preview_text": ""}]),
            "glossary": compare.glossary_entries(rng, "some words of text"), "streamed": rng.random() < 0.3, "start": 0, "end": rng.randint(0, 9), "batch": rng.choice([0, 1, 8]), "model": "m", "base_url": "https://x/",
            "preparation": rng.choice([None, None, {"mode": "terms", "sha": "x"}]), "fixed": rng.choice([{}, {}, {"p1-b1": "译"}]), "preview": rng.choice(["", "p", "预览"])}])
    return requests


if __name__ == "__main__":
    compare.main(build, expected, clean)
