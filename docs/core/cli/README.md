# `retainpdf` 命令行

代码：`backend/cli`（命令）、`backend/packages/retainpdf-config`（配置）。

## 配置：`~/.retainpdf/`

和 Codex、Claude Code 一样，配置放在用户目录下，命令行和桌面版共用（`RETAINPDF_HOME` 可以换位置）：

```text
~/.retainpdf/
  config.toml        设置，可以手改，程序改值时保留注释
  credentials.toml   接口密钥与 OCR token（明文，权限 0600）
  run/backend.json   正在运行的后端：地址、本机访问密钥、数据目录（后端启动时写）
```

```toml
[translation]
provider = "deepseek"        # deepseek / qwen / openai / anthropic / zhipu / custom

[providers.deepseek]         # 每个服务商一张表，不写用内置默认
model = "deepseek-flash"
workers = 50                 # 并发
thinking = "auto"            # 思考深度：auto / off / low / medium / high / max

[providers.custom]
base_url = "https://llm.example.com/v1"
protocol = "openai"          # 接口协议：openai（/chat/completions）/ anthropic（/messages）
model = "my-model"

[translation.reviewer]       # 审校（精修挑错）用的模型，不写就用翻译模型
provider = "anthropic"
thinking = "high"            # 可以和翻译用同一家、不同的思考深度

[ocr]
provider = "paddle"          # mineru / paddle / glm_ocr：后端 OCR 服务商清单里要 token 的那几家

[assistant]                  # 阅读页 AI 助手，不写和翻译一样
provider = "qwen"

[backend]
data_dir = "~/RetainPDF"     # 不写用桌面版的默认位置
max_running_jobs = 2
```

```toml
# credentials.toml
[providers.deepseek]
api_key = "sk-..."
[ocr]
paddle_token = "..."         # 每家一个键：<服务商>_token，例如 mineru_token、glm_ocr_token
```

生效顺序：命令行参数 > 环境变量 > 文件 > 内置默认。环境变量见 `retainpdf config keys`
（如 `RETAINPDF_TRANSLATION_API_KEY`、`RETAINPDF_TRANSLATION_WORKERS`、`RETAINPDF_TRANSLATION_PROTOCOL`、
`RETAINPDF_TRANSLATION_THINKING`、`RETAINPDF_DATA_DIR`）。Anthropic 默认用 anthropic 协议，其余服务商默认 openai。
`retainpdf config show` 列出每一项的生效值和来源，密钥只显示末四位。

能配哪些项、怎么校验、存哪个文件，由 `retainpdf-config` 的配置项表（`keys.rs`）统一决定。

## 命令

