# 翻译层说明

本文记录当前 Python 翻译层的稳定边界、目录职责和排查入口。这里描述的是主线契约，不记录临时迁移过程。

## 位置与职责

翻译层是独立包 `retainpdf-translation`（`import retainpdf_translation`），和流水线、公式包、底座包并列：

```text
backend/translation/retainpdf_translation/
```

流水线里的 `backend/pipeline/retainpdf_pipeline/translate/` 只剩 worker 外壳（`__main__.py`、`entrypoints/`、
`translation_stage.py`）：外壳读 spec、建任务目录，
再调翻译包的 `retainpdf_translation.public`。翻译包只依赖 `retainpdf_base`、`retainpdf_math`，不 import 流水线。
2026-12-28 起任务里的翻译由 Rust 版（`<后端程序> translate-only`，`backend/packages/retainpdf-translate`）启动：全由它自己做完，
不再转给 `python -m retainpdf_pipeline.translate`，那份只给对照和测试用。两边的断点、产物、事件一样，删掉 Python 版之前改一边要改两边。
翻译的测试仍在 `backend/pipeline/devtools/tests/translation`。

2026-11-20 起翻译拆成底座和引擎（[方案](../../ops/planning/translation-package/20261120-翻译包拆成底座和两个引擎.md)）：

| 包 | 目录 | 管什么 |
| --- | --- | --- |
| `retainpdf-translation`（底座） | `backend/translation/retainpdf_translation/` | 读文档、接续段、页面策略、回填、断点、清单、质检、请求层、提示词、用量；执行入口和引擎登记表 `workflow/engines.py` |
| `retainpdf-translation-classic`（普通翻译引擎，`translation.engine=legacy`） | `backend/translation-classic/retainpdf_translation_classic/` | 批量逐块翻、流式跟着 OCR 翻、乱码重构、修复兜底、译前准备、任务记忆、结果缓存（精修、编辑部 2026-12-28 换成 Rust 的 `retainpdf-translation-refine`） |
| `retainpdf-table-agent`（表格 agent，2026-11-25 从普通翻译引擎拆出来） | `backend/table-agent`：核心 `retainpdf_table_agent`（只用标准库），接线 `retainpdf_table_agent_engine`（依赖底座） | 表格翻译：一张表一个循环、逐格校验、整表保留原文；流水线表格翻译阶段直接调 |
| `retainpdf-toc-agent`（目录 agent，2026-11-25） | `backend/toc-agent`：核心 `retainpdf_toc_agent`（只用标准库），接线 `retainpdf_toc_agent_engine`（依赖底座） | 目录翻译：整本书的目录一次翻完、逐条检查，译名对到正文同名标题；`translation.toc=agent` 时和普通翻译同步跑，结果作为定译交给引擎（底座 `workflow/fixed_translations.py`） |
| agent 引擎（`translation.engine=agent`） | `backend/translation-agent`：核心 `retainpdf_translation_agent`（只用标准库），接线 `retainpdf_translation_agent_engine`（依赖底座） | 通读、按节翻、审校 |

普通翻译包目录结构和底座一样（下面「目录分层」说的目录在两个包里各有一部分），依赖底座，底座不 import 它。

它只负责把标准化 OCR 文档变成可渲染的翻译产物：

```text
document.v1.json
-> per-page translation payload
-> translation-manifest.json
-> translation diagnostics/debug index
```

翻译层不负责：

- 调用 OCR provider、下载 provider zip 或解析 provider raw JSON。
- 修改源 PDF、擦除英文、生成 Typst overlay 或写最终 PDF。
- 直接处理 Rust API 的 HTTP 请求和 job 状态机。

稳定上游输入是 `ocr/normalized/document.v1.json`。稳定下游输出是 `translated/translation-manifest.json` 加逐页 payload JSON。

## 主入口

外部和 stage worker 不应直接拼翻译内部模块，优先走这些入口：

- `<后端程序> translate-only --spec <job_root>/specs/translate.spec.json`；Python 版 `python -m retainpdf_pipeline.translate --spec …`
  `translate.stage.v1` worker，要求 `--spec <job_root>/specs/translate.spec.json`。
