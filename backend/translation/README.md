# retainpdf-translation

翻译包（`import retainpdf_translation`），和流水线 `retainpdf-pipeline`、公式包 `retainpdf-math`、底座包 `retainpdf-base` 并列。
只做一件事：把 OCR payload 变成可落盘、可回填、可渲染的翻译结果。

- 依赖：`retainpdf_base`（阶段事件、JSON 落盘、路径、密钥）、`retainpdf_math`（公式规则）、`requests`、`urllib3`、`PyMuPDF`；
  **不 import 流水线**（流水线依赖翻译包，反过来就成环；门禁 `check_translation_library_self_contained`、`tests/test_package.py`）。
- worker 外壳在流水线里：`backend/pipeline/retainpdf_pipeline/translate/`。Rust 用 `python -m retainpdf_pipeline.translate --spec ...`
  启动，外壳读 stage spec、建任务目录、写事件和 stdout 标签，再调这里的 `retainpdf_translation.public`。
- 测试：翻译的行为测试在 `backend/pipeline/devtools/tests/translation`（离不开 devtools 里的工具），`run_translation_tests.py`
  跑全套；这里的 `tests/` 只有包自己的冒烟测试（不 import 流水线、提示词随包、public 能单独导入）。

这里不负责 PDF 读取和写回，也不负责 MinerU 解包。

## 阶段边界

Translation 阶段的正式输入和输出固定为：

- 输入：
  `document.v1.json`、翻译策略参数、翻译输出目录
- 输出：
  逐页 translation payload、翻译摘要、翻译诊断

明确不负责的事情：

- 不直接消费 provider raw JSON、zip 或 unpacked 目录
- 不负责源 PDF 的页面写回、排版覆盖和最终 PDF 交付
- 不负责 OCR provider 上传、轮询、下载和 normalize 产物生成

## 默认翻译策略

默认策略按人工翻译流程设计，而不是把整页信息全部塞给模型：

1. 当前块优先
   每次翻译以当前 item 的原文为唯一输出对象。上下文、术语和文档记忆只能辅助理解，不能被翻译进当前块。
2. 术语按命中注入
   用户词汇表和自动文档记忆不会全量进入 prompt。主翻译链会先用当前 item 或当前 batch 的 source text 匹配术语，只把命中的 `preferred` 术语作为翻译偏好注入；`preserve/canonical` 这类硬约束优先通过占位保护处理。
3. 上下文按需注入
   完整普通正文段默认不带前后文，减少 prompt 体积并避免邻近段落被误翻进当前块。只有跨栏/跨页续接、候选续接、图注、连接词开头片段、短的不完整片段等场景才会带 reading-order 前后文。需要调试旧行为时可用 `mode="all"` 保留全量邻居上下文。
4. 质量兜底不可关闭
   `should_translate=true` 的 item 不能以空译文结束。普通翻译、短文本 retry、乱码修复和 agent repair 都应把空译视为可修复问题；高级选项可以控制上下文/术语/质量预算，但不应关闭最终空译修复保证。

### 高级选项

后端翻译请求支持三个高级选项，Rust API 会写入 stage spec 并传给 Python 翻译执行层：

| 字段 | 默认值 | 可选值 | 含义 |
| --- | --- | --- | --- |
| `context_mode` | `needed` | `needed` / `all` / `off` | 控制 reading-order 前后文。`needed` 只给不完整片段、续接段和图注等需要上下文的块；`all` 退回旧的邻居上下文行为；`off` 完全关闭前后文。 |
| `glossary_mode` | `matched` | `matched` / `all` / `off` | 控制用户词汇表注入。`matched` 只注入当前 item/batch 命中的术语；`all` 把整张表交给 prompt；`off` 不注入词汇表。 |
| `memory_mode` | `matched` | `matched` / `broad` / `off` | 控制自动文档记忆。`matched` 只注入当前 item/batch 命中的历史术语；`broad` 注入文档级摘要；`off` 关闭记忆注入。 |

这些选项只影响 prompt 上下文预算和术语/记忆注入范围，不影响最终质量兜底。空译、严重英文残留和占位符错误仍然必须进入后续修复链路。

默认执行时，自动文档记忆只在任务开始时读取一次 `JobMemorySnapshot`，worker 并发翻译期间不会实时写回
`job-memory.json`。这样可以避免大 PDF 高并发时反复锁文件、刷新 prompt 记忆和拖慢尾批次。需要调试旧行为时，
可以设置 `RETAIN_TRANSLATION_LIVE_MEMORY_UPDATES=1`，让结果回填阶段继续实时更新 job memory。

当前稳定交接点：

- 上游 OCR 阶段应先把 provider 结果收敛成 `document.v1.json`
- 下游渲染阶段应只消费这里落盘的翻译产物，不应再回头理解 OCR provider 私有字段

当前默认翻译产物协议：

- `translation-checkpoint.v1.json`
  翻译开始即创建，记录输入指纹、attempt、当前 phase、页级 pending item 和持久化进度。
  每次 dirty-page flush 后原子更新；它是恢复协议，不代表产物已经可以渲染。
