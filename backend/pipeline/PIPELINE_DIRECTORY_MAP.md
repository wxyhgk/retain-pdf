# Python Pipeline Directory Map

这份文档只回答一个问题：

**现在要改 `backend/pipeline`，应该先进哪个目录。**

包内命名空间是 `retainpdf_pipeline`，翻译逻辑在独立包 [`backend/translation/`](../translation/README.md)
（`retainpdf_translation`）。源码树顶层只有 `retainpdf_pipeline/` 和 `devtools/`。

## 生产上 Rust 怎么调 Python

整书编排在 Rust（`retainpdf-runner` 的 `job_runner`），Python 每个阶段是一个独立进程，只靠文件交接
（spec 进、产物出）。阶段命令统一是 `python -m <模块> [子命令] --spec <job_root>/specs/<阶段>.spec.json`，
在 `backend/packages/retainpdf-data/src/worker_command/entrypoints.rs` 里拼：

```text
OCR        <后端程序> provider-ocr --spec …     GLM-OCR、按片并行的 Paddle、Paddle 官方 CLI、命令型 OCR（Rust，retainpdf-ocr）
           其余由 Rust 自己提交、轮询、下载（MinerU、Paddle 官方 HTTP）
规范化     <后端程序> normalize-ocr --spec …    （Rust，retainpdf-normalize；Python 版在 ocr/document_schema/，回填和测试用）
领域预热   <后端程序> prewarm-domain（agent 引擎）；普通引擎是 python -m retainpdf_pipeline.translate.entrypoints.domain_prewarm
翻译       <后端程序> translate-only（Rust，retainpdf-translate）；普通引擎转给
           python -m retainpdf_pipeline.translate
             -> translate/entrypoints/translate_only_pipeline.py
                -> translate/translation_stage.py -> retainpdf_translation
渲染       <后端程序> render-only（Rust，`backend/packages/retainpdf-render`；渲染前的精修、渲染后的译文质检、手机版也是 Rust）
```

辅助任务也是后端程序自己的子命令：`translation-replay`（重翻一条，不写回，2026-12-29 起）、`translation-revise`（改一条译文）、
`diagnose-failure`（失败诊断）。`retainpdf-pipeline` 里还留着后两个的 Python 版，只给命令行和对照用；重翻的 Python 版在
[`devtools/replay_translation_item.py`](./devtools/replay_translation_item.py)，给 promptfoo 用。对照 PDF、盖水印、书库合并、导出 Word 2026-12-28 起由后端自己做，没有子命令了。
`RUST_API_PYTHON_ENTRYPOINT_MODE` 已退役，设了也只告警。

## 只在本地用的入口

`retainpdf-pipeline` 的这两个子命令 Rust 不调，只给人工本地跑：

- `normalize-ocr`、`translate-only`：和上面生产阶段同一套契约，方便单独跑一段。单独渲染用 `rust_api render-only --spec …`。

子命令的分发在 [`retainpdf_pipeline/entrypoints/console.py`](./retainpdf_pipeline/entrypoints/console.py)。

## 最常见入口

- 改命令行入口：
  [`retainpdf_pipeline/entrypoints/`](./retainpdf_pipeline/entrypoints)，以及各阶段的 `__main__.py`
- 改 OCR 服务商接入：
  [`backend/packages/retainpdf-ocr`](../packages/retainpdf-ocr/README.md)（Rust）
- 改统一 OCR 契约：
  [`retainpdf_pipeline/ocr/document_schema/`](./retainpdf_pipeline/ocr/document_schema)
- 改翻译主链：独立包 [`backend/translation/`](../translation/README.md)；
  流水线里的 [`retainpdf_pipeline/translate/`](./retainpdf_pipeline/translate) 只是 worker 外壳
- 改渲染：[`backend/packages/retainpdf-render`](../packages/retainpdf-render)（Rust）；进程入口、渲染前后的精修和质检在 `retainpdf-worker` 的 `render.rs`

## 顶层目录地图

### `retainpdf_pipeline/entrypoints/`

- 作用：
  `retainpdf-pipeline` 命令的分发（`console.py`）和几个只属于命令行的入口（`revise_translation_item.py`、
  `diagnose_failure_with_ai.py`）。
- 不该做的事：
  不自己拼服务商流程，不直接碰翻译、渲染的深层实现。

### `retainpdf_pipeline/ocr/document_schema/`

- 作用：
  OCR 统一中间契约层。
- 进入条件：
  改原始 OCR -> `document.v1.json` 的适配、字段默认值、schema 校验时进这里。
