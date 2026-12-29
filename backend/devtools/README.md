# Devtools

开发时用的评测、重放、核对脚本，不进生产流程。生产代码都是 Rust，这些脚本要翻译、重翻、渲染时起编译好的 Rust 程序。

- `agent_lab/`：翻译 agent 的评测。造样例（或拿真实文档）按页交给 Rust 的翻译 agent，算硬指标，生成离线报告（原文页上叠译文，
  标出放不下的块）。用法见 [agent_lab/README.md](agent_lab/README.md)。
- `promptfoo/`：改提示词时重翻一批存下来的段落，和旧译文对比。用法见 [promptfoo/README.md](promptfoo/README.md)。
- `translation_debug_api.py`：查本机后端的翻译诊断接口（某一块怎么翻的、重翻一块）。
- `run_golden_flow.py`：核对一个翻完的任务：没有漏翻的块、译文 PDF 页数和原文一样；`--render-only` 先重新渲染一遍；
  `--list-samples`、`--check-manifest` 看 `tests/fixtures/pdfs/manifest.csv` 登记的样例。
- `golden_harness.py`：用固化的任务目录（`tests/fixtures/golden-jobs/`）校验翻译、渲染不变量，`--render` 真渲染一遍。
- `rust_command.py`、`render_worker.py`：上面几个起 Rust 程序用的。

跑测试（要有 `cargo`，会先编译用到的两个 Rust 小程序；模型是本机的假服务，不联网、不花钱）：

```bash
backend/.venv/bin/python -m pytest -q backend/devtools/tests
```

编好了的想直接用，设 `RETAIN_DEVTOOLS_BIN_DIR` 为放可执行文件的目录（例如 `target/release/examples`）。

生成词典、水印和数代码行的脚本在 `ops/development/`；归一化、翻译、渲染的测试都在各自的 Rust 包里，`cargo test --workspace` 一起跑。
