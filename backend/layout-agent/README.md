# retainpdf-layout-agent

RetainPDF 的重排 agent：给模型一个工作目录和五样通用工具，由它写 Typst，把译好的几页重新排版。
怎么排由模型决定，harness 不挑页、不打分、不改稿。为什么这样做见
[用户定：自己的 harness 和简单工具](../../docs/ops/planning/layout-agent/20261226-用户定：自己的harness和简单工具.md)。

两个用法：下面的本地命令；渲染 worker 的手机版（`retainpdf_pipeline/runtime/pipeline/phone_layout.py`，后端建任务的接口还没做）。

## 跑一次

```bash
export RETAIN_LAYOUT_MODEL=…  RETAIN_LAYOUT_API_KEY=…  RETAIN_LAYOUT_API_PROTOCOL=anthropic
python -m retainpdf_layout_agent_engine --job data/jobs/<任务> --pages 3-5 --out /tmp/layout-1
```

会调模型、要花钱。任务目录只读；`--out` 要是空目录，不能在任务目录里。

| 参数 | 作用 |
|---|---|
| `--task "排成手机上看的单栏"`、`--task-file` | 排成什么样，一段话。不给就照原书的版式 |
| `--max-requests`、`--max-tokens`、`--max-minutes` | 防失控的上限，默认 100 次、800 万 token（输入加输出，缓存命中也算）、60 分钟 |
| `--prepare-only` | 只准备工作目录，不调模型 |
| `--replay <out>/run/model.jsonl` | 用录下的回复当模型，不联网、不花钱；工具和编译照样真跑 |
| `--source-pdf` | 任务目录里找不到原文时指定 |

环境变量：`RETAIN_LAYOUT_MODEL`、`RETAIN_LAYOUT_API_KEY` 必填；`RETAIN_LAYOUT_BASE_URL`、`RETAIN_LAYOUT_API_PROTOCOL`
（`openai`、`openai_responses`、`anthropic`）、`RETAIN_LAYOUT_THINKING`、`RETAIN_LAYOUT_MAX_OUTPUT_TOKENS` 可选。模型要能看图、能调工具。
Typst 按 `TYPST_BIN`、`PATH` 找；字体按 `RETAIN_PDF_FONTS_DIR`、`RETAIN_PDF_TYPST_FONT_DIRS`、仓库的 `resources/fonts` 找。

退出码：0 模型说完了、有成品；1 到了上限、出错或没有成品（有能用的版本照样交）；2 没有开始。

## 工具

| 工具 | 作用 |
|---|---|
| `list_files` | 列文件 |
| `read_file` | 读文本，长文件分段 |
| `write_file` | 写文本文件 |
| `edit_file` | 精确替换一段文字 |
| `render` | `.typ` 先编译再给页图，没过给编译错误；`source.pdf` 和图片直接给图；`region` 放大一块 |

模型不再调工具就算说完了。成品是 `main.typ` 编译出来的 PDF。

## 目录

```text
<out>/workspace/      模型看得到的：README.md、source.pdf、pages/、figures/、fonts.txt、lib/mitex（本机有才有）、它自己写的文件
<out>/run/            全过程，模型碰不到：events.jsonl、model.jsonl、images/、versions/NNN/
<out>/result.pdf      成品
<out>/result.json     结局、用量、没找到文字的块
```

`out` 里有书的内容，不要提交。

## 说完以后查什么

- `main.typ` 编译不过：把错误告诉模型。它不改就交最后一个编译通过的版本。
- 哪些块的文字在成品里没找到：列给模型一次，补不补由它定。只查文字，公式和图查不了。

## 安全

书的内容不可信，可能带提示词注入。模型没有 shell、没有网络工具，也没有东西会执行它写的 Python、JS。

- 文件工具只收工作目录里的相对路径，`..`、绝对路径、符号链接都拒绝；准备好的输入只读。
- Typst 带 `--root`，编译前查符号链接；不下载包，`@preview` 直接报错；代理指到本机没人听的端口。有时间、内存、成品大小的上限
  （一次 60 秒、4 GB、200 MB；Windows 上问不到内存，只有另外两个管用）。
- 子进程的环境变量是写死的几个，不带密钥。密钥不进工作目录；服务商报错里带出来的，写记录前抹掉。

## 两个 Python 包

- `retainpdf_layout_agent`：核心（工作目录、工具、受限的 Typst、循环、检查、记录和回放），**只用标准库**，测试钉着。
- `retainpdf_layout_agent_engine`：接线（任务目录 → 工作目录、PyMuPDF 看图、模型请求、本地命令）。模型请求用提问 agent 的
  `retainpdf_ask_agent_engine.stream`。不 import 流水线：是流水线来用它，Typst 和字体目录由流水线传进来。
  `can_see` 试模型看不看得了图：发一张写着数字的小图让它念，念错换一张再试一次。

## 测试

```bash
python -m pytest backend/layout-agent/tests
```

模型是假的，Typst 是真的（本机没装会跳过，CI 上没有就失败）。