- `translation-request-journal.v1.jsonl`
  独立于 checkpoint 的请求级 write-ahead journal。每次 LLM 调用在发出前持久化 `dispatch`，收到响应或明确失败后持久化 `terminal`；只记录请求哈希、阶段和结果类别，不保存 prompt、响应、API key 或 provider URL。
- `translation-manifest.json`
  只在未翻译条目校验通过后提交，记录页索引到翻译 payload 文件的稳定映射，供渲染阶段读取
  还会附带轻量元数据，例如 glossary 摘要、诊断摘要，以及 `invocation` 字段
  当前正式路径统一标记为 `stage_spec`
- 逐页 translation payload
  当前仍按每页一个 JSON 落盘，manifest 负责声明这些文件该如何被渲染阶段发现
- 阶段 spec
  `translate-only` 入口已支持 `job_root/specs/translate.spec.json`（`translate.stage.v1`）
- 调试产物
  - `artifacts/translation_diagnostics.json`
  - `artifacts/translation_debug_index.json`

## Translation Payload 口径

逐页 translation payload 现在分成两层：

1. 顶层 contract 字段
2. `metadata` 调试/桥接字段

顶层 contract 字段包括：

- `block_kind`
- `block_class`
- `layout_role`
- `semantic_role`
- `structure_role`
- `policy_translate`
- `asset_id`
- `reading_order`
- `raw_block_type`
- `normalized_sub_type`

当前约定：

- translation 的分类、style hint、policy、payload 回填和 diagnostics 主链优先只读这些顶层 contract 字段；宽泛载体/行为分类统一读 `block_class`
- `metadata` 可以继续保留，但职责只限于 debug、provider trace 和桥接 `continuation_hint/provider warning`
- `raw_block_type`、`normalized_sub_type` 继续写入以恢复旧 cache/retry/checkpoint，但只允许用于兼容投影和诊断，不作为新任务的权威业务分类
- 新逻辑不要再把 `metadata.layout_role`、`metadata.semantic_role`、`metadata.structure_role` 当正式语义入口
- 如果后续 block 语义变更，优先只改 `document.v1 -> TextItem -> payload` 这条 contract 投影，不要让下游模块各自再翻 `metadata`

恢复与兼容约定：

- 新任务先生成 `translation-checkpoint.v1.json`；通过导出校验后原子写 manifest，再把 checkpoint 提交为 `complete/committed`，渲染入口只接受二者同时完成
- worker 使用进程级文件锁保证同一 attempt 同时只有一个 checkpoint writer；进程崩溃后锁由操作系统释放
- 新 retry attempt 只读复制旧 attempt 的 checkpoint 和页 payload；输入指纹不匹配时显式放弃副本并从空目录开始，旧 attempt 保持不变
- 输入指纹同时包含 prompt hash、翻译协议/策略版本和路由策略版本；部署改变翻译语义后不会混用旧 attempt 的页结果
- checkpoint 的 phase 只能沿 `preparing -> policy_ready -> translating -> repairing -> validating -> committed` 前进，已经完成的 item 不允许重新退回 pending
- 通过校验的逐条译文会原子写入 unit cache 并 fsync；它是页级 flush 之间更细粒度的恢复层，但不能消除“上游已处理、响应在断线途中丢失”造成的重复请求歧义
- retry attempt 会一并复制 `translation-request-journal.v1.jsonl`；没有配对 terminal 的 dispatch 会被标为历史歧义，同一请求哈希再次发送时明确记录 `prior_ambiguous=true`。这能审计断网窗口，但在 provider 没有正式幂等协议时不能保证去重或避免重复计费
- Rust API 会把 journal 注册为 `translation_request_journal_jsonl` artifact，并在 Job Detail / diagnostics 返回 `translation_request_recovery`。活动歧义或 journal 损坏时，普通 rerun 和默认 translation retry 都会暂停；只有显式提交 `ambiguous_request_policy=accept_duplicate_risk` 才创建恢复任务，该接受记录会持久化到新任务的 `request_payload.translation.accepted_ambiguous_request_risk`
- 没有 checkpoint 的历史成功任务仍按旧 manifest 协议读取
- 翻译产物协议固定为 `translation-manifest.json` + 每页 payload，渲染阶段不再兼容旧的逐页 JSON 直扫模式
- 默认加载口径已经是 strict contract；缺少上述顶层字段的 payload 会直接报错
- Rust 主工作流调用的 `translate-only` worker 现在要求 `--spec`
- API 凭证不再要求写入 stage spec；spec 中使用 `credential_ref`，由运行时环境注入真实 key

## 调试闭环

现在有一套最小可复现链路，专门用来定位“某个 item 为什么没翻 / 降级 / 保留原文”：

1. 先看调试产物
   - `translation_diagnostics.json` 看全局统计
   - `translation_debug_index.json` 看 item 级索引
2. 再看单 item
   - `backend/pipeline/devtools/replay_translation_item.py`（实现在 `retainpdf_pipeline/entrypoints/`，后端走 `retainpdf-pipeline translation-replay`）
