# GLM-OCR（智谱）

2026-10-31 加。`ocr.provider` 填 `glm_ocr`。智谱的版面解析模型 `glm-ocr`（`POST https://open.bigmodel.cn/api/paas/v4/layout_parsing`），
公式出 LaTeX、表格出 HTML，约 0.0008 元/页。它和翻译模型 `glm-5.3-flash` 用同一个智谱 key。

## 提交

```json
{
  "workflow": "book",
  "source": { "upload_id": "…" },
  "ocr": { "provider": "glm_ocr", "page_ranges": "1-30" },
  "translation": {
    "model": "glm-5.3-flash",
    "base_url": "https://open.bigmodel.cn/api/paas/v4",
    "credential_ref": "cred_zhipu"
  }
}
```

- 只支持上传的本地文件（`source.upload_id`），不支持 `source.source_url` / `source.file_url`（`GET /api/v1/providers/ocr` 里
  `capabilities.supports_remote_url_submit` 是 `false`）。
- `page_ranges` 支持：先从原文切出所选页当原文，下游页号都按切出来的这份算（和 Paddle 一样）。
  切出来的子 PDF 逐字节确定（2026-11-26 起）：同一份上传、同样的页，重试、重建任务切出来的 sha256 都一样，下面的断点和共用缓存认得出；
  以前每次字节都不同，选页任务一重试就整本重新付费。选了页的整本任务不和翻译并行，见「和翻译并行」。
- 没有客户端可填的选项。

## key 从哪来（按顺序，取到第一个为止）

1. `ocr.credential_ref`：`ocr_provider_token` 类凭据，`provider` 写 `glm_ocr`。
2. 请求里内联的 `ocr.options.credential`（建任务时导入成托管凭据，和其他命令型 provider 一样）。
3. 服务器的环境变量 `RETAIN_GLM_OCR_API_TOKEN`。
4. **翻译的 key**：以上都没有、而且 `translation.base_url` 的主机是 `open.bigmodel.cn` 时，用翻译的 key（`translation.credential_ref`
   或内联的 `translation.api_key`）。别家的翻译 key 不会发给智谱。

纯 OCR 任务（`workflow: "ocr"`）建任务时会清掉翻译凭据，第 4 条用不上，要用前 3 种给 key。
都没有时任务在 OCR 阶段失败：`GLM-OCR 缺少 API key（智谱 bigmodel 的 key）`。key 不对（401）、参数不对（4xx）直接失败，
报错里带服务端的 code 和 message，不带 key；5xx、网络错误自动退避重试。

429 先看响应体里的智谱业务码 `error.code`（2026-11-23，issue #164；码表见 [智谱错误码](https://docs.z.ai/api-reference/api-code)）：

| 业务码 | 意思 | 处理 | 失败分类 |
|---|---|---|---|
| `1113` | 余额不足或没有可用资源包 | 第一次就停，不重试。报 `GLM-OCR 调用额度不足，请检查当前智谱 API Key 对应账号的余额或资源包（HTTP 429，code=1113 message=…）` | `upstream_quota_exhausted`（`billing`，不可重试） |
| `1308`、`1310`、`1316`–`1321` | 时段用量上限（5 小时、周、月） | 第一次就停。报 `GLM-OCR 调用已达到当前时段的用量上限，请到服务端说明的重置时间后再试，或检查当前智谱 API Key 对应账号的余额或套餐（HTTP 429，code=…）` | 同上 |
| `1309`、`1314` | 套餐、企业套餐过期 | 第一次就停，报「套餐已过期」 | 同上 |
| `1311`、`1315` | 这个 key 的套餐不能调 GLM-OCR | 第一次就停，报「请换用能调用 GLM-OCR 的智谱 API Key」 | 同上 |
| `1313` | 违反合理使用规则被限制 | 第一次就停，报「需联系智谱恢复」 | 同上 |
| `1302`、`1305`、没有业务码 | 请求频率限制、服务繁忙 | 照旧退避重试（5 次，15 秒起，认 `Retry-After`）；用完还限流时报 `GLM-OCR 请求被限流，退避重试后仍失败（HTTP 429，code=1302 message=…）：…` | `upstream_rate_limited`（可重试） |