- `<后端程序> prewarm-domain --spec <job_root>/specs/domain-prewarm.spec.json`；Python 版 `python -m retainpdf_pipeline.translate.entrypoints.domain_prewarm --spec …`
  OCR 期间先做识别领域的辅助进程（`domain_prewarm.stage.v1`，不是任务阶段）：提交 OCR 后由 Rust 拉起（只在学术模式、
  自己发请求的任务），只读源 PDF 前两页的文本层，结果存进各任务共用的领域缓存，翻译阶段到时"shared cache hit"。
  选了页的任务不拉起（2026-11-26）：它读的是整份上传，翻译阶段读子 PDF，预览文本不同、缓存对不上。
  不改任务状态、不写事件流，失败或没等到都只是翻译阶段自己问；日志在 `logs/domain-prewarm.log`。
- `backend/translation/retainpdf_translation/public`
  翻译包对外的门面；worker 外壳 `backend/pipeline/retainpdf_pipeline/translate/translation_stage.py` 通过这里进入翻译执行。

后端不再起上面的 Python 入口，手动对照时才用。
`retainpdf-pipeline translate-only` 仍可用于手动调用相同的翻译阶段。

当前 stage spec 里的 `start_page` / `end_page` 是 0 基页码，`end_page=0` 表示只处理第一页，不能被当成未设置值。

## 目录分层

当前一级目录按职责拆分：

| 目录 | 职责 |
| --- | --- |
| `workflow/` | 翻译流程编排：加载输入、生成执行计划、跑 continuation/policy/batch、写 manifest 和 summary。 |
| `ocr/` | 只读取 `document.v1.json`，抽取可翻译 block，投影成 translation payload item。 |
| `payload/` | payload 协议、模板、公式保护、结果回填、manifest 写出。 |
| `policy/` | 是否翻译、技术块 hint、正文过滤、模式配置。 |
| `context/` | 翻译上下文、邻近窗口、执行上下文模型。 |
| `continuation/` | 同页/跨页连续段候选、规则和审阅。 |
| `orchestration/` | translation unit、layout zone、文档级编排元数据。 |
| `batching/` | pending item 收集、去重、快路径、批次划分、并发队列入口。 |
| `results/` | 翻译结果应用、重复 item 展开、job memory 更新、周期性刷盘。 |
| `llm/` | provider runtime、prompt 协议、缓存、响应解析、重试和校验。 |
| `memory/` | job 级术语/缩写/稳定翻译记忆的候选、过滤、摘要和持久化。 |
| `terms/` | 术语表归一化、提示词注入和术语命中统计。 |
| `diagnostics/` | 翻译诊断、debug index、item 级定位信息。 |
| `classification/` | `precise` 模式下的可疑块分类。 |
| `fast_path/` | 明确无需模型翻译的 keep-origin 快路径。 |
| `postprocess/` | 翻译后轻量修复，例如乱码候选恢复。 |

历史路径 `backend/scripts/runtime/pipeline/book_translation_*.py` 的兼容 shim
已删除。新代码不要再依赖 `runtime.pipeline.book_translation_*`。

## 数据契约

### 输入

翻译层默认只消费 `document.v1` 的正式字段：

- `geometry`
- `content`
- `layout_role`
- `semantic_role`
- `structure_role`
- `policy`
- `provenance`

正文白名单是：

```text
content.kind == "text"
policy.translate == true
```

是否进入翻译应由 normalize/adapter 阶段显式决定。翻译层不再从 provider raw 字段、旧 `sub_type` 或 `metadata` 里重新猜正文。

### 输出

翻译输出固定为：

```text
translated/
  translation-manifest.json
  page-001.json
  page-002.json
  ...
artifacts/
  translation_diagnostics.json
  translation_debug_index.json
```

每页文件名不带模型名（`workflow/legacy/page_translation.py` 的 `default_page_translation_name`）。2026-10-30 以前叫 `page-001-deepseek.json`；
旧任务的目录照旧能读（读的一侧只认 `translation-manifest.json` 里登记的路径），升级前开始、升级后续跑的任务，已有旧名字文件的那一页沿用旧名字（`page_translation_path`），不会出现同一页两份。

逐页 payload 的正式字段优先放在顶层，例如：

- `block_kind`
- `layout_role`
- `semantic_role`
- `structure_role`
- `policy_translate`
- `asset_id`
- `reading_order`
- `raw_block_type`
- `normalized_sub_type`

`metadata` 只用于调试、provider trace 和少量桥接信息，不作为新逻辑的正式语义入口。

## 执行流程

