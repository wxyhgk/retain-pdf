# 流水线阶段测速

```text
pipeline/
├── run.py          # 对着本机后端测 OCR、翻译、渲染或整条链路
├── live_smoke.py   # 另起一个隔离的后端，用真模型翻两页或整本
├── compare.py      # 比较两次的报告
├── support/        # 路径、读指标
└── tests/          # 上面几个的离线测试（断网）
```

`run.py`、`live_smoke.py` 不带 `--run` 只做预检：不提交任务，但会读本机数据库、PDF，可能查 DNS。带 `--run` 才真跑，会花模型的钱，
不放进 CI。

2026-12-29 删 Python 翻译代码时，这里只测它的那些（假传输剖析、checkpoint 基准、提示词审计、捕获与重放、生产入口契约）一起删了；
对应的行为由 Rust 包的测试守着：请求内容 `retainpdf-providers/tests/model_requests.jsonl`、整条翻译
`retainpdf-translation-classic/tests/flows.jsonl`。

## 用法

在仓库根目录运行，默认 PDF 为 `tmp/testPDF/test1.pdf`，默认复用本地数据库最新 Qwen 任务配置。建议用 `--config-job JOB_ID` 固定配置；不会读取浏览器未提交的设置。

```bash
# 1. OCR + 标准化
backend/.venv/bin/python tests/performance/pipeline/run.py --stage ocr --run

# 2. 只测翻译：替换 OCR_JOB 为上一步报告中的 job_id
backend/.venv/bin/python tests/performance/pipeline/run.py --stage translate --source-job OCR_JOB --run

# 3. 只测渲染：替换 TRANSLATE_JOB 为翻译任务 job_id
backend/.venv/bin/python tests/performance/pipeline/run.py --stage render --source-job TRANSLATE_JOB --run

# 4. 完整链路（包含渲染）
backend/.venv/bin/python tests/performance/pipeline/run.py --stage full --run

# 比较两次报告，不发起请求
backend/.venv/bin/python tests/performance/pipeline/compare.py BEFORE/report.json AFTER/report.json

# 工具回归测试，不调用供应商
backend/.venv/bin/python -m pytest tests/performance/pipeline/tests -q
```

可用 `--pdf PATH`、`--workers N`、`--batch-size N`、`--timeout SECONDS`。API 限制本机地址，默认 `http://127.0.0.1:41000`；本地开发鉴权不是默认值时，通过 `RETAIN_BENCH_API_KEY` 环境变量设置，勿放入命令行。

## 报告与计时边界

- `result_flush.flush_elapsed_ms` 保持旧含义（页面保存）；新增 `flush_callback_elapsed_ms` 和 `flush_total_elapsed_ms` 覆盖 callback 与整个 flush。`flush_count` 是页面保存次数，`flush_commit_count` 才是 callback 正常返回后的完成次数；失败仍保留 dirty 状态。
- `checkpoint_timing` 记录 session 全生命周期的 update/projection/change_validation/persist/snapshot/save/observer/prune/event；`*_count` 是成功次数，`*_failed_count` 是失败次数，耗时包含失败尝试。各时间是嵌套累计值，不可相加；不写入 checkpoint-v1。
- `garbled_reconstruction` 区分 applied/rejected/no_result/failed/completed。attempted 是预算内候选数，不是底层 HTTP 请求数；候选进度与页进度分别记录。

- 报告：`tmp/pipeline-benchmarks/<job_id>/report.json`；原始业务产物仍在 `data/jobs/<job_id>/`。脚本只复制指标白名单，不复制配置密钥和原始日志。
- `wall_seconds` 包含上传、API 排队、执行及轮询误差，不是纯阶段耗时；`server_duration_seconds` 只用服务端 `created_at → finished_at` 计算（包括排队），缺少时间戳则为 null。原 API `duration_seconds` 可能只覆盖末阶段，另存为 `last_stage_duration_seconds`，不再用作总时长。
- `model_executor` 读取现有 SQLite 的新请求日志。旧任务没有这些记录时 `available=false`；字段带 `known_count/unknown_count`，缺失值不补零。只导出指标和配置指纹，不导出响应正文或凭据；费用为未知，不据 token 计数宣称实际账单。
- `phase_elapsed_ms` 是翻译已有的内部计时（连续段复核、页面策略、主批次等）；重试计时可能与主任务重叠，不可相加。
- `stage_elapsed_observations` 保留 worker 事件中的计时观测，包括已有的标准化、渲染子阶段数据。同一阶段可有多个累计值，不能相加；未埋点则缺失，不补零。
- `ocr_child_metrics` 收集独立 OCR 子任务的计时，避免父任务未携带 OCR 事件而漏报。
- 标准化目前随 OCR 执行，不提供独立重跑入口；内部未覆盖的细分步骤需后续补埋点，工具不会捏造耗时。
- 默认保留系统缓存，不是冷缓存测试；OCR 复用情况记录为 `ocr_reused`，不同配置/缓存条件不得直接宣称性能提升。
- `translate` 不带 `--source-job` 时包含 OCR；带参数时先核对 PDF SHA-256 和前置产物，防止拿另一份 PDF 的结果测速。`render` 必须指定已翻译任务。
- 每次运行生成新任务 ID，不修改旧任务或删除缓存。超时/中断尝试取消本次任务；若 `cancel_requested=false`，请按报告的 job_id 检查服务端，勿盲目重新提交。

