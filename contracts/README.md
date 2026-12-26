# Schemas — 单一真值契约

本目录是 **RetainPDF 跨进程契约的唯一真相源**（JSON Schema）。

这里锁定 wire payload 的结构，不替代完整 HTTP 协议文档。路由、认证、错误、
下载、恢复和 SSE 行为以 [`docs/api/`](../docs/api/README.md)（唯一的对外接口说明）
及对应实现契约测试为准。

| 文件 | 作用 | 消费者 | 生产者 |
|------|------|--------|--------|
| `create-job.v1.schema.json` | POST /api/v1/jobs 的**请求**体（CreateJobInput 六个顶层字段 + 五个段），每段 additionalProperties:false 对应后端 deny_unknown_fields | `frontend/web` 的 payload 构造器（`features/ingest/domain/workflow/payload.ts`，用生成的 TS 类型）与 mock 层（`platform/api/mocks/job-payload-contract.ts`，用生成的运行期字段名清单） | `backend/packages/retainpdf-core/src/models/input/request.rs` 的 `contract_tests` |
| `glossaries.v1.schema.json` | 术语表 `/api/v1/glossaries`：列表（带筛选）、新建、读一张、整份保存（`expected_updated_at` 防覆盖，409 `glossary_changed`）、删除、导出 CSV（`binary`，直接是文件）、解析 CSV；词条 `GlossaryEntryInput` 从 `create-job.v1` 抄（`tests/glossaries-shared-definitions.test.mjs` 锁成一致）；请求体和查询参数 `additionalProperties: false` 对应 `deny_unknown_fields`。设置类第 2 批第 1 组（2026-10-29），7 条都有 `client_name` | `@retainpdf/contracts/glossaries`（前端换掉 `frontend/packages/api/src/glossaries.ts` 里手写的请求） | `backend/packages/retainpdf-glossaries/src/views.rs`、`api.rs`，`backend/api/src/routes/glossaries.rs`；`backend/api/src/api_tests/glossaries_contract.rs` 钉键集合 |
| `credentials.v1.schema.json` | 凭据库 `/api/v1/credentials`：列表、新建、读一条、修改（`expected_credential_revision` 防覆盖）、删除（被任务引用 409，`force` 才删）；只回元数据，不回密钥。设置类第 2 批第 2 组（2026-11-24），5 条都有 `client_name` | `@retainpdf/contracts/credentials`（前端换掉 `frontend/packages/api/src/credentials.ts` 里手写的请求） | `backend/packages/retainpdf-providers/src/credentials/service.rs`，`backend/api/src/routes/credentials.rs`；`backend/api/src/api_tests/credentials_contract.rs` 钉键集合 |
| `subscription.v1.schema.json` | RetainPDF 订阅的账号 `/api/v1/subscription`：查状态和剩余页额度、用邀请码激活这台设备、在本机解绑（2026-12-04；`client_name` 等前端接时连同生成客户端一起加）。设备令牌只存后端本机，不回 | `@retainpdf/contracts/subscription`，设置里的「RetainPDF 订阅」 | `backend/packages/retainpdf-providers/src/subscription/`，`backend/api/src/routes/subscription.rs`；`backend/api/src/api_tests/subscription_contract.rs` 钉键集合 |
| `ai-agents.v1.schema.json` | 阅读页提问：`GET /ai/agents` 列 agent（`client_name` 等前端接时连同生成客户端一起加），`/ai/agents/:agent_id/acp` 的 ACP 桥（`transport: websocket`，一条文字消息一条 JSON-RPC）。2026-11-25 | `@retainpdf/contracts/ai-agents`，阅读页问答窗 | `backend/packages/retainpdf-providers/src/acp/`；`backend/api/src/api_tests/acp_bridge.rs` 起真后端测 |
| `ask-conversations.v1.schema.json` | 阅读页提问的主对话、副对话和记忆（2026-11-26，数据库 v40）：`/ai/ask-conversations` 取或建全局主对话、开 / 结束副对话、消息分页和只追加（每条带书和结构化出处）、开新会话用的上下文；`/ai/memories` 记忆增删改查和全文检索；`/ai/ask-settings`「让 AI 使用记忆」总开关；`/documents/:document_id/ask-messages` 书上问过的地方；`AcpMemoryNotice` 是 ACP `_meta.retainpdf.memory`（`client_name` 等前端接时连同生成客户端一起加） | `@retainpdf/contracts/ask-conversations`，阅读页问答窗、记忆面板；自带 agent 调 context、memories | `backend/packages/retainpdf-library/src/ask_conversations.rs`、`ask_memories.rs`、`ask_views.rs`，`database/retainpdf-db/src/db/ask_conversations.rs`、`ask_memories.rs`；`backend/api/src/api_tests/ask_conversations.rs` 钉键集合 |
| `ask-sessions.v1.schema.json` | 后端托管的问答会话（2026-12-24）：`/ai/ask-sessions` 打开、快照、事件流（SSE，`AskSessionEvent`）、提问、停止、回答权限请求和反问、改设置项；网页随时能断能接、能开几个窗口（`client_name` 等前端接时连同生成客户端一起加） | `@retainpdf/contracts/ask-sessions`，阅读页问答窗（还没接） | `backend/packages/retainpdf-providers/src/acp/live/`，`backend/packages/retainpdf-library/src/ask_live.rs`；`backend/api/src/api_tests/ask_sessions.rs` 起真后端、假 agent 测 |
| `ask-threads.v1.schema.json` | 阅读页提问的问答记录：`/documents/:document_id/ask-threads` 列、建、读、改（整份换问答）、删，按书存锚点、agent、ACP 会话编号和问答（`client_name` 等前端接时连同生成客户端一起加）。2026-11-25 | `@retainpdf/contracts/ask-threads`，阅读页的「?」和问答窗 | `backend/packages/retainpdf-library/src/ask_threads.rs`、`views.rs`，`database/retainpdf-db/src/db/ask_threads.rs`；`backend/api/src/api_tests/ask_threads.rs` 钉键集合 |
| `reader-highlights.v1.schema.json` | 阅读页选中高亮：`/documents/:document_id/highlights` 列（按页、第一个框的纵坐标排）、划、改（只能标成重点）、删（进回收站），一条高亮是这一页上的几个框 + 选中的字 + 颜色（现在只有黄色）+ 是不是重点，`client_name` 是 `listReaderHighlights`、`createReaderHighlight`、`updateReaderHighlight`、`deleteReaderHighlight`。2026-12-03 | `@retainpdf/contracts/reader-highlights`，阅读页的高亮 | `backend/packages/retainpdf-library/src/highlights.rs`，`database/retainpdf-db/src/db/item_annotations.rs`；`backend/api/src/api_tests/highlights.rs` 钉键集合 |
| `study-words.v1.schema.json` | 学习版的英文词点过几次、见过几次：`/documents/:document_id/study-words/events` 成批记（只加不改，重发不会重复），`/study-words` 每个词的汇总，`/study-words/clicks` 点击明细；只在这台后端上，不同步（记的那个 `client_name` 是 `recordStudyWords`，两个查的等前端用时再加）。2026-12-25 | `@retainpdf/contracts/study-words`，阅读页的学习版 | `backend/packages/retainpdf-library/src/study_words.rs`，`database/retainpdf-db/src/db/study_words.rs`；`backend/api/src/api_tests/study_words.rs` 钉键集合 |
| `reader-ink.v1.schema.json` | 阅读页手写笔迹：`/documents/:document_id/ink` 按页、画的时刻一段一段取，`…/ink/changes` 成批存加和删（要么全成要么全不成，重发不会重复存），一笔是编号、页、栏、笔、颜色、线宽、点、画的时刻；只在这台后端上，不同步（`client_name` 等前端接时连同生成客户端一起加）。2026-12-25 | `@retainpdf/contracts/reader-ink`，阅读页的画笔（还没接） | `backend/packages/retainpdf-library/src/ink.rs`，`database/retainpdf-db/src/db/reader_ink.rs`；`backend/api/src/api_tests/ink.rs` 钉键集合 |
| `reader-notes.v1.schema.json` | 阅读页笔记：`/documents/:document_id/notes` 列（按页、页内纵坐标排）、建、改（给 null 清掉位置）、删（进回收站），笔记钉在书页的一处，正文 Markdown，可以标成重点，记着从哪个对话存的（四个端点都有 `client_name`）。2026-11-29，书库条目第 5c 步 | `@retainpdf/contracts/reader-notes`，阅读页的笔记 | `backend/packages/retainpdf-library/src/notes.rs`，`database/retainpdf-db/src/db/item_notes.rs`；`backend/api/src/api_tests/notes.rs` 钉键集合 |
| `provider-probes.v1.schema.json` | 设置里「检测」用的 MinerU、Paddle、翻译接口 Key 校验和 DeepSeek 余额（都是 POST，结论在 `ok`/`status`，`status` 是字符串加说明、以后可能加值）。设置类第 2 批第 3 组（2026-11-24），4 条都有 `client_name` | `@retainpdf/contracts/provider-probes`（换掉 `providers.ts` 里手写的 4 个） | `backend/packages/retainpdf-providers/src/provider_probe/types.rs`；`backend/api/src/api_tests/provider_probes_contract.rs` 对本机假服务商钉键集合 |
| `platform-settings.v1.schema.json` | 字体列表 `GET /api/v1/fonts`、多设备同步 `/api/v1/sync`（4 条）、数据库备份 `/api/v1/backups`（4 条）、健康检查 `GET /health`（不在 `/api/v1` 下，没有 `client_name`；`version`、`build` 可选，由 feat/api-response-headers 加）。设置类第 2 批第 3～5 组（2026-11-24） | `@retainpdf/contracts/platform-settings`（换掉 `fonts.ts`、`sync.ts`、`backups.ts`） | `backend/packages/retainpdf-platform`（`fonts/service.rs`、`backup/views.rs`、`health_api.rs`）、`backend/packages/retainpdf-core/src/models/sync.rs`；`backend/api/src/api_tests/platform_settings_contract.rs` 钉键集合 |
| `auth-session.v1.schema.json` | `GET /api/v1/auth/session`：单机还是多用户、登没登录（2026-11-24，`getAuthSession`） | `@retainpdf/contracts/auth-session`（换掉 `auth.ts` 的 `fetchAuthSession`） | `backend/packages/retainpdf-accounts/src/lib.rs`；`backend/api/src/api_tests/settings_misc_contract.rs` 钉键集合 |
| `uploads.v1.schema.json` | `POST /api/v1/uploads` 的返回（请求是 multipart，没有 `input`、没有 `client_name`，2026-11-24） | `@retainpdf/contracts/uploads`（类型） | `backend/packages/retainpdf-ingest/src/uploads/view.rs`；`backend/api/src/api_tests/settings_misc_contract.rs` 钉键集合 |
| `library-books.v1.schema.json` | 删任务 `DELETE /api/v1/jobs/:job_id` 的返回；任务列表 `GET /api/v1/jobs` 和它的定义只在 `job-status.v1`（这里重复的端点和抄过来的 14 个定义 2026-10-23 删了）；名字沿用书架时期，书架 `/api/v1/library/books` 和它的类型 2026-10-22 删了 | `@retainpdf/api`（`LibraryDeleteResultView`） | `backend/packages/retainpdf-jobs/src/views/common.rs`（删任务的返回 `JobDeleteResultView`） |
| `library-documents.v1.schema.json` | 书 `/api/v1/documents`（列表、单本、改、删）、阅读入口 `/reading`、翻译覆盖 `/translation-coverage`、书的文件清单 `/files`、元数据建议、全文检索 `/api/v1/search`、合集 `/api/v1/collections`；取书的文件 `/files/:name`（`binary`，2026-11-24 登记）；书的任务列表 `/jobs`、翻译这本书 `/translate`、给这本书做 OCR `/ocr`（第 1b 期，请求体 `CreateJobInput` 从 `create-job.v1` 抄、任务列表条目和提交结果的链接从 `job-status.v1` 抄，`tests/library-documents-shared-definitions.test.mjs` 锁成一致；402 页数额度错误的 `error.details` 是 `PageQuotaExceededErrorDetails`）；生成学习版 `/study-version`（2026-12-25，前端还没接，没有 `client_name`）；请求体和查询参数 `additionalProperties: false` 对应 `deny_unknown_fields` | `@retainpdf/contracts/library-documents`（前端以后换掉 `frontend/packages/api` 里手写的类型） | `backend/packages/retainpdf-core/src/models/library.rs`、`backend/packages/retainpdf-library/src/views.rs`、`merge/reading.rs`、`merge/coverage.rs`、`media.rs`；`backend/api/src/api_tests/library_documents_contract.rs` 钉键集合 |
| `translation-providers.v1.schema.json` | 从翻译接口拉取模型列表 `POST /api/v1/providers/translation/models`（2026-11-19 起，admin）：后端代调服务商 `/models`，标对话模型、带单价 | `@retainpdf/contracts/translation-providers` | `backend/packages/retainpdf-providers/src/provider_probe/models.rs`；`backend/api/src/api_tests/provider_probes.rs` 钉键集合 |
| `ocr-providers.v1.schema.json` | OCR 提供方清单 `GET /api/v1/providers/ocr`（不分页）：凭据字段、选项（带 `client_settable`，只能服务器定的不给默认值）、能力、产物布局 | `@retainpdf/contracts/ocr-providers`（前端现在用写死的 `frontend/web/src/platform/config/providers.ts`，要不要换由前端定） | `backend/packages/retainpdf-core/src/models/ocr.rs`、`backend/packages/retainpdf-data/src/ocr_provider/catalog.rs`（`provider_client_definitions`）；`backend/api/src/api_tests/providers.rs` 钉键集合 |
| `provider-error-codes.v1.schema.json` | 服务商错误码目录 `GET /api/v1/providers/error-codes`（2026-11-23 起，signed，不分页，可按 `kind`、`provider`、`code`、`http_status` 筛）：各家 OCR、翻译模型服务商的错误码、给用户的提示、RetainPDF 现在怎么处理，上游错误大类 → `failure_code` 对照，RetainPDF 失败码和恢复方式 | `@retainpdf/contracts/provider-error-codes`；前端已在用（`by(web)`）：`frontend/packages/api/src/providers.ts` 生成的请求函数，设置页检测 Key / Token 没通过时按厂商 + 码查提示（`frontend/web/src/features/credentials/domain/error-hint.ts`）。任务失败页还没接 | `backend/packages/retainpdf-providers/src/error_codes.rs`，数据在 `backend/packages/retainpdf-providers/error-codes/`；`backend/api/src/api_tests/provider_error_codes.rs` 校验接口返回和每个数据文件 |
| `job-status.v1.schema.json` | 任务详情、脱敏请求参数与阶段进度 | `@retainpdf/api`、`frontend/packages/domain`、`frontend/web`、`frontend/web-react` | `backend/api` public view models |
| `job-events.v2.schema.json` | 普通/OCR 事件游标分页、稳定事件身份 | `@retainpdf/api`、`frontend/web` | `backend/api` event feed |
| `job-actions.v1.schema.json` | 任务操作 `/api/v1/jobs/:job_id/actions`（能做哪些操作）、`actions/cancel`、`actions/resume`（GET 续跑计划、POST 续跑）、`actions/retry-stage`、`actions/resolve-ocr-ambiguity`；409 的 `error.details.reason` 取值 `ActionBlockReason` | `@retainpdf/contracts/job-actions`（前端以后换掉 `frontend/packages/api/src/jobs-actions.ts` 里手写的类型） | `backend/packages/retainpdf-jobs/src/views/job_types.rs`、`views/common.rs`（`JobSubmissionView`）、`backend/api/src/routes/jobs/actions.rs`（续跑请求体）；`backend/api/src/api_tests/job_actions_reports_contract.rs` 钉键集合 |
| `job-reports.v1.schema.json` | 任务报告 `reports/failure`（失败原因、OCR 歧义）、`reports/quality`（质量体检卡）、`reports/translation`（翻译诊断）；逐条清单 `reports/quality/items` 2026-11-14 删了 | `@retainpdf/contracts/job-reports`（前端以后换掉 `quality.ts`、`jobs-actions.ts` 里手写的类型） | `backend/packages/retainpdf-jobs/src/views/job_types.rs`、`reports/quality/mod.rs`、`views/translation.rs`；同上测试钉键集合 |
| `jobs-control.v1.schema.json` | shell↔jobsd 控制面 | `backend/api/src/api_tests/jobs_control_contract.rs` | `backend/jobs/src/contract_lock.rs` |
| `pipeline-stdout.v1.schema.json` | Python stdout 协议 | `backend/packages/retainpdf-runner/src/job_runner/stdout_parser/contract_lock.rs` | `backend/pipeline` worker 与对应 contract test |
| `translation-revisions.v1.schema.json` | 译文条目列表 `GET /api/v1/jobs/:job_id/translations`、单条 `GET .../translations/:item_id`、重放一条 `POST .../replay`（不带请求体，第 1b 期）；单块译文修订写回 `PATCH /api/v1/jobs/:job_id/translations/:item_id`、修订历史 `GET .../revisions`、`translated/revisions.v1.jsonl` 行格式与 409/400 结构化错误（内容没过检查 2026-11-25 以前是 422） | 前端任务详情的翻译调试、阅读页编辑、终端 agent | `backend/api/src/api_tests/translation_debug/revisions.rs`、`translation_debug/items_contract.rs`、`backend/translation/retainpdf_translation/workflow/revision.py` |
| `refine-report.v1.schema.json` | 译后精修报告 `artifacts/refine_report.v1.json`（挑错发现、定点修改的采纳/拒绝及原因、token 用量、精修前后 QA 对比）；原样返回它的接口 `GET /api/v1/jobs/:job_id/reports/refine` 2026-11-25 删了 | 通用取数 `job-data.v1` 的 `refine_fixes`、`escalated`、`refine_summary` 读这个文件 | `backend/translation-classic/retainpdf_translation_classic/workflow/refine.py` |
| `reader-data.v1.schema.json` | Reader 宿主读模型：产物、Markdown、区域、页面元数据、排版引擎的版面（`reader/layout` 清单、按页取、底图、字体、公式 SVG，2026-11-28；清单和按页取有 `client_name`）、实时译文布局/快照/SSE；取成品文件 `files/output/*name`（`binary`，2026-11-24 登记） | Reader host adapter、后续 `@retainpdf/reader` ports | `backend/api` Reader 查询视图 |