主流程可以简化为：

```text
load document.v1
-> extract text items
-> ensure page payload templates
-> initial continuation pass
-> optional continuation review
-> page policy/classification
-> finalize orchestration metadata
-> annotate context windows
-> collect pending translation units
-> dedupe / fast path / queue split
-> LLM translate with cache/retry/validation
-> apply results and flush pages
-> garbled reconstruction
-> write manifest, diagnostics, debug index
```

这里的 batch 执行已经从旧 runtime pipeline 拆出：

- `batching/` 决定哪些 item 进入哪些队列。
- `workflow/batch_runner.py` 执行串行或并行 batch。
- `results/` 负责回填和刷盘。

### 跟着 OCR 翻（`ocr_stream_dir`，2026-10-31）

翻译阶段的 spec 带了 `inputs.ocr_stream_dir`（任务的 `ocr/`）时，不等 OCR 做完：OCR（GLM-OCR；Paddle 官方云服务按片并行提交，2026-11-01）每做完一片就把前面的页
公布到 `ocr/stream/`（契约 `retainpdf_base/ocr_stream.py`），`workflow/streaming_flow.py` 按轮跟上。每轮：新页读进来 →
**监控**在已知的所有页上重算跨栏、跨页拼接（模型复核过的对记在 `review_memo` 里不再送）→ 页面策略、上下文窗口 →
翻这一轮能翻的块：只扣住最新一页最后一个能接到下一页的块（连同它的拼接组），等下一页到了、拼接定了再翻，所以不会先翻半句再重翻。
OCR 做完的那一轮不扣、全部翻完，再走和整本一次翻一样的收尾（`book_flow.finish_book_translation`）。

- 断点：归一化文档每轮在变，指纹按原文 PDF 的 sha256 认；新到的页不算"已完成的块又变回待翻"。
- 选了页（`ocr.page_ranges`）的任务不会走到这里（Rust `ocr_streams_pages`，2026-11-26）：spec 里的原文是整份上传，
  和按子 PDF 编页的 OCR 文档对不上。以前走过这条路、留下的断点指纹记的是整份上传的哈希，之后都是先 OCR 后翻译、按子 PDF 认，
  接不上，第一次重试会从头翻（那份断点里的表格、页码标签本来就是按错的页做的）。
- agent 引擎、开了译前准备的：要整本，等 OCR 做完再按整本翻（`execution._wait_for_whole_document_if_needed`）。
- OCR 失败（清单 `failed=true`）时等的一方抛 `OcrStreamFailed`。阶段耗时在诊断里按轮累加。
- 同一个任务目录再跑一次流式 OCR（2026-11-26，状态管理 Z5 / S46）：清单的 `seq` 接着旧清单往下数（`OcrStreamWriter` 开跑时读旧清单），
  读的一方只认比它见过的新的那一版；旧清单是 `failed` 的开跑时清掉。Rust 拉起 OCR 和翻译之前也清一次
  （`ocr_stream.rs` 的 `clear_failed_ocr_stream`），因为两个进程谁先起来说不准。Rust 补标清单时的临时文件名每次不同（以前固定 `.manifest.json.tmp`）。
  眼下的执行路径碰不到这种情形（流式时父任务的 attempt 一建就是翻译阶段，续跑不重跑 OCR），是给以后「原地重跑 OCR」留的。

### 普通引擎：一块翻不出来时（2026-12-29）

- 一块的回答一直没法用（坏 JSON、短得不正常、丢了一半），只有这一块算失败，进最后的补译，整本接着翻。以前整本停下。
  例外：Key 被拒、额度用完、普通的 HTTP 400 仍然停下整本；走后端模型执行器时，一块修一次还不行就停下整份。
- 术语、公式的占位符（`<t1-513/>` 这种）一律先检查译文、再换回原样，逐句翻和「原样重试」也一样。以前这两条路会把占位符留在译文里，带公式的句子总被判不合格。

测试：`backend/packages/retainpdf-translation-classic/tests/flows.rs`。

### 翻译引擎 agent（`translation.engine=agent`）

2026-10-30 接进正式流程，任务可以选，默认仍是上面的流程（`legacy`）。分支在 `workflow/execution_runner.py`：
`legacy` 走普通翻译包的 `book_flow.translate_book_with_global_continuations`，`agent` 走接线 `retainpdf_translation_agent_engine/agent_flow.py` 的 `translate_book_with_agent`（都经 `workflow/engines.py` 加载）。
两者共用前半段 `book_flow.prepare_book_payloads`（到 "annotate context windows" 为止，提交 `policy_ready` 断点）和后面的清单、质检、断点收尾。

