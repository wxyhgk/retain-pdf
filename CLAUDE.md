# CLAUDE.md

给在这个仓库里工作的 Claude Code 看的约定。项目怎么跑、目录怎么分，先看
[CONTRIBUTING.md](CONTRIBUTING.md) 和 [docs/README.md](docs/README.md)；通用的 AI 开发建议在
[AI 辅助开发指南](docs/core/contributing/ai-development.md)。这里只写这些文档里没有、但每次都要守的规矩。

## 沟通

- 回复一律用简体中文；代码标识符、命令、路径照原样写。
- 提交信息用中文，前缀照 `类型(范围): 说明`，例如 `fix(translate): …`、`refactor(api): …`。
  合并提交写 `Merge branch 'xxx'：一句话说清合进来什么`。

## 分工

- 前端（`frontend/`）和后端分开做。做后端时**不改 `frontend/` 下的任何文件**，读前端代码确认调用方可以。
- 后端改动对前端只增不改：旧字段、旧地址保留，新的加在旁边。前端需要跟着改的地方，写进对应的
  后端文档或整理记录（例如 `docs/ops/planning/api-reorg/`），写清文件、旧写法、新写法。

## 分支、合并、推送

- 不直接在 `main` 上开发。每件事开一个分支；只改文档的小事（README 之类）在主检出上切分支就行。
- 后端的代码分支都在**一个固定的后端 worktree**（`../retain-pdf-backend`）里做，做完一件推上去，在同一个目录里切到下一件的分支，
  编译缓存（它自己的 `target/`）一直留着；不再一件事建一个新 worktree（2026-11-24 用户定）。主检出留给合并、推送和小文档，
  前端会话也在主检出里合并，不要在主检出上停着做代码分支。要同时开两件后端的事才另建 worktree，并给它单独的 `CARGO_TARGET_DIR`。
- 分支做完**推到 GitHub、开草稿 PR**（`gh pr create --draft`），让 CI 跑合并前检查（见下一节）。推分支、开 PR 不用等用户说"推送"，
  没合的分支在公开仓库里能看到，不用顾虑（2026-11-23 用户定）。
- 用户说 **"合"** 才在本地合进 `main`；说 **"推送"** 才 push `main`、打 tag。每次确认只管那一次，不顺延到下一次。
- 推送 `main` 后，已合进去的 PR 会自动变成已合并，再删掉它的远程分支（`git push origin --delete <分支>`）；
  不合了的分支关掉 PR、删远程分支。
- 推送后跑 `gh run list --limit 8`，有红的要报出来，不能当作做完。
- 改了接口行为、事件、数据库结构、产物结构，文档在**同一个分支**里一起改：对外接口用法以 `docs/api/` 为准（唯一的对外接口说明），
  内部设计（架构、实现思路）改 `docs/core/api/`；`backend/api/docs/api-spec/`、`backend/api/API_SPEC.md` 不再写内容（2026-11-24）。

## 合并前必须跑的检查

完整检查在 GitHub 上跑（2026-11-23 起，以前要求本地跑完整套）：

- 分支的草稿 PR 触发 Tests，按改动选择文档检查、前端检查或全量测试；全量包括下面那串命令、前端测试、契约，
  以及 `model_executor` 单线程再跑一遍。**PR 的 Tests 全绿才算过**，合并说明和开发记录的 validation 写 run 编号。
- 改了翻译相关（见下面第一条）：再手动触发倒序跑一遍，`gh workflow run translation-offline.yml --ref <分支>`，也要绿。
- 本地只跑快的：改代码时跑相关的那几个测试；提交前跑两项架构检查（几秒）。
- **用真 Key、会花钱的测试（真模型、真 OCR）只在本地跑**，不放到 CI；跑之前照旧先问用户。
- CI 跑不了、或要在本地复现 CI 的失败时，用下面这串命令（worktree 的环境见「本地环境的坑」）。

主分支推送也跑全量测试，独立后端源码包在打包边界有变化时验证。Web 自动发布和正式发版可以复用同一提交的
主分支 Tests 成功结果。发布候选可从 main 手动预构建。本地完整检查：