- 关键文件：
  - [`normalize_pipeline.py`](./retainpdf_pipeline/ocr/document_schema/normalize_pipeline.py)
    规范化 worker（`python -m retainpdf_pipeline.ocr normalize-ocr`）。
  - [`adapters.py`](./retainpdf_pipeline/ocr/document_schema/adapters.py)
    原始结果 -> 规范化文档的总适配口；各家适配器在 `provider_adapters/`。
  - [`pdf_geometry.py`](./retainpdf_pipeline/ocr/document_schema/pdf_geometry.py)
    各家通用的几何：缩放到原文 PDF、没有真实行的块补行。
  - [`estimated_lines.py`](./retainpdf_pipeline/ocr/document_schema/estimated_lines.py)
    估行、拆行内公式片段。
  - [`finalize.py`](./retainpdf_pipeline/ocr/document_schema/finalize.py)
    规范化的最后几步（缩放 → 补行 → 刷新报告），所有规范化路径都调。
  - [`page_bounds.py`](./retainpdf_pipeline/ocr/document_schema/page_bounds.py)
    略微超出页边的块夹回页内。
  - [`reporting.py`](./retainpdf_pipeline/ocr/document_schema/reporting.py)
    规范化报告的读取和摘要。

### `retainpdf_pipeline/ocr/mineru_provider/`

- 作用：
  MinerU 压缩包解开以后的文件：找版面 JSON、把图片放到按页取图的目录（规范化阶段在用）。
  生产上 MinerU 的提交、轮询、下载由 Rust 做（`retainpdf-runner` 的 `ocr_flow/mineru*.rs`）。

### `retainpdf_pipeline/translate/`（翻译 worker 外壳）

- 作用：
  普通引擎的任务由 Rust 用 `python -m retainpdf_pipeline.translate` 启动的翻译 worker 外壳（agent 引擎是 Rust 的 `retainpdf-translate`）：读 stage spec、建任务目录、写事件和 stdout 标签。
  把 `document.v1.json` 变成翻译产物的逻辑在翻译包。
- 进入条件：
  改 worker 的 spec 读取、stdout 协议、任务目录时进这里；改翻译策略、LLM 调度、续句、payload 落盘、诊断去翻译包。
- 关键文件：
  - [`__main__.py`](./retainpdf_pipeline/translate/__main__.py)
    `python -m retainpdf_pipeline.translate` 进程入口。
  - [`translation_stage.py`](./retainpdf_pipeline/translate/translation_stage.py)
    翻译阶段门面。
  - [`entrypoints/translate_only_pipeline.py`](./retainpdf_pipeline/translate/entrypoints/translate_only_pipeline.py)
    翻译 worker 包装入口。
  - [`entrypoints/domain_prewarm.py`](./retainpdf_pipeline/translate/entrypoints/domain_prewarm.py)
    领域预热进程入口。

### `retainpdf_pipeline/foundation/`

- 作用：
  共享工具（`shared/`：任务目录、stage spec、结构化错误等）。
- 进入条件：
  改 stage spec 协议时进这里。

### `devtools/`

- 作用：
  测试、架构检查、调试、回归、探针、实验脚本。
- 不该做的事：
  不能反向成为主链路依赖。

## 快速判断

- “这是 worker 启动方式变化吗？”
  先看 Rust 的 `worker_command/entrypoints.rs`，再看各阶段 `__main__.py` 和 `retainpdf_pipeline/entrypoints/`
- “这是阶段顺序或阶段之间的输入输出变化吗？”
  先看 Rust 的 `retainpdf-runner` `job_runner`；生产行为以 Rust 侧为准
- “这是原始 OCR 适配或 schema 变化吗？”
  先看 `retainpdf_pipeline/ocr/document_schema/`
- “这是服务商接入问题吗？”
  先看 Rust 的 `ocr_flow/`（MinerU、Paddle HTTP），再看 `backend/packages/retainpdf-ocr`（GLM-OCR、按片的 Paddle、Paddle CLI、本地命令）
- “这是翻译结果不对吗？”
  先看翻译包 `backend/translation/retainpdf_translation/`；worker 外壳在 `retainpdf_pipeline/translate/`
- “这是 PDF 渲染不对吗？”
  先看 `backend/packages/retainpdf-render`（Rust）和排版引擎 `backend/rendering-engine`

## 三条边界红线

- 编排（Rust `job_runner`）不理解服务商原始 JSON，也不直接 import 服务商私有实现。
- `translate/` 和翻译包不消费服务商原始结构，只消费 `document.v1.json` 和翻译产物这些交接物。
- `ocr/`、`translate/` 之间不互相 import；共享的读写契约照抄一份，由
  `devtools/architecture_checks/stage_contract_duplicates.py` 盯着不分叉。

## 新人阅读顺序

1. [`README.md`](./README.md)
   整体目录、阶段契约和产物。
2. 这份地图
   知道改哪里。
3. 再按模块进入 `ocr/document_schema/` 的 README，以及翻译包的 README。