`agent_flow.py` 做的事：

- 每页模板记录换成翻译 agent 包（`backend/translation-agent`）的 `PageInput`：sub_type 换成 agent 的块分类，原文用 `$…$` 直写公式
  （`math_mode` 强制 `direct_typst`），参考文献角标 `$ ^{40} $` 换成脚注标记 `{{fn:40}}`、写回时换回原写法；
  `__cg__:` 接续组整组放进组头那一页，跨页的后半段也在那一页翻；agent 里接续组合成一块翻，校验、重翻、审校、退回原文都按整段算，交回前才按原文比例切回各块（`units.py`），一组要么整段是译文，要么整段退回原文。
- `DocumentRun` 整篇按页顺序翻：先通读、每页审校（`read_first=True`、`review=True`）。状态和请求缓存在翻译目录的 `agent/` 下，
  块 id、原文、模型、agent 版本有一样变了就清掉重来；断点指纹（`checkpoint/identity.py`）里也加了引擎和 agent 版本，`legacy` 的指纹不变。
- 每页做完（`on_page` 回调）：单块用 `apply_revised_member_text` 写回，接续组再用 `apply_revised_unit_text` 重建整组字段（和改译文一样）；
  落盘、`checkpoint.update("translating", …)`（实时译文照常）、`translation_batches` 进度（按块计），每次真发出去的请求记一行用量台账。
- 通读员定标题和书名的译法（`reader.py`）：原文相同的标题只问一次，书名（`document.title`）另交译名 `book_title`；
  书名做标题、原文和已定标题一样的短块（书名页上被认成正文的大写书名、副标题、页眉章名）都用同一个译文（2026-11-20）。
- 交给 agent 之前先把不该翻的块标成保留原文（`final_status=kept_origin`，不算没翻成）：被 OCR 认成标题的页眉（`skip_running_header`）、
  书后索引（`skip_back_matter_index`）、没有要翻的话的块（2026-11-20 用户定）——只有引注的（"35. Brown-Saracino 2014, 43."，
  `skip_citation_only`），去掉公式、代码、角标、网址后一个英文词都没有的（纯数字、符号、网址、代码、整块公式，`skip_no_prose`；全大写的词四个字母以上才算词）。
  标完当场存盘（整页都保留原文的页也存）。
  规则在 agent 核心的 `checks.nothing_to_translate`；以前翻好的书用 `python -m retainpdf_translation_agent_engine.reclassify <任务目录> [--apply]`
  把失败块按同一条规则改记，不用重翻。`--apply` 走修订的提交入口（`workflow/revision.py` 的 `commit_item_maintenance`）：
  持断点的锁，页文件、断点页哈希和快照、修订日志（每块一条 `source=maintenance`）一起前进；断点还没提交时拒绝（2026-11-26，
  以前直接改页文件，渲染按断点哈希读不出、下次修订被快照换回去）。质检本来只查译好的块，失败、保留原文的块都不进 `qa_violations`。
  这几个标签登记在 `core/payload/parts/policy_state.py::ENGINE_KEEP_ORIGIN_LABELS`：续跑时页面策略的 `reset_policy_state` 和模型定的
  `skip_model_keep_origin` 一样不打回「要翻」（`final_status=kept_origin` 且 `should_translate=False` 才算；2026-11-26，以前打回后
  `update("policy_ready")` 报 regressed，每次重试都死在这里）。页面策略自己的 skip（标题、参考文献区……）续跑时照旧重判。
  引擎新加保留原文的标签要登记进去，`test_agent_flow.py` 扫源码钉着。
- agent 交回 `fallback_source` 的块：`mark_translation_failed_policy_state` + 死信诊断（`fallback_to=dead_letter_queue`，
  `degradation_reason=agent_fallback_source`），不卡发布门槛。
