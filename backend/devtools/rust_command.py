"""起 Rust 的开发小程序，把它标准输出的最后一行 JSON 读回来。只用标准库。"""

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]


def run(package: str, example: str, *args: str, stdin: str = "") -> dict:
    """`cargo run` 会先编译（没改就很快）。编好了的想直接用，设 `RETAIN_DEVTOOLS_BIN_DIR` 为放可执行文件的目录。

    结果以外的输出（请求日志、编译信息）都转到标准错误；退出码不是 0 抛 RuntimeError。
    """
    bin_dir = os.environ.get("RETAIN_DEVTOOLS_BIN_DIR", "").strip()
    if bin_dir:
        command = [str(Path(bin_dir) / example)]
    else:
        manifest = str(REPO_ROOT / "Cargo.toml")
        command = ["cargo", "run", "--quiet", "--release", "--manifest-path", manifest, "-p", package, "--example", example, "--"]
    done = subprocess.run([*command, *args], input=stdin, capture_output=True, text=True, encoding="utf-8")
    *logs, last = done.stdout.splitlines() or [""]
    for text in ("\n".join(logs if done.returncode == 0 else [*logs, last]), done.stderr.strip()):
        if text:
            print(text, file=sys.stderr)
    if done.returncode != 0:
        raise RuntimeError(done.stderr.strip() or f"{example} exited with {done.returncode}")
    return json.loads(last)