`contracts/*.schema.json` 是 monorepo 上游真值；
`backend/contracts/*.schema.json` 是可独立提取后端使用的字节级镜像。
当前仓库不再依赖 `backend/contracts` 兼容路径。镜像一致性由
`python3 backend/contracts/check_parity.py --require-upstream` 检查。

**规则**：改契约先改 schema，再让两端测试变绿。

**地址**：`endpoints[].path` 只写现用地址。2026-10-18 起旧地址都已删除，契约里不再有 `deprecated_aliases`；
接口换了新地址就直接改 `path`。返回形状不一样的新接口（比如 `/files` 和已删除的 `/artifacts-manifest`）要另写一条
endpoint 和它自己的 definition。全部接口见 `docs/api/00-接口目录.md`。

**端点表**：`endpoints[]` 每条至少有 `method`、`path`，请求体、查询参数、返回分别写 `input`、`query`、`output`（定义名）。
给前端生成请求函数用的两个字段（方案见
[从契约生成前端请求函数](../docs/ops/planning/api-client-codegen/20261022-从契约生成前端请求函数.md)）：

| 字段 | 说明 |
|------|------|
| `client_name` | 前端生成的函数名，小驼峰（`listDocuments`），显式写、不从地址推；**全部契约里不许重名**。不复用 `op`（那是 jobs-control.v1 里 jobsd 的内部操作名） |
| `transport` | 返回方式：`json`（不写等于它，`{code, data}` 信封）、`sse`、`binary`、`websocket`、`raw_json`（JSON 但不带信封）。不叫 `response`（jobs-control.v1 的 `response` 是返回类型） |

