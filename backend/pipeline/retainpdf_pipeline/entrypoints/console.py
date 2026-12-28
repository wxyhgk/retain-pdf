"""桌面打包脚本还检查有这个命令（PR 416 改掉以后整个包一起删）；归一化、翻译都在 Rust 程序里（`rust_api <子命令>`）。"""

from __future__ import annotations

import sys


def main(argv: list[str] | None = None) -> int:
    args = sys.argv[1:] if argv is None else argv
    print("usage: retainpdf-pipeline --help\n\nretainpdf-pipeline 已经没有子命令，改用 rust_api <子命令>。")
    return 0 if not args or args[0] in {"-h", "--help", "help"} else 2


if __name__ == "__main__":
    raise SystemExit(main())
