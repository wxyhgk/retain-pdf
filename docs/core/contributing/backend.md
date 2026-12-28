# Rust API 贡献指南

## 包名

2026-10-17 起 Rust 包统一叫 `retainpdf-*`，和 Python 的 `retainpdf-math`、`retainpdf-pipeline` 一个写法；
`backend/packages/`、`database/` 下的目录名就是包名。应用目录（`backend/api`、`backend/jobs`、`backend/cli`）和可执行文件名没改：

| 目录 | 包名（`cargo -p`） | crate 名（`use`） | 可执行文件 |
|---|---|---|---|
| `backend/api` | `retainpdf-api` | `retainpdf_api` | `rust_api` |
| `backend/packages/retainpdf-api-base` | `retainpdf-api-base` | `retainpdf_api_base` | |
| `backend/packages/retainpdf-accounts` | `retainpdf-accounts` | `retainpdf_accounts` | |
| `backend/packages/retainpdf-files` | `retainpdf-files` | `retainpdf_files` | |
| `backend/packages/retainpdf-glossaries` | `retainpdf-glossaries` | `retainpdf_glossaries` | |
| `backend/packages/retainpdf-ingest` | `retainpdf-ingest` | `retainpdf_ingest` | |
| `backend/packages/retainpdf-jobs` | `retainpdf-jobs` | `retainpdf_jobs` | |
| `backend/packages/retainpdf-library` | `retainpdf-library` | `retainpdf_library` | |
| `backend/packages/retainpdf-platform` | `retainpdf-platform` | `retainpdf_platform` | |
| `backend/packages/retainpdf-providers` | `retainpdf-providers` | `retainpdf_providers` | |
| `backend/packages/retainpdf-core` | `retainpdf-core` | `retainpdf_core` | |
| `backend/packages/retainpdf-data` | `retainpdf-data` | `retainpdf_data` | |
| `database/retainpdf-db` | `retainpdf-db` | `retainpdf_db` | |
| `backend/packages/retainpdf-config` | `retainpdf-config` | `retainpdf_config` | |
| `backend/packages/retainpdf-proc` | `retainpdf-proc` | `retainpdf_proc` | |
| `backend/packages/retainpdf-runner` | `retainpdf-runner` | `retainpdf_runner` | |
| `backend/packages/retainpdf-flate` | `retainpdf-flate` | `retainpdf_flate` | |
| `backend/packages/retainpdf-json` | `retainpdf-json` | `retainpdf_json` | |
| `backend/packages/retainpdf-regex` | `retainpdf-regex` | `retainpdf_regex` | |
| `backend/packages/retainpdf-render` | `retainpdf-render` | `retainpdf_render` | |
| `backend/packages/retainpdf-py` | `retainpdf-py` | `retainpdf_py` | |
| `backend/packages/retainpdf-math` | `retainpdf-math` | `retainpdf_math` | |
| `backend/packages/retainpdf-stage-base` | `retainpdf-stage-base` | `retainpdf_stage_base` | |
| `backend/packages/retainpdf-blocks` | `retainpdf-blocks` | `retainpdf_blocks` | |
| `backend/packages/retainpdf-translation-core` | `retainpdf-translation-core` | `retainpdf_translation_core` | |
| `backend/packages/retainpdf-translation-classic` | `retainpdf-translation-classic` | `retainpdf_translation_classic` | |
| `backend/packages/retainpdf-translation-services` | `retainpdf-translation-services` | `retainpdf_translation_services` | |
| `backend/packages/retainpdf-translation-workflow` | `retainpdf-translation-workflow` | `retainpdf_translation_workflow` | |
| `backend/packages/retainpdf-translation-refine` | `retainpdf-translation-refine` | `retainpdf_translation_refine` | |
| `backend/packages/retainpdf-net` | `retainpdf-net` | `retainpdf_net` | |
| `backend/packages/retainpdf-model-wire` | `retainpdf-model-wire` | `retainpdf_model_wire` | |
| `backend/packages/retainpdf-model-client` | `retainpdf-model-client` | `retainpdf_model_client` | |
| `backend/packages/retainpdf-translation-agent` | `retainpdf-translation-agent` | `retainpdf_translation_agent` | |
| `backend/packages/retainpdf-translation-agent-engine` | `retainpdf-translation-agent-engine` | `retainpdf_translation_agent_engine` | |
| `backend/packages/retainpdf-translate` | `retainpdf-translate` | `retainpdf_translate` | |
| `backend/packages/retainpdf-toc-agent` | `retainpdf-toc-agent` | `retainpdf_toc_agent` | |
| `backend/packages/retainpdf-table-agent` | `retainpdf-table-agent` | `retainpdf_table_agent` | |
| `backend/packages/retainpdf-image` | `retainpdf-image` | `retainpdf_image` | |
| `backend/packages/retainpdf-font` | `retainpdf-font` | `retainpdf_font` | |
| `backend/packages/retainpdf-pdf` | `retainpdf-pdf` | `retainpdf_pdf` | |
| `backend/packages/retainpdf-ask-agent` | `retainpdf-ask-agent` | `retainpdf_ask_agent` | |
| `backend/packages/retainpdf-layout-agent` | `retainpdf-layout-agent` | `retainpdf_layout_agent` | |
| `backend/packages/retainpdf-normalize` | `retainpdf-normalize` | `retainpdf_normalize` | |
| `backend/packages/retainpdf-ocr` | `retainpdf-ocr` | `retainpdf_ocr` | |
| `backend/packages/retainpdf-standard-fonts` | `retainpdf-standard-fonts` | `retainpdf_standard_fonts` | |
| `backend/packages/retainpdf-http` | `retainpdf-http` | `retainpdf_http` | |
| `backend/packages/retainpdf-net-guard` | `retainpdf-net-guard` | `retainpdf_net_guard` | |
| `backend/packages/retainpdf-ocr-model` | `retainpdf-ocr-model` | `retainpdf_ocr_model` | |
| `backend/packages/retainpdf-worker` | `retainpdf-worker` | `retainpdf_worker` | |
| `backend/packages/retainpdf-xz` | `retainpdf-xz` | `retainpdf_xz` | |
| `backend/packages/retainpdf-study` | `retainpdf-study` | `retainpdf_study` | |
| `backend/jobs` | `retainpdf-runnerd` | | `retain-jobsd` |
| `backend/cli` | `retainpdf-cli` | | `retainpdf` |
| `backend/relay` | `retainpdf-relay` | `retainpdf_relay` | `retainpdf-relay` |