```text
retainpdf translate <PDF> [--pages 1-20] [--model …] [--ocr …] [--engine legacy|agent] [--tables] [--no-render]
                    [--wait] [--timeout 秒] [--out <目录>] [--format pdf|bilingual|docx|md|zip]... [--no-watermark] [--idempotency-key 钥匙]
                                    上传、按配置建翻译任务；默认交完就返回任务编号，--wait 等跑完，--out 跑完下载（要后端开着）
                                    --ocr 临时换一家 OCR，用配置里那家自己的 token（ocr.<服务商>_token），不改默认
retainpdf jobs list [--status …] [-q …] [--limit N] | show|wait|cancel|resume|failure|approve <任务> | download <任务> [--format …] [--out …]
                                    列任务、看进度、等完成、取消、续跑（别名 retry）、看失败原因、同意 AI 交的挂起任务、下载结果（要后端开着）
retainpdf serve [--detach] [--port 41000] [--host 127.0.0.1] [--backend-root <目录>] | serve status|stop [--force]|logs [-f] [-n N]
                                    不开桌面版也起后端：前台跑（Ctrl-C 停），或 --detach 转到后台（日志 <数据目录>/logs/serve.log）
retainpdf setup                     一问一答地配置翻译服务商、模型、并发、API Key、OCR；后端开着时当场检测
retainpdf config show|get|set|unset|keys|path|edit
retainpdf status                    后端、数据目录、书库、同步、备份的概况
retainpdf doctor                    逐项检查（有不通过的项时退出码 2）
retainpdf backup list|create|restore <编号或序号> [--yes]|delete <…>
retainpdf compact [--drop-events <任务编号>]... [--yes]
                                    整理书库数据库（只在后端没开时用）：先备份，截短老任务存下的程序输出、
                                    给的已结束任务的进度事件现在就清掉、整库压缩并切到增量收缩模式
retainpdf sync status|run|on|off|test
retainpdf sync set --folder <文件夹> | --webdav <地址> --user <账号> [--password-stdin] [--device-name <名字>]
retainpdf books list [-q …] [--status unread|reading|done] [--limit N] [--offset N] | show <书> | search <词> [--document <书>]
retainpdf books rename <书> <书名> | mark <书> unread|reading|done | tag <书> [标签名]...
                                    书库：列书、看一本、全文检索、改书名、阅读状态、标签（按名字，没有的新建；不给名字是全去掉）（要后端开着）
retainpdf notes list <书> | add <书> <正文|-> --page N [--pane source|translated] [--item 块编号] [--quote 引文]
                    | edit <书> <笔记> <正文|-> | rm <书> <笔记>
                                    阅读页笔记：列、记、改、删（进回收站）；正文写 - 从标准输入读（要后端开着）
retainpdf books export [--document <书编号>]...
                                    把书库导出成给 AI 读的 Markdown 文件夹（<数据目录>/books/），只有后端开着时能用；
                                    格式见 docs/api/13-书库/05-书文件夹.md
retainpdf mcp                       给 AI agent 用的 MCP 服务（stdio，由 agent 当子进程起），见下面「MCP 服务」
retainpdf agent key path|rotate     AI 专用密钥在哪（不打印钥匙）、换一把（旧的马上作废），见下面「给 AI 用：`--agent`」
```

全局参数：`--json`（输出 JSON 给脚本）、`--data <目录>`（数据目录，默认依次取配置、正在运行的后端、
桌面版的默认位置）、`--agent`（给 AI 用，见下面）。

开发用、帮助里不列的：`retainpdf db-snapshot dump --db <库的副本> --out <文件>` 和 `retainpdf db-snapshot diff <前> <后> [--ignore …]`，
数据库改表结构前后比对读出来的东西，见 [数据库贡献指南](../contributing/database.md)。

## 交翻译、管任务、管书库：`retainpdf translate`、`jobs`、`books`、`notes`

2026-11-30 起（方案 [命令行和接口给 AI 用](../../ops/planning/ai-data-access/20261130-命令行和接口给AI用.md) 第 1 步）。
都经后端（`POST /uploads`、`POST /documents/{书}/translate`、`/jobs/{job_id}/…`），后端没开报「后端没开」。

- **请求怎么拼**：`retainpdf-config` 的 `job_request::translate_request`（控制树的 `jobs.translate` 用同一份的翻译、识别两段），照 `~/.retainpdf/` 的生效配置（`upload_id` 留空时不带 `source`）：
  - 翻译：服务商的模型、地址、协议、思考深度、并发、批大小，API Key 内联（后端收下导入凭据库）；
  - OCR：服务商，token 内联，GLM-OCR 放 `ocr.options.credential`；
  - `--pages` 同时写 `ocr.page_ranges`（`1-5,8`）和 `translation.page_ranges`（`[1,2,3,4,5,8]`）。
  - 缺翻译 Key、要 token 的 OCR 缺 token 时，上传之前就报，说怎么配。
- **经书的入口交**：上传以后走 `POST /documents/{书}/translate`（不是 `POST /jobs`），请求里不带 `source`（原文由书自己的上传提供）。
  同一个 PDF 再传一次书编号不变，所以「同一本书、同样的参数」请求一模一样；这本书已经识别过的页还会复用 OCR。
  页码混着复用 OCR 时会拆成几个任务，`--json` 多一个 `sibling_job_ids`，`--wait` 只等第一个。