3. 需要批量回归时再接 promptfoo
   - `backend/pipeline/devtools/promptfoo/`
   - 先用 `scan_drift.py` 找 saved vs replay 漂移项，再用 `capture_case.py` 固化成 case artifact

Rust API 对应暴露了：

- `GET /api/v1/jobs/{job_id}/reports/translation`
- `GET /api/v1/jobs/{job_id}/translations`
- `GET /api/v1/jobs/{job_id}/translations/{item_id}`
- `POST /api/v1/jobs/{job_id}/translations/{item_id}/replay`

## 子目录与边界

一级目录按稳定职责划分。新代码优先放入这些目录，不要在根目录继续增加大文件。

包根目录只保留 `__init__.py` 和 `prompt_loader.py`。新代码不要在包根目录新增文件；
外部模块需要 translation 能力时，优先走 `public/`。

| 目录 | 职责 | 不该做的事 |
| --- | --- | --- |
| （流水线里的 `retainpdf_pipeline/translate/entrypoints/`） | worker 入口：translate-only、book translation pipeline。属于流水线，不在这个包里。 | 不放业务规则；翻译包不许反向依赖它。 |
| `workflow/` | 翻译流程编排、阶段调度、batch/worker 分配和主流程落盘。 | 不直接拼 provider HTTP payload；不写具体 policy 规则。 |
| `core/` | 稳定领域模型和数据协议：item contract、`document.v1` 读取、translation payload、manifest、orchestration。 | 不调用 LLM；不管理 job 生命周期。 |
| `services/` | 翻译业务能力：policy、continuation、classification、context、terms、memory、quality、agents、postprocess、results。 | 不做外部入口解析；不直接依赖 runtime pipeline。 |
| `llm/` | LLM provider、prompt 协议、缓存、响应解析、重试和校验入口。 | 不读取 OCR 文件；不决定页面级 workflow。 |
| `artifacts/` | 结构化诊断、debug index、review artifact、运行统计输出。 | 不承担业务决策；不调用 provider。 |
| `public/` | 给 runtime、rendering、ocr_provider 等 translation 外部生产代码使用的稳定门面。 | 不写业务逻辑；不把内部临时 helper 随手暴露出去。 |

### 外部公开入口

离线修复使用 `retainpdf_translation.public.prepare_relocated_translation_copy`：调用方先在
OCR 层得到标准化文档和块重定位映射，翻译 workflow 再负责新副本中的译文复用、
manifest/诊断引用重映射、checkpoint 指纹与 generation 更新。它不读取 provider
raw、不调用 OCR/LLM，也不修改源任务。副本的后续发布仍由既有持久化流程负责。
`CheckpointStore`、checkpoint 状态推进和指纹 helper 保持内部实现，不作为修复
脚本可调用的公共能力。该脚本不得通过翻译内部 import 或扩大 allowlist 绕过入口。

production 代码在 translation 外部引用本模块时，默认只允许：

- `retainpdf_translation.public`
  runtime、rendering、ocr_provider 共享的稳定 contract，例如 glossary entry、provider runtime 默认值、translation manifest 读取、item role helper、公式保护 helper、diagnostics writer。
- `retainpdf_pipeline.translate.entrypoints.*`（流水线里的 worker 外壳）
  CLI/worker 入口脚本使用。

以下 production 目录不应直接 import translation 内部实现：

- `runtime/pipeline/**`
- `render/**`
- `ocr/ocr_provider/**`
- `ocr/mineru_provider/**`
- `ocr/document_schema/**`

这些目录禁止直接引用：

- `translate.core`
- `translate.services`
- `translate.llm`
- `translate.workflow`
- `translate.artifacts`

如果这些外部模块确实需要新的 translation 能力，先把它设计成稳定 contract 后加到 `public/`，再由外部调用。

`public/` 必须保持 lazy facade：不要在 `retainpdf_translation/public/__init__.py` 顶层写
`from translate... import ...` 或 `from render... import ...`。新增导出时只登记到
`_EXPORTS`，由 `__getattr__` 按需加载，避免 translation 和 rendering 之间重新形成 import cycle。

### Devtools 与测试例外

`backend/pipeline/devtools/**` 和 `backend/pipeline/devtools/tests/**` 可以直接 import translation 内部模块，用来做：

- 单元测试内部规则、payload helper、LLM 协议和 policy 分支
- replay / promptfoo / repair runner 这类调试工具
- golden flow 或 schema 回归检查

这些是 debug/test-only 例外，不代表 production 代码可以照抄。新增普通运行链路、worker、OCR/normalize、rendering 或 runtime 代码时，
默认仍必须走 `retainpdf_translation.public`。如果某个 devtools 脚本将来会被 production 调用，应先把它需要的 translation 能力收口到
`public/`，再接入主链。

### 依赖方向

目标依赖方向：

