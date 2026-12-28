# 后端转 Rust

- [20261228-后端全面转成Rust.md](20261228-后端全面转成Rust.md)：用户的决定、现状、替换顺序、自己写的包
- [20261228-排版实际要搬多少.md](20261228-排版实际要搬多少.md)：4.5 万行里主路线用到的部分、先后、旧 Typst 路线的取舍

## 进度

| 子命令 | 状态 |
|---|---|
| `side-by-side-pdf`、`watermark-pdf`、`merge-translated-pdf` | 已换（2026-12-28，`retainpdf-pdf`） |
| `merge-translated-artifacts` | 已换（2026-12-28，`retainpdf-library` 的 `merge/artifacts.rs`，用 `retainpdf-json`） |
| `normalize-ocr` | 已换（2026-12-28，`retainpdf-normalize`；后端程序带 `normalize-ocr` 子命令起自己，见 `retainpdf-worker`） |
| `provider-ocr` | 已换（2026-12-28，`retainpdf-ocr`，发请求在 `retainpdf-http`；`retainpdf-worker` 起）。Python 那份和 `provider-case` 已删；`normalize-ocr` 的 Python 版还给回填脚本、测试用 |
| `ask-agent`（阅读页提问，原来是 `python -m retainpdf_ask_agent`） | 已换（2026-12-28，`retainpdf-ask-agent`；后端程序的 `ask-agent` 子命令）。Python 那份已删，pi 改读 Rust 包的提示词 |
| `translate-only`、领域预热 | agent 引擎已换（2026-12-28，`retainpdf-translate`；后端程序的 `translate-only`、`prewarm-domain` 子命令），普通引擎还转给 Python |
| `translation-revise`、`diagnose-failure` | 已换（2026-12-28，`retainpdf-translate` 的 `revise.rs`、`diagnose.rs`；后端程序的同名子命令）。失败诊断拿不到 Key，实际没启用，Python 版一直这样：后端给 `RETAIN_TRANSLATION_API_KEY`，它读 `DEEPSEEK_API_KEY`；接上要花用户的钱，等用户定 |
| `translation-replay`、`translate-from-ocr` | 未开始（`translation-replay` 等普通引擎换完） |
| `render-only` | 主路线已换（2026-12-28，`retainpdf-render`；后端程序的 `render-only` 子命令）。学习版换词（`retainpdf-study`）、渲染后的译文质检、手机版（`retainpdf-layout-agent`）、渲染前的精修和编辑部（`retainpdf-translation-refine`，Python 的已删）也是 Rust。Typst 退路还转给 Python；翻译时提前做渲染准备的辅助进程去掉了 |
| `layout-docx`；封面、页预览、上传时修坏文件（原来是后端里夹带的 Python 脚本） | 已换（2026-12-28，`retainpdf-render` 的 `word.rs`；后端程序的 `layout-docx`、`page-image`、`repair-pdf` 子命令） |
| `book` | 未开始 |

和 Python 版对照的结果（本机真实文件）：

- 引擎：3499 份不同的 PDF 打开再存，页数、目录、链接、文字、画面（每份抽约 9 页）全部一致，体积合计 2.78 GB → 2.70 GB。
- 45 组真实任务：合并、盖水印全部一致；对照 34 组一致，11 组只有抗锯齿和断词的差别。对照 53 → 16 秒，盖水印 52 → 3 秒，
  合并 24 → 5 秒，产物都比原来小。
- 合并 JSON：50 组任务、1.95 GB 产物逐字节一致，122 → 24 秒。
- 归一化：72 个真实任务整个阶段各跑一遍，60 份逐字节一致，9 份只差坐标的舍入（不到 0.02 点），3 份各有一两个目录小块差几个点；
  另外 1392 份原始结果只比适配器，全部逐字节一致。722 页的书 75 → 11 秒。
- 去字（排版第一步，还没接上）：80 份、10705 页，删掉的个数、剩下的文字全部一致；4 页有裁剪边的像素差，是 Python 版把裁剪标记
  挪错了位置。47 → 14 秒。
- 导出 Word：4 个真实任务 855 块，块、加粗全部一致，文字只有 3 块不同。字号、行距不照旧的来：旧版会把公式多的段缩到 1～3 磅（几乎看不见），
  单行标题被缩小；新的照译文 PDF 里真正排出来的，两份转成图和 PDF 对过。规格 0.3～2.0 → 0.1～0.7 秒。
- 封面、页预览：40 份真实 PDF 各抽一页，尺寸全部一致、画面平均差不到 1%（抗锯齿），一页约 0.19 → 0.09 秒。
- 修坏 PDF：30 份真书故意弄坏交叉引用、截掉尾巴、前面塞垃圾，28 份页数和文字一致，另外 2 份两版都修不出页。
- 渲染整个阶段：40 个真实任务（80 页以内）各跑一遍，退出码、事件、产物种类全部一致，558 → 240 秒。剩下的差别看过都是 Rust 更对：
  首行缩进（公式多的行 Python 会认错，5 处里 4 处 Rust 对，另 1 处改了）、有一份目录页的链接（Python 擦字时丢掉一半）、
  有一份表格能配上的格子（Python 只配上一半）；另有零星抗锯齿像素。
- 学习版换词：110 个真实任务、约 5.1 万处换词，译文目录逐字节一致；4 个真实学习版任务从换词到出 PDF 整个跑过。
- 渲染后的译文质检：97 个真实任务的报告全部一致，416 → 76 秒。
- 翻译整个阶段（agent 引擎）：真实任务的副本接同一个假模型，三种协议、表格、符号表、目录、边识别边翻、审校、停下再接着翻、
  两版互相接着翻，请求、落盘的文件、事件、用量台账一致（带表格的坐标只比到一位小数）。250 页的书 407 → 219 秒，翻译请求都由假模型立刻回。
- 改一块译文：40 个真实任务的副本各改 33 次（单块、整段、各种拒绝），输出、退出码、落盘的文件一致；失败诊断接假模型，7 种回答一致。
- 公式处理 1178 万次调用、失败归类 20 万次，和 Python 版零差别。
- 提问 agent：两边接同一个假模型、假后端，828 个场景只有 4 个不同（GBK 报错正文、上下文长度写错时的退出码两类），
  另有 750 段随机工具对话、250 个真实服务商域名场景、90 个请求体零差别；真模型试过 haiku、qwen。
- 坏文件：随机破坏 6 万次没有崩溃；RC4、AES-128、AES-256 加密（空密码）都能读。

## 以后再看

- 翻译断点每提交一页，都给全书每一页重新建一次硬链接，再删掉旧的一份，时间按页数的平方长：250 页的书上取样，约六成时间花在这里
  （假模型立刻回，真翻译时占比小得多）。Python 版也是这样。要改得动断点的存法，两版还要互相接着用的时候先不动。
