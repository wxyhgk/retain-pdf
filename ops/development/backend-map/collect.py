#!/usr/bin/env python3
"""把 RetainPDF 的接口登记表、接口用量、任务库、领域依赖转成后端地图（`tools/backend-map`）的格式，打印成 JSON。

    python3 tools/backend-map ops/development/backend-map      # 打开网页
    python3 ops/development/backend-map/collect.py --data dev  # 只看数据；也能给一个数据目录

只读：库用只读方式打开，不连后端，不要密钥。书名、报错会出现在输出里，别提交、别发出去。
"""

from __future__ import annotations

import argparse
import ast
import json
import re
import sqlite3
import subprocess
import sys
from datetime import datetime
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(REPO_ROOT / "ops/development"))

from route_usage_report import ENDPOINT_RE, ROUTER_DIR_REL, SLOW_BUCKETS, load_registry, load_usage  # noqa: E402

APP_DATA = Path.home() / "Library/Application Support/retain-pdf-desktop/data"
RUN_LIMIT = 500
ERROR_CHARS = 400

CALLERS = {"web": "网页", "desktop": "桌面版", "worker": "翻译进程", "cli": "命令行", "ops": "运维", "multiuser": "多用户版（已停）",
           "agent": "AI agent", "none": "还没人用"}
ACCESS = {"public": "不用登录", "signed": "登录就能用", "admin": "只给管理员", "closed": "多用户下关闭"}
WORKFLOWS = {"book": "翻译整本", "translate": "只翻译", "render": "排版", "ocr": "识别"}
STATUSES = {"succeeded": "ok", "completed": "ok", "failed": "failed", "running": "running", "queued": "running"}
STAGES = {"ocr": "识别", "translate": "翻译", "render": "排版"}
MODULES = {
    "library": ("书库", "书、笔记、高亮、合集、全文检索、学习版"),
    "jobs": ("任务", "建任务、进度、重试、阅读页要的数据"),
    "ingest": ("上传", "收 PDF、查重、数页"),
    "files": ("文件", "成品和中间文件怎么取、怎么打包"),
    "glossaries": ("术语表", "术语的增删改查、导入导出"),
    "accounts": ("账号", "登录、谁能看什么（多用户版，已停）"),
    "providers": ("服务商", "密钥、调模型、阅读页提问的 AI"),
    "platform": ("平台", "同步、备份、字体、健康检查"),
}
# 每一步：名字、说明、前一步、用到的登记表文件（或具体接口）、代码
FLOW = [
    ("upload", "上传", "收下 PDF，建任务", [], ["ingestion.rs", "POST /api/v1/jobs", "POST /api/v1/documents/:document_id/translate"], ["ingest", "jobs"],
     ["backend/packages/retainpdf-ingest", "backend/packages/retainpdf-jobs/src/lifecycle"]),
    ("ocr", "识别", "把每页认成文字、公式、表格，整理成统一格式", ["upload"], ["POST /api/v1/documents/:document_id/ocr"], ["jobs", "providers"],
     ["backend/packages/retainpdf-ocr", "backend/packages/retainpdf-normalize"]),
    ("translate", "翻译", "逐块交给模型翻译", ["ocr"], ["model_requests.rs", "jobs/translations.rs", "glossaries.rs"], ["jobs", "providers", "glossaries"],
     ["backend/packages/retainpdf-translate", "backend/packages/retainpdf-translation-classic", "backend/packages/retainpdf-translation-agent"]),
    ("render", "排版", "把译文放回版面，生成 PDF；学习版、手机版也在这一步", ["translate"],
     ["POST /api/v1/documents/:document_id/study-version", "POST /api/v1/documents/:document_id/phone-layouts", "fonts.rs"], ["jobs", "files"],
     ["backend/rendering-engine", "backend/packages/retainpdf-render"]),
    ("read", "阅读", "阅读页：对照、笔记、高亮、提问", ["render"], ["jobs/reader.rs", "ask_sessions.rs"], ["library", "jobs", "providers"],
     ["backend/packages/retainpdf-jobs/src/reader"]),
    ("download", "下载", "成品 PDF、Word、整包", ["render"], ["jobs/files.rs"], ["files", "jobs"], ["backend/packages/retainpdf-files"]),
]


def module_dependencies(checker: Path) -> tuple[set[tuple[str, str]], dict[str, str]]:
    """架构检查里登记的领域依赖和包名。只读那两个常量，不执行脚本。"""
    wanted = {}
    for node in ast.parse(checker.read_text(encoding="utf-8")).body:
        if isinstance(node, ast.Assign) and isinstance(node.targets[0], ast.Name):
            if node.targets[0].id in ("ALLOWED_DOMAIN_DEPENDENCIES", "EXTRACTED_DOMAINS"):
                wanted[node.targets[0].id] = ast.literal_eval(node.value)
    return wanted["ALLOWED_DOMAIN_DEPENDENCIES"], wanted["EXTRACTED_DOMAINS"]