```text
retainpdf_pipeline.translate（worker 外壳，在流水线里）
  -> retainpdf_translation.public / workflow，以及流水线的 foundation、retainpdf_base
retainpdf_translation（本包各层）
  -> 只依赖本包、retainpdf_base、retainpdf_math；不 import 流水线
     （门禁：check_translation_library_self_contained）
workflow
  -> core / services / llm / artifacts
core
  -> core
services
  -> core / llm / artifacts
llm
  -> core / artifacts
artifacts
  -> core
public
  -> core / workflow / llm provider runtime / artifacts
```

已经收口的边界：

- `core` 只放纯 contract、数据读取、payload 数据操作和文本规则，不 import `services`、`workflow` 或 `llm`
- `llm` 不再读取 `services/context`、`services/memory`、`services/quality`、`services/terms`
- `artifacts` 不再读取 `services/agents` 或 LLM control context；review 摘要构造在 `services/agents/review_artifact.py`
- `services` 可以组合 `core`、`llm` 和 `artifacts`，但不反向依赖 `workflow`

已删除的兼容 shim：

- `translation/from_ocr_pipeline.py` -> `translation/entrypoints/from_ocr_pipeline.py`
- `translation/translate_only_pipeline.py` -> `translation/entrypoints/translate_only_pipeline.py`
- `translation/item_reader.py` -> `translation/core/item_reader.py`
- `translation/session_context.py` -> `translation/services/context/session_context.py`
- `translation/services/context/models.py` -> `translation/core/context/models.py`
- `translation/services/context/unit_context.py` -> `translation/core/context/unit_context.py`
- `translation/services/terms/glossary.py` -> `translation/core/terms/glossary.py`
- `translation/services/terms/abbreviations.py` -> `translation/core/terms/abbreviations.py`
- `translation/services/terms/injection.py` -> `translation/core/terms/injection.py`
- `translation/services/quality/checks.py` -> `translation/llm/validation/quality.py`

这些 shim 已经退出主线。架构门禁会拒绝继续引用这些旧路径；新代码应直接引用真实路径。

### payload/parts 边界

`core/payload/` 只保留 payload contract 和数据操作：

- `manifest.py` 负责 translation manifest 读写协议。
- `ops.py` 负责通用 payload 字段读写。
- `translations.py` 负责翻译结果回填和状态字段。
- `formula_protection.py` 负责 payload 内公式保护标记。
- `template_contract.py`、`template_records.py`、`template_sync.py` 负责模板 contract、记录和同步。
- `parts/` 负责 payload 内部拆分后的纯数据处理，例如 apply、result entry、group split、result status、summary、translation units。

policy 相关 mutation/check/default 已迁到 `services/policy/payload_rules/`，统一策略状态写入在
`core/payload/parts/policy_state.py`，运行时策略判定在 `services/policy/verdict.py`：

- `policy_mutations.py`、`legacy_policy_mutations.py` 负责 policy 阶段写字段。
- `policy_defaults.py` 负责 reset 阶段的 foundational/default translatable 判定。
- `legacy_policy_checks.py` 负责 legacy policy 中 CJK、引用条目、mixed literal 的纯判定。
- `core/payload/parts/policy_state.py` 负责统一写入 `classification_label`、`should_translate`、
  `skip_reason`、`final_status`。
- `services/policy/verdict.py` 负责统一回答是否调用模型、是否允许保留原文、是否阻塞导出。
- `llm/result_canonicalizer.py` 的 `strip_injected_reminders`：模型照抄接口注入的 `<ip_reminder>…</ip_reminder>` 当译文时去掉，
  只剩它的当空译、照常重试（2026-11-03）。
- `services/policy/command_listing.py`：整块是命令行或代码（工具手册里的 Tcl、shell 命令和命令语法，OCR 常标成普通文字）时
  不送模型、保留原文（`command_listing`，2026-11-03）。只看原始原文：去掉成对的 `$…$` 公式后，代码记号占大头、英文虚词几乎没有。

禁止方向：

- `llm/providers/**` 不应 import `workflow`、`runtime.pipeline`、`rendering`。
- `policy/**` 不应 import `llm/providers` 或 `runtime.pipeline`。
- `payload/**` 不应 import `llm/providers`、`workflow`、`rendering`。
- `memory/**` 不应 import `llm/providers`、`workflow`、`rendering`。
- `translation/**` 整体不应 import `render`。

这些规则由 `backend/pipeline/devtools/check_pipeline_architecture.py` 逐步收紧。当前先卡住新增越界依赖，历史兼容入口会分批迁移。

当前架构门禁已经覆盖：

- 包根目录只允许 `__init__.py`、`prompt_loader.py`；流水线里的 worker 外壳只允许 `__main__.py`、`entrypoints/`、`translation_stage.py`
- 本包不许 import 流水线（`retainpdf_pipeline.*`，包括 worker 外壳）
- production 外部目录只能通过 `retainpdf_translation.public` 使用 translation contract
- `public/` 必须保持 lazy export，避免 eager import 拉起 workflow/rendering
- 已删除 shim 路径不可再引用
- translation 内部不得直接 import `runtime.pipeline`
- translation 整体不得直接 import `render`