```bash
python3 backend/api/scripts/check_architecture.py
backend/.venv/bin/python -m pytest -q backend/api/scripts   # 架构检查等脚本自己的单测
python3 backend/pipeline/devtools/check_pipeline_architecture.py
backend/.venv/bin/python backend/pipeline/devtools/extract_pipeline_requirements.py --services-root backend --check
python3 .github/scripts/sync_backend_python_requirements.py --repo-root . --services-root backend --check
backend/.venv/bin/python -m pytest -q .github/scripts/tests   # 文档相对链接、交付和 CI 约定；改了文档也要跑
cargo test --workspace   # 和 CI 一样跑全部 Rust 包；以前列的 16 个包漏了 retainpdf-proc、retainpdf-runnerd、retainpdf-cli
```

- 改了翻译包 `backend/translation/`、普通翻译引擎包 `backend/translation-classic/`（或它们的 worker 外壳 `backend/pipeline/retainpdf_pipeline/translate/`）：
  CI 上就是上面的 `translation-offline.yml`；本地复现时跑
  `backend/.venv/bin/python backend/pipeline/devtools/run_translation_tests.py`，再用 `--suite translation --reverse`
  倒序跑一遍翻译单测（查模块之间互相污染）。`tests/performance` 的集成测试每个用例都在新进程里跑，顺序影响不到，
  不用倒着再跑（2026-10-30 定，以前整套倒序再跑一遍）。
  翻译的测试在 `backend/pipeline/devtools/tests/translation`，翻译包自己的冒烟测试在 `backend/translation/tests`。
  它会连带跑 `tests/performance/pipeline/tests`；提示词快照有 sha256 守卫，改提示词只重录受影响的用例。
- 改了 Rust 的翻译（`backend/packages/` 下的 `retainpdf-translat*`、`retainpdf-blocks`、`-math`、`-stage-base`、`-model-*`、`-toc-agent`、`-table-agent`、`-providers`）：
  跑改到的包和 `cargo test -p retainpdf-translate`。照 Python 版录下的用例在各包 `tests/*.jsonl`，有意改了行为才重写，看 diff 只该有预期的：
  `UPDATE_FLOWS=1 … -p retainpdf-translation-classic --test flows`、`UPDATE_RUNS=1 … -p retainpdf-translation-agent --test runs`、
  `UPDATE_REQUESTS=1 … -p retainpdf-providers --test model_requests`；`python_cases.jsonl` 改那一行。来历见 `docs/ops/planning/backend-to-rust/20261229-Python翻译测试对照.md`。
- 改了翻译 agent 包 `backend/translation-agent/`：跑 `python -m pytest backend/translation-agent/tests`，以及测试系统的
  `backend/pipeline/devtools/tests/agent_lab`（它调这个包）。核心 `retainpdf_translation_agent` 只许用标准库，测试里钉着；
  接线 `retainpdf_translation_agent_engine` 依赖翻译包，它的测试在翻译测试里（`test_agent_flow.py`、`test_agent_openai.py`），跑翻译测试。
- 改了表格 agent 包 `backend/table-agent/`：跑 `python -m pytest backend/table-agent/tests`（核心只许用标准库、提示词一字不改都钉着；
  接线和底座取 JSON 的结果一致也在里面），再跑翻译测试（表格翻译阶段 `tables_stage.py` 的测试在那里）。
- 改了阅读页提问的自带 agent `backend/packages/retainpdf-ask-agent/`（不带第三方包）：跑 `cargo test -p retainpdf-ask-agent`，
  再按 `tools/compare.py` 开头写的和 Python 版对一遍（Python 版 2026-12-28 删了，取删掉以前的提交）。后端的 ACP 桥（`retainpdf-providers` 的 `acp`）另跑 `cargo test -p retainpdf-providers acp`。
- 改了「RetainPDF + pi」`backend/pi-agent/`（pi 扩展、包装脚本）：跑 `node --test backend/pi-agent/tests/`（提示词、工具说明和自带 agent
  一字一样，测试钉着；`pi-acp.test.ts` 真起 pi-acp + 包装脚本 + pi、模型和后端是假的，本机没装 pi 就跳过，换 pi 版本用 `RETAIN_PI_TEST_PI=<pi>`），
  再跑 `cargo test -p retainpdf-providers acp`（桥起它的那段在 `acp/pi.rs`）。改了 `retainpdf-ask-agent` 的 `tools.rs`、`memory.rs`、`assets/`，pi 扩展照搬的那份也跟着改、跑它。
