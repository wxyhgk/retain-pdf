# 翻译层说明

翻译把标准化的 OCR 文档变成能渲染的译文。全部是 Rust（2026-12-29 起；以前的 Python 版已删，要看取删掉以前的提交 `25d3d5bdc`）。

## 位置与职责

| 包（`backend/packages/`） | 管什么 |
| --- | --- |
| `retainpdf-translate` | 整个翻译阶段：读 spec、补拆目录、定译、选引擎、表格、发布产物；重翻一块、改一块译文、失败诊断、提前识别领域的子命令 |
| `retainpdf-translation-core` | 译文文件、翻译单元、占位符、术语、上下文、诊断；提示词在它的 `prompts/`，编译时嵌入 |
| `retainpdf-translation-services` | 译文校验、翻译策略、接续、写回结果、收尾补译、质量报告；要问模型的地方留成闭包 |
| `retainpdf-translation-workflow` | 断点、改译文、限流配额、逐页准备、跟着 OCR 翻，定义引擎口子 |
| `retainpdf-translation-classic` | 普通翻译引擎（`translation.engine=legacy`）：分批问模型、单块重试和抢救、译文缓存、任务记忆 |
| `retainpdf-translation-refine` | 译前准备、收尾修复、精修、编辑部流程 |
| `retainpdf-translation-agent`、`retainpdf-translation-agent-engine` | 翻译 agent（`translation.engine=agent`）的核心和接线：通读、按节翻、审校 |
| `retainpdf-toc-agent` | 目录 agent：一本书的目录一次翻完、逐条检查，译名对到正文同名标题（`translation.toc=agent`），作为定译交给引擎 |
| `retainpdf-table-agent` | 表格 agent：一张表一个循环、逐格校验，翻不完整表保留原文 |
| `retainpdf-model-client`、`retainpdf-model-wire`、`retainpdf-net` | 发请求：重试、限流、记账、错误分类、读回答；三种模型协议的写法 |
| `retainpdf-blocks`、`retainpdf-math`、`retainpdf-stage-base` | 块的分类、公式处理、事件和用量台账 |

依赖只能往下：引擎依赖底座，底座不依赖引擎。

它只负责：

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

后端程序（`rust_api`、`retain-jobsd`）带子命令再起一份自己：

- `translate-only --spec <job_root>/specs/translate.spec.json`：整个翻译阶段（`translate.stage.v1`）。
- `prewarm-domain --spec <job_root>/specs/domain-prewarm.spec.json`：OCR 期间先识别领域的辅助进程（`domain_prewarm.stage.v1`，
  不是任务阶段）。提交 OCR 后拉起（只在学术模式、自己发请求的任务），只读源 PDF 前两页的文本层，结果存进各任务共用的领域缓存。
  选了页的任务不拉起（2026-11-26）：它读的是整份上传，翻译阶段读子 PDF，预览文本不同、缓存对不上。
  不改任务状态、不写事件流，失败或没等到都只是翻译阶段自己问；日志在 `logs/domain-prewarm.log`。
- `translation-replay`：按当前策略重翻一块，不写回任务目录。
- `translation-revise`：改一块译文并写回。

当前 stage spec 里的 `start_page` / `end_page` 是 0 基页码，`end_page=0` 表示只处理第一页，不能被当成未设置值。

## 默认翻译策略

默认策略按人工翻译流程设计，而不是把整页信息全部塞给模型：

1. 当前块优先
   每次翻译以当前 item 的原文为唯一输出对象。上下文、术语和文档记忆只能辅助理解，不能被翻译进当前块。
2. 术语按命中注入
   用户词汇表和自动文档记忆不会全量进入 prompt。主翻译链会先用当前 item 或当前 batch 的 source text 匹配术语，只把命中的 `preferred` 术语作为翻译偏好注入；`preserve/canonical` 这类硬约束优先通过占位保护处理。
3. 上下文按需注入
   完整普通正文段默认不带前后文，减少 prompt 体积并避免邻近段落被误翻进当前块。只有跨栏/跨页续接、候选续接、图注、连接词开头片段、短的不完整片段等场景才会带 reading-order 前后文。需要时可用 `context_mode=all` 保留全量邻居上下文。