`retainpdf-flate`、`json`、`regex`、`py`（Python 的字符串、数字、JSON 值语义）、`image`、`font`、`pdf` 是后端转 Rust 用的底层包（2026-12-28 新建）：不用任何第三方包，
禁止 unsafe，只许依赖它们彼此；`retainpdf-math`（公式处理）、`retainpdf-stage-base`（事件、原子写、用量台账、失败归类等各阶段的底座）是 `backend/math`、`backend/base` 的 Rust 版，翻译改成 Rust 时用；
`retainpdf-blocks`（块是正文、标题还是图注，读归一化文档，取要翻的块）是翻译包 `core` 里那份代码的 Rust 版，翻译和渲染都依赖它；
`retainpdf-translation-core`（译文文件、翻译单元、占位符、术语、上下文、诊断、提示词）是翻译包 `core`、`artifacts` 的 Rust 版，提示词编译时从 `backend/translation/retainpdf_translation/prompts` 嵌入，不另存一份；
`retainpdf-translation-services`（译文校验、翻译策略、接续、写回结果、收尾补译、审查和质量报告）是翻译包 `services`、`llm/validation` 的 Rust 版，要问模型的地方留成闭包；
`retainpdf-translation-workflow`（断点、改译文、限流配额、逐页准备）是 `workflow` 的 Rust 版，断点文件和 Python 版可以互相接着用；
`retainpdf-translation-classic`（分批问模型、单块重试和抢救、译文缓存、任务记忆、整本翻和边识别边翻）是普通翻译引擎 `backend/translation-classic` 问模型和批次流程那一半的 Rust 版，实现 `workflow` 的引擎口子；改了它或那边的 Python，按 `backend/packages/retainpdf-translation-classic/tools/compare.py` 开头写的对一遍；
`retainpdf-translation-refine`（译前准备、收尾修复、精修、编辑部流程）是普通翻译引擎里除了逐块翻译以外的那一半的 Rust 版。精修和编辑部流程由渲染 worker 在渲染前调，Python 版已删；译前准备和收尾修复由 `retainpdf-translation-classic` 调，改了它们或 `backend/translation-classic` 里对应的 Python，按 `backend/packages/retainpdf-translation-refine/tools/compare_refine.py` 开头写的对一遍；
`retainpdf-net`（发请求的接口、叫停、失败的种类，不含实现）、`retainpdf-model-wire`（三种模型协议的地址、请求头、消息、思考字段）由阅读页提问和翻译共用；
`retainpdf-model-client`（重试、限流、记账、错误分类、读回答、领域识别）是翻译包 `llm` 的 Rust 版，不含译文校验；改了它，或改了那边的 Python，
按 `backend/packages/retainpdf-model-client/tools/compare.py` 开头写的对一遍（本机假服务，不花钱）；
方案见 [后端全面转成 Rust](../../ops/planning/backend-to-rust/20261228-后端全面转成Rust.md)。