以前所有 429 都按限流退避 5 次（约 114 秒），最后只报 `GLM-OCR rate limited after 5 attempts`，看不出是欠费。
结构化失败的 `provider_code` 是业务码；5xx 重试用完的报错也带上 `（HTTP 500，code=… message=…）`。

429 以外的 4xx（2026-11-23，分支 `fix/ocr-provider-codes`）：照旧第一次就停，现在按状态码归类，`summary` 带业务码和智谱的说明。
以前这些都落「任务失败，但暂未识别出明确根因」（`python_unhandled_exception`）。业务码 `error.code` 和顶层 `code` 两种写法都认。

| HTTP | 业务码 | 失败分类 | `summary` 例 | `suggestion` |
|---|---|---|---|---|
| 401 | `1000`、`1001`、`1003`、`1005` | `auth_failed`（不可重试） | `GLM-OCR 鉴权失败（1000）：身份验证失败` | 按码说智谱 Key：填对没有、没填、Token 过期、要先完成二次认证 |
| 403 | `1220` | `auth_failed` | `GLM-OCR 鉴权失败（1220）：…` | 当前智谱 API Key 无权调用 GLM-OCR，换用有权限的 Key |
| 400 | `1210`、`1211`、`1213`、`1214`、`1261` 等 | `upstream_bad_request`（不可重试） | `GLM-OCR 拒绝了请求（1214）：…` | 请求参数被拒，升级到最新版，仍出现请反馈 |
| 400 | `1301` | `upstream_bad_request` | `GLM-OCR 内容审核拦截了这份文件（1301）：…` | 智谱内容安全审核拒绝处理：换用其他 OCR，或去掉相关页再试 |

