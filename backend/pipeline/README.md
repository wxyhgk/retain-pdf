# pipeline（等着删）

Python 流水线 2026-12-29 删了：归一化在 `backend/packages/retainpdf-normalize`，翻译在 `retainpdf-translation-*`，
排版在 `retainpdf-render`，任务命令行是 `rust_api <子命令>`。评测和核对脚本在 [`backend/devtools`](../devtools/README.md)。

这里只剩一个能打印帮助的空包，因为桌面打包脚本还要它（`frontend/desktop/scripts/prepare-app.mjs` 检查有 `retainpdf_pipeline`，
打包 workflow 跑 `retainpdf-pipeline --help`，桌面的依赖清单从这里的 `pyproject.toml` 生成）。PR 416 合并以后整个目录删掉。
