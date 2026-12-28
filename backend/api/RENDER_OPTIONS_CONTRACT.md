# Render Options Contract

这份文档规定 Rust API 对外接收的 `render` 参数。原则是：

- Rust API 是参数契约入口，负责默认值、允许值和基础校验。
- 渲染 worker（`retainpdf-render`）只消费写好的 stage spec，不自己猜默认语义。
- 旧的 Typst 排版路线 2026-12-28 去掉了：只有它才照做的值照收、不报错、不起作用，逐个值的说明见 `docs/api/05-渲染/01-渲染参数.md`。
- 新增渲染选项必须先更新这里、`docs/api/05-渲染/01-渲染参数.md`、Rust validation 和 stage spec 写入逻辑。

## 当前字段

| 字段 | 类型 | 默认值 | 允许值 / 范围 | 说明 |
| --- | --- | --- | --- | --- |
| `render.render_mode` | string | `auto` | `auto`, `overlay`, `typst`, `typst_visual`, `dual` | 渲染主路径。`auto` 按 PDF 可编辑性和页面特征选实际模式；`dual` 按 `auto` 排。 |
| `render.compile_workers` | integer | `0` | `>= 0` | 不起作用（以前是 Typst 编译并发）。 |
| `render.typst_font_family` | string | `Source Han Serif SC` | 非结构化字符串 | 一律用思源宋体，写别的不起作用。 |
| `render.pdf_compress_dpi` | integer | `0` | `>= 0` | 不起作用：新引擎不压原图。 |
| `render.translated_pdf_name` | string | `""` | 任意文件名字符串 | 输出 PDF 文件名。空值使用后端默认命名。 |
| `render.body_font_size_factor` | number | `0.95` | `> 0` 且 finite | 不起作用：字号由引擎按测量决定。 |
| `render.body_leading_factor` | number | `1.08` | `> 0` 且 finite | 不起作用，同上。 |
| `render.font_unify_mode` | string | `role_min` | `role_min`, `off` | 不起作用，同上。 |
| `render.source_cleanup_strategy` | string | `pikepdf_text_strip` | `pikepdf_text_strip`, `bbox_text_strip`, `legacy`, `redact_restore_formulas` | 原文处理策略，几个值都是「只删译文要盖住的字」。 |
| `render.engine` | string | `rpr_fit` | `rpr_fit`, `rpr`, `typst` | 排版引擎，几个值都用 `rpr_fit`：自研排版引擎按测量定字号、直接写出译文 PDF，公式走 MathJax。Node 不可用（需 ≥ 22.8）、依赖没装是 `render_engine_unavailable`，引擎没排成是 `render_engine_failed`（可重试）。 |
| `render.inner_bbox_shrink_x` | number | `0.0` | `>= 0` 且 finite | 不起作用。 |
| `render.inner_bbox_shrink_y` | number | `0.0` | `>= 0` 且 finite | 不起作用。 |
| `render.inner_bbox_dense_shrink_x` | number | `0.0` | `>= 0` 且 finite | 不起作用。 |
| `render.inner_bbox_dense_shrink_y` | number | `0.0` | `>= 0` 且 finite | 不起作用。 |
| `render.study` | object | 不出现 | `{level: cet4 / cet6 / ielts, general: bool, terms: bool}` | 学习版：渲染前把来源译文按词典换进一部分英文词。只许 `workflow=render`，`general`、`terms` 不能都是 `false`，重试的 `overrides` 不收。worker spec 里是 `params.study`，多一个 `source_translations_dir`。 |
| `render.phone` | object | 不出现 | `{document_pages: [int], job_pages: [int]}`，1 起、等长、不重复，最多 6 页 | 手机版：把这几页交给重排 agent 排成手机单栏，**会调模型、花用户自己 key 的钱**。只能由后端从书里建，`POST /jobs`、翻译入口、重试的 `overrides` 带了都是 400；接口是 `POST /documents/:document_id/phone-layouts`。只许 `workflow=render`，不能和 `render.study` 一起。连接在 `translation` 里，只收 `credential_ref`，不能用订阅。别的 `render.*` 对它不起作用。worker spec 里是 `params.phone`。 |

## `source_cleanup_strategy`

渲染前按译文块的框，从原 PDF 的内容流里删掉那些文字；`formula` / `display_formula` 的框是保护区，不因为一页有行间公式就整页跳过。
`bbox_text_strip`、`redact_restore_formulas`、`legacy` 是历史任务里的旧名字，做法一样。

## Stage Spec 映射

Rust 写出的 stage spec 必须包含这些字段：

- `provider.spec.json.render.source_cleanup_strategy`
- `render.spec.json.params.source_cleanup_strategy`
- `render.spec.json.params.engine`（另外 `provider.spec.json.render.engine`）

`translate.spec.json` 不带渲染参数：渲染的准备都在渲染阶段做。

## Job 快照

每个 job 创建时，Rust API 会把 resolved render 参数写入：

```text
DATA_ROOT/jobs/<job_id>/artifacts/render_config.json
```

该文件是调试某个历史任务时的权威渲染配置快照，artifact key 为 `render_config_json`。
渲染写的 `pipeline_summary.json` 可以补充运行结果和诊断，但不应取代这个 Rust 侧配置快照。

## 修改规则

新增或修改 render 参数时，必须同时完成：

1. 更新 Rust `RenderInput` 默认值。
2. 更新 Rust validation。
3. 更新 stage spec 写入和 `retainpdf-render` 的 `Spec::load`。
4. 更新 `docs/api/05-渲染/01-渲染参数.md` 和本文档。
5. 至少增加一个 Rust validation 测试或 stage spec 测试。

不要让 worker 默默接受未知值并回退默认值。未知值应在 Rust API 层直接返回 `400`，这样前端问题能尽早暴露。