## 主要流程

1. `core/ocr/` 读取统一中间层 `document.v1.json` 并抽取页面块
2. 如果入口给的是 provider 原始 JSON，则先由流水线的 `retainpdf_pipeline/ocr/document_schema/adapters.py` 转成 `document.v1`（生产上 OCR 阶段的 `normalize-ocr` 已经做完）
3. `workflow/pages.py` 生成每页翻译模板并加载 payload（逐页文件名约定在 `workflow/translation_workflow.py`）
4. `core/orchestration` 补齐布局区和编排元数据
5. `services/continuation` 先消费上游 `continuation_hint`，再用规则兜底，把连续段落合并成统一 translation unit
6. `services/policy` 根据模式决定跳过哪些块
7. `llm` 按 batch 调模型翻译、缓存和重试，并统一处理 placeholder/segment/fallback 控制
8. `core/payload` 把翻译结果回填到 page payload，并保存最终 JSON

补充约定：

- translation 主线不应该直接理解某个 OCR provider 的 raw JSON 结构
- translation 主线当前的默认落盘结果是“逐页 translation payload + translation-manifest.json”；这层负责产物内容和映射协议，不负责最终 PDF 文件名和渲染模式
- `document.v1` 里凡是已经带 `skip_translation` tag 的块，必须在 `core/ocr/json_extractor.py` 抽取阶段就被挡掉，不能再漏进翻译候选
- `abstract` 这类正文扩展语义可以继续进入翻译；`reference_entry`、`formula_number` 这类 provider 已明确标记跳过的块不应进入 payload
- 抽取阶段优先读取显式 `content.kind / layout_role / semantic_role / structure_role / policy.translate`；默认主链不再从 `derived.role / sub_type / raw_type / tags` 反推正文
- 抽取阶段会把 block 上的 `continuation_hint` 展开成 payload 里的 `ocr_continuation_*` 字段
- continuation 当前采用 provider-first 策略：优先消费同页 `intra_page` provider hint；跨页 `cross_page` hint 只在“相邻页 + 顺序明确 + layout_zone 命中页尾/页首阅读边界 + 文本长度足够”时受控消费，其余情况继续保留但不直接驱动拼接
- 如果只想排查 OCR 规范化是否有问题，优先看 `document.v1.report.json`
- Python 侧读取 report 摘要时，优先走流水线的 `retainpdf_pipeline/ocr/document_schema/reporting.py`

默认正文白名单现在固定为：

- `content.kind == "text"`
- 且 `policy.translate == true`

这意味着：

- 正文是否进入翻译链，应该在 normalize / adapter 阶段决定
- translation 默认主链不再重新猜 `footer/header/page_number/table/image/code/reference_content`
- `ref_text`、`mixed_literal`、`metadata_fragment` 这类旧本地 skip / rewrite 规则已经退出默认主链

## 术语表 v1

当前术语表链路分成两层输入：

- 命名术语表资源：由 Rust API 先落库，再通过 `glossary_id` 引用
- 任务内 inline 术语：直接随任务一起传入 `glossary_entries`

进入 Python 之前，Rust 侧会先完成：

- 术语条目归一化
- 去重
- 命名术语表与 inline 术语的合并
- 相同 `source` 的覆盖统计

Translation 阶段当前只做两件事：

- 把合并后的术语表注入到 LLM 控制上下文，作为翻译偏好提示
- 在翻译结束后统计术语命中情况，并写入 `translation-manifest.json`、诊断文件和 pipeline summary

运行时注入规则：

- LLM 调用前会按当前 item 或 batch 的源文命中术语，只把命中的 glossary 条目写入提示词
- 缩写表也按源文命中后再注入，避免无关缩写污染当前段落
- `preserve` / `canonical` 这类硬术语仍只对命中的源文片段生效，不做全书无条件替换
- 如果源文没有命中某个术语或缩写，该条目不会进入当前 prompt，也不会影响当前缓存 key

明确不做的事情：

- 不做翻译后强制替换
- 不保证每个术语一定命中
- 不直接解析 Excel 文件

## Agent v1

当前 agent 不是独立进程，也不是新的 provider gateway，而是 translation 服务层里的角色化能力封装。它们复用现有
`llm/shared/provider_runtime.py`，不绕过既有模型、base_url、api_key 和结构化输出协议。

已落地的角色：

- `TerminologyAgent`
  按当前源文命中术语和缩写，避免把整张术语表塞进每次 prompt。
- `ConsistencyReviewerAgent`
  对翻译结果做规则型质量检查，例如英文残留、placeholder 不一致、术语缺失。
- `RepairAgent`
  对可修复问题构造 LLM repair task，只修当前 item，不扩写上下文。
- `TranslationAgentRuntime`
  统一执行 LLM agent task，默认走 active provider 的 `request_chat_content`。
- `TranslationAgentCoordinator`
  作为服务层编排入口，把 terminology/review/repair 串成稳定接口。

第一版边界：