4. 质量兜底不可关闭
   `should_translate=true` 的 item 不能以空译文结束。普通翻译、短文本 retry、乱码修复和 agent repair 都应把空译视为可修复问题；高级选项可以控制上下文/术语/质量预算，但不应关闭最终空译修复保证。

### 高级选项

后端翻译请求支持三个高级选项，写进 stage spec：

| 字段 | 默认值 | 可选值 | 含义 |
| --- | --- | --- | --- |
| `context_mode` | `needed` | `needed` / `all` / `off` | 控制 reading-order 前后文。`needed` 只给不完整片段、续接段和图注等需要上下文的块；`all` 退回旧的邻居上下文行为；`off` 完全关闭前后文。 |
| `glossary_mode` | `matched` | `matched` / `all` / `off` | 控制用户词汇表注入。`matched` 只注入当前 item/batch 命中的术语；`all` 把整张表交给 prompt；`off` 不注入词汇表。 |
| `memory_mode` | `matched` | `matched` / `broad` / `off` | 控制自动文档记忆。`matched` 只注入当前 item/batch 命中的历史术语；`broad` 注入文档级摘要；`off` 关闭记忆注入。 |

这些选项只影响 prompt 上下文预算和术语/记忆注入范围，不影响最终质量兜底。空译、严重英文残留和占位符错误仍然必须进入后续修复链路。

默认执行时，自动文档记忆只在任务开始时读取一次 `JobMemorySnapshot`，并发翻译期间不会实时写回
`job-memory.json`。这样可以避免大 PDF 高并发时反复锁文件、刷新 prompt 记忆和拖慢尾批次。需要调试旧行为时，
可以设置 `RETAIN_TRANSLATION_LIVE_MEMORY_UPDATES=1`，让结果回填阶段继续实时更新 job memory。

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

每页文件名不带模型名。2026-10-30 以前叫 `page-001-deepseek.json`；
旧任务的目录照旧能读（读的一侧只认 `translation-manifest.json` 里登记的路径），升级前开始、升级后续跑的任务，已有旧名字文件的那一页沿用旧名字，不会出现同一页两份。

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

### 恢复用的文件

- `translation-checkpoint.v1.json`：翻译开始就建，记输入指纹、第几次尝试、当前阶段、每页还没翻的块。每次落盘后原子更新；它在不代表产物可以渲染。
- `translation-request-journal.v1.jsonl`：每次请求发出前先落盘记 `dispatch`，收到回答或明确失败后记 `terminal`；只记哈希、阶段、结果类别，
  不存提示词、回答、密钥、地址。

### 恢复与兼容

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

### 跟着 OCR 翻（`ocr_stream_dir`，2026-10-31）

翻译阶段的 spec 带了 `inputs.ocr_stream_dir`（任务的 `ocr/`）时，不等 OCR 做完：OCR（GLM-OCR；Paddle 官方云服务按片并行提交，2026-11-01）每做完一片就把前面的页
公布到 `ocr/stream/`（契约在 `retainpdf-stage-base` 的 `ocr_stream.rs`），`retainpdf-translation-workflow` 的 `execute.rs` 按轮跟上。每轮：新页读进来 →
**监控**在已知的所有页上重算跨栏、跨页拼接（模型复核过的对记在 `review_memo` 里不再送）→ 页面策略、上下文窗口 →
翻这一轮能翻的块：只扣住最新一页最后一个能接到下一页的块（连同它的拼接组），等下一页到了、拼接定了再翻，所以不会先翻半句再重翻。
OCR 做完的那一轮不扣、全部翻完，再走和整本一次翻一样的收尾。

- 断点：归一化文档每轮在变，指纹按原文 PDF 的 sha256 认；新到的页不算"已完成的块又变回待翻"。
- 选了页（`ocr.page_ranges`）的任务不会走到这里（`ocr_streams_pages`，2026-11-26）：spec 里的原文是整份上传，
  和按子 PDF 编页的 OCR 文档对不上。以前走过这条路、留下的断点指纹记的是整份上传的哈希，之后都是先 OCR 后翻译、按子 PDF 认，
  接不上，第一次重试会从头翻（那份断点里的表格、页码标签本来就是按错的页做的）。