- 额度用完、密钥不对、一直限流（agent 的 `StopRun`）：抛 `AgentRunStopped`，阶段失败，进度留着，重试时从断点接着翻、已缓存的请求不再花钱。
- 模型请求用 `make_http_transport(任务的密钥, url=base_url + "/messages")`，不读服务器的 `ANTHROPIC_API_KEY`。
- `execute_translation_request` 对 agent 强制 `math_mode=direct_typst`、`preparation=off`；Rust 写渲染 spec 时，agent 任务翻译之后那次渲染的精修是 off（手动精修照旧）。
- 初译、重翻、改稿交回纯文本（每块 `@@ 块号` 开头，2026-10-31 起，不再用 JSON 工具调用）：没按格式交的、被截断（`stop_reason` 是 `max_tokens` 或 `model_context_window_exceeded`；OpenAI 协议下回答被长度截断、被内容过滤也换成 `max_tokens`，2026-11-23）的最后一块当没交、重翻。通读、审校照旧用工具调用，数组字段被写成一段 JSON 字符串的能解析就照用，解析不了当空。

测试：`backend/pipeline/devtools/tests/translation/test_agent_flow.py`（假模型整条跑通、死信、停下后续跑、接续组写回）。

### 一段话占好几个框：模型翻整段，程序切回各框

跨栏、跨页的续接组（`cg-*`）和摘要组（`abstract:*`）都是一个翻译单元（`__cg__:…`）：

1. **拼原文**：成员原文按阅读顺序拼成一段（`core/payload/parts/units.py::join_member_sources`）。
   栏尾连字符直接接上；OCR 把前一块末尾的半个词补全、后一块开头仍留着后半截时（"calculations." + "tions in…"），删掉残片和多补的句号。
   两块之间夹着独立公式块（教材里"…的 x 分量为 [公式] 其余分量类似…"）时，公式原文 `$$ … $$` 单独一行放在两块中间
   （`core/payload/parts/formula_gaps.py`，只在 direct_typst 下；成员上记 `translation_unit_formula_before`）。
   请求里原文有 `$$` 时多一句提示：原样留在原位，不改写、不挪动、不改成行内公式。
2. **翻译**：模型只翻这一整段，不知道、也不负责框的分界。
3. **切回各框**：`core/payload/parts/group_split.py::split_group_protected_translation` 先在夹着的公式处切开、公式删掉
   （它在版面上是单独一块；按内容认，空白不算，内容改过但独立公式个数对得上也认；认不出就删掉独立公式按比例切），
   公式后面那段开头的标点删掉。其余按各成员原文的长度比例找切点，
   优先切在句末、分句标点之后，下一块不以标点开头；句末标点后面紧跟的引用角标（`。$^{55}$`）跟着前一句。
   公式（`$…$`、`$$…$$`、`<f1-abc/>`、`[[FORMULA_n]]`）不可拆；原文各块没有 `$$`、译文却写成独立公式的改回行内 `$…$`；
   direct_typst 下 `$` 不成对时整段放进第一个框，不切。agent 引擎一样（`translation-agent` 的 `units.py`、`breaks.py`）。
   只按要翻的成员切：组里夹着不翻的块（`should_translate=False`）时它不分译文，以前分给它的那一段被扔掉、译文少一截
   （`core/payload/parts/apply.py::apply_group_translated_entry`，2026-11-26）。

续跑读页不改已有译文（`core/payload/translations.py::migrate_translations`，2026-11-26）：`$` 不成对、译文字段是模型的 JSON 壳，
只打一行 `translation load: … keeps N suspect translations as is` 日志，不清字段、不写回磁盘。以前清空 6 个译文字段并落盘，
`` `echo $HOME` `` 这种 agent 放过的译文也被抹掉，块变回待办，断点报 regressed。「`$` 成对没有」只有一份判定
`retainpdf_math.spans.has_balanced_inline_math_delimiters`（行内代码里的 `$`、`\$` 不算），classic 的质量校验、请求缓存、读页日志共用；
agent 核心只许用标准库，`checks.dollars_balanced` 是抄本，`test_dollar_balance.py` 钉着两边一致、代码外面不成对的照样拦。

续跑时重新分组（`core/orchestration/units.py::keep_translated_blocks_out_of_mixed_groups`，2026-11-26）：上一轮整组一起译完的单元
（成员记着同一段整组译文、而且都在新组里）留在一起，只把没译的块挪出去另外成组；拆不回原单元的块挪出来时单元译文换成它自己那一段，
它自己那一段是空的时照旧算译完（内容在别的成员那一段里，改成待办断点守卫会报 regressed）。

