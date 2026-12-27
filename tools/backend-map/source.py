"""读项目的配置，拿到数据，检查格式。格式说明在 README.md。"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

FORMAT = 1
COLLECT_TIMEOUT_SECONDS = 60
HTTP_METHODS = ("get", "post", "put", "patch", "delete", "head", "options")
RUN_STATUSES = ("ok", "failed", "running", "other")

_LIST = (list, "列表")
_TEXT = (str, "文字")
_NUMBER = ((int, float), "数字")
# 每一节：必填的、可省的
SECTIONS = {
    "flow": ({"id": _TEXT, "name": _TEXT},
             {"note": _TEXT, "ok": _NUMBER, "failed": _NUMBER, "after": _LIST, "endpoints": _LIST, "modules": _LIST, "code": _LIST}),
    "endpoints": ({"method": _TEXT, "path": _TEXT},
                  {"summary": _TEXT, "group": _TEXT, "module": _TEXT, "access": _TEXT, "code": _TEXT, "callers": _LIST,
                   "calls": _NUMBER, "measured": _NUMBER, "errors": _NUMBER, "slow": _NUMBER}),
    "runs": ({"id": _TEXT, "status": _TEXT},
             {"title": _TEXT, "kind": _TEXT, "started_at": _TEXT, "seconds": _NUMBER, "error": (dict, "对象"), "steps": _LIST}),
    "modules": ({"id": _TEXT, "name": _TEXT}, {"note": _TEXT, "code": _TEXT, "uses": _LIST}),
}


class MapError(Exception):
    """说给用的人听的错误。"""


class Project:
    def __init__(self, path: Path) -> None:
        path = path.expanduser()
        self.config_path = path / "backend-map.json" if path.is_dir() else path
        self.root = self.config_path.resolve().parent
        try:
            config = json.loads(self.config_path.read_text(encoding="utf-8"))
        except OSError as error:
            raise MapError(f"读不了 {self.config_path}：{error.strerror}") from None
        except ValueError as error:
            raise MapError(f"{self.config_path} 不是合法的 JSON：{error}") from None
        if not isinstance(config, dict) or not (config.get("command") or config.get("openapi")):
            raise MapError(f"{self.config_path}：要写 command 或 openapi，至少一个")
        self.name = str(config.get("name") or self.root.name)
        self.command = config.get("command")
        self.openapi = config.get("openapi")
        self.datasets = config.get("datasets") or [{"id": "default", "name": "默认"}]

    def dataset_names(self) -> list[dict]:
        return [{"id": dataset["id"], "name": dataset.get("name") or dataset["id"]} for dataset in self.datasets]

    def load(self, dataset_id: str | None = None) -> dict:
        dataset = next((item for item in self.datasets if dataset_id in (None, item["id"])), None)
        if dataset is None:
            raise MapError(f"没有叫 {dataset_id} 的数据")
        data = self._run(dataset.get("args") or []) if self.command else {}
        if self.openapi:
            data["endpoints"] = merge_endpoints(from_openapi(self.root / self.openapi), data.get("endpoints") or [])
        return checked(data)

    def _run(self, args: list[str]) -> dict:
        # "python3" 用正在跑的这个解释器，免得 PATH 上是另一个版本
        command = [sys.executable if part == "python3" else part for part in self.command] + list(args)
        try:
            done = subprocess.run(command, cwd=self.root, capture_output=True, text=True, encoding="utf-8", timeout=COLLECT_TIMEOUT_SECONDS)
        except subprocess.TimeoutExpired:
            raise MapError(f"取数据的命令超过 {COLLECT_TIMEOUT_SECONDS} 秒没跑完") from None
        except OSError as error:
            raise MapError(f"取数据的命令跑不起来：{error}") from None
        if done.returncode != 0:
            raise MapError(f"取数据的命令失败了：{done.stderr.strip()[-800:] or f'退出码 {done.returncode}'}")
        try:
            return json.loads(done.stdout)
        except ValueError:
            raise MapError("取数据的命令输出的不是 JSON（日志请写到 stderr）") from None


def from_openapi(path: Path) -> list[dict]:
    """OpenAPI（JSON）里的接口。很多框架能直接导出，不用写取数据的命令就有接口页。"""
    try:
        spec = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        raise MapError(f"读不了 OpenAPI 文件 {path}：{error}") from None
    found = []
    for route, item in (spec.get("paths") or {}).items():
        for method in HTTP_METHODS:
            operation = item.get(method)
            if operation is not None:
                found.append({
                    "method": method.upper(), "path": route,
                    "summary": operation.get("summary") or (operation.get("description") or "").split("\n")[0],
                    "group": (operation.get("tags") or [""])[0],
                })
    return found


def merge_endpoints(base: list[dict], extra: list[dict]) -> list[dict]:
    """两边都有的接口，`extra` 里写了的盖过 `base`。"""
    merged = {(item["method"], item["path"]): dict(item) for item in base}
    for item in extra:
        merged.setdefault((item.get("method"), item.get("path")), {}).update(item)
    return list(merged.values())


def checked(data: dict) -> dict:
    if not isinstance(data, dict):
        raise MapError("数据要是一个 JSON 对象")
    if data.get("format", FORMAT) != FORMAT:
        raise MapError(f"数据的 format 是 {data['format']}，这个版本只认 {FORMAT}")
    unknown = set(data) - {"format", "notes", *SECTIONS}
    if unknown:
        raise MapError(f"不认识的字段：{'、'.join(sorted(unknown))}")
    result = {"format": FORMAT, "notes": [str(note) for note in data.get("notes") or []]}
    for section, (required, optional) in SECTIONS.items():
        rows = data.get(section) or []
        for index, row in enumerate(rows):
            _check_row(f"{section}[{index}]", row, required, optional)
        result[section] = rows
    for index, run in enumerate(result["runs"]):
        for step_index, step in enumerate(run.get("steps") or []):
            _check_row(f"runs[{index}].steps[{step_index}]", step, {"name": _TEXT, "status": _TEXT}, {"seconds": _NUMBER, "flow": _TEXT})
    _check_links("flow", result["flow"], "after")
    _check_links("modules", result["modules"], "uses")
    return result


def _check_row(where: str, row: object, required: dict, optional: dict) -> None:
    if not isinstance(row, dict):
        raise MapError(f"{where} 要是一个对象")
    for key in required:
        if row.get(key) is None:
            raise MapError(f"{where} 缺 {key}")
    for key, value in row.items():
        kind = required.get(key) or optional.get(key)
        if kind is None:
            raise MapError(f"{where} 有不认识的字段 {key}")
        if value is not None and (not isinstance(value, kind[0]) or isinstance(value, bool)):
            raise MapError(f"{where} 的 {key} 要是{kind[1]}")
    if "status" in required and row["status"] not in RUN_STATUSES:
        raise MapError(f"{where} 的 status 只能是 {'、'.join(RUN_STATUSES)}")


def _check_links(section: str, rows: list[dict], key: str) -> None:
    ids = {row["id"] for row in rows}
    for row in rows:
        for target in row.get(key) or []:
            if target not in ids:
                raise MapError(f"{section} 里 {row['id']} 的 {key} 指向不存在的 {target}")