- agent 引擎、开了译前准备的：要整本，等 OCR 做完再按整本翻（`execute.rs` 的 `wait_for_whole_document`）。
- OCR 失败（清单 `failed=true`）时等的一方以 `OcrStreamFailed` 失败。阶段耗时在诊断里按轮累加。
- 同一个任务目录再跑一次流式 OCR（2026-11-26，状态管理 Z5 / S46）：清单的 `seq` 接着旧清单往下数（写的一方开跑时读旧清单），
  读的一方只认比它见过的新的那一版；旧清单是 `failed` 的开跑时清掉。拉起 OCR 和翻译之前也清一次
  （`ocr_stream.rs` 的 `clear_failed_ocr_stream`），因为两个进程谁先起来说不准。补标清单时的临时文件名每次不同（以前固定 `.manifest.json.tmp`）。
  眼下的执行路径碰不到这种情形（流式时父任务的 attempt 一建就是翻译阶段，续跑不重跑 OCR），是给以后「原地重跑 OCR」留的。

### 一段里有没有要翻的话（2026-12-29）

两种引擎、译文校验、质检、收尾补翻都问同一处：`retainpdf-language` 的 `judge(原文)`，别处不要再自己数英文词。

- `Nothing`：没有话，不送模型，`final_status=kept_origin`，原因是标签：`skip_no_prose`（没有词：数字、符号、网址、缩写）、`skip_citation_only`（只有引注）、
  `skip_code_text`（命令、代码）、`skip_hex_dump`、`skip_name_list`（长名单）、`skip_notice_line`（版权行）。
- `Unsure`：有词但不成句（人名、书名、关键词、数据）。送模型；模型答「【保留原文】原因」就收下，只是原样交回的再问一次，还一样也收下。
  诊断的 `keep_reason` 是模型给的原因，没给的是「模型原样交回」。
- `Prose`：有整句的话，必须翻；原样交回、说不用翻都不收。

译文查的是「要翻的话翻出来没有」（`leftover`）：整块没有中文是 `english_residue`，照抄了原文的整句是 `mixed_english_residue`（抄了哪几句在 `details.copied`）。
译文里术语、软件名多不算。来历和核对的数据见 [决定](../../ops/planning/translation-package/20261229-一段里有没有要翻的话.md)。

### 普通引擎：一块翻不出来时（2026-12-29）

- 一块的回答一直没法用（坏 JSON、短得不正常、丢了一半），只有这一块算失败，进最后的补译，整本接着翻。以前整本停下。
  例外：Key 被拒、额度用完、普通的 HTTP 400 仍然停下整本；走后端模型执行器时，一块修一次还不行就停下整份。
- 术语、公式的占位符（`<t1-513/>` 这种）一律先检查译文、再换回原样，逐句翻和「原样重试」也一样。以前这两条路会把占位符留在译文里，带公式的句子总被判不合格。

测试：`backend/packages/retainpdf-translation-classic/tests/flows.rs`。

### 翻译引擎 agent（`translation.engine=agent`）

2026-10-30 接进正式流程，任务可以选，默认仍是上面的流程（`legacy`）。`retainpdf-translate` 按 spec 选引擎，两个都实现 `retainpdf-translation-workflow` 的 `engine.rs`。
两者共用前半段（`prepare.rs`，到 "annotate context windows" 为止，提交 `policy_ready` 断点）和后面的清单、质检、断点收尾。

接线 `retainpdf-translation-agent-engine` 做的事：

- 每页模板记录换成 agent 的 `PageInput`（`input.rs`）：sub_type 换成 agent 的块分类，原文用 `$…$` 直写公式
  （`math_mode` 强制 `direct_typst`），参考文献角标 `$ ^{40} $` 换成脚注标记 `{{fn:40}}`、写回时换回原写法；
  `__cg__:` 接续组整组放进组头那一页，跨页的后半段也在那一页翻；agent 里接续组合成一块翻，校验、重翻、审校、退回原文都按整段算，交回前才按原文比例切回各块（`units.rs`），一组要么整段是译文，要么整段退回原文。
- `DocumentRun` 整篇按页顺序翻：先通读、每页审校。状态和请求缓存在翻译目录的 `agent/` 下，
  块 id、原文、模型、agent 版本有一样变了就清掉重来；断点指纹（`checkpoint/identity.rs`）里也加了引擎和 agent 版本，`legacy` 的指纹不变。