- **防重复交**：`--idempotency-key <钥匙>`（`jobs resume` 也有）放进 `Idempotency-Key` 请求头，后端 2026-11-24 就有的那一套
  （[防重复提交](../../api/00-约定/06-防重复提交.md)）：24 小时内同一把钥匙、同样的请求回第一次的结果，不再建任务；请求不一样 409
  `idempotency_key_reused`，还在处理 409 `idempotency_key_in_flight`。AI 重试同一件事时带同一把钥匙，换一件事换一把。
  （方案第 1 步写的「`POST /jobs` 加 `Idempotency-Key`」后端早就有了，这一步只是命令行带上它。）
- **不阻塞**：`translate` 默认交完就返回；`--wait`（或给了 `--out`）才等。
  - `jobs wait` 每 3 秒问一次 `GET /jobs/{job_id}`，进度行写到 stderr。
  - `--timeout` 到了还没完，退出码 3，任务照跑。
- **退出码**：0 成功；1 出错（任务失败、取消也是 1）；2 检查不通过（`doctor`）；3 等到时限还没完；4 AI 交的任务超了页数额度、挂着等用户同意（2026-12-02）。
- **`--json`**：
  - `jobs list`、`show`、`cancel`、`resume`、`failure` 输出后端接口的 `data` 原样（契约 `job-status.v1`、`job-actions.v1`、`job-reports.v1`）；
  - `translate` 输出 `{job_id, document_id, upload_id, page_count, status}`，等了再加 `finished`、`job`（任务详情），下载了再加 `files`；
  - `jobs wait` 输出 `{finished, job}`；
  - `jobs download` 输出 `{job_id, files: [{format, path, bytes}]}`。
  - 出错时 stderr 一行 `{ok: false, error, http_status?, code?, reason?}`，`code`、`reason` 是后端的 `error.code`、`error.details.reason`。
  - 方案里写的单独契约 `cli-output.v1` 没做：输出就是后端的契约，另包的几层写在这里。
- **书库、笔记**（`books list|show|search|rename|mark|tag`、`notes …`）：经 `/documents`、`/search`、`/tags`、`/documents/{书}/notes`，
  `--json` 同样是后端的 `data` 原样（契约 `library-documents.v1`、`reader-notes.v1`）。删书不放进命令行（`DELETE /documents/{id}` 是连任务一起永久删，
  在桌面版里做）。
- **改设置**：用已有的 `retainpdf config set`（直接写 `~/.retainpdf/`，桌面版下次读设置就是新的），不另做 `settings` 命令。
- **下载**：文件名 `<任务编号>-<名字>`（`translated.pdf`、`side-by-side.pdf`、`translated.docx`、`ocr.md`、`all.zip`），先写 `.part` 再改名。
  `--no-watermark` 对 PDF、Word 加 `?watermark=0`。

## 给 AI 用：`--agent`、`retainpdf agent key`

2026-12-01 起（方案第 3 步前半）。

- **钥匙哪来**：后端（单机模式）第一次启动时生成一把 AI 专用密钥，存在 `<数据目录>/auth/agent-key`（目录 0700、文件 0600），
  不进 `~/.retainpdf/credentials.toml`、不进 agent 的配置文件。后端的环境变量 `RUST_API_AGENT_KEYS` 照旧也认。
- **`--agent`**：命令行用这把钥匙调后端（环境变量 `RETAINPDF_AGENT_KEY` 有值时用它）。
  - 只能调后端登记给 AI 的接口（[接口目录](../../api/00-接口目录.md)「谁在用」写了 `agent` 的），别的回 403 `agent_key_not_allowed`；
  - 后端没开时不直接改数据目录（`backup`、`compact`、`sync` 这类直接操作数据库的都拒），报「后端没开」，让用户开 RetainPDF 或 `retainpdf serve --detach`；
  - 后端开着但还没有钥匙文件（后端是旧版本）：调后端时报「还没有 AI 专用密钥」，重启一次后端就有了。