## 隔离的 Rust / Qwen 两页实测

`live_smoke.py` 默认测试 `test1.pdf` 第 1–2 页、并发 2；`--all-pages --workers 8` 测整本、并发 8。模型为 Qwen3.8-flash、关闭 thinking，复用指定任务的 OCR。使用临时 API 端口、独立数据库和产物目录，不重启当前服务、不复制旧翻译检查点、不自动重发任务。测试结束关闭临时服务并删除临时模型凭据副本，报告和产物保留在 `tmp/pipeline-benchmarks/rust-live-*/`。任务超时默认 1800 秒，可通过 `--timeout` 调整；不会改变单次模型请求截止时间。

```bash
# 先构建当前 Rust API，再预检（不计费）
cargo build --manifest-path backend/api/Cargo.toml -p retainpdf-api --bin rust_api --offline
backend/.venv/bin/python tests/performance/pipeline/live_smoke.py --source-job SOURCE_JOB
# 实测会计费；若本机代理使用 198.18/15 Fake-IP，需审查后另加 --allow-fake-ip
backend/.venv/bin/python tests/performance/pipeline/live_smoke.py --source-job SOURCE_JOB --run
# 整本翻译，并发 8（使用 Fake-IP 的本机代理环境另加 --allow-fake-ip）
backend/.venv/bin/python tests/performance/pipeline/live_smoke.py --source-job SOURCE_JOB --workers 8 --all-pages --run
```

2026-09-05 首次成功实测：35.28 秒，13 个 primary 操作全部成功，13 次上游请求，无重试/修复请求；输入 27004 tokens、输出 2346 tokens（缓存命中 12416 输入 tokens）。两页共 18 个条目：16 个 translated，2 个按规则保留原文（公式、编号 `(1)`）。这是两页翻译链路验证，不含 OCR、排版渲染，也不是整本 PDF 性能或质量结论。实际费用未知。

同日整本实测（`rust-live-lzo61u8o`）：17 页、并发 8、93.873 秒，84 个 primary 操作全部成功，84 次上游请求，无超时、重试或修复请求。142 个 translated，37 个按规则 kept_origin（33 个公式、4 个 skip_model_keep_origin 文本）。输入 175817 tokens、输出 20366 tokens，缓存命中 110464 输入 tokens；费用未知。这是复用 OCR 的全篇翻译，不含 OCR/渲染，未进行译文质量评测；页数与两页测试不同，不据此计算并发加速比。

共享队列＋页优先实测（`rust-live-y4o8_dx1`）：同为17页、并发8，49.607秒，95次请求全部一次成功；142 translated / 37 kept_origin。主翻译阶段38.094秒；输入201815、输出21060 tokens，缓存命中123520输入tokens。相对上一轮墙钟缩短47.2%，但同时按页拆分了普通传输批次（82→93批），不能把收益全归因于调度，也不能宣称费用降低。页优先是派发优先级，不是逐页完成屏障；跨页语义单元保持完整。

## 页内重组批实验（默认不启用）

`--strategy baseline` 保持共享队列原方案（默认）；`--strategy page_local_v1` 启用严格独立数字过滤和先按页组批，最多8项、2400源字符，保留现有低风险筛选。策略写入内部引擎指纹，不修改旧transport、公开接口或历史检查点。

诊断新增 `scheduler_metrics`：任务队列等待、峰值活动任务、每页首次结果应用时间。它们不是HTTP计数；真实请求/token以Rust `model_executor`为准。`first_page_commit_ms_since_run_start` 在checkpoint持久化后记录，可能包括翻译前的结构/策略提交，不能当作首页译文完成时间；结果应用时间也不等于提交时间。

获准的两次17页/并发8实测已完成，没有追加重跑：

| 指标 | baseline (`rust-live-d83jwzpa`) | page_local_v1 (`rust-live-5_yi9wgo`) |
|---|---:|---:|
| 墙钟秒 | 51.823 | 51.651 |
| 上游请求 | 97（96 primary + 1 repair） | 97（全 primary） |
| 输入 tokens | 194883 | 196366 |
| 输出 tokens | 20843 | 20730 |
| 缓存输入 tokens | 94208 | 117504 |
| translated / kept_origin / unresolved | 142 / 37 / 0 | 142 / 37 / 0 |

结论：候选未达到请求减少、输入token不增加的门槛，保留baseline为推荐策略。候选过滤1个编号，但批量批次数12→15，未形成净请求收益；候选字符上限与页内重组都会影响批数。两次前置连续段处理的成员关系还在3个条目上发生变化，不能据此次样本归因纯组批收益；源文和公式映射未变，结构对照门槛未通过不等于已经证明漏译。后续若研究组批，需要固定前置翻译计划做离线对照，本轮不额外调用模型。

```bash
backend/.venv/bin/python tests/performance/pipeline/live_smoke.py --source-job SOURCE_JOB --workers 8 --all-pages --strategy baseline --run
backend/.venv/bin/python tests/performance/pipeline/live_smoke.py --source-job SOURCE_JOB --workers 8 --all-pages --strategy page_local_v1 --run
```

需要Fake-IP时显式追加 `--allow-fake-ip`。