- 改了阅读页提问的互动块（OpenUI）：检查器包 `backend/openui-check/` 先 `npm ci --ignore-scripts --prefix backend/openui-check`
  （`--ignore-scripts` 不能省：lang-core 的 postinstall 是安装统计）再 `npm test --prefix backend/openui-check`；三处工具（自带 agent
  `retainpdf-ask-agent` 的 `openui.rs`、pi `backend/pi-agent/extension/openui.ts`、`retainpdf mcp` 的 `backend/cli/src/cmd/mcp_openui.rs`）
  回给模型的话一字一样，改一处三处都改，跑 pi-agent 的测试和 `cargo test -p retainpdf-ask-agent`、`cargo test -p retainpdf-cli mcp`、`cargo test -p retainpdf-providers acp`。
  没装检查器的依赖时真起检查器的几条会跳过。`contracts/openui/` 的两个文件是前端生成的，后端不改。
- 改了重排 agent、手机版 `backend/packages/retainpdf-layout-agent/`：跑 `cargo test -p retainpdf-layout-agent -p retainpdf-worker`（真编译，本机没有 typst 会跳过几条；模型是假的，不花钱），
  再跑 `cargo test -p retainpdf-api phone_layout`（假模型真起 worker 走完整条接口）。它用提问 agent 的模型请求层（`retainpdf-ask-agent` 的 `stream.rs`），改那个文件两边的测试都跑。
- 改了目录 agent 包 `backend/toc-agent/`：跑 `python -m pytest backend/toc-agent/tests`（核心只许用标准库、提示词和版本号钉着），
  再跑翻译测试（定译接进翻译 `test_fixed_translations.py`、开关 `test_translation_toc_entries.py` 在那里）。
- 跑不了的检查，在回复和合并说明里写明没跑、为什么。

## 本地环境的坑

- Rust 包名统一是 `retainpdf-*`（`cargo -p` 用这个，代码里写 `retainpdf_*`），和 Python 的 `retainpdf-math`、`retainpdf-pipeline` 一样；
  `backend/packages/`、`database/` 下的目录名就是包名。应用目录 `backend/api`、`backend/cli`、`backend/jobs` 和可执行文件名
  （`rust_api`、`retain-jobsd`、`retainpdf`）没改，对照表在 `docs/core/contributing/backend.md`。
- worktree 里没有 `backend/.venv`，跑 Python 测试前指向主检出的环境：
  `UV_PROJECT_ENVIRONMENT=<主检出>/backend/.venv`，`PATH=<主检出>/backend/.venv/bin:$PATH`。
  `cargo test --workspace` 不用 Python（2026-12-29 起，PATH 上没有也能过）。
- `model_executor` 的测试以前并行跑会偶发失败（测试用的超时太紧，2026-10-16 放宽了），合并前照旧再用 `--test-threads=1` 跑一遍（CI 的 Tests 里有这一步，本地复现时自己跑）：执行器本身的测试在 `retainpdf-providers` 包里，
  要搭整个应用的几个在 `retainpdf-api` 的 `api_tests::model_executor`。
- 不要对整个已有文件跑 rustfmt（仓库没有整体格式化过）；从 stdin 喂给 `rustfmt --check` 永远返回 0，不能当检查用。
- 本地多用户开发栈开着时，pipeline 测试收尾会报"测试污染了仓库的 data/ 目录"，是开发栈写的，CI 上不会出现。

## 接口快照与架构检查

- 三份快照钉住对外行为：接口清单 `backend/api/docs/routes.txt`、文件出口返回 `backend/api/docs/file-responses.txt`、
  建任务各入口的结果 `backend/api/docs/submissions.txt`。数据库表结构另有一份 `database/retainpdf-db/schema.sql`
  （加了迁移就 `UPDATE_SCHEMA=1 cargo test -p retainpdf-db schema_snapshot`）；数据库重做的每一步合并前，还要在真实库副本上用