不要让模型按原来的分界逐框返回译文：英文在句中断栏，中文语序对不上（目的状语前置、复合词被切开），
模型会把跨分界的半句挪进前一块翻完，再把后一块原样交回英文，而整段检查看不出来。

### 逐段请求的提示词排法

逐段请求（整批失败后的逐段重试、续接组、长段）的 user 消息按固定顺序排
（`llm/shared/prompt_protocols.py::direct_typst_single_user_prompt` / `plain_text_single_user_prompt`）：

```text
任务说明
【前文开始（仅供理解，禁止翻译进输出）】…【前文结束】
【后文开始（仅供理解，禁止翻译进输出）】…【后文结束】
【当前原文开始】…【当前原文结束】
针对这段原文的注意事项（公式定界符、术语、结构、风格、续接、半句照翻）
现在直接输出【当前原文】的…译文。（最后一行）
```

作答要求必须是最后一行，原文后面不要再跟上下文。以前作答要求夹在中间、原文后面还跟着「后文上下文：……」，
模型读完一串「某某：内容」的小节，会照着格式自己补一个「译文：」再写译文。
不要靠事后删标签来补：模型输出出现标签，先回头看提示词哪里留了这个空。

只改这两个函数不会让翻译缓存失效：缓存键里的 `prompt_hash` 只覆盖提示词文件（`backend/packages/retainpdf-translation-core/prompts/*.txt`）。

## 凭证与页范围

API key 不写入 stage spec。spec 只保存：

```json
"credential_ref": "env:RETAIN_TRANSLATION_API_KEY"
```

运行时由环境变量注入真实 key。

页范围字段是 0 基闭区间：

- `start_page=0, end_page=0`：只处理第一页。
- `start_page=0, end_page=-1`：从第一页处理到末页。

stage spec loader 必须保留合法的 `0`，不能用 `value or default` 解析页码。

## 调试入口

排查某个 job 的翻译问题时，优先看：

```text
data/jobs/<job_id>/translated/translation-manifest.json
data/jobs/<job_id>/artifacts/translation_diagnostics.json
data/jobs/<job_id>/artifacts/translation_debug_index.json
data/jobs/<job_id>/logs/pipeline_events.jsonl
```

判断一个 item 为什么未翻译、降级或保留原文：

1. 在 `translation_debug_index.json` 里找 item。
2. 看 `translation_diagnostics` 的 `route_path`、`output_mode_path`、`error_trace`、`fallback_to`。
3. 如需复现，使用已有 replay/debug 工具，不要手改 payload。

## 验证命令

翻译层改动后至少跑：

```bash
uv run --project backend python -m compileall -q backend/translation/retainpdf_translation backend/pipeline/retainpdf_pipeline/translate
uv run --project backend python -m pytest backend/translation/tests -q
PYTHONPATH=backend/pipeline uv run --project backend python -m pytest backend/pipeline/devtools/tests/translation -q
PYTHONPATH=backend/pipeline uv run --project backend python backend/pipeline/devtools/check_pipeline_architecture.py
```

如果改了 stage spec、页范围或 provider-backed workflow，还要跑：

```bash
PYTHONPATH=backend/pipeline uv run --project backend python -m pytest backend/pipeline/devtools/tests/document_schema/test_normalize_stage_spec.py -q
PYTHONPATH=backend/pipeline uv run --project backend python -m pytest backend/pipeline/devtools/tests/test_stage_spec_contract.py -q
```

`check_stage_specs_contract.py` 手动跑可以指一个真实 job 目录：

```bash
PYTHONPATH=backend/pipeline uv run --project backend python backend/pipeline/devtools/check_stage_specs_contract.py data/jobs --strict
```

注意 `--strict`：不加的话，扫不到任何 spec（干净 checkout 和 CI 上 `data/jobs` 就是
空的）直接返回 0，等于什么都没验。CI 里跑的是上面那条 pytest——它用
`tests/fixtures/golden-jobs/chem-6ada81-10p` 里固化的真实 spec 当输入，并额外断言
Rust 写出的 params key 集合和 Python loader 的字段集合完全相同。

## 边界规则

翻译层禁止反向依赖：

- `render`
- provider 私有 raw 结构
- `runtime.pipeline.book_translation_*`

新增代码应优先放进已有分层目录。架构边界以：

```text
backend/pipeline/devtools/check_pipeline_architecture.py
```

为准。