- agent 可以构造 task、执行 task、解析结果、写入诊断或 review artifact
- agent 不直接读取 OCR 文件、不决定页面级 workflow、不写最终 PDF
- agent 不引入新的 SDK；新增 provider 时仍先接 `llm/shared/provider_registry.py`
- 多 agent 编排先保持在 translation 内部，外部 API 只暴露稳定产物和诊断

当前主链接入：

- 翻译批次和乱码修复结束后，会进入 `agent_repair` 后处理阶段
- 默认 `RETAIN_TRANSLATION_REPAIR_PROFILE=fast`，agent repair 只拿小预算做兜底修复，避免少量异常段落拖慢整本书
- `fast` 默认最多修复 8 个候选项；候选很少时会按阻塞未译项数量收缩
- `quality` 会放大 agent repair 预算，适合重质量的离线任务
- 可通过 `RETAIN_TRANSLATION_AGENT_REPAIR_LIMIT=0` 彻底关闭
- 可通过 `RETAIN_TRANSLATION_AGENT_REPAIR=0` 跳过 agent repair 阶段
- 只修复英文残留、术语缺失、协议壳等可修复问题
- placeholder 数量/顺序错误、数学分隔符不平衡、上下文串入等硬错误只写 skip 诊断，不让 repair agent 猜

repair profile：

- `RETAIN_TRANSLATION_REPAIR_PROFILE=fast`
  默认模式。跳过重型乱码重构，保留小预算 agent repair 和最终空译收口。
- `RETAIN_TRANSLATION_REPAIR_PROFILE=quality`
  质量优先。启用更大的 agent repair 和最终恢复预算，适合对速度不敏感的任务。
- 单项覆盖：
  `RETAIN_TRANSLATION_GARBLED_RECONSTRUCTION=1`
  `RETAIN_TRANSLATION_AGENT_REPAIR=0|1`
  `RETAIN_TRANSLATION_AGENT_REPAIR_LIMIT=N`
  `RETAIN_TRANSLATION_FINAL_RECOVERY_MAX_ITEMS=N`
- 最终空译收口（final untranslated recovery）默认最多补 64 块加全书条目的 1%（2026-11-03 起；以前固定 64），快档、质量档
  一样；补不回来的块转成死信、保留原文、不阻断导出，超出名额的块照样卡导出门禁。

后续推进顺序：

1. 先把更多现有“翻译后检查 / 修复 / 术语注入”收口到 coordinator。
2. 再把失败重试、英文残留修复、术语一致性修复接成可配置 pipeline。
3. 最后再考虑跨段落一致性 agent 或文档级术语记忆 agent，避免一开始就改主流程太大。

## 并发与失败调度

- DeepSeek 官方 API 的默认翻译 workers 由 Rust API 解析为 `1000`。请求体里的 `translation.workers` 仍然可以覆盖。
- Python HTTP 连接池会按 `configured_workers` 放大，默认上限 `1000`；可用 `RETAIN_TRANSLATION_HTTP_POOL_MAX` 临时压低。
- 主翻译通道的普通预算仍按调用路径设置；timeout、429、5xx、连接错误会进入有界 transport recovery，默认最多 4 次 attempt、从首次 transport failure 起最多等待 60 秒。
- 可用 `RETAIN_TRANSLATION_TRANSPORT_RECOVERY_ATTEMPTS=N` 和 `RETAIN_TRANSLATION_TRANSPORT_RECOVERY_SECONDS=N` 调整；将 seconds 设为 `0` 可关闭这层断网恢复。
- transport attempt 在真正发送前必须先 fsync 请求 journal；并发 dispatch 使用约 5ms 的 group commit 窗口合并 fsync，journal 持久化失败会阻止请求离开进程。
- 尾部 transport retry 会在主队列之后执行，默认允许 2 次 HTTP attempt，并使用更长 timeout。
- 400/401/402/403 不重试。401/403（Key 无效、没权限）和 402（账户余额不足）还会让整份翻译停下：第一次被拒就在
  本次运行的诊断对象（`TranslationRunDiagnostics.record_credential_rejection`）上记下这组 base_url + Key，之后同一组
  凭据的请求不再发出去；批量翻译开始前、结束后和收尾修复前各查一次，被拒过就抛「翻译 API Key 被上游拒绝」
  （402 是「翻译 API 账户余额不足」），结构化失败分别归成 `auth_failed` 和 `upstream_quota_exhausted`，都不可重试。
  在飞的请求照常收完，已译的块照常落盘。只管默认的 legacy 引擎（Python 直接发请求）；agent 引擎和 Rust 执行器
  各自碰到 401/402/403 本来就停。
