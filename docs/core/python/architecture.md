# Python 后端架构边界

这份文档描述 `backend/pipeline/retainpdf_pipeline` 的长期维护边界。目标不是减少文件数量，而是保证代码增长后仍能定位、测试和修改。

排版（译文 PDF）不在 Python：2026-12-28 起只有 Rust 的 `backend/packages/retainpdf-render`，`render/`、`runtime/`、`services/` 都删了。

## 总体分层

```text
entrypoints
  -> ocr / translate
    -> foundation、backend/base（retainpdf_base）
```

- `entrypoints/`
  命令行入口，只解析参数并调用稳定服务入口。
- `ocr/document_schema`、`ocr/mineru_provider`
  原始 OCR 结果变成 `document.v1`（生产用 Rust 的 `retainpdf-normalize`，这份给回填和测试）。
- `translate/`
  普通翻译引擎的 worker 外壳，翻译本身在 `backend/translation`。
- `foundation/`
  任务目录、阶段 spec、结构化错误。
- `backend/base`
  阶段事件、stdout 标签、JSON IO、路径、密钥。

核心规则：

- OCR provider raw payload 必须先进入 `document_schema`，产出 `document.v1`。
- 翻译主链只消费 `document.v1` 和 translation stage spec。

## 翻译层边界

```text
retainpdf_translation/workflow
  -> context
  -> policy
  -> memory
  -> llm
  -> payload
```

职责：

- `workflow/`
  翻译请求入口和执行门面。
- `context/`
  domain guidance、memory guidance 组合。
- `policy/`
  是否翻译、如何处理保留排版等策略。
- `memory/`
  job 级术语和保留排版记忆。
- `llm/`
  provider 调用、重试、校验和 fallback。
- `payload/`
  翻译产物协议。

禁止方向：

- `translate/translation_stage.py` 不直接 import `policy`、`llm`、`diagnostics` 内部细节。
- `translation` 不消费 provider raw JSON。

## OCR 边界

```text
ocr_provider / mineru
  -> document_schema
  -> document.v1
```

禁止方向：

- `translation` 不 import `ocr.mineru_provider`。

## 公共入口

上层优先只调用这些入口：

- `ocr.document_schema.normalize_pipeline`
- `translate.workflow`

如果新增入口，必须同时更新：

- 本文档。
- 对应目录 README。
- `backend/pipeline/devtools/check_pipeline_architecture.py`。

## 什么时候才继续拆文件

满足下面任一条件再拆：

- 一个文件超过 300 行且包含 3 种以上职责。
- 改一个小功能需要跨 5 个以上目录。
- 出现循环依赖。
- 同一逻辑重复出现在多个模块。
- 测试很难写，因为 IO、策略、数据结构混在一个函数里。

不满足这些条件时，优先补测试、补文档、补架构检查，而不是继续拆文件。