现在 `library-documents.v1` 的 17 条都有 `client_name`；第 1a 期（2026-10-22）给 `job-status`、`create-job`、`library-books`、`job-data`、`job-events`、`reader-data`、`token-usage` 的 16 条补上了（`GET /api/v1/jobs` 只在 `job-status.v1`；`library-books.v1` 以前重复登记的一条 2026-10-23 删了）；第 1b 期给 `translation-revisions.v1` 加了译文条目的 3 条（`listTranslationItems`、`getTranslationItem`、`replayTranslationItem`；同一份契约里的写回、修订历史前端没要名字，没起），给 `library-documents.v1` 在原来 17 条后面加了 `listDocumentJobs`、`translateDocument`、`ocrDocument`；`reader-data.v1` 的 `progress/stream` 是 `sse`
（2026-10-22 以前下载写的是 `response_body: "binary"`，已并进 `transport`；当时用它的 `agent-calculation.v1` 2026-11-03 跟 AI 服务一起删了）。
第 1b 期（2026-10-22）新建 `job-actions.v1`（6 条）、`job-reports.v1`（4 条），每条都有 `client_name`。
设置类第 2 批（2026-10-29 起，按前端排的顺序一组一组补）：第 1 组新建 `glossaries.v1`（7 条，导出 CSV 是 `binary`）。
2026-11-24 补完剩下几组（[设置类第 2 批补完和在用接口冻结](../docs/ops/planning/api-client-codegen/20261124-设置类第2批补完和在用接口冻结.md)）：
新建 `credentials.v1`（5 条）、`provider-probes.v1`（4 条）、`platform-settings.v1`（字体、同步 4、备份 4 有名字，`/health` 没有）、
`auth-session.v1`（1 条）、`uploads.v1`（multipart，没有名字），`reader-data.v1`、`library-documents.v1` 各登记一条文件下载（`binary`，没有名字）；
新增 19 个 `client_name`。AI 运行配置那组 2026-11-03 跟 AI 一起删了，不补。**前端在用（`by(web)`、`by(desktop)`）的接口现在都在契约里**，
下面「在用但没契约」的名单是空的。
`scripts/lint-schemas.mjs` 查端点的键（有白名单，拼错的键直接红）、`method`、`transport` 的取值、`client_name` 的格式和重名；带 `client_name` 的端点，`query`/`input`/`output` 必须是本契约 definitions 里的名字（生成器按名字取类型，写说明文字会让它报错）。