`retainpdf-translation-agent`、`retainpdf-toc-agent`、`retainpdf-table-agent` 是翻译 agent、目录 agent、表格 agent 的核心
（`backend/translation-agent/retainpdf_translation_agent`、`backend/toc-agent/retainpdf_toc_agent`、`backend/table-agent/retainpdf_table_agent`）的 Rust 版，后端用的就是它们：提示词、请求、结果、断点、请求缓存和 Python 版逐字节一样，删掉 Python 版之前两边要一起改。改了跑 `cargo test -p <包>`，再用包里的 `tools/compare.py` 拿同一个假模型对照两边（用法在文件开头）。
`retainpdf-translate` 是整个翻译阶段（读 spec、补拆目录、定译、表格、断点续跑、发布产物），`retainpdf-translation-agent-engine` 把翻译 agent 接到底座 `retainpdf-translation-workflow` 的引擎口子上；
改了这几个包里的任何一个，按 `backend/packages/retainpdf-translate/tools/compare.py` 开头写的，拿真实任务的副本和 Python 版对照整个阶段（本机假模型，不花钱）。
`retainpdf-pdf` 读写 PDF，后端直接在进程里调它做对照 PDF、盖水印、整本合并；改了它跑 `cargo test -p retainpdf-pdf`，改了解析再用
`RETAINPDF_FUZZ_ROUNDS=20000 cargo test --release -p retainpdf-pdf damaged` 多跑几轮随机破坏。

`retainpdf-ask-agent` 是阅读页提问的自带 agent 的 Rust 版（ACP 服务端、读书和记忆的工具、三种协议的流式模型请求），不带第三方包；发请求的真实现是
`retainpdf-http` 的 `ModelHttp`。后端起的就是它（`<后端程序> ask-agent`、`ask-agent summarize`），pi 也读它的提示词（`assets/`）。改了跑 `cargo test -p retainpdf-ask-agent`，
再按 `backend/packages/retainpdf-ask-agent/tools/compare.py` 开头写的和 Python 版对一遍（Python 版已删，取删掉以前的提交）；有意改了行为，用它的 `--record` 重录 `tests/fixtures/replay.json.z`。