- 4xx 先看响应体的业务码（`llm/shared/upstream_error_codes.py`，2026-11-23）：429 不全是限流。余额、额度、预算用完
  （OpenAI `insufficient_quota`、`credit_balance_exhausted`、`*_spend_limit_exceeded`、`organization_usage_limit_exceeded`、
  `billing_hard_limit_reached`；Anthropic `details.error_code=enforced_spend_limit_reached`、官方地址没有 `retry-after` 的 429、
  400 的「credit balance is too low」「reached your specified ... API usage limits」；智谱 1113、1308–1321；千问
  `CommodityNotPurchased`、`PrepaidBillOverdue`、`PostpaidBillOverdue`、`BudgetLimitExceeded`、`Arrearage`、
  `AllocationQuota.FreeTierOnly`、Coding Plan 的 hour/week/month allocated quota exceeded；OpenCode「Policy budget exceeded」）
  抛 `UpstreamQuotaExhausted`：和 402 一样第一次就停、记下凭据、整份翻译停下，归 `upstream_quota_exhausted`，报错写
  「翻译 API 账户余额或额度不足（HTTP 429，OpenAI 业务码 insufficient_quota：额度不足）……」。智谱 1311、1315（Key 的套餐不能用
  这个模型）抛 `UpstreamAccessDenied`，和 401/403 一样停下，归 `auth_failed`。错误带 `status_code`、`provider_code`、`provider`。
  真限流（OpenAI 没码 / `rate_limit_exceeded` / `slow_down`，Anthropic 带 `retry-after` 的、`ramp_limit_exceeded`，智谱 1302、
  1305，百炼的 `insufficient_quota` 即 TPM 限流）照旧退避、认 Retry-After。agent 引擎两种协议、Rust 执行器
  （`model_executor/upstream_codes.rs`，操作记 `error_code=quota_exhausted`，回执带 `upstream_status`、`upstream_code`、`upstream_provider`，
  worker 写到报错上给任务失败的 `upstream`）规则相同，
  改一处要改另一处。
- 同一个文件里的另几类「重试没用」（2026-11-23，`fix/llm-request-codes`）：
  - **模型不可用**：OpenAI `model_not_found`、Anthropic `not_found_error`、千问 `ModelNotFound` / `model_not_found` /
    `model_not_supported` / `WorkSpaceNotFound` / `Endpoint.AccessDenied`（调了已下线的快照）/ `invalid_parameter_error` 且 message
    说模型没开通、不存在，智谱 1211，以及**任何 404**（接口地址写错也是 404）。抛 `UpstreamModelUnavailable`，和 401/403 一样
    第一次就停、整份停下，归 `upstream_model_unavailable`（`failure_category=auth`，前端按它给「去设置」入口；不可重试，`resume_from=translation`：改好模型后
    从翻译续跑）。只记「这组凭据 + 这个模型」（`record_credential_rejection(model=…)`），同一个 Key 的别的模型（审校等角色）照常用；
    `raise_if_credential_rejected` 带上 `model` 才会查到。以前每块各自失败，最后说不清原因。
  - **地区不支持**：OpenAI 403 `unsupported_country_region_territory`，或 403 的 message 说 country / region / territory not supported。
    抛 `UpstreamRegionUnsupported`（`UpstreamAccessDenied` 的子类），整份停下，失败码 `upstream_region_unsupported`（`failure_category=auth`，不可重试，`resume_from=translation`；
    2026-11-24 以前归 `auth_failed`，前端只能说成「凭据被拒、去换 Key」），`summary`「所在地区不支持这个
    翻译服务商」、`suggestion` 说换网络或换服务商、换 Key 没用（结构化失败读异常上的 `failure_summary` / `failure_suggestion`）。
  - **内容审核没过**：智谱 1301，千问 `DataInspectionFailed` / `data_inspection_failed` / `FaqRuleBlocked`，OpenAI `invalid_prompt` /
    `bio_policy` / `misalignment_policy_violation`（4xx 形态）。抛 `UpstreamContentRejected`：不重试、不记凭据、不停整份。普通翻译的
    单块入口（`translate_single_item_plain_text_with_retries`）接住它，这一块落成死信（`final_status=failed`、
    `degradation_reason=upstream_content_rejected`、`fallback_to=dead_letter_queue`、`error_taxonomy=content_policy`，错误轨迹记服务商、
    状态码、业务码），保留原文、不阻断导出、不进收尾补翻，翻译诊断记一条 `upstream_content_rejected`「内容审核未过」。批量请求被拦时
    批量路径本来就退到逐块，只有触发拦截的那块落死信；tagged-first、公式分段路径碰到它直接交给单块入口，不换路径再发。
  - **千问额度**：Coding Plan 的 `usage allocated quota exceeded`（约一小时恢复）按额度停；`Throttling.AllocationQuota`（兼容模式下是
    `insufficient_quota`）只有 message 说免费额度用完（free tier / free allocated / free trial / quota exhausted / 免费额度）才按额度停，
    否则照旧当 TPM 限流退避。OpenCode Go 套餐的 `rate-limited`（用量 meter）文档没写超额时回什么，不认。
  - 其它 4xx（409、415、422、405；413 按下面「单次请求太长」处理）不重试，结构化失败归 `upstream_bad_request`，`summary`「上游服务拒绝请求（422）：<服务商原话>」，
    原话只取响应体的 `error.message`（或顶层 `message`），压成一行、最多 160 字，不取请求正文和整个响应体。
  - agent 引擎：Anthropic 协议的请求按同一个判断，模型不可用抛 `ModelUnavailable`、地区抛 `RegionUnsupported`（都是 `StopRun`，
    停下原因 `model_unavailable` / `region_unsupported`，任务失败分别归 `upstream_model_unavailable` / `upstream_region_unsupported`），没有分类器时 404
    也当模型不可用；内容审核没过和其它不重试的 4xx 抛 `RequestRejected`（带 `status_code`，归 `upstream_bad_request`）。agent 按页请求，
    内容审核没过时整个 agent 阶段失败，还没有逐块保留原文。
  - Rust 执行器：操作 `error_code` 加 `model_unavailable`、`region_unsupported`（都暂停任务）和 `content_rejected`（不暂停，worker 抛
    `UpstreamContentRejected`，单块入口保留原文）；409、415 归 `provider_rejected_request`，413 归 `request_too_long`（以前 409、413 记成结果不明）。

