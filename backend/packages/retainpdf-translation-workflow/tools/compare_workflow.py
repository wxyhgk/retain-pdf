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
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "retainpdf-translation-core/tools"))

import compare  # noqa: E402
from compare import EMPTY, mutate, run  # noqa: E402

from retainpdf_translation.core.payload import load_translations, save_translations  # noqa: E402
from retainpdf_translation.services.policy import build_translation_policy_config  # noqa: E402
from retainpdf_translation.services.terms import normalize_glossary_entries  # noqa: E402
from retainpdf_translation.workflow.checkpoint import resume, session as session_module  # noqa: E402
from retainpdf_translation.workflow.checkpoint.identity import build_translation_identity, legacy_translation_identities  # noqa: E402

CHECKPOINT = "translation-checkpoint.v1.json"
TODAY = re.compile(r"(?:%s)T\d\d:\d\d:\d\d(?:\.\d+)?Z" % "|".join(str(datetime.datetime.now(datetime.timezone.utc).date() + datetime.timedelta(days=days)) for days in (0, 1)))


def clean(text):
    return TODAY.sub("时间", text)


# ── Python 这边 ─────────────────────────────────────────────────────────────


def listing(folder):
    out = {}
    for path in folder.rglob("*"):
        name = path.relative_to(folder).as_posix()
        if path.is_file() and name != ".translation-checkpoint.lock":
            data = path.read_bytes()
            out[name] = data.decode() if "checkpoint.v1" in name or "revision" in name else hashlib.sha256(data).hexdigest()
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


def expected(folder, name, *args):
    return {"checkpoint": checkpoint, "identity": identity}[name](folder, *args)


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


def build(root, rng, count):
    folders = [path.parent for path in sorted(root.glob(f"*/translated/{CHECKPOINT}")) if len(list(path.parent.glob("page-*.json"))) <= 400]
    folders = [folder for folder in folders if json.loads((folder / CHECKPOINT).read_text(encoding="utf-8"))["pages"]]
    print(f"{len(folders)} 个有断点的任务")
    requests = [["checkpoint", whole_job(folder)] for folder in folders]
    requests += [["checkpoint", scenario(rng, number, rng.choice(folders), [])] for number in range(count)]
    for _ in range(count):
        requests.append(["identity", {
            "document": rng.choice(["{}", "中"]), "mode": rng.choice(["sci", "fast", ""]), "math_mode": rng.choice(["", " placeholder ", "direct_typst"]), "skip": rng.random() < 0.5, "rule": rng.choice(["", "software_manual", "zz"]),
            "custom": rng.choice(["", " 用“甲” "]), "domain": rng.choice([{}, {"domain": "物理", "summary": "s", "translation_guidance": "g", "preview_text": "p"}, {"preview_text": ""}]),
            "glossary": compare.glossary_entries(rng, "some words of text"), "streamed": rng.random() < 0.3, "start": 0, "end": rng.randint(0, 9), "batch": rng.choice([0, 1, 8]), "model": "m", "base_url": "https://x/",
            "preparation": rng.choice([None, None, {"mode": "terms", "sha": "x"}]), "fixed": rng.choice([{}, {}, {"p1-b1": "译"}]), "preview": rng.choice(["", "p", "预览"])}])
    return requests


if __name__ == "__main__":
    compare.main(build, expected, clean)