**抄定义**：`$ref` 只许指本文件（`lint-schemas.mjs` 只解析本地指针），前端生成器也只读同一份契约的 `definitions`，所以一个契约要用别的契约的类型时原样抄一份，再加一条测试锁住和源头一致（`job-shared-definitions-parity.test.mjs`、`library-documents-shared-definitions.test.mjs`）。要改先改源头，再照抄。

**和接口登记表一致**：rust_api 的 `route_manifest` 测试（`contract_endpoints_are_registered`）读 `backend/contracts/*.schema.json`
的端点表，每条方法加地址都要在接口登记表（`backend/api/src/app/endpoints.rs` 那些 `crate::endpoints!` 表）里、而且不是旧地址；
反过来不要求。删了接口、改了地址却忘了改契约，这条测试红。规则：

- `jobs-control.v1` 排除：jobsd 自己的接口，由 `backend/jobs/src/contract_lock.rs` 对 jobsd 的路由双向比；
- 有 `proxy_path` 的比 `proxy_path`（以前只有 `runtime-config.v1` 用，它 2026-11-03 跟 AI 服务一起删了，现在没有契约带这个键）；
- 地址先归一：`{job_id}` 换成 `:job_id`，`?` 后面的查询串去掉。

**在用但没契约（只许减）**：同一个文件的 `in_use_endpoints_without_contract_only_shrink`（2026-11-24）反过来查前端在用的：
登记表里 `by(web)` 或 `by(desktop)` 的现用地址都要在某份契约的端点表里，例外写进 `IN_USE_WITHOUT_CONTRACT`（带理由）。
前端要调的新接口没进契约就红（先写契约，不许加进名单）；名单里的接口有了契约也红（防忘删）。现在名单是空的；文件下载登记了
`transport: binary` 也算。