def modules(repo: Path) -> list[dict]:
    allowed, crates = module_dependencies(repo / "backend/api/scripts/check_architecture.py")
    return [{
        "id": domain, "name": MODULES.get(domain, (domain, ""))[0], "note": MODULES.get(domain, ("", ""))[1],
        "code": f"backend/packages/{crate}", "uses": sorted(target for source, target in allowed if source == domain),
    } for domain, crate in sorted(crates.items())]


def summaries(router_dir: Path) -> dict[str, tuple[str, str]]:
    """每个接口的说明（`///`）和它那一组的名字（文件头 `//!` 的第一句）。"""
    found = {}
    for path in router_dir.rglob("*.rs"):
        text = path.read_text(encoding="utf-8")
        first = re.match(r"//!\s*(.+)", text)
        group = re.split(r"[。：，（]", first.group(1))[0].strip() if first else path.stem
        pending: list[str] = []
        for line in text.splitlines():
            line = line.strip()
            if line.startswith("///"):
                pending.append(line[3:].strip())
            elif match := ENDPOINT_RE.match(line):
                found[f"{match['method']} {match['path']}"] = (" ".join(pending), group)
                pending = []
            elif line:
                pending = []
    return found


def endpoints(repo: Path, data: Path, notes: list[str]) -> tuple[list[dict], dict[str, list[str]]]:
    router_dir = repo / ROUTER_DIR_REL
    registry = load_registry(router_dir, repo)
    described = summaries(router_dir)
    usage = {"routes": {}, "route_stats": {}}
    usage_file = data / "diagnostics/route-usage.json"
    if usage_file.is_file():
        usage = load_usage(usage_file)
        notes.append(f"接口调用次数从 {usage['since'][:10]} 起累计；出错和快慢 2026-11-24 才开始记。更新到 {local_time(usage['updated_at'])}。")
    else:
        notes.append("这份数据里没有接口用量，调用次数是空的。")
    by_file: dict[str, list[str]] = {}
    rows = []
    for item in registry:
        by_file.setdefault(Path(item.router_file).relative_to(ROUTER_DIR_REL).as_posix(), []).append(item.key)
        stats = usage["route_stats"].get(item.key) or {"status": {}, "latency_ms": {}}
        summary, group = described.get(item.key, ("", ""))
        rows.append({
            "method": item.method, "path": item.path, "summary": summary, "group": group, "module": item.owner,
            "access": ACCESS.get(item.access, item.access), "callers": [CALLERS.get(user, user) for user in item.users],
            "code": handler_code(repo, item),
            "calls": usage["routes"].get(item.key, 0), "measured": sum(stats["status"].values()),
            "errors": stats["status"].get("5xx", 0), "slow": sum(stats["latency_ms"].get(bucket, 0) for bucket in SLOW_BUCKETS),
        })
    return rows, by_file


def handler_code(repo: Path, item) -> str:
    """处理函数在哪个文件；对不上就给登记它的文件。"""
    *parts, function = item.handler.split("::")
    folder = "jobs/" if "/router/jobs/" in item.router_file else ""
    for candidate in (f"{folder}{'/'.join(parts)}.rs", "/".join(parts) + ".rs"):
        if (repo / "backend/api/src/routes" / candidate).is_file():
            return f"backend/api/src/routes/{candidate} {function}"
    return f"{item.router_file} {item.handler}"


def local_time(text: str) -> str:
    moment = parse_time(text)
    return moment.astimezone().strftime("%Y-%m-%d %H:%M") if moment else "未知"


def parse_time(text: str | None) -> datetime | None:
    try:
        return datetime.fromisoformat((text or "").replace("Z", "+00:00"))
    except ValueError:
        return None


def seconds_between(start: str | None, end: str | None) -> float | None:
    begin, finish = parse_time(start), parse_time(end)
    return round((finish - begin).total_seconds(), 1) if begin and finish else None


def failure(raw: str | None, error: str | None) -> dict:
    try:
        detail = json.loads(raw or "{}") or {}
    except ValueError:
        detail = {}
    code, summary = detail.get("failure_code") or detail.get("category"), detail.get("summary")
    label = f"{summary}（{code}）" if summary and code else summary or code or "没有记原因"
    lines = [detail.get("root_cause"), detail.get("last_log_line") or detail.get("raw_error_excerpt") or error]
    kept = list(dict.fromkeys(str(line).strip() for line in lines if line))
    return {"code": str(label), "message": "\n".join(kept)[:ERROR_CHARS]}


