# OCR Provider 列表

## 接口

```http
GET /api/v1/providers/ocr
```

用于发现后端当前支持的 OCR provider、凭据字段、可配置 options、能力和产物布局。
不分页（提供方就几个）。返回的结构由契约 `contracts/ocr-providers.v1.schema.json` 钉住
（`@retainpdf/contracts/ocr-providers`，2026-10-22 补）。

## 响应示例

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "key": "paddle",
      "display_name": "PaddleOCR",
      "provider_kind": "remote",
      "credential": {
        "field": "paddle_token",
        "env": "RETAIN_PADDLE_API_TOKEN",
        "required_for": ["remote_url", "local_upload"]
      },
      "options": {
        "paddle_model": {
          "type": "string",
          "default": "PaddleOCR-VL-1.6",
          "aliases": {
            "paddleocr-vl": "PaddleOCR-VL-1.6"
          },
          "choices": [],
          "required": false,
          "client_settable": true
        }
      },
      "capabilities": {
        "supports_remote_url_submit": true,
        "supports_local_file_upload": true,
        "supports_polling": true,
        "supports_download_bundle": true,
        "supports_extra_formats": false,
        "supports_formula_toggle": false,
        "supports_table_toggle": false
      },
      "artifact_layout": {
        "provider_result_json": "paddle_result.json",
        "provider_bundle_zip": "paddle_bundle.zip",
        "provider_raw_dir": "paddle_raw",
        "layout_json": "paddle_result.json"
      }
    }
  ]
}
```

`local` 的两个选项只能服务器定，列出来但不给默认值：

```json
"options": {
  "command": {
    "type": "string",
    "default": null,
    "env": "RETAIN_LOCAL_OCR_COMMAND",
    "aliases": {},
    "choices": [],
    "required": false,
    "client_settable": false
  },
  "raw_provider": {
    "type": "string",
    "default": null,
    "env": "RETAIN_OCR_RAW_PROVIDER",
    "aliases": {},
    "choices": [],
    "required": false,
    "client_settable": false
  }
}
```

## 选项分两类：客户端可填、只能服务器定（2026-10-22）

`options.<键>.client_settable`（只增的字段）说明建任务时请求能不能在 `ocr.options` 里带这个键：

- `true`：客户端可填，例如 Paddle 的 `transport`、`paddle_model`，MinerU 的 `language`。
- `false`：只能服务器定——本地 / 命令型 OCR 要执行的 `command`、原始结果交给哪个转换器的 `raw_provider`，
  以及配置里带 `env` 的选项（没写 `client_settable: true` 时）。这类选项的 `default` 恒为 `null`
  （运维在 `ocr_providers.json` 里写的命令通常带本机路径，不给所有登录用户看），值由服务器的配置文件和环境变量定。
  建任务请求里带了返回 400：`ocr.options.command is server-owned; configure it on the server …`。
- 这里没列出的选项（例如 Paddle CLI 的 `cli_timeout`）除 `command`、`raw_provider` 外都算客户端可填。

每个选项怎么分的、为什么，见 [OCR 提供方选项分客户端和服务器](../../ops/planning/api-reorg/20261022-OCR提供方选项分客户端和服务器.md)。

## 服务商清单是唯一来源（2026-11-12）

服务商只在 `backend/config/ocr_providers.json` 里登记一次：rust_api 编译时嵌入这份文件（运行时读不到就用嵌入的），
Python 流水线读同一份（读不到直接报错，不再有手抄的备用定义），命令行 `retainpdf setup` 的 OCR 选项也从它来
（要 token 的那几家，token 键是 `ocr.<服务商>_token`）。每个服务商有 `rank`，这个接口和命令行都按它排序。
方案见 [后端插件化总方案](../../ops/planning/plugin-architecture/20261112-后端插件化总方案.md)。

## 能力和上限（2026-11-12 起）

每家服务商的能力也写在清单里，这个接口原样返回（代码按这些判断，不再按服务商名字）：

| 字段 | 含义 | 清单里怎么写 |
|---|---|---|
| `docs_url` | 服务商的文档或申请 key 的页面，没有为 `null` | `"docs_url": "https://…"` |
| `limits.max_pages` / `limits.max_file_bytes` | 建任务时对上传文件的上限，已经算上环境变量覆盖；`0` = 不限。超了建任务 400 | `"limits": {"max_pages": {"default": 600, "env": "RUST_API_MINERU_MAX_PAGES"}, "max_file_bytes": {"default": …, "env": …, "inclusive": false}}`；`inclusive: false` 表示必须小于上限 |
| `streams_pages` | 会不会一片片公布已做完的页（整本任务的翻译跟着 OCR 并行）：`always` / `never` / `chunked_upload`（只有交上传的文件、走官方 HTTP 按片提交时） | `"streams_pages": "always"` |
| `shares_translation_key_host` | 自己没有 key 时能借哪个翻译主机的 key（翻译接的就是这个主机才借），不能借为 `null` | `credential.shared_with_translation_host` |

`limits.chunked_upload_exempt`：`true` 表示整本翻译任务（OCR 之后紧接着翻译）按片上传时不看 `max_file_bytes`，
每片各自有服务商的上限；清单里写在 `max_file_bytes.chunked_upload_exempt`。

现在的取值：MinerU 600 页、小于 200MB、`never`；PaddleOCR 999 页、不超过 100MB、`chunked_upload`，整本翻译任务按片上传时
不看文件大小（2026-11-12 起；纯 OCR 任务、填了 `paddle_api_url`、`transport=official_cli` 都是整份提交，照旧 100MB）；
GLM-OCR 不限、`always`、借 `open.bigmodel.cn` 的 key；Local OCR 不限、`never`。

## provider_kind

- `remote`: 后端内置远程 provider，例如 MinerU、Paddle。
- `local_command`: 配置型本地命令 provider。
- `remote_command`: 配置型远程命令 provider。

内置的 `glm_ocr`（智谱 GLM-OCR，2026-10-31）也是 `remote_command`，在 Python provider worker 里跑，用法和 key 的来源见 [GLM-OCR](./06-GLM-OCR.md)。

## 和翻译并行（2026-10-31 起）

整本任务（`book`、`translate`）的 OCR 能一片片公布已做完的页时，OCR 子任务和翻译阶段同时跑，翻译跟着 OCR 一轮轮翻
（事件格式见 [GLM-OCR](./06-GLM-OCR.md#和翻译并行2026-10-31)）。哪些会：

- `glm_ocr`：每 10 页一片串行提交（智谱按 key 排队，并发不加速）。OCR 子任务的进度 `substage` 是 `glm_ocr`。
- `paddle`（2026-11-01）：官方云服务（没填 `paddle_api_url`）、官方 HTTP、上传的文件时，原文切成每份 10 页同时提交最多 4 份
  （同一个 token 的几个任务是真并行的，实测 34 页从整份 46–94 秒降到 11–24 秒），一份迟迟不开始就再交一份。
  做完哪份就公布哪份，不等前面的份：翻译先翻已经到的页，所以 `ocr_stream` 的页数可能一下跳到 14/34（后两份先好了）。
  OCR 子任务的进度 `substage` 是 `paddle_chunks`（`progress_current/total` = 已识别页 / 总页）。
  自建 Paddle 服务、远程地址的原文、官方命令行照旧整份提交、做完再翻。
- 其余服务商照旧先 OCR、再翻译。
- 选了页（`ocr.page_ranges` 不是空、也不是 `all`）的任务都不并行，先 OCR、再翻译（2026-11-26 起；并行时翻译读的整份上传和按子 PDF 编页的 OCR 文档页号对不上）。

并行时 OCR 子任务一做完就落终态（`succeeded`/`failed`），不等翻译（2026-11-01 起；以前要等翻译也做完，子任务一直停在
`normalizing`）。父任务照旧等翻译、渲染。

## 凭据描述和 Paddle 的提交方式

2026-11-24 从 `backend/api/docs/api-spec/jobs-submission.md` 合并过来。

- 每家的 `credential` 对象是「这家要什么凭据」的唯一依据，不要按服务商名字猜：先建一条 `kind` 等于 `credential_kind`
  的凭据（见 [凭据](../14-凭据/01-凭据.md)），再把编号写进 `ocr.<reference_field>`（就是 `ocr.credential_ref`）。
  `legacy_inline_field` 是临时兼容的内联字段名（如 `paddle_token`），`field` 是它的旧别名；`env` 是服务器上的环境变量名。
  不要凭据的服务商 `credential` 为 `null`。
- Paddle 的 `ocr.options.transport`：`official_http`（默认）或 `official_cli`。`official_cli` 用服务器上另外装的官方
  `paddleocr api` 命令行，只给纯 OCR 任务（`workflow=ocr`）：它只出 Markdown 和粗粒度结构，没有翻译、渲染要的
  `bbox` / `prunedResult`，`book`、`translate` 带它 400。选它不会替你装 PaddleOCR，服务器上没有这个命令时报 worker 失败。
  别的值 400。
- 旧字段 `paddle_model`、`paddle_api_url` 内置服务商照旧收；新的命令型服务商用 `ocr.options`。

## 前端规则

- 不要硬编码 provider 参数表。
- 表单字段从 `credential` 和 `options` 生成；`client_settable: false` 的选项不要做成输入框，也不要发。
- `credential` 为 `null` 时不展示凭据输入。
- provider-specific 非密钥参数写入 `ocr.options`。

## Paddle 回复里的图片（2026-12-28）

Paddle 的结果里每张图给名字和地址（或 base64），下载到 `md/images/`。下面两种图跳过，这页的文字和别的图照旧，日志里写哪一页、为什么，
按片识别时进度里还有一句「PaddleOCR 有 N 张图没有保存」：

- 名字会写到 `md/images/` 外面的（带 `..`、绝对路径）。
- 地址不是公网 http(s) 的：本机、内网、链路本地（云主机的元数据服务）等，跳转以后、域名解析以后也查。用户配置的 `paddle_api_url`
  那台主机不管在哪都可以，自己搭在内网的服务照常用；它的图片放在另一台内网主机上的下载不到。