## npm 包

本目录发布为 `@retainpdf/contracts`。Wire DTO 从 `@retainpdf/contracts/ai-agents`、`@retainpdf/contracts/ask-conversations`、`@retainpdf/contracts/ask-threads`、`@retainpdf/contracts/auth-session`、`@retainpdf/contracts/credentials`、`@retainpdf/contracts/glossaries`、`@retainpdf/contracts/job-status`、`@retainpdf/contracts/job-events`、`@retainpdf/contracts/job-actions`、`@retainpdf/contracts/job-reports`、`@retainpdf/contracts/library-books`、`@retainpdf/contracts/library-documents`、`@retainpdf/contracts/ocr-providers`、`@retainpdf/contracts/platform-settings`、`@retainpdf/contracts/provider-error-codes`、`@retainpdf/contracts/provider-probes`、`@retainpdf/contracts/reader-data`、`@retainpdf/contracts/translation-providers`、`@retainpdf/contracts/translation-revisions` 与 `@retainpdf/contracts/uploads` 导出；原始 schema 以文件名子路径显式导出。包没有根 DTO 入口、wildcard export 或 runtime dependency。

`@retainpdf/contracts/create-job-fields` 是唯一导出**运行期值**的子路径：`CREATE_JOB_TOP_LEVEL_FIELDS` 与 `CREATE_JOB_SECTION_FIELDS` 是 `create-job.v1.schema.json` 里各 definition 的 `properties` 键。TS 类型在运行期不存在，而 `frontend/web` 的 mock 要模拟后端的 `deny_unknown_fields`（多一个键 => 400），需要的正是一份运行期能读的白名单——以前那份是手抄在 mock 里的第二真相源。生成器只为 `additionalProperties: false` 的 definition 发这张表：定义本身允许额外字段却发一张封闭清单，就是对下游撒谎。