- 每页做完：译文写回（`output.rs`，接续组重建整组字段，和改译文一样）；
  落盘、更新断点（实时译文照常）、`translation_batches` 进度（按块计），每次真发出去的请求记一行用量台账。
- 通读员定标题和书名的译法（`reader.rs`）：原文相同的标题只问一次，书名（`document.title`）另交译名 `book_title`；
  书名做标题、原文和已定标题一样的短块（书名页上被认成正文的大写书名、副标题、页眉章名）都用同一个译文（2026-11-20）。
- 交给 agent 之前先把不该翻的块标成保留原文（`final_status=kept_origin`，不算没翻成）：被 OCR 认成标题的页眉（`skip_running_header`）、
  书后索引（`skip_back_matter_index`）、没有要翻的话的块（2026-11-20 用户定；哪些算见上面「一段里有没有要翻的话」）。
  标完当场存盘（整页都保留原文的页也存）。
  质检本来只查译好的块，失败、保留原文的块都不进 `qa_violations`。
  这几个标签登记在 `retainpdf-translation-core` 的 `payload/policy.rs`（`ENGINE_KEEP_ORIGIN_LABELS`）：续跑时页面策略和模型定的
  `skip_model_keep_origin` 一样不打回「要翻」（`final_status=kept_origin` 且 `should_translate=False` 才算；2026-11-26，以前打回后
  断点报 regressed，每次重试都死在这里）。页面策略自己的 skip（标题、参考文献区……）续跑时照旧重判。
  引擎新加保留原文的标签要登记进去。
- agent 交回 `fallback_source` 的块：标成失败 + 死信诊断（`fallback_to=dead_letter_queue`，
  `degradation_reason=agent_fallback_source`），不卡发布门槛。
- 额度用完、密钥不对、一直限流（agent 的 `StopRun`）：以 `AgentRunStopped` 失败，进度留着，重试时从断点接着翻、已缓存的请求不再花钱。
- 模型请求用任务自己的密钥和地址，不读服务器的 `ANTHROPIC_API_KEY`。
- 对 agent 强制 `math_mode=direct_typst`、`preparation=off`；写渲染 spec 时，agent 任务翻译之后那次渲染的精修是 off（手动精修照旧）。
- 初译、重翻、改稿交回纯文本（每块 `@@ 块号` 开头，2026-10-31 起，不再用 JSON 工具调用）：没按格式交的、被截断（`stop_reason` 是 `max_tokens` 或 `model_context_window_exceeded`；OpenAI 协议下回答被长度截断、被内容过滤也换成 `max_tokens`，2026-11-23）的最后一块当没交、重翻。通读、审校照旧用工具调用，数组字段被写成一段 JSON 字符串的能解析就照用，解析不了当空。
- 审校的「理由」限 200 字（2026-12-29）：小模型拿不准译名时会把一句话重复到输出上限，一次白等一分多钟，这一页的审校也作废。
  只给自建、第三方的 OpenAI 兼容地址带（回答格式里的 `maxLength`）；对方回 400 就去掉重发，并在这次运行里记住。大厂地址、Anthropic 协议、
  经后端执行器发的请求不带。

测试：`cargo test -p retainpdf-translation-agent -p retainpdf-translation-agent-engine`（假模型整条跑通、死信、停下后续跑、接续组写回）。

### 一段话占好几个框：模型翻整段，程序切回各框

跨栏、跨页的续接组（`cg-*`）和摘要组（`abstract:*`）都是一个翻译单元（`__cg__:…`）：

1. **拼原文**：成员原文按阅读顺序拼成一段（`payload/pending.rs`）。
   栏尾连字符直接接上；OCR 把前一块末尾的半个词补全、后一块开头仍留着后半截时（"calculations." + "tions in…"），删掉残片和多补的句号。
   两块之间夹着独立公式块（教材里"…的 x 分量为 [公式] 其余分量类似…"）时，公式原文 `$$ … $$` 单独一行放在两块中间
   （只在 direct_typst 下；成员上记 `translation_unit_formula_before`）。
   请求里原文有 `$$` 时多一句提示：原样留在原位，不改写、不挪动、不改成行内公式。
