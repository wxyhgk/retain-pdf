#!/usr/bin/env python3
"""每个 Rust 包单独编译一遍：只开它自己 Cargo.toml 里写的依赖和特性。

整个工作区一起编译时，一个包漏写的依赖、特性会被别的包打开而看不出来，单独开发这个包才报错。
每个包编译两次：平常的（不带测试用的依赖），和连测试、例子一起的。

用法：check_packages_alone.py [包名…]，不写就是全部。
"""
from __future__ import annotations

import json
from pathlib import Path
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[2]


def packages() -> list[str]:
    metadata = subprocess.run(
        ["cargo", "metadata", "--format-version", "1", "--no-deps", "--locked"],
        cwd=ROOT, check=True, capture_output=True, text=True,
    )
    return sorted(package["name"] for package in json.loads(metadata.stdout)["packages"])


def main(names: list[str]) -> int:
    known = packages()
    if unknown := sorted(set(names) - set(known)):
        print(f"没有这些包：{', '.join(unknown)}", file=sys.stderr)
        return 2
    started, failed = time.monotonic(), []
    for name in names or known:
        for extra in ([], ["--all-targets"]):
            command = ["cargo", "check", "--locked", "--quiet", "-p", name, *extra]
            done = subprocess.run(command, cwd=ROOT, capture_output=True, text=True)
            if done.returncode:
                failed.append(name)
                print(f"== {' '.join(command)}\n{done.stderr}", file=sys.stderr, flush=True)
                break
    print(f"单独编译 {len(names or known)} 个包，{len(failed)} 个不过，用时 {time.monotonic() - started:.0f} 秒")
    if failed:
        print(f"不过的：{', '.join(failed)}。多半是 Cargo.toml 漏写了依赖或特性。", file=sys.stderr)
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
