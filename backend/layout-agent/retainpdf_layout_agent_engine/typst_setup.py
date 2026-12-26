"""找 Typst、字体目录、本机已有的 mitex（LaTeX 公式包）。

流水线有自己的一套（``retainpdf_pipeline.foundation.config``，还认后端首次启动下到数据目录的那份）。这里不 import 流水线：以后是流水线
来用这个包，反过来依赖就成环了。接进流水线时由它把找到的 Typst 和字体目录传进来；这里只给本地命令用，认同样的环境变量。
"""
from __future__ import annotations

import os
import re
import shutil
import sys
from pathlib import Path


def find_typst() -> str:
    explicit = os.environ.get("TYPST_BIN", "").strip()
    found = shutil.which(explicit or "typst")
    if not found:
        raise FileNotFoundError(f"TYPST_BIN 指向的 {explicit} 不能执行" if explicit else "没有找到 typst：装好放进 PATH，或者设 TYPST_BIN")
    return found


def find_font_dirs() -> tuple[Path, ...]:
    found: list[Path] = []
    for name in ("RETAIN_PDF_FONTS_DIR", "RETAIN_PDF_TYPST_FONT_DIRS"):
        found += [Path(part).expanduser() for part in re.split(f"[,{re.escape(os.pathsep)}]", os.environ.get(name, "")) if part.strip()]
    found += [parent / "resources" / "fonts" for parent in Path(__file__).resolve().parents]
    return tuple(dict.fromkeys(path for path in found if path.is_dir()))


def find_mitex() -> Path | None:
    """本机 Typst 包目录里最新的 mitex（流水线排公式用的同一个，桌面版、Docker 都带）；没有就 None，不去下载。"""
    roots = [os.environ.get("TYPST_PACKAGE_PATH", ""), os.environ.get("TYPST_PACKAGE_CACHE_PATH", "")]
    if sys.platform == "darwin":
        roots.append(str(Path.home() / "Library" / "Caches" / "typst" / "packages"))
    elif sys.platform == "win32":
        roots.append(os.path.join(os.environ.get("LOCALAPPDATA", ""), "typst", "packages"))
    else:
        roots.append(os.path.join(os.environ.get("XDG_CACHE_HOME") or str(Path.home() / ".cache"), "typst", "packages"))
    versions = [path.parent for root in roots if root for path in Path(root).glob("preview/mitex/*/lib.typ")]
    return max(versions, key=lambda path: [int(part) for part in re.findall(r"\d+", path.name)], default=None)


__all__ = ["find_font_dirs", "find_mitex", "find_typst"]
