# 翻译 agent 测试系统

持续评测翻译 agent（Rust 包 `backend/packages/retainpdf-translation-agent`）用的开发工具，不进生产流水线。方案见 `docs/ops/planning/translation-agent/`。

- `pages.py`：把文档整理成按页送给 agent 的输入。每块给类别、大概位置（第几页、哪一栏、上中下）、原文（行内公式 `$…$`、脚注标记 `{{fn:1}}`）、
  要不要翻、接续组、关系。跨页接续的后半段放进前半段那一页。
- `taxonomy.py`：RetainPDF 自己的块分类；`complex_sample.py` + `sample_layout.py`：按分类记好标准答案的复杂论文样例和排版器。
- 翻译 agent 本身（提示词、调用模型、校验、重翻、审校、断点）在 Rust 包里，这里起它的开发入口
  `backend/packages/retainpdf-translation-agent-engine/examples/agent_lab.rs`（第一次要编译；编好的放在别处就设 `RETAIN_DEVTOOLS_BIN_DIR`）。
  2026-12-29 从 Python 版换过来，评的就是正式流程那一套：总是先通读、带术语记忆、翻完审校；`--no-memory`、`--no-read`、`--review`、`--tools`
  这几个开关 Rust 版没有，去掉了。
- `long_book.py` + `long_sample.py`：长样例，一本约 20 页的 A5 小书（前言 + 7 章，文风各不相同），埋了跨章术语、
  同词异义（kernel、token）、缩写先用后定义、同一人和工具多种写法、期刊名和工具名、跨章引用、每章各自编号的参考文献。
- `sample_conference.py`、`sample_textbook.py`、`sample_manual.py`、`sample_essay.py`（+ `essay_text.py`）：Sonnet 造的 7–8 页样例：
  双栏会议论文、教科书一章（页边注、例题习题跨页）、技术手册（行内代码、目录、跨页表）、人文期刊文章（大量脚注、外文引文）。
- `metrics.py`：长样例的硬指标：术语一致率、同词异义按章正确率、保留原文正确率、缩写首次括注率、语气词保留率、人称保留率、
  跨章引用正确率。
- `report.py` + `report_template.html`：离线报告。原文页面上按框叠译文，浏览器里缩字号，缩到 5.5pt 还放不下的标出来；右栏是汇总、
  有问题的块、每块的原文译文和重翻前后。

```bash
cd backend/pipeline
../.venv/bin/python -m devtools.agent_lab --out /tmp/agent_lab     # 密钥从 ~/.config/retainpdf/test.env 读，不打印
open /tmp/agent_lab/report.html
```

样例用 `--sample` 选（`complex`、`long`、`conference`、`textbook`、`manual`、`essay`，登记在 `__main__.py` 的 `SAMPLES`）；`--structure section` 人文社科、通俗读物按节翻（正式流程默认这样），
不给是逐页；`--effort low` 和正式流程一样的思考档位。调度的状态（进度、术语表各版本、台账、通读结果 `reading.json`）在 `<out>/state/`。

同样的输入第二次跑走缓存；改了提示词（`PROMPT_VERSION`）或样例会自动重新请求；`--no-cache` 强制重跑，`--pages i,1` 只跑某几页。
离线测试（假模型，不发请求）在 `devtools/tests/agent_lab/`。