- **现在放给 AI 的**：任务列表、详情、取消、失败原因、下载结果；上传；书库的列书、看书、检索、改书名和阅读状态、标签；笔记的读写删（删是进回收站）；
  以前就有的读书、页图、改译文、控制树、记忆；交翻译和续跑（2026-12-02 起，按页额度，见下面）。删任务、删书、恢复备份、同步、管理员接口、同意挂起的任务不给。
- **按页额度**（2026-12-02，[AI 交的任务](../../api/06-阶段操作/04-AI交的任务挂起和同意.md)）：`--agent` 交的翻译、续跑按页记账，
  `agent.job_max_pages`（单个任务，默认 100）、`agent.daily_pages`（每天合计，默认 200）在 `~/.retainpdf/config.toml`，`retainpdf config set agent.daily_pages 300` 改，0 不限。
  超了任务照建、挂着不开跑：`translate`（带 `--wait` 也不等）、`jobs resume`、`jobs wait` 退出码 **4**，`--json` 多一个 `hold`；
  `jobs show`、`jobs list` 显示「挂起」和怎么同意。用户 `retainpdf jobs approve <任务>` 同意开跑（带 `--agent` 拒绝），不同意就 `jobs cancel`。
- **`retainpdf agent key path`**：钥匙文件在哪、有没有（`--json` 是 `{path, exists}`），不打印钥匙。
- **`retainpdf agent key rotate`**：换一把，旧的马上作废。后端每次认钥匙时看一眼文件（修改时间、长度、inode）变没变，变了重读，不用重启；
  文件删了这把钥匙就没了，下次启动再生成。正在进行的阅读页提问对话拿的是旧钥匙，新开一次就好。带 `--agent` 时拒绝（要用户自己换）。
- **不是安全边界**：能跑 shell 的 AI 和用户是同一个系统用户，读得到本机主密钥（`run/backend.json`）。这把钥匙是给守规矩的 AI 记账、收窄用的。

## 不开桌面版也起后端：`retainpdf serve`

2026-11-30 起（方案 [命令行和接口给 AI 用](../../ops/planning/ai-data-access/20261130-命令行和接口给AI用.md) 第 2 步）。

- **认布局**（`backend/cli/src/launch.rs`）：
  - **安装包**：命令行在桌面版的 `Resources/backend/bin/retainpdf`（「设置 → 更新 → 安装命令行工具」链出去的就是它），旁边是 `rust_api`、`retain-jobsd`、
    `retainpdf-pipeline`，上一层有自带的 Python、Typst、字体、流水线脚本；Node 用桌面版自己的 Electron（`Contents/MacOS/RetainPDF`）。
  - **源码检出**：命令行在 `target/<debug|release>/`，Python 是 `backend/.venv`（`UV_PROJECT_ENVIRONMENT` 能指别处），要先
    `cargo build -p retainpdf-api -p retainpdf-runnerd`。
  - `--backend-root` 直接指定（安装包的 `Resources/backend` 或源码的 `backend/`）。
- **环境变量**照桌面版的 `frontend/desktop/src/main/backend-env.js`（安装包）和 `ops/development/dev_stack.py`（源码）拼，改一边对着改另一边；
  `[backend]` 里的同时任务数、同步间隔、备份间隔作为默认值（环境变量里已经给了的不盖），同桌面版。任务在进程里跑（同桌面版，不起单独的 jobsd）。
- **密钥和端口**：用桌面版的本机密钥 `retain-pdf-desktop` 和端口 41000 / 42000 / 41002（`--port` 换了，另两个跟着 +1000 / +2）。
  默认只听本机；`--host` 给别的地址时要用环境变量 `RUST_API_KEYS` 给一把自己的（至少 16 个字符）。