2. **翻译**：模型只翻这一整段，不知道、也不负责框的分界。
3. **切回各框**：`payload/split.rs` 先在夹着的公式处切开、公式删掉
   （它在版面上是单独一块；按内容认，空白不算，内容改过但独立公式个数对得上也认；认不出就删掉独立公式按比例切），
   公式后面那段开头的标点删掉。其余按各成员原文的长度比例找切点，
   优先切在句末、分句标点之后，下一块不以标点开头；句末标点后面紧跟的引用角标（`。$^{55}$`）跟着前一句。
   公式（`$…$`、`$$…$$`、`<f1-abc/>`、`[[FORMULA_n]]`）不可拆；原文各块没有 `$$`、译文却写成独立公式的改回行内 `$…$`；
   direct_typst 下 `$` 不成对时整段放进第一个框，不切。agent 引擎一样（`retainpdf-translation-agent` 的 `units.rs`、`breaks.rs`）。
   只按要翻的成员切：组里夹着不翻的块（`should_translate=False`）时它不分译文，以前分给它的那一段被扔掉、译文少一截
   （`payload/apply.rs`，2026-11-26）。

续跑读页不改已有译文（`payload/files.rs`，2026-11-26）：`$` 不成对、译文字段是模型的 JSON 壳，
只打一行 `translation load: … keeps N suspect translations as is` 日志，不清字段、不写回磁盘。以前清空 6 个译文字段并落盘，
`` `echo $HOME` `` 这种 agent 放过的译文也被抹掉，块变回待办，断点报 regressed。「`$` 成对没有」的判定在
`retainpdf-math` 的 `spans.rs`（`has_balanced…`，行内代码里的 `$`、`\$` 不算），普通引擎的质量校验、请求缓存、读页日志共用；
agent 核心用自己的 `checks.rs`（`dollars_balanced`）。

续跑时重新分组（`orchestration/units.rs`，2026-11-26）：上一轮整组一起译完的单元
（成员记着同一段整组译文、而且都在新组里）留在一起，只把没译的块挪出去另外成组；拆不回原单元的块挪出来时单元译文换成它自己那一段，
它自己那一段是空的时照旧算译完（内容在别的成员那一段里，改成待办断点守卫会报 regressed）。

不要让模型按原来的分界逐框返回译文：英文在句中断栏，中文语序对不上（目的状语前置、复合词被切开），
模型会把跨分界的半句挪进前一块翻完，再把后一块原样交回英文，而整段检查看不出来。

### 逐段请求的提示词排法

逐段请求（整批失败后的逐段重试、续接组、长段）的 user 消息按固定顺序排
（`retainpdf-translation-core` 的 `context.rs`、`retainpdf-translation-classic` 的 `prompts.rs`）：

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

只改这两处代码不会让翻译缓存失效：缓存键里的 `prompt_hash` 只覆盖提示词文件（`backend/packages/retainpdf-translation-core/prompts/*.txt`）。

## 术语表 v1

当前术语表链路分成两层输入：

- 命名术语表资源：由 Rust API 先落库，再通过 `glossary_id` 引用
- 任务内 inline 术语：直接随任务一起传入 `glossary_entries`

进翻译阶段之前先完成：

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

## 收尾修复

翻完以后按档位修问题块（`retainpdf-translation-refine` 的 `repair/`）：

- `RETAIN_TRANSLATION_REPAIR_PROFILE=fast`（默认）：只拿小预算兜底，最多修 8 块；`quality` 放大预算。
- `RETAIN_TRANSLATION_AGENT_REPAIR=0` 跳过这一步，`RETAIN_TRANSLATION_AGENT_REPAIR_LIMIT=N` 改块数上限（`0` 等于关掉）。
- 只修英文残留、术语缺失、模型回答的外壳这类能修的问题；占位符数量或顺序不对、公式符号不成对、混进别的段落的内容只记诊断。
- 最后的空译补翻最多补 64 块加全书条目的 1%；补不回来的保留原文、不挡导出，超出名额的照样卡导出。

## 并发与失败调度

