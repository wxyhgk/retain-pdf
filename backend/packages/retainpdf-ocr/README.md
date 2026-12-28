# retainpdf-ocr

流式 OCR：后端程序带 `provider-ocr --spec <job_root>/specs/provider.spec.json` 起自己（`retainpdf-worker`），一个任务一个进程。
GLM-OCR、和翻译并行的 Paddle（官方云服务、上传的文件）、Paddle 官方 CLI、命令型 OCR 走这里；MinerU、单独做 OCR 的 Paddle、
自建的 Paddle 在 `retainpdf-runner` 的 `ocr_flow/`。

这个包不用第三方包。发请求、看表、加载小模型经过 `http::Http`、`Clock`、`LoadModel` 三个接口，测试里换成假的；
用 reqwest 的实现在 `retainpdf-http`。对外怎么用见 [docs/api/03-OCR](../../../docs/api/03-OCR/)，这里只记实现。

| 文件 | 做什么 |
|---|---|
| `stage.rs`、`spec.rs`、`config.rs` | 读 spec 和 `backend/config/ocr_providers.json`，按服务商分发，失败归类；去掉请求里只能服务器定的选项 |
| `glm/` | GLM-OCR：`api.rs` 请求和业务码，`chunks.rs` 分片、缓存，`repair.rs` 拆开被框成一块的两栏，`result.rs` 拼接 |
| `paddle/` | Paddle：`api.rs` 提交、查询、下载，`chunked.rs` 按片并行，`cli.rs` 官方 CLI，`markdown.rs` Markdown 和图片 |
| `digital.rs` | 带文字层的页在本机切块，不送识别 |
| `local_command.rs` | 命令型 OCR（`local` 和配置里加的 `local_command`、`remote_command`），[接入说明](../../../docs/api/03-OCR/04-local-command插件.md) |
| `retry.rs`、`failures.rs` | 重试和等待，业务码对应的失败码 |
| `normalize.rs` | 归一化（`retainpdf-normalize`）、流式公布 |

原始结果只到适配器为止：翻译、排版只读 `document.v1.json`，不认服务商自己的字段。

## 不送识别的页

`Digital` 开头扫一遍全书的文字层，拿得准的页（单栏西文，只有正文、标题、列表、代码）直接拼成服务商一页的样子，其余的才送。
收哪些、量出来多准见 [超大书的时间和消耗](../../../docs/ops/planning/backend-to-rust/20261228-超大书的时间和消耗.md)。
GLM-OCR 每片里连着要识别的一段发一次；Paddle 把要识别的页凑满一份再交，一份连不用识别的最多是每份页数的 10 倍。

公布由 `pages::Pace` 管间隔：每次公布都要重写整份文档，新做完的不到已公布的四分之一就先攒着。

## GLM-OCR

- 选了页先切出子 PDF 当原文；只收上传的文件，不收远程地址。
- 按 `RETAIN_GLM_OCR_CHUNK_PAGES` 页（默认 10，上限 100）分片，`RETAIN_GLM_OCR_WORKERS` 路并发（默认 1，最多 4；实测 2 路不比串行快）。
  接口是同步的，10 页约 12 秒；单片超时不写时是 60 秒加每页 12 秒。
- 每片的原始结果存 `ocr/glm_ocr_raw/`，另存一份到各任务共用的缓存，重跑、重建的任务不再付钱。
- 一片一直 5xx 就拆成一页一页再发，还不行的页留空；一页都没认出来（连着两片全空就不再往下试）算失败。
- 两栏被框成一块：左右两栏都有正常宽度的正文块、这一块宽过页宽 70%，原文文字层在块中间有一条没有词跨过的竖缝，才按右栏开头
  几个词的位置拆开；扫描件、找不到缝或词的不拆。

## Paddle 按片并行

- 切成每份 `RETAIN_PADDLE_CHUNK_PAGES` 页（默认 10，0 是整份一份），同时最多 `RETAIN_PADDLE_CHUNK_WORKERS` 份（默认 4）；
  没有等着交的份了、某份交上去 `RETAIN_PADDLE_HEDGE_SECONDS` 秒（默认 15）还一页没识别，就再交一份，谁先完用谁；失败重交，最多 3 次。
- 每份结果存 `ocr/paddle_raw_chunks/`，按原文 sha256 续跑。进程死在提交途中时，在途的几份重跑会再交一次。
- 拼接时各份的 `global_block_id`、`global_group_id` 加「起始页 × 1000」，不让不同份的块撞成一组；先公布的页和最后整份的编号一致。
- 做完哪份公布哪份，没做完的放同样大小的空页；图片最后一次下载。
- 图片的名字和地址来自服务商的回答：名字跑出 `md/images` 的不存，地址只许是公网和用户填的那台主机（`retainpdf-net-guard`）。

## Paddle 官方 CLI

服务器把 `transport` 设成 `official_cli` 才用，跑本机装好的 `paddleocr api`，只能单独做 OCR。Token 只经环境变量给它。
`doc_parsing` 只导出 Markdown 和图片，文字的框是整页（`geometry_precision=page_bbox`），报告标成不完整；要行的框用
`cli_model_type=ocr` 加 PP-OCR 模型。原始文件在 `ocr/paddle_cli/run-*/`。
