# retainpdf-toc-agent

RetainPDF 的目录 agent：一本书的目录一次翻完，逐条检查，正文里同名的标题用同一个译名。
方案见 [表格和目录的 agent 翻译与排版](../../docs/ops/planning/toc-agent/20261125-用户定：表格和目录的agent翻译与排版.md)。

## 怎么跑

和普通翻译**同步**：任务的 `translation.toc` 是 `agent` 时，流水线（`retainpdf_pipeline/translate/toc_stage.py`）给翻译请求一个
`fixed_translations_fn`；翻译一开头，底座（`retainpdf_translation/workflow/fixed_translations.py`）在另一个线程里调它，和领域识别同时跑，
引擎开始翻之前等它。它返回 {块号: 定译}——目录条目（「章号 译名」）和正文里对上的标题——写进块的元数据，两个引擎见了都不再发请求。
它失败（网络、Key、模型回的不对）只打日志，照常翻，不会比没有它差。

1. 取条目：归一化时按文字层拆出来的目录条目块（`structure_role = toc_entry`）；带公式的、不翻的不碰。
2. 一轮：同样的原文只问一次（「References」每章都有），模型回 `{"translations": [{"k", "zh"}]}`；逐条检查（空的、没译、
   多了原文没有的数字——章号页码混进来、丢了数字、太长、没按术语表、写成多行），没过的连原因退回重交，最多 3 轮；还没过的不给定译。
3. 正文标题：原文一样（不计大小写、空白、首尾标点）就用同一个译名；带章号的去掉章号比，译文前面照样带章号。
4. 结果和缓存：`translated/toc-agent.v1.json`。输入一样（条目、标题、术语表、模型、提示词版本）续跑直接用，定译不变。定译不进翻译 checkpoint 的指纹（2026-11-26 起；以前进，目录 agent 第一次失败、重试成功时整本作废重翻）。

包里有两个 Python 包：

- `retainpdf_toc_agent`：核心（循环、检查、标题对照、交接格式 `contract.py`；认上下文在子包 `context`），**只用标准库**，测试钉着。
  `translate_toc(entries, headings, chat_fn=…, glossary=…)`，`chat_fn(messages, *, purpose, response_format)` 返回 `ChatResult` 或字符串。
- `retainpdf_toc_agent_engine`：接线，`toc_chat_fn` 接翻译底座的 `request_chat_content`（同一套重试、协议、Rust 执行器、用量台账，
  阶段记成 `toc_translation`）；`toc_fixed_translations(document, …)` 从 document.v1 取条目和标题、读写缓存。

## 符号表（2026-11-29）

论文的符号表（Nomenclature / Notation / List of Symbols / Abbreviations）和目录一样原位替换，说明要翻，译名还当这本书的术语。
方案见 [用户定：符号表原位替换和术语](../../docs/ops/planning/toc-agent/20261129-用户定：符号表原位替换和术语.md)。

- 跟着同一个开关 `translation.toc = agent`、同一个 `fixed_translations_fn`：目录和符号表各翻各的，一样出错不连累另一样。
- 取条目：归一化时按文字层拆出来的符号表条目块（`structure_role = symbol_entry`，流水线 `ocr/document_schema/symbol_pages.py`），
  要翻的只是说明（`symbol_entry_description`，不含单位）；符号、单位只给模型作参考。说明里夹着公式的条目归一化时就标了不翻。
- 核心 `translate_symbols(entries, chat_fn=…, glossary=…)`（`symbols.py`，提示词 `symbol_translate.v1`）：同样的说明只问一次，
  检查和目录一样（是中文、数字没丢没多、不太长、按术语表），最多 3 轮。接线 `symbol_fixed_translations(document, …)`，
  结果和缓存 `translated/symbol-agent.v1.json`（和目录的缓存分开）；请求标签 `toc-translate-symbols`，用量台账照旧记成 `toc_translation`。
- 定译交给翻译底座以后，底座把「说明原文 → 译名」当这本书的术语（`retainpdf_translation/workflow/fixed_translations.book_terms`，
  用户术语表里有的原文不加），正文开翻前就在翻译上下文里。

## 认上下文（R2，2026-11-28）

任务里跑的是 Rust 版（2026-12-29 起）：核心在 `retainpdf-toc-agent` 的 `context`，拆目录、检测文字行在 `retainpdf-normalize`，接线在
`retainpdf-translate` 的 `toc_context.rs`。规则、提示词、结果文件都一样，下面写的是 Python 版的文件；扫描件的小模型见 `RETAINPDF_OCR_MODEL_DIR`。

原位替换只换标题的字，要先搞清楚哪几段字是同一条、每段字是什么。方案见
[R2：认上下文的 agent](../../docs/ops/planning/toc-agent/20261128-R2：认上下文的agent.md)。

- 翻译开始前（流水线 `translate/toc_context_stage.py`）：流水线按拆条目的规则出草稿（`toc_pages.page_draft`，每段字的角色
  title / number / label / leader / page / author / header / other、归哪一条；规则不认的块也给候选）。扫描件（没有文字层、或文字层
  看不见）用 rapidocr 在图上检测文字行当框（`toc_scan_lines.py`，截图上画框和片段 id）；没装 rapidocr 就跳过那一页、记原因。
- 核心 `retainpdf_toc_agent.context`：算「拿不准」的信号（条目少、页码少、页码倒退、双栏、页码在左、字族多、没认出的作者行、
  没页码的多行条目、扫描件、和正文标题对不上、翻译检查退回、规则不认）。2026-11-29 用户定「每页都让模型看框循环」：**model 档每页都问**，
  信号只当提示（`hints`：「规则觉得这里可能有问题：…」）。模型看截图和行片段，只能用工具改角色和归属（`set_role`、`merge`、`split`、`attach`、`keep`、`set_level`、`continue_from_prev_page`、
  `move`（排条目顺序，双栏先左后右）、`not_toc`、`done`、`give_up`），改完就检查，最多 3 轮；不过按规则草稿走，规则草稿也不过整页保留原文。
  扫描件上 OCR 认坏的页码（在页码列、短得像个数）照样算页码；索引页提示词让模型直接回 `not_toc`（提示词 `toc_context.v3`）。
  R3（2026-11-29）Haiku 跑 15 页、21 次请求约 25 万输入 token，结果见方案文档。
- 接线 `retainpdf_toc_agent_engine.context`：文字层看不看得见、截图（长边 1400 像素，叠行号）、结果和缓存 `translated/toc-context.v1.json`
  （输入一样重放，不再调模型）；请求标签 `toc-translate-context`。改过的条目由流水线写回归一化文档（`toc_pages.apply_toc_context`），
  字段和拆条目时一样，另加 `toc_entry_keep_original`、`toc_entry_author_lines`、`toc_entry_text_layer` 等。
- 子开关 `RETAINPDF_TOC_CONTEXT`（挂在 `translation.toc = agent` 下）：`off`（默认，R3 实测前不开）/ `rules`（只记信号、不发请求）/ `model`（每页都问）。

## 还没做

- 符号表还没接认上下文的模型（没有分隔符、两栏、OCR 漏行这些规则拿不准的表现在整块不动）。

- 扫描件的目录页（没有文字层、没拆出条目）：看页面截图认条目（执行器已能收图）。认上下文用 rapidocr 检测的行框，不看图认条目。
- 跟着 OCR 翻（`ocr_stream_dir`）时，后面才到的页上的正文标题拿不到定译（目录在前几页，条目照样有）。

## 测试

```bash
python -m pytest backend/toc-agent/tests
```