- **一个数据目录一个后端**：已经有后端在跑（`run/backend.json` 记着、`/health` 应答）就报出来，不起第二个；端口被占（多半是桌面版开着）也报。
- **`--detach`**：自己一个进程组（关掉终端不带走它），日志追加到 `<数据目录>/logs/serve.log`，等后端写好运行记录、`/health` 应答再返回
  （最多 180 秒；没起来就退出的，打出日志最后 30 行）。`--json` 输出 `{pid, api_base, data_dir, log, layout}`。
- **`serve stop`**：有排队或在跑的任务时不停，除非 `--force`；发 SIGTERM（Windows 是 `taskkill /T`），最多等 90 秒，`--force` 到时还在就硬停。
- **`serve status`**：在跑退出码 0，没在跑 3。
- 和方案不同：方案写的是单独的 `retainpdf-launch` 包，先放在命令行里（`launch.rs`），桌面版要直接调时再说。

### 桌面版接 `serve` 起的后端（交给前端）

桌面版现在只在开发时（或设了 `RETAINPDF_DESKTOP_ALLOW_EXTERNAL_BACKEND=1`）复用已经开着的后端（`frontend/desktop/src/main/plugins/backend.js`
的 `canReuseExistingBackend`）；打包版遇到 41000 被占会换端口另起一个，同一个数据目录就有两个后端在写。要做到「`serve` 起的后端，桌面版直接接上；
从托盘退出只关界面、后端和任务接着跑」，前端改：

- 打包版也复用：`~/.retainpdf/run/backend.json` 记着的后端进程在、数据目录和桌面版要用的相同、`/health` 应答、用 `retain-pdf-desktop` 调 `GET /jobs` 能过，
  就直接用它（端口照记录里的 `api_base`），不另起；
- 这种「接上的」后端退出桌面版时不停（`backend.js` 已经只停自己起的子进程）。

## MCP 服务：`retainpdf mcp`

2026-11-25 起。给 AI agent（Claude Code、Codex、Gemini CLI，或以后桌面版的 AI 面板经 ACP 起的 agent）用的 MCP 服务：
stdio、每行一条 JSON-RPC 2.0 消息，不开端口；协议版本 2025-06-18（客户端要 2025-03-26、2024-11-05 时照它的回）。
方案见 [AI 怎么拿到书的数据](../../ops/planning/ai-data-access/20261124-AI怎么拿到书的数据.md)。

工具都是后端的 [AI 控制树](../../api/16-AI/03-AI控制树.md)：四个控制工具（`control_list`、`control_read`、`control_invoke`、`control_write`）
加快捷方式，照 `GET /ai/control/tools` 列，调用全转给 `/ai/control/*`，页图按结果里的地址取来作为图片返回。