`retainpdf db-snapshot dump|diff` 比迁移前后读出来的东西（用法见 `docs/core/contributing/database.md`）。有意改了才重新生成：
  `UPDATE_ROUTES=1 cargo test -p retainpdf-api --lib route_manifest`、
  `UPDATE_FILE_RESPONSES=1 cargo test -p retainpdf-api --lib file_responses`、
  `UPDATE_SUBMISSIONS=1 cargo test -p retainpdf-api --lib submissions`。重新生成后看 diff，只该有预期的改动。
- 路由只在接口登记表里注册：每个路由文件是一张 `crate::endpoints!` 表（`backend/api/src/app/endpoints.rs`），一个接口一条，
  写明方法、地址、处理函数、多用户下谁能用（`public`/`signed`/`admin`/`closed`），`///` 写一句话说明，旧地址行尾写 `old "<新地址>"`。
  路由文件里直接写 `.route(` 会让测试红。接口目录（总目录 `docs/api/00-接口目录.md`，各组在 `docs/api/00-接口目录/` 下）和 `docs/routes.txt` 都从表生成（`UPDATE_ROUTES=1`）。
- 每个接口写明谁负责、谁在用（2026-11-22）：表头 `owner: <领域>;`（8 个领域之一，个别条目行尾 `owner(…)` 另写），每条必写
  `by(…)`：`web` 前端页面、`desktop` 桌面壳主进程、`worker` Python 流水线、`cli` 命令行、`ops` 运维调试、`multiuser` 只有已停的多用户版、`agent` AI agent（**有运行时效果**：AI 专用密钥只能调标了它的接口）、
  `none` 还没有调用方。不写编译不过。说不出调用方就不加接口；后端先加、调用方随后接的写 `none`，并在交接记录里写清等谁接。
  登记的和实际调用对不对得上，用 `python3 ops/development/route_usage_report.py` 看（按接口计数在 `data/**/diagnostics/route-usage.json`）。
- 加路由、加 service 前先读 `check_architecture.py` 的规则：处理函数文件（`src/routes/` 下）要 `use crate::services::…`，
  得在 `ROUTE_SERVICE_IMPORT_ALLOWLIST` 里登记这个文件和允许的路径前缀；
  新的路径参数要在账号包的 `backend/packages/retainpdf-accounts/src/access.rs` 的 `classify_param` 里归类，否则多用户模式下 403 "not cleared"。
- 改 `check_architecture.py`：任务、书库的规则写逻辑路径 `src/services/<领域>/...`，取文件用 `abs_src`，扫目录用 `scan_logical`，
  不要直接写 `SRC_ROOT / ...`；实际目录只登记在 `DOMAIN_MOUNTS`。规则里写的路径必须存在（`check_rule_paths` 会查），
  规则要求"不许存在"的路径登记在 `RULE_PATHS_MUST_NOT_EXIST`。
- `/jobs` 按 8 类分：路由 `app/router/jobs/<类>.rs`、处理函数 `routes/jobs/<类>.rs`、业务逻辑
  `services/jobs/<类>/`，三处同名。新接口放进对应的类，不要再加 `/jobs/:job_id/<名字>` 这种顶层地址；
  旧地址紧跟在新地址下面、行尾写 `old "<新地址>"`。`services/jobs/` 根目录只放各类共用的（门面、依赖、返回视图）。
  任务、书库已经拆成包，`services/jobs/...`、`services/library/...` 是逻辑路径（架构检查报错也这么写），实际在
  `backend/packages/retainpdf-jobs/src/...`、`backend/packages/retainpdf-library/src/...`。
- 建新任务只走 `services/jobs/lifecycle/creation/submit.rs` 的 `submit_job`，原地重跑已有任务走 `relaunch_in_place`；
  别处直接落库或发射任务，`check_job_entry_ownership` 会报错。
- 业务逻辑只在 8 个领域里（`accounts`、`providers`、`ingest`、`files`、`jobs`、`library`、`glossaries`、
  `platform`），新模块放进其中一个。8 个都已拆成包（2026-10-17 拆完），`services/` 下不再有目录，只有接上它们的 `mod.rs`。
  每个领域包的 `lib.rs` 是唯一的门面：子模块私有，领域外要用的东西在 `// 门面` 那一块 `pub use` 出来。
