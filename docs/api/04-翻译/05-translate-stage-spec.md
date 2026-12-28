# translate.stage.v1

`translate.stage.v1` 是 Rust API 启动翻译 worker 的稳定内部契约。外部调用者通常不需要直接写这个文件，但理解它有助于排查任务。

## 执行入口

Rust 会启动：

```bash
<后端程序> translate-only --spec <job_root>/specs/translate.spec.json --python <PYTHON_BIN>
```

`params.engine` 是 `agent` 时由后端程序自己翻；普通引擎还是 Python 的，它换成 `<PYTHON_BIN> -m retainpdf_pipeline.translate --spec …`。

## Spec 结构

```json
{
  "schema_version": "translate.stage.v1",
  "stage": "translate",
  "job": {
    "job_id": "20260616120000-abcdef",
    "job_root": "/data/jobs/20260616120000-abcdef",
    "workflow": "book"
  },
  "inputs": {
    "source_json": "/data/jobs/xxx/ocr/normalized/document.v1.json",
    "source_pdf": "/data/jobs/xxx/source/book.pdf",
    "layout_json": "/data/jobs/xxx/ocr/result.json"
  },
  "params": {
    "start_page": 0,
    "end_page": -1,
    "batch_size": 1,
    "workers": 100,
    "mode": "sci",
    "math_mode": "direct_typst",
    "skip_title_translation": false,
    "classify_batch_size": 12,
    "rule_profile_name": "general_sci",
    "custom_rules_text": "",
    "glossary_id": "",
    "glossary_name": "",
    "glossary_entries": [],
    "context_mode": "needed",
    "glossary_mode": "matched",
    "memory_mode": "matched",
    "model": "deepseek-flash",
    "base_url": "https://api.deepseek.com/v1",
    "credential_ref": "env:RETAIN_TRANSLATION_API_KEY",
    "preparation": "off",
    "reviewer_model": "",
    "reviewer_base_url": "",
    "reviewer_credential_ref": "",
    "tables": "keep"
  }
}
```

## 安全约定

- API key 不写入 spec 明文。
- `credential_ref` 指向运行时环境变量。
- Rust worker 启动时注入 `RETAIN_TRANSLATION_API_KEY`。
- 配置了审校 key（`reviewer_api_key` 或 `reviewer_credential_ref`）时，`reviewer_credential_ref` 写 `env:RETAIN_REVIEWER_API_KEY`，worker 启动时注入同名环境变量；没配置时写空串，Python 侧回退到翻译模型。走 Rust 模型执行器（`execution_connection`）时两个 key 环境变量都不注入。

## 表格翻译字段

- `tables`: `keep` / `translate`，默认 `keep`（旧 spec 没有这个 key，按 `keep` 读）。含义见「翻译参数」。provider.stage.v1 的
  `translation` 段带同样的字段。
- `toc`: `agent` / `translate`，默认 `agent`（2026-11-25；旧 spec 没有这个 key，按 `agent` 读）。含义见「翻译参数」。provider.stage.v1 的
  `translation` 段带同样的字段。

## 译前准备与审校字段

- `preparation`: `off` / `artifacts_only` / `terms` / `terms+style`，默认 `off`，含义见「翻译参数」。provider.stage.v1 的 `translation` 段带同样的字段。
- `reviewer_model`、`reviewer_base_url`: 原样透传，空串表示回退到 `model` / `base_url`。

## 产物

翻译 worker 成功后会写：

- `translated/translation-manifest.json`
- `translated/term-base.v1.json`、`translated/style-guide.v1.json`（仅 `preparation` 不为 `off` 时）
- 逐页 translation payload
- `artifacts/translation_diagnostics.json`
- `artifacts/translation_debug_index.json`
- `artifacts/translation_review.json`
- `artifacts/translation_qa.v1.json`：确定性 QA 报告（零 LLM 成本、只出报告）。环境变量 `RETAIN_TRANSLATION_QA=0` 关闭；生成失败只记日志，不影响任务。对已有任务离线重算：`python backend/pipeline/devtools/run_translation_qa.py --job-root <job_dir> [--output <path>]`。字段见 `backend/translation/retainpdf_translation/services/quality/qa/translation_qa.v1.schema.json`
- `artifacts/pipeline_summary.json`（2026-11-29 起多一个 `toc_upgrade`：补拆目录的结果，见下）

### 重翻时补拆目录（2026-11-29）

`inputs.source_json` 指着别的任务的规范化文档（重新翻译复用旧任务的 OCR）、里面的目录还没按现在的规则拆成条目
（一整块的 `table_of_contents`，或 11-25 到 11-28 的旧拆法、条目没有 `toc_entry_title_lines`）、`source_pdf` 在时，
worker 按原 PDF 的文字层补拆一份，写到**本任务**的：

- `ocr/normalized/document.v1.json`：补拆后的文档，`derived.toc_upgrade` 记 `{from, split, legacy_groups, legacy_resplit}`；
- `ocr/normalized/document.v1.report.json`：按补拆后的文档刷新过的报告；
- `md/images/`：原任务 OCR 图片的硬链接（跨盘时复制），本任务已经有就不动；
- `ocr/normalized/toc-upgrade.v1.json`：标记（`from`、`from_sha256`、`document`、`split`、`at`），最后写。

这次翻译（目录 agent、认上下文）都读补拆后的文档；stdout 一开始就打 `normalized document json:`、`normalization report json:`
指向这两份（Rust 按它更新任务记录，阅读页、实时译文、导出按补拆后的块号配译文）。渲染 spec 的 `source_json` 还指着原文档时
（渲染准备和翻译同时起），渲染看标记的 `from` 对得上就改用本任务的这份。原任务的文件不动；没拆出东西什么都不写；
文档本来就在本任务里、跟着 OCR 翻、译文目录里已有按原文档翻过页的断点时不补拆；只重新排版的任务不跑翻译阶段，照旧用原文档。