- **用户自己在终端里配的**（2026-12-03 起；以前只有 `revise_translation`、`view_page` 两个工具）：没有控制会话，列 `?session=none` 那套。
  `list_books` 找书拿 `document_id`，`read_pages`、`search_book`、`view_page` 带 `document_id` 读一本书，整本书的问题先
  `control_read /book/overview`（带 `document_id`）；书库（书的详情、跨书找字、标签、改书名和阅读状态、笔记）、改译文都在
  `control_list /` 里。交翻译（只翻指到的页）、看进度、取消、接着跑也在里面（2026-12-26，`jobs.translate` 等，见
  [任务](../../api/16-AI/03-AI控制树.md#任务指哪翻哪)）。改东西的动作不经 RetainPDF 问用户，靠 agent 自己调工具前问。说明里书文件夹那句只在 `<数据目录>/books/` 有时带。
- **阅读页提问时**：ACP 桥在 `env` 里给了控制会话令牌（`RETAINPDF_CONTROL_SESSION`），列的是阅读页那套，书由桥定，带令牌调。

- **密钥**：AI 专用密钥——环境变量 `RETAINPDF_AGENT_KEY`（阅读页提问时桥传的）优先，没有就读 `<数据目录>/auth/agent-key`（后端自己发的，2026-12-01）；
  都没有（后端还是旧版本）才用 `run/backend.json` 里的本机密钥。用 AI 专用密钥时只能调登记表里写了 `agent` 的接口，改译文只能记成 `agent`。
- **后端没开**：照样启动，只列四个控制工具（取不到后端的定义），调工具时回「RetainPDF 没开」；每次调工具都重新找后端，中途打开 RetainPDF
  也能用上（快捷方式要重开 agent 才列出来，四个控制工具照样什么都能调）。
- 改东西的工具（`control_invoke`、`control_write`）MCP 注解标了不是只读；Claude Code 默认每次调都会问。
- 接到 Claude Code：`claude mcp add retainpdf -- retainpdf mcp`。
- **阅读页提问时多两个工具**（2026-11-26）：ACP 桥补进 `session/new` 的这个 MCP 在 `env` 里另给 `RETAIN_OPENUI_PROMPT`、
  `RETAIN_OPENUI_LIBRARY`、`RETAIN_OPENUI_CHECK`、`RETAIN_OPENUI_NODE`；有了就在 `instructions` 后面接互动块的 L0，多 `openui_spec`
  （取说明）、`openui_check`（起 Node 跑检查器）两个工具，不调后端。自己在终端里配的 `retainpdf mcp` 没有这些变量，没有这两个工具。
  说明见 [阅读页提问](../../api/16-AI/01-阅读页提问.md) 的「回答里的互动块」。

## 后端开着还是没开

同一个数据目录同一时间只能有一个程序写。命令行先看 `run/backend.json`：记录的进程在、数据目录相同、
`/health` 应答，就把会改东西的命令（备份、恢复、同步）转给后端（`books export` 只能经后端，后端没开时报错；`compact` 不转，后端开着时拒绝：压缩要独占数据库）；没有在用这个数据目录的后端时，直接
操作数据目录（规则和后端一样：恢复前先备份、有任务在跑时不恢复；同步用 `retainpdf_data::sync::control`，
与后端同一套）；记录说后端在却连不上时，会改东西的命令拒绝执行。`status`、`doctor` 只读，任何时候都能用。

后端只在 `RUST_API_WRITE_RUNTIME_FILE=1` 时写运行记录（桌面版、开发脚本打开），测试和别的部署起的后端
不碰用户目录。

## 桌面版

- **配置的唯一来源是 `~/.retainpdf/`。** 设置页的翻译服务商、各服务商的模型 / 地址 / 并发 / API Key、
  OCR 与 token 都经命令行读写（`retainpdf config export --with-secrets` / `config import`，见
  `frontend/desktop/src/main/retainpdf-home.js`）。在终端里改的，应用下次读设置就是新的。
- **`desktop-config.json` 只留界面状态和其它任务选项**（首次启动、托盘提示、公式模式等），不再存密钥。
- **第一次启动新版时自动迁移。** 旧文件里的接口设置搬进 `~/.retainpdf/`，原文件先备份成
  `desktop-config.before-retainpdf-home.json`（0600），然后从旧文件里删掉这些字段。
- **启动后端时：**
  - `[backend]`（同时任务数、同步间隔、备份间隔）、`[assistant]`（模型、地址、密钥、工具轮数）作为
    环境变量的默认值传进去；
  - `backend.data_dir` 配了就用它当数据目录；
  - 打开 `RUST_API_WRITE_RUNTIME_FILE`。
- **命令行没编译时退回旧做法**（全部存在 `desktop-config.json`），开发时不受影响。
- **设置 → 更新 →「安装命令行工具」：**
  - 把包里的 `retainpdf` 链接到 `/usr/local/bin`（可写时）或 `~/.local/bin`，后者不在 PATH 里时提示怎么加；
  - 同名的普通文件不覆盖；
  - Windows 暂不支持。

阅读页的 AI 助手服务 2026-11-03 跟 RetainPDF 自己的 AI 一起删了（产品里只留 Studio 的 AI）；
`[assistant]` 这一段配置还能读写、导出，但后端已经没有用它的服务。