- 回答不完整、单次请求太长（`llm/shared/output_limits.py`，2026-11-23）：
  - HTTP 200 但译文没写完——Chat `finish_reason` 是 `length` / `content_filter`（智谱另有 `sensitive`、`network_error`、
    `model_context_window_exceeded`，DeepSeek 另有 `insufficient_system_resource`），Responses `status=incomplete`（`max_output_tokens`、
    `content_filter`，其余原因同样算），Anthropic `stop_reason` 是 `max_tokens` / `model_context_window_exceeded` / `refusal`——
    以前有文字就收下，现在抛 `ModelOutputIncomplete`（`ValueError`，带半截文本）：批量请求留下已经用 `<<<END>>>` 写完的块、其余拆单块重翻；
    单块和「回答解析不了」一样重试一次，仍不完整就记失败（`degradation_reason=model_output_truncated` / `model_output_content_filter`，
    `fallback_to=retry_required`），等收尾补救，补救也不成保留原文记死信。
  - 单次请求太长——Anthropic 400「prompt is too long」/ 413 `request_too_large`、OpenAI `context_length_exceeded`（兼容接口的
    「maximum context length」）、智谱 1261、千问 `InternalError.Algo.InvalidParameter`——抛 `UpstreamRequestTooLong`（`HTTPError`，
    状态码照旧）：不换思考字段、不退 json_object 重发；批量拆成单块再发，单块还太长就保留原文记死信（`degradation_reason=request_too_long`，
    不再重试、不挡导出）。不记凭据、不让整份翻译停下。
  - Rust 执行器（`model_executor/limits.rs`，规则同上）照旧 fail-closed、不在 Python 里拆批：回答不完整的操作记 `failed` +
    `output_incomplete`（以前是 `ambiguous`），回执带 `finish_reason`；太长记 `failed` + `request_too_long`，`upstream_code` 是认出的码。
    worker 抛 `ExecutorOutputIncomplete` / `ExecutorRequestTooLong`，任务失败的说明写明原因。
  - agent 引擎：OpenAI 协议下回答不完整换成 `stop_reason=max_tokens` 交给 agent（最后一块当没交、重翻）；Anthropic 下
    `model_context_window_exceeded` 和 `max_tokens` 一样处理。请求太长 agent 不拆页，照旧按 400 失败。

## 模式说明

- `fast`
  不启用分类器。
- `sci`
  面向论文和技术文档，还会做领域推断。
- `precise`
  启用 LLM 分类器，只对可疑 OCR 块做额外判断。

## Policy Config 兼容说明

`services/policy/config.py` 里的 `build_translation_policy_config()` 目前还保留了几个旧字段，但它们已经不属于默认主链语义：

- `enable_narrow_body_noise_skip`
- `enable_metadata_fragment_skip`
- `metadata_fragment_max_page_idx`
- `enable_reference_zone_skip`
- `enable_reference_tail_skip`

当前约定是：

- 默认主链不会消费这些字段去重建旧 skip 逻辑
- 它们当前只作为 deprecated compatibility surface 保留，主要避免老测试/老调用方立刻报错
- 新代码不要再基于这些字段设计行为

注意：

- 这属于内部 Python translation policy contract，不是外部 HTTP API 契约
- 真实的“是否翻译”主决策仍应来自 `document.v1` 的显式 block policy

## 协作规矩

如果翻译模块单独分人维护，这里只负责“把 `document.v1.json` 变成稳定翻译产物”。

- 允许在这里改策略、并发、术语表、LLM 调度、payload 落盘和翻译诊断
- 不要在这里直接处理 provider raw OCR 结构，也不要把源 PDF 渲染逻辑塞回来
- 当前正式输出协议是“逐页 translation payload + `translation-manifest.json`”；渲染层应只消费这套协议
- 如果修改 payload 结构、manifest 字段语义或默认文件发现方式，必须同步更新 `runtime/pipeline`、`rendering`、README 和测试
- 术语表当前是翻译提示约束，不是渲染层规则，也不是 OCR 层规则；不要把术语逻辑扩散到其他模块