`retainpdf-worker` 是阶段 worker 的入口：`rust_api`、`retain-jobsd` 带着子命令（现在有 `provider-ocr`、`normalize-ocr`、`translate-only`、`prewarm-domain`、`render-only`，后面跟 `--spec <文件>`；翻译另带 `--python <程序>`）再起一份自己，
跑一个阶段就退出，取消、超时照旧直接结束这个进程。默认起正在跑的这个程序，`RUST_API_WORKER_COMMAND` 可以换成别的。
阶段的实现在各自的包里（归一化是 `retainpdf-normalize`，OCR 是 `retainpdf-ocr`，翻译是 `retainpdf-translate`，渲染是 `retainpdf-render`），改了跑 `cargo test -p <包>`；标准输出的每一行后端都要解析，不能随便改写法。
它还带几个按需生成文件的子命令：`layout-docx`（导出 Word）、`page-image`（封面、页预览）、`repair-pdf`（上传时修坏文件），在它的 `files.rs`；
`translation-revise`（改一块译文，请求从标准输入读）、`diagnose-failure`（失败诊断）的实现在 `retainpdf-translate`，结果是标准输出最后一行 JSON，改了用它的 `tools/compare_commands.py` 和 Python 版对一遍。
学习版换词在 `retainpdf-study`，词库（ECDICT 整理，xz 压缩，约 3.8 MB）编译在里面，由自己写的 `retainpdf-xz` 解开。
画 PDF 页面时没内嵌的标准字体由 `retainpdf-standard-fonts` 代替（自带约 340 KB 字体），画给人或模型看的图都要把它填进 `Picturing::substitute`，不填字会缺。
`retainpdf-ocr` 不用第三方包，发请求经过它的 `http::Http` 接口；用 reqwest 的实现单独在 `retainpdf-http`，超时、跳转、报错的名字都照 Python 的 `requests`。
别人给的地址（OCR 回复里的图片）下载前过 `retainpdf-net-guard`：只连公网和用户配置的那台服务商主机，跳转、域名解析以后都查；`retainpdf-http`、`retainpdf-runner` 都用它。
扫描件上找字、认字的小模型在 `retainpdf-ocr-model`：自己读 ONNX、在 CPU 上推理，同一张图认出来的和 rapidocr 3.10.0 一样
（缩放照 OpenCV 的通用算法；OpenCV 在 arm 上取整不同，Mac 上对比会有个别像素差 1）；模型文件不进仓库，
用 `ops/deployment/fetch-ocr-models.sh` 取，测试设 `RETAINPDF_OCR_MODEL_DIR`（见 [本地启动](../api/local-dev.md#常用环境变量)）才跑真模型，没设就跳过那几条。

`retainpdf-layout-agent` 是重排 agent 和用它做的手机版（渲染任务带 `params.phone`，由 `retainpdf-worker` 的 `render-only` 直接起）：给模型一个工作目录和
五样通用工具（读、写、改、列文件，`render`），由它写 Typst 把选的几页排成手机上看的单栏，看页图、自己改。**会调模型、要花钱**，页数、请求次数、token、时间的上限
都写在 `phone.rs` 开头，`phone/` 已经在就不重来。排版起 typst 可执行文件，请求模型用 `retainpdf-ask-agent` 的 `stream`，成品交出前去掉外链
（`retainpdf-pdf` 的 `remove_outward_actions`）。改了跑 `cargo test -p retainpdf-layout-agent`（本机没有 typst 会跳过几条；不联网、不花钱），
再按 `backend/packages/retainpdf-layout-agent/tools/compare.py` 开头写的和 Python 版对一遍（Python 版已删，取删掉以前的提交）。

`backend/relay`（2026-11-27 新建）是按页卖翻译的中转服务，单独部署在海外服务器上，不进桌面安装包，不依赖 rust_api 和其他包；说明见 [`backend/relay/README.md`](../../../backend/relay/README.md)。

Python 的翻译 agent 包 `retainpdf-translation-agent`（`backend/translation-agent`，2026-10-29 新建）：一次翻一整页、逐块校验、
按重排 agent 的要求改稿，只用标准库；测试系统在 `backend/pipeline/devtools/agent_lab/`。重排 agent 是另一个包 `retainpdf-layout-agent`（见上）。
接线 `retainpdf_translation_agent_engine/agent_flow.py` 从翻译底座调它，任务里现在走 Rust 版（见 [翻译层说明](../python/translation.md)），运行时镜像也装它。接线 2026-11-20 从翻译包挪进这个包（以前翻译包依赖 agent 包，现在反过来：接线依赖翻译包，装 `retainpdf-translation-agent[engine]`；核心照旧只用标准库）。
Python 的普通翻译引擎包 `retainpdf-translation-classic`（`backend/translation-classic`，2026-11-20 从翻译包拆出来）：批量逐块翻、修复兜底、
译前准备，目录结构和翻译包一样；依赖翻译包，翻译包经引擎登记表 `workflow/engines.py` 延迟加载它，不 import 它。
精修和编辑部 2026-12-28 换成 Rust 包 `retainpdf-translation-refine`，Python 的已删。
Python 的表格 agent 包 `retainpdf-table-agent`（`backend/table-agent`，2026-11-25 从普通翻译引擎包拆出来）：一张表一个有上限的循环，
逐格校验，翻不完整表保留原文。核心 `retainpdf_table_agent` 只用标准库（提示词也在包里），接线 `retainpdf_table_agent_engine`
接翻译底座的模型调用；流水线的表格翻译阶段 `retainpdf_pipeline/translate/tables_stage.py` 直接 import 这两个。
Python 的目录 agent 包 `retainpdf-toc-agent`（`backend/toc-agent`，2026-11-25 新建）：一本书的目录一次翻完、逐条检查，译名对到正文里同名的标题上，
作为「定好的译文」交给翻译引擎（目录和正文一字不差、这些块不再发请求）。核心 `retainpdf_toc_agent` 只用标准库，接线 `retainpdf_toc_agent_engine`
接翻译底座的模型调用、从 document.v1 取条目和标题；流水线 `translate/toc_stage.py` 在 `translation.toc=agent` 时把它交给翻译请求，
底座 `workflow/fixed_translations.py` 在建计划时和领域识别同时跑它。
Rust 的底座包 `retainpdf-api-base` 和 Python 的底座包 `retainpdf-base`（`backend/base`，翻译拆包时新建）是两个东西。`retainpdf-api-base`（2026-10-16 新建）是 API 各领域包共用的底座：
错误类型 `AppError` 和按编号读出任务 `job_loading`，在 `services` 下面一层。

## 分层方向

默认依赖方向：

```text
rust_api app/router -> routes -> services（8 个领域包的门面）
领域包（retainpdf-jobs 等） -> retainpdf-api-base + retainpdf-core + retainpdf-data（任务包另用 retainpdf-runner、retainpdf-proc）
retainpdf-runner -> retainpdf-core + retainpdf-data + retainpdf-proc
retain-jobsd -> retainpdf-runner + retainpdf-data
```

基本规则：

- `src/app/router/*` 只装配路由；`src/routes/*` 只做 HTTP adapter、提取器和响应包装。
- 应用用例、facade 和安全 projection 放在 8 个领域包里（`backend/packages/retainpdf-<领域>`；`src/services/mod.rs` 只把它们接成 `crate::services::<领域>`），不直接拥有 worker 生命周期。
- `backend/packages/retainpdf-core` 只放跨 crate 的领域类型、配置和稳定 DTO，不反向依赖 HTTP、SQLite 或 runner。
- `database/retainpdf-db` 拥有 SQLite（`retainpdf-data` 重导出成 `db`）；`backend/packages/retainpdf-data` 拥有 artifact/credential 读取、worker 命令以及 provider 数据边界。
- `backend/packages/retainpdf-runner` 拥有队列、stage 编排、进程拉起、取消、OCR dispatch 和恢复。
- `backend/packages/retainpdf-proc` 只提供通用子进程安全原语；`retain-jobsd` 是独立任务监督入口。
- 不要为了省事把 `AppState` 传进只需要 `Db`、`AppConfig`、`Path` 或 semaphore 的 helper。

更细规则见 [Rust API 协同开发约定](../rust_api/09-协同开发约定.md)。

## API 改动

- 新增公开 API 字段时，使用稳定 view/model，不要把内部 `JobSnapshot` 字段直接暴露出去。
- 新增或改变接口、事件、产物 manifest、reader metadata、diagnostics、resume 行为时，更新 [API 文档](../api/index.md) 或对应 rust_api 文档。
- API 返回字段优先从 view/projection 层输出，不要在 route 里临时拼 JSON。
- 下载、预览、Range、ETag、reader regions 这类前端强依赖接口，应保持字段稳定和向后兼容。
- 改共享线协议时，同时更新 `backend/contracts`、`contracts` 和 producer/consumer 契约测试。
- 公共凭据只用 `credential_ref`；响应、日志、事件和 stage spec 都不得出现原始 secret。

## 常用检查

```bash
BACKEND_ROOT="$(python3 .github/scripts/resolve_backend_source.py --print-path)"
cargo fmt --manifest-path "$BACKEND_ROOT/api/Cargo.toml" --check
cargo test --locked --workspace --manifest-path "$BACKEND_ROOT/api/Cargo.toml"
python3 "$BACKEND_ROOT/api/scripts/check_architecture.py"
```

后端是产品仓库中的自包含 package；路径和校验规则见[内嵌后端 Package](./backend-package.md)。

## PR 说明

涉及 Rust API 的 PR 至少说明：

- 影响哪些 endpoint 或内部 service。
- 是否改变 job、artifact、reader、library、resume、diagnostics 等契约。
- 是否需要更新前端、桌面端或 API 文档。
- 已跑哪些 Rust 检查；没跑的说明原因。