- DeepSeek 官方 API 的默认翻译 workers 由 Rust API 解析为 `1000`。请求体里的 `translation.workers` 仍然可以覆盖。
- HTTP 连接池会按 `configured_workers` 放大，默认上限 `1000`；可用 `RETAIN_TRANSLATION_HTTP_POOL_MAX` 临时压低。
- 主翻译通道的普通预算仍按调用路径设置；timeout、429、5xx、连接错误会进入有界 transport recovery，默认最多 4 次 attempt、从首次 transport failure 起最多等待 60 秒。
- 可用 `RETAIN_TRANSLATION_TRANSPORT_RECOVERY_ATTEMPTS=N` 和 `RETAIN_TRANSLATION_TRANSPORT_RECOVERY_SECONDS=N` 调整；将 seconds 设为 `0` 可关闭这层断网恢复。
- transport attempt 在真正发送前必须先 fsync 请求 journal；并发 dispatch 使用约 5ms 的 group commit 窗口合并 fsync，journal 持久化失败会阻止请求离开进程。
- 尾部 transport retry 会在主队列之后执行，默认允许 2 次 HTTP attempt，并使用更长 timeout。
- 400/401/402/403 不重试。401/403（Key 无效、没权限）和 402（账户余额不足）还会让整份翻译停下：第一次被拒就在
  本次运行的诊断里记下这组 base_url + Key，之后同一组
  凭据的请求不再发出去；批量翻译开始前、结束后和收尾修复前各查一次，被拒过就抛「翻译 API Key 被上游拒绝」
  （402 是「翻译 API 账户余额不足」），结构化失败分别归成 `auth_failed` 和 `upstream_quota_exhausted`，都不可重试。
  在飞的请求照常收完，已译的块照常落盘。只管默认的普通引擎；agent 引擎和后端执行器
  各自碰到 401/402/403 本来就停。
- 4xx 先看响应体的业务码（`retainpdf-model-client` 的 `rejection.rs`，2026-11-23）：429 不全是限流。余额、额度、预算用完
  （OpenAI `insufficient_quota`、`credit_balance_exhausted`、`*_spend_limit_exceeded`、`organization_usage_limit_exceeded`、
  `billing_hard_limit_reached`；Anthropic `details.error_code=enforced_spend_limit_reached`、官方地址没有 `retry-after` 的 429、
  400 的「credit balance is too low」「reached your specified ... API usage limits」；智谱 1113、1308–1321；千问
  `CommodityNotPurchased`、`PrepaidBillOverdue`、`PostpaidBillOverdue`、`BudgetLimitExceeded`、`Arrearage`、
  `AllocationQuota.FreeTierOnly`、Coding Plan 的 hour/week/month allocated quota exceeded；OpenCode「Policy budget exceeded」）
  报 `UpstreamQuotaExhausted`：和 402 一样第一次就停、记下凭据、整份翻译停下，归 `upstream_quota_exhausted`，报错写
  「翻译 API 账户余额或额度不足（HTTP 429，OpenAI 业务码 insufficient_quota：额度不足）……」。智谱 1311、1315（Key 的套餐不能用
  这个模型）报 `UpstreamAccessDenied`，和 401/403 一样停下，归 `auth_failed`。错误带 `status_code`、`provider_code`、`provider`。
  真限流（OpenAI 没码 / `rate_limit_exceeded` / `slow_down`，Anthropic 带 `retry-after` 的、`ramp_limit_exceeded`，智谱 1302、
  1305，百炼的 `insufficient_quota` 即 TPM 限流）照旧退避、认 Retry-After。agent 引擎两种协议、后端执行器
  （`model_executor/upstream_codes.rs`，操作记 `error_code=quota_exhausted`，回执带 `upstream_status`、`upstream_code`、`upstream_provider`，
  worker 写到报错上给任务失败的 `upstream`）规则相同，
  改一处要改另一处。
