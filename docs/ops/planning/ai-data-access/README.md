# AI 拿书的数据（2026-11 起）

RetainPDF 自己的 AI 要加回来，先定 AI 怎么拿到书的数据。按日期记录方案和决定，新决定写新文件，旧文件不改写。

| 日期 | 文档 | 内容 |
|---|---|---|
| 2026-11-24 | [AI 怎么拿到书的数据](./20261124-AI怎么拿到书的数据.md) | ACP 接 agent；只读的书文件夹（按章拆、锚点、对账重写、不同步）；两个 MCP 工具（改译文、看整页）；AI 专用密钥；先后顺序 |
| 2026-11-25 | [改译文按旧译文比对](./20261125-改译文按旧译文比对.md) | 第 3 步之一：`PATCH` 加 `expected_translated_text`，持锁比对（不看空白，两种写法都认），对不上 409 `text_mismatch` 带当前译文 |
| 2026-11-25 | [AI 专用密钥](./20261125-AI专用密钥.md) | 第 3 步之二：`RUST_API_AGENT_KEYS`，只能调登记表里写了 `agent` 的 7 个接口（列书、检索、读改一条译文、两种页图），别的 403；改译文只能 `source: agent` |
| 2026-11-25 | [retainpdf mcp](./20261125-retainpdf-mcp.md) | 第 3 步之三：命令行 stdio MCP 服务，两个工具 `revise_translation`（带旧译文、记成 agent）、`view_page`（原文页 / 译文页）；密钥 `RETAINPDF_AGENT_KEY` 优先 |
| 2026-11-30 | [命令行和接口给 AI 用、后台运行](./20261130-命令行和接口给AI用.md) | 方案：AI 经命令行（`--json`、固定退出码）或 MCP 能交翻译、查进度、取结果、管任务、管书库、改设置；分五步——命令行包现有接口（加 `Idempotency-Key`）、`retainpdf serve` 不开桌面版也能跑、后端自己发 AI 密钥和按页额度（超了 `awaiting_approval` 等用户同意）、控制树认 AI 密钥并加任务和书库节点、`retainpdf agent install` 装 skills 和 MCP |
| 2026-11-30 | [用户定：命令行和接口给 AI 用](./20261130-用户定：命令行和接口给AI用.md) | 四种后台运行都要（serve、交了不用守、关窗口接着跑、MCP 和 skills）；AI 四类事都能做；额度超了再问；skills 随命令行一键装；后端自己发 AI 密钥 |
| 2026-12-02 | [用户定：AI 超额的任务挂起](./20261202-用户定：AI超额的任务挂起.md) | 不加 `awaiting_approval` 状态：任务照建、仍是 `queued`，加 `hold` 字段、调度跳过，同意接口清掉开跑；额度放 `config.toml` 的 `[agent]`（每天 200、单个 100），记账新表 `agent_submissions` |