事件 v2 在原有普通/OCR 事件路径（现为 `/jobs/:id/progress/events`；旧地址 `/jobs/:id/events` 与 `/ocr/jobs/:id/events` 已于 2026-10-18 删除）替换 offset 协议：首次用 `start=tail`（默认）或 `start=head`，后续只传不透明 `cursor`；`limit` 默认 500、限制为 1–500。`has_more` 只追平游标的固定批次上界。410 `error.code=EVENT_CURSOR_EXPIRED` 表示只需重置事件缓存并按原模式重新初始化；其他错误保留已有展示。API 与第一方客户端必须同时升级。翻译实时推送 SSE（`/jobs/:id/progress/stream`，原 `live-events`）不受此次版本升级影响。

```bash
npm --prefix contracts run lint:schemas
npm --prefix contracts run generate
npm --prefix contracts run generate:check
npm --prefix contracts run typecheck
npm --prefix contracts test
npm --prefix contracts run build
```

`src/ai-agents.ts`、`src/ask-conversations.ts`、`src/ask-threads.ts`、`src/auth-session.ts`、`src/credentials.ts`、`src/glossaries.ts`、`src/job-status.ts`、`src/job-events.ts`、`src/job-actions.ts`、`src/job-reports.ts`、`src/library-books.ts`、`src/library-documents.ts`、`src/ocr-providers.ts`、`src/platform-settings.ts`、`src/provider-error-codes.ts`、`src/provider-probes.ts`、`src/reader-data.ts`、`src/translation-providers.ts`、`src/translation-revisions.ts` 与 `src/uploads.ts` 由固定版本的 `json-schema-to-typescript` 生成并入库，禁止手改。`src/create-job.ts` 与 `src/create-job-fields.ts` 同理。`generate:check` 阻止生成漂移；测试还会锁定 `job-status` 与 `library-books` 重复 Job definitions 的结构一致性，以及 `job-actions`、`job-reports` 抄自 `job-status` 和两者共用的定义的结构一致性（`tests/job-shared-definitions-parity.test.mjs`）。`frontend/packages/domain` 保留的是归一化模型，不应替代 wire DTO。