退避等待期间（429 限流、503）任务进度里有 `upstream_wait`（`provider=glm_ocr`、`code` 为业务码，如 `1302`），等完消失，
见 [查询任务详情](../01-任务/02-查询任务详情.md#服务商限流等待stage_snapshotupstream_wait)（2026-11-23 起；Paddle、MinerU 的 Python 请求同样报）。

## 运行

在 provider worker 里跑：原文按 10 页一片串行交上去（同步接口，实测 10 页约 12 秒；分片不多花钱，2 路并发也不更快），
每片报一次进度（`stage=ocr_processing`、`substage=glm_ocr`、`progress_unit=page`）。每片的原始结果存盘，任务重试时做完的片不再请求。
图片 GLM 不回传，按块的框从原文裁到 `md/images/page-<N>/imgs/…`；整份 markdown 在 `md/full.md`。

服务器可调（一般不用动）：

| 环境变量 | 默认 | 说明 |
|---|---|---|
| `RETAIN_GLM_OCR_CHUNK_PAGES` | `10` | 每片页数，1–100 |
| `RETAIN_GLM_OCR_WORKERS` | `1` | 并发片数，1–4 |
| `RETAIN_GLM_OCR_TIMEOUT_SECONDS` | 按页数算：60 秒加每页 12 秒（10 页一片 180 秒） | 单片请求超时；写了就一律用它 |
| `RETAIN_OCR_TEXT_LAYER` | 开 | `0` 时每页都送识别，见下 |
| `RETAIN_GLM_OCR_API_URL` | 智谱官方地址 | 换接口地址（代理、测试） |

一片一直 5xx 时逐页再试，单页还不行就左右两半各认一次；都不行这页留空，进度里报「有 N 页认不出来，这几页留空」，这一片不存，
下次重试还会再试这几页。**一页都没认出来**（从头到尾 5xx；连着两片整片留空就停，不再往下试）任务失败，报
`GLM-OCR 服务一直出错，已试的 N 页一页都没认出来：…`，带服务端的状态码和 message（2026-12-28 起；以前算成功，出一份全空的结果）。

### 电子版 PDF 的纯文字页不送识别（2026-12-28）

PDF 自己带文字层、一页里只有西文正文、标题、列表和代码的，直接读 PDF 里的字，不送识别、不花钱；有图、表、公式、多栏、参考文献的页
和扫描页照旧送。这样的页不到全书一半时整本照旧送。和翻译并行的 PaddleOCR 也一样。结果的格式不变，日志里有一行
`text-layer: N of M pages read from the PDF itself`。`ocr/glm_ocr_raw/` 里这些页的内容是本机拼的，用量只算送出去的页；
共用缓存存在 `glm-ocr-p<分片页数>-text1/`，以前整片识别过的照样能用。

## 和翻译并行（2026-10-31）

整本任务（`workflow: "book"`）选 `glm_ocr` 时，OCR 子任务和翻译阶段**同时**开始：OCR 每做完一片就公布已做完的页
（`ocr/stream/manifest.json`、`ocr/stream/document.v1.json`），翻译跟着一轮轮翻；跨栏、跨页拼接在翻之前就定好，不会先翻半句再重翻。
OCR 做完时翻译也基本翻完，接着渲染。

对接口的影响（只增不改）：

- 父任务在 OCR 还在跑时就进入 `translating` 阶段（`stage_detail` 是"OCR 进行中，翻译跟着 OCR 开始"）；OCR 子任务（`{父任务}-ocr`）照旧有自己的记录和进度。
- 翻译阶段多了 `substage: "ocr_stream"` 的进度事件：`progress_current` / `progress_total` 是 OCR 已公布的页数 / 全书页数
  （Paddle 按片并行时已公布的页不一定是前几页，2026-11-01 起），
  `payload.round` 是第几轮，`payload.held_back_items` 是这一轮先扣住、等下一页的块数。之后照常有 `translation_batches` 的进度。
- OCR 失败、被取消时翻译跟着停，父任务按 OCR 的结果收尾（和以前串行时一样的失败说法）。
- 翻译引擎 agent、开了译前准备（`translation.preparation`）的任务：翻译阶段照样早早启动，但要等 OCR 做完再按整本翻。
- 选了页（`ocr.page_ranges` 不是空、也不是 `all`）的任务不并行，先 OCR 后翻译（2026-11-26 起）：并行时翻译拿到的原文是整份上传，
  OCR 文档却按切出来的子 PDF 编页，表格、页码标签、领域识别会读错页。写成「1-全部页数」也算选了页。

## 产物

| 路径（任务目录下） | 内容 |
|---|---|
| `ocr/glm_ocr_result.json` | 各片拼成的一份原始结果（`_meta.chunks` 记每片的页范围、请求号、用量） |
| `ocr/glm_ocr_raw/chunk-<序号>-<起>-<止>.json` | 每片的原始结果；`chunks.json` 记原文 sha256 和分片页数 |
| `ocr/normalized/document.v1.json` | 归一化后的文档（`source.provider` 是 `glm_ocr`） |
| `md/full.md`、`md/images/` | 整份 markdown 和裁好的图片 |

各任务共用的分片缓存（2026-11-02）：每片的原始结果另存一份到输出目录（`OUTPUT_ROOT`，开发栈是 `data/jobs/`）下的
`_glm_ocr_chunk_cache/<原文 sha256>/glm-ocr-p<分片页数>/`，文件名和任务目录里的一样。OCR 中途失败、超时、被重启打断以后，
重试新建的任务、同一份文件再建的任务都先从这里取，已经识别过的片不再请求、不再计费（日志 `glm-ocr: … shared=<命中片数>`），
任务目录里照旧有全部原始片。原文、模型、分片页数任何一个不同就对不上；页数不对、读不出来的缓存片会重新请求。
选了页时键里是切出来的子 PDF 的 sha256（2026-11-26 起逐字节确定）；之前选页任务存下的缓存片对不上新切法，修好以后第一次会重新请求一遍，之后就稳定命中。
每页约 9 KB；写进去超过一年的片在下一次 GLM-OCR 时删掉（`RETAIN_GLM_OCR_CHUNK_CACHE_TTL_DAYS`，默认 365，`0` 不清，2026-11-02）。

## 用量和花费（2026-11-19）

GLM-OCR 按 token 计费（官方「输入输出同价，0.2 元/百万Tokens」）。真请求过的每一片在任务的模型用量台账
`artifacts/token-usage.v1.jsonl` 记一行：阶段 `ocr`、模型 `glm-ocr`、域名 `open.bigmodel.cn`、协议 `glm_ocr`，
token 是智谱返回的 `usage`（逐页重试的片是各页加起来）。命中断点、共用缓存的片没请求、不收钱，不记。
书和全部的用量汇总里显示成「OCR 识别」（译前准备一组），花费按上面的价换成美元估算，见
[模型用量](../11-用量/01-模型用量.md#估算花费)。这之前的任务没记，OCR 那部分不在汇总里。

实现见 `backend/packages/retainpdf-ocr/README.md` 的「GLM-OCR」一节。
