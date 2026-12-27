"""重放一条译文的开发入口；实现在 ``retainpdf_pipeline.entrypoints.replay_translation_item``。

安装包只带 ``retainpdf_pipeline``，不带 devtools/：以前实现放在这里，安装版的「重翻这一段」一点就报错（2026-12-27）。
后端调 ``retainpdf-pipeline translation-replay``；这个文件留给命令行和 promptfoo，``import`` 到的就是那个模块。
"""
from __future__ import annotations

import sys
from pathlib import Path

REPO_SCRIPTS_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_SCRIPTS_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_SCRIPTS_ROOT))

from retainpdf_pipeline.entrypoints import replay_translation_item as _implementation

if __name__ == "__main__":
    raise SystemExit(_implementation.main())
sys.modules[__name__] = _implementation