- 同一个文件里的另几类「重试没用」（2026-11-23，`fix/llm-request-codes`）：
  - **模型不可用**：OpenAI `model_not_found`、Anthropic `not_found_error`、千问 `ModelNotFound` / `model_not_found` /
    `model_not_supported` / `WorkSpaceNotFound` / `Endpoint.AccessDenied`（调了已下线的快照）/ `invalid_parameter_error` 且 message
    说模型没开通、不存在，智谱 1211，以及**任何 404**（接口地址写错也是 404）。报 `UpstreamModelUnavailable`，和 401/403 一样
    第一次就停、整份停下，归 `upstream_model_unavailable`（`failure_category=auth`，前端按它给「去设置」入口；不可重试，`resume_from=translation`：改好模型后
    从翻译续跑）。只记「这组凭据 + 这个模型」，同一个 Key 的别的模型（审校等角色）照常用。以前每块各自失败，最后说不清原因。
  - **地区不支持**：OpenAI 403 `unsupported_country_region_territory`，或 403 的 message 说 country / region / territory not supported。
    报 `UpstreamRegionUnsupported`，整份停下，失败码 `upstream_region_unsupported`（`failure_category=auth`，不可重试，`resume_from=translation`；
    2026-11-24 以前归 `auth_failed`，前端只能说成「凭据被拒、去换 Key」），`summary`「所在地区不支持这个
    翻译服务商」、`suggestion` 说换网络或换服务商、换 Key 没用。
  - **内容审核没过**：智谱 1301，千问 `DataInspectionFailed` / `data_inspection_failed` / `FaqRuleBlocked`，OpenAI `invalid_prompt` /
    `bio_policy` / `misalignment_policy_violation`（4xx 形态）。报 `UpstreamContentRejected`：不重试、不记凭据、不停整份。普通翻译的
    单块入口接住它，这一块落成死信（`final_status=failed`、
    `degradation_reason=upstream_content_rejected`、`fallback_to=dead_letter_queue`、`error_taxonomy=content_policy`，错误轨迹记服务商、
    状态码、业务码），保留原文、不阻断导出、不进收尾补翻，翻译诊断记一条 `upstream_content_rejected`「内容审核未过」。批量请求被拦时
    批量路径本来就退到逐块，只有触发拦截的那块落死信；tagged-first、公式分段路径碰到它直接交给单块入口，不换路径再发。
  - **千问额度**：Coding Plan 的 `usage allocated quota exceeded`（约一小时恢复）按额度停；`Throttling.AllocationQuota`（兼容模式下是
    `insufficient_quota`）只有 message 说免费额度用完（free tier / free allocated / free trial / quota exhausted / 免费额度）才按额度停，
    否则照旧当 TPM 限流退避。OpenCode Go 套餐的 `rate-limited`（用量 meter）文档没写超额时回什么，不认。
  - 其它 4xx（409、415、422、405；413 按下面「单次请求太长」处理）不重试，结构化失败归 `upstream_bad_request`，`summary`「上游服务拒绝请求（422）：<服务商原话>」，
    原话只取响应体的 `error.message`（或顶层 `message`），压成一行、最多 160 字，不取请求正文和整个响应体。
  - agent 引擎：Anthropic 协议的请求按同一个判断，模型不可用报 `ModelUnavailable`、地区报 `RegionUnsupported`（停下原因 `model_unavailable` / `region_unsupported`，任务失败分别归 `upstream_model_unavailable` / `upstream_region_unsupported`），没有分类器时 404
    也当模型不可用；内容审核没过和其它不重试的 4xx 报 `RequestRejected`（带 `status_code`，归 `upstream_bad_request`）。agent 按页请求，
    内容审核没过时整个 agent 阶段失败，还没有逐块保留原文。
  - 后端执行器：操作 `error_code` 加 `model_unavailable`、`region_unsupported`（都暂停任务）和 `content_rejected`（不暂停，worker 抛
    `UpstreamContentRejected`，单块入口保留原文）；409、415 归 `provider_rejected_request`，413 归 `request_too_long`（以前 409、413 记成结果不明）。