- 拆成独立包的领域（`EXTRACTED_DOMAINS`，现在有账号 `retainpdf-accounts`、文件 `retainpdf-files`、术语表 `retainpdf-glossaries`、入口 `retainpdf-ingest`、任务 `retainpdf-jobs`、书库 `retainpdf-library`、平台 `retainpdf-platform`、服务商 `retainpdf-providers`）：代码在 `backend/packages/<包>`，`lib.rs` 是门面；
  `services/mod.rs` 里 `pub(crate) use <包> as <领域>;` 接上，`services/` 下不再留它的目录。
  只给 rust_api 测试用的导出，在包里挂在 `test-fixtures` 特性下（`#[cfg(any(test, feature = "test-fixtures"))]`），
  rust_api 的 `[dev-dependencies]` 打开它；`#[cfg(test)]` 跨包看不到。
- 领域之间只能往下依赖，允许的方向登记在 `ALLOWED_DOMAIN_DEPENDENCIES`，也不许有环；两边都要用的东西往下放。
  按编号读出任务（`job_loading`）和错误类型（`AppError`）在单独的包 `retainpdf-api-base` 里，services 下面一层；
  rust_api 里照旧写 `crate::error`（`job_loading` 只有领域包用，写 `retainpdf_api_base::job_loading`）。
  只给测试用的小工具（造 PDF 的 `minimal_pdf_bytes`、`pdf_with_texts`，读字的 `pdf_texts`）也在底座包，挂在 `test-fixtures` 下。
  Rust 测试不许用 Python：要真的子进程，几行的写 `sh`，复杂的用 `retainpdf-proc` 的 `test_fixtures::test_program`（测试程序自己当子进程）。
- 接口的请求、返回类型放在它所属的领域包里（任务的在 `retainpdf-jobs` 的 `views/`，书库、术语表、文件链接、上传、备份各在自己的包），
  在 rust_api 的 `backend/api/src/models.rs` 里并进 `models::api`，路由照旧写 `crate::models::api::…`。核心包只放库里存的记录
  （任务、上传、文档、术语表、事件）和各领域都要用的小工具，不再加返回类型。
- 读任务请求里的东西用 retainpdf-core `models/job/questions.rs` 的方法（`job.source_job_id()`、`job.uses_model_executor()`……），
  不要一路点进 `job.request_payload.<字段>`；只有 `KNOWN_REQUEST_PAYLOAD_WRITERS` 里生成、改写请求的模块可以，名单只许减不许加。
- 产物文件路径只许出口模块拼（`services/jobs/files/downloads`、`services/jobs/reader/markdown.rs`、`services/library/media.rs`，以及文件包
  `retainpdf-files` 的 `src/artifacts`、`src/derived_artifacts`）。别处要读已经落盘的产物（规范化文档、翻译清单、译文 PDF……），
  调任务包的 `stored_path(任务, data_root, StoredFile::…)`，不要直接调 `storage_paths::resolve_*`；冻结名单 `KNOWN_ARTIFACT_PATH_READERS` 已清空，不许再加。

## 记录

- **开发记录**：`docs/ops/devlog/YYYY-MM.csv`，一行一件事，每个分支合并前加一行，推送后改状态。
  列和取值见 [docs/ops/devlog/README.md](docs/ops/devlog/README.md)，`python3 ops/development/check_devlog.py` 检查格式。
- **方案和决定**：按主题放在 `docs/ops/planning/<主题>/`，文件名 `YYYYMMDD-主题.md`。
  新决定写新文件，不改写旧文件；目录的 README 列出所有文件。
- 已有的 CSV 台账（`docs/ops/planning/*.csv`）只追加，不覆盖旧行。

## 安全

- 不提交、不打印密钥和 token；用户贴进来的密钥不要写进文件或平台设置，提醒用户作废重发。
- 不提交真实用户文件、`data/` 下的数据库和任务目录、`tmp/`、大体积实验输出。
- 用户的邮箱等个人信息不发给外部服务。