def runs(db_path: Path, notes: list[str]) -> tuple[list[dict], dict[str, dict[str, int]]]:
    """最近的任务和每一步；每一步完成、失败的次数数全部的。库的版本对不上就少给一些，不报错退出。"""
    totals: dict[str, dict[str, int]] = {}
    if not db_path.is_file():
        notes.append("这份数据里没有任务库。")
        return [], totals
    connection = sqlite3.connect(f"{db_path.as_uri()}?mode=ro", uri=True, timeout=5)
    connection.row_factory = sqlite3.Row
    try:
        steps: dict[str, list[dict]] = {}
        for row in connection.execute("SELECT stage_key, status, COUNT(*) AS n FROM pipeline_stages GROUP BY 1, 2"):
            kind = STATUSES.get(row["status"], "other")
            stage = totals.setdefault(row["stage_key"], {})
            stage[kind] = stage.get(kind, 0) + row["n"]
        since = connection.execute("SELECT MIN(created_at) FROM pipeline_stages").fetchone()[0]
        if since:
            notes.append(f"流程上的完成、失败次数从 {since[:10]} 起累计，更早的任务没有记每一步。")
        jobs = connection.execute(
            """SELECT j.job_id, j.workflow, j.status, j.created_at, j.started_at, j.finished_at, j.error, j.failure_json, d.title
               FROM jobs j LEFT JOIN library_documents d ON d.document_id = j.document_id
               ORDER BY j.created_at DESC, j.job_id DESC LIMIT ?""", (RUN_LIMIT,)).fetchall()
        wanted = {row["job_id"] for row in jobs}
        for row in connection.execute("SELECT job_id, attempt, stage_key, status, created_at, finished_at FROM pipeline_stages ORDER BY job_id, attempt, stage_order"):
            if row["job_id"] in wanted:
                name = STAGES.get(row["stage_key"], row["stage_key"]) + (f"（第 {row['attempt']} 次）" if row["attempt"] > 1 else "")
                steps.setdefault(row["job_id"], []).append({
                    "name": name, "status": STATUSES.get(row["status"], "other"), "flow": row["stage_key"],
                    "seconds": seconds_between(row["created_at"], row["finished_at"]),
                })
    except sqlite3.Error as error:
        notes.append(f"任务库读不出来：{error}")
        return [], totals
    finally:
        connection.close()
    if len(jobs) == RUN_LIMIT:
        notes.append(f"任务只列最近 {RUN_LIMIT} 个。")
    return [{
        "id": row["job_id"], "title": row["title"] or row["job_id"], "kind": WORKFLOWS.get(row["workflow"], row["workflow"]),
        "status": STATUSES.get(row["status"], "other"), "started_at": row["started_at"] or row["created_at"],
        "seconds": seconds_between(row["started_at"], row["finished_at"]), "steps": steps.get(row["job_id"], []),
        **({"error": failure(row["failure_json"], row["error"])} if row["status"] == "failed" else {}),
    } for row in jobs], totals


def flow(totals: dict[str, dict[str, int]], by_file: dict[str, list[str]]) -> list[dict]:
    result = []
    for step, name, note, after, sources, used, code in FLOW:
        keys = [key for source in sources for key in (by_file.get(source, []) if source.endswith(".rs") else [source])]
        counts = totals.get(step)
        result.append({"id": step, "name": name, "note": note, "after": after, "endpoints": keys, "modules": used, "code": code,
                       **({"ok": counts.get("ok", 0), "failed": counts.get("failed", 0)} if counts else {})})
    return result


def data_dir(name: str) -> Path:
    if name == "app":
        return APP_DATA
    if name != "dev":
        return Path(name).expanduser()
    # worktree 里没有数据，用主检出的
    common = subprocess.run(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], cwd=REPO_ROOT, capture_output=True, text=True)
    main = Path(common.stdout.strip()).parent if common.returncode == 0 else REPO_ROOT
    return main / "data"


def collect(repo: Path, data: Path) -> dict:
    notes: list[str] = []
    rows, by_file = endpoints(repo, data, notes)
    recent, totals = runs(data / "db/jobs.db", notes)
    return {"format": 1, "notes": notes, "flow": flow(totals, by_file), "endpoints": rows, "runs": recent, "modules": modules(repo)}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="把 RetainPDF 的情况转成后端地图的格式")
    parser.add_argument("--data", default="dev", help="dev 开发环境，app 安装版，或者一个数据目录")
    args = parser.parse_args(argv)
    data = data_dir(args.data)
    if not data.is_dir():
        print(f"没有这个数据目录：{data}", file=sys.stderr)
        return 1
    json.dump(collect(REPO_ROOT, data), sys.stdout, ensure_ascii=False)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