- 回答不完整、单次请求太长（同一个文件，2026-11-23）：
  - HTTP 200 但译文没写完——Chat `finish_reason` 是 `length` / `content_filter`（智谱另有 `sensitive`、`network_error`、
    `model_context_window_exceeded`，DeepSeek 另有 `insufficient_system_resource`），Responses `status=incomplete`（`max_output_tokens`、
    `content_filter`，其余原因同样算），Anthropic `stop_reason` 是 `max_tokens` / `model_context_window_exceeded` / `refusal`——
    以前有文字就收下，现在报 `ModelOutputIncomplete`（带半截文本）：批量请求留下已经用 `<<<END>>>` 写完的块、其余拆单块重翻；
    单块和「回答解析不了」一样重试一次，仍不完整就记失败（`degradation_reason=model_output_truncated` / `model_output_content_filter`，
    `fallback_to=retry_required`），等收尾补救，补救也不成保留原文记死信。
  - 单次请求太长——Anthropic 400「prompt is too long」/ 413 `request_too_large`、OpenAI `context_length_exceeded`（兼容接口的
    「maximum context length」）、智谱 1261、千问 `InternalError.Algo.InvalidParameter`——报 `UpstreamRequestTooLong`（状态码照旧）：不换思考字段、不退 json_object 重发；批量拆成单块再发，单块还太长就保留原文记死信（`degradation_reason=request_too_long`，
    不再重试、不挡导出）。不记凭据、不让整份翻译停下。
  - 后端执行器（`model_executor/limits.rs`，规则同上）照旧停下、不拆批：回答不完整的操作记 `failed` +
    `output_incomplete`（以前是 `ambiguous`），回执带 `finish_reason`；太长记 `failed` + `request_too_long`，`upstream_code` 是认出的码。
    worker 报 `ExecutorOutputIncomplete` / `ExecutorRequestTooLong`，任务失败的说明写明原因。
  - agent 引擎：OpenAI 协议下回答不完整换成 `stop_reason=max_tokens` 交给 agent（最后一块当没交、重翻）；Anthropic 下
    `model_context_window_exceeded` 和 `max_tokens` 一样处理。请求太长 agent 不拆页，照旧按 400 失败。

## 凭证与页范围

API key 不写入 stage spec。spec 只保存：

```json
"credential_ref": "env:RETAIN_TRANSLATION_API_KEY"
```

运行时由环境变量注入真实 key。

页范围字段是 0 基闭区间：

- `start_page=0, end_page=0`：只处理第一页。
- `start_page=0, end_page=-1`：从第一页处理到末页。

`0` 是合法页码，不能当成没填。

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
2. 看 `translation_diagnostics` 的 `route_path`、`output_mode_path`、`error_trace`、`fallback_to`；保留原文的看 `degradation_reason`（规则定的）、`keep_reason`（模型说的）。
3. 要复现就重翻这一块（`POST /api/v1/jobs/{job_id}/translations/{item_id}/replay`，或 `backend/devtools/translation_debug_api.py`），不要手改译文文件。
4. 改提示词要批量比新旧译文，用 [promptfoo](../../../backend/devtools/promptfoo/README.md)。

## 验证命令

```bash
cargo test -p retainpdf-translation-core -p retainpdf-translation-services -p retainpdf-translation-workflow \
  -p retainpdf-translation-classic -p retainpdf-translation-refine -p retainpdf-model-client \
  -p retainpdf-translation-agent -p retainpdf-translation-agent-engine -p retainpdf-toc-agent -p retainpdf-table-agent \
  -p retainpdf-translate -p retainpdf-providers
python3 backend/api/scripts/check_architecture.py
```

模型都是假的，不联网、不花钱。删 Python 版之前录的请求和结果留作基准：普通引擎 `retainpdf-translation-classic/tests/flows.jsonl`、
翻译 agent `retainpdf-translation-agent` 的 `runs.jsonl`、请求体 `retainpdf-providers/tests/model_requests.jsonl`。
有意改了提示词或流程，用 `UPDATE_FLOWS=1`、`UPDATE_RUNS=1`、`UPDATE_REQUESTS=1` 重录，再看 diff 只该有预期的改动。
`python_cases.jsonl` 是当时 Python 版算出来的结果，不能重录：有意改了行为就改对应的那几条。

改了 stage spec 另跑 `cargo test -p retainpdf-data -p retainpdf-stage-base`，它们拿 `tests/fixtures/golden-jobs/chem-6ada81-10p` 里固化的 spec 核对。

## 边界规则

- 不读 OCR 服务商的原始结构，只读 `document.v1`。
- 不依赖渲染（`retainpdf-render`），只交出译文清单和逐页文件。
- 改了译文文件、清单字段的含义，`retainpdf-render`、本文和测试要一起改。
