#!/usr/bin/env python3
"""后端地图：把一个项目的流程、接口、任务、代码结构画成一个本机网页。

    python3 tools/backend-map <项目的 backend-map.json 或它所在的目录>
    python3 tools/backend-map <同上> --check     # 只检查数据对不对，不开网页

这个文件夹不认识任何具体项目：项目怎么接、数据是什么格式，见同目录的 README.md。只用 Python 标准库。
"""

from __future__ import annotations

import argparse
import json
import sys
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from source import MapError, Project

PAGE = Path(__file__).with_name("page.html")
DEFAULT_PORT = 4700


def make_handler(project: Project) -> type[BaseHTTPRequestHandler]:
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self) -> None:  # noqa: N802
            # 只认本机地址：别的网站把自己的域名指到 127.0.0.1 也读不到
            if (self.headers.get("Host") or "").rsplit(":", 1)[0] not in ("127.0.0.1", "localhost"):
                return self.reply(403, {"error": "只能从本机打开"})
            url = urlsplit(self.path)
            if url.path == "/":
                return self.send(200, "text/html; charset=utf-8", PAGE.read_bytes())
            if url.path == "/project":
                return self.reply(200, {"name": project.name, "datasets": project.dataset_names()})
            if url.path == "/data":
                try:
                    return self.reply(200, project.load((parse_qs(url.query).get("dataset") or [None])[0]))
                except MapError as error:
                    return self.reply(500, {"error": str(error)})
            return self.reply(404, {"error": "没有这个地址"})

        def reply(self, status: int, body: dict) -> None:
            self.send(status, "application/json; charset=utf-8", json.dumps(body, ensure_ascii=False).encode())

        def send(self, status: int, kind: str, body: bytes) -> None:
            self.send_response(status)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *_args) -> None:
            pass

    return Handler


def bind(project: Project, port: int) -> ThreadingHTTPServer:
    """端口被占了就换一个空的。"""
    try:
        return ThreadingHTTPServer(("127.0.0.1", port), make_handler(project))
    except OSError:
        return ThreadingHTTPServer(("127.0.0.1", 0), make_handler(project))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="backend-map", description="把一个项目的后端画成本机网页")
    parser.add_argument("project", type=Path, help="backend-map.json，或它所在的目录")
    parser.add_argument("--check", action="store_true", help="每份数据读一遍，只报对不对")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT)
    parser.add_argument("--no-open", action="store_true", help="不自动打开浏览器")
    args = parser.parse_args(argv)
    try:
        project = Project(args.project)
    except MapError as error:
        print(f"错误：{error}", file=sys.stderr)
        return 2
    if args.check:
        failed = False
        for dataset in project.dataset_names():
            try:
                data = project.load(dataset["id"])
                print(f"{dataset['name']}：" + "，".join(f"{key} {len(data[key])}" for key in ("flow", "endpoints", "runs", "modules")))
                for note in data["notes"]:
                    print(f"  注意：{note}")
            except MapError as error:
                failed = True
                print(f"{dataset['name']}：{error}", file=sys.stderr)
        return int(failed)
    server = bind(project, args.port)
    address = f"http://127.0.0.1:{server.server_address[1]}/"
    print(f"{project.name} 的后端地图：{address}（Ctrl-C 关掉）", flush=True)
    if not args.no_open:
        webbrowser.open(address)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
