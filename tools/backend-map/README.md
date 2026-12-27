# 后端地图

一条命令打开一个本机网页，看清一个项目的后端：流程、接口、任务、代码结构。

这个文件夹不认识任何具体项目，整个拷走就能用在别处。只要 Python 3.10 以上，不用装别的东西。

```bash
python3 tools/backend-map tools/backend-map/example    # 先看示例
python3 tools/backend-map <你的项目的配置目录>
python3 tools/backend-map <配置目录> --check            # 只检查数据，不开网页
```

## 接一个新项目

在项目里建一个目录，放一个 `backend-map.json`：

```json
{
  "name": "我的项目",
  "openapi": "openapi.json",
  "command": ["python3", "collect.py"],
  "datasets": [{"id": "dev", "name": "开发环境", "args": ["--data", "dev"]}]
}
```

- `openapi`：OpenAPI 的 JSON 文件。FastAPI 等框架能直接导出，**只写这一项就有接口页**。
- `command`：一条命令，把下面的数据打印到标准输出，什么语言写的都行。日志写到标准错误。最多跑 60 秒。
- `openapi` 和 `command` 至少写一个。都写了就合起来，同一个接口以 `command` 的为准。
- `datasets` 可省：同一个项目有几份数据时，每份给命令加不同的 `args`，网页右上角切换。

路径都从 `backend-map.json` 所在的目录算起。**配置里的命令会直接执行，不要打开来路不明的配置。**

## 数据格式

一个 JSON 对象，四节都可省，没给的那一页会说明没有。写错了会指出是哪一条的哪个字段。

| 节 | 必填 | 可省 |
|---|---|---|
| `flow` 流程的每一步 | `id` `name` | `note`，`ok` `failed`（次数），`after`（前面是哪几步的 `id`），`endpoints`（`"GET /路径"`），`modules`，`code` |
| `endpoints` 接口 | `method` `path` | `summary` `group` `access` `code`，`module`（归谁管），`callers`（谁在用），`calls`，`errors`，`slow`（超过 1 秒的次数），`measured`（记了出错和快慢的有多少次，算比例用） |
| `runs` 任务，新的在前 | `id` `status` | `title` `kind` `started_at` `seconds`，`error`（`{code, message}`，按 `code` 归类），`steps`（`{name, status, seconds, flow}`，`flow` 是流程里的 `id`） |
| `modules` 代码的几大块 | `id` `name` | `note` `code`，`uses`（用到哪几块的 `id`） |

- `status` 只能是 `ok` `failed` `running` `other`。时间写 ISO 8601，时长是秒。
- 另外可以给 `notes`（一列文字，显示在页脚，比如数据从哪天算起）和 `format`（现在是 `1`）。
- 不要把密钥、密码放进输出。

完整的例子在 [`example/`](./example/)。

## 安全

网页只在本机能打开（`127.0.0.1`），每次点「重新读」才跑一次取数据的命令。数据按文字显示，不会当成网页代码。
