# Document Schema 说明

`retainpdf_pipeline/ocr/document_schema/` 定义统一中间文档结构。

当前正式使用的是：

- schema 名称：`normalized_document_v1`
- schema 版本：`1.1`
- 默认文件名：`document.v1.json`
- 默认报告文件名：`document.v1.report.json`
- 机器可读 schema：`document.v1.schema.json`
- Python 校验器：`validator.py`

这份 JSON 现在已经是翻译/渲染主链路的标准 OCR 输入。

## 阶段边界

`document_schema` 这一层只负责 OCR / Normalize 阶段的交接，不向下游承担翻译或渲染职责。

正式输入和输出固定为：

- 输入：
  provider 原始 OCR payload、provider raw 文件目录、源 PDF 的必要上下文
- 输出：
  `document.v1.json` 和 `document.v1.report.json`

明确不负责的事情：

- 不负责翻译策略、术语控制和翻译产物落盘
- 不负责排版覆盖、Typst 编译和最终 PDF 输出
- 不负责在下游阶段继续暴露 provider 私有字段作为主契约

稳定交接点：

- OCR 阶段到此结束时，下游应只依赖 `document.v1.json`
- `document.v1.report.json` 只服务于校验、排错和兼容性摘要，不是翻译/渲染主输入
- provider raw trace 保留用于回溯，但禁止变成 translation / rendering 主逻辑依赖

## 字段分层规范

`document.v1` 里的字段，不应再被当成“一锅粥”。当前约定分成三层：

1. 核心结构层
2. 通用 trace 层
3. provider raw trace 层

### 1. 核心结构层

这层是翻译、渲染、策略代码可以直接依赖的稳定字段。

顶层：

- `schema`
- `schema_version`
- `document_id`
- `doc_id`
- `source.provider`
- `page_count`
- `pages`
- `assets`
- `derived`
- `markers`

页面级：

- `page`
- `page_index`
- `width`
- `height`
- `unit`
- `blocks`

块级：

- `block_id`
- `page_index`
- `order`
- `reading_order`
- `geometry`
- `content`
- `block_class`
- `layout_role`
- `semantic_role`
- `structure_role`
- `policy`
- `provenance`
- `type`
- `sub_type`
- `bbox`
- `text`
- `lines`
- `segments`
- `tags`
- `derived`
- `continuation_hint`

原则：

- 下游主逻辑优先只读这层
- 新 provider 接入时，第一目标是把原始 JSON 先稳定映射到这层
- 新主链路优先消费 `geometry/content/layout_role/semantic_role/structure_role/policy/provenance`
- 旧 `type/sub_type/bbox/text/lines/segments` 当前仍保留作兼容层，不再继续扩语义
- 默认翻译链不应再从 `type/sub_type/tags/derived/source.raw_*` 反推正文
- `policy.translate` 是正文是否进入翻译链的正式入口

`content` 内部的排版流字段：

- `content.text`：块级文本，保留 provider 给出的必要换行
- `content.line_texts`：块内行文本列表，来自 provider 显式换行或 adapter 构造的稳定行记录
- `content.text_flow`：下游排版契约，目前取值为 `flow` 或 `preserve_lines`

`text_flow` 的职责边界：

- `flow` 表示普通正文，翻译和渲染可以按自然段流式处理，不应强制保留 OCR 视觉换行
- `preserve_lines` 表示块内行结构有语义价值，例如目录、编号列表、项目列表、结构化短行块
- `preserve_lines` 的判定必须在 normalize / adapter 层完成，渲染层只消费该契约，不应再用正则重新猜列表结构
- Paddle 等 provider 如果只给出 `block_label=text`，但 `block_content` 已经有稳定显式换行，adapter 应把这些换行升级为 `line_texts + text_flow`，而不是把 provider 私有字段暴露给下游

### 2. 通用 trace 层

这层不是主链路硬依赖，但多个 provider 都建议尽量往这套字段靠。

当前已经出现并可继续沿用的字段包括：

- `content_is_rich`
- `content_format`
- `content_length`
- `content_line_count`
- `asset_key`
- `asset_url`
- `asset_resolved`
- `markdown_match_text`
- `markdown_match_found`
- `markdown_match_count`

原则：

- 这层主要服务于排错、调优、后续增强功能
- 可以被策略代码谨慎读取
- 不应替代 `type/sub_type/tags/derived`

### 3. Provider Raw Trace 层

这层只用于回溯和排错，禁止下游业务逻辑直接依赖。

包括但不限于：

- `source.raw_*`
- `metadata.raw_*`
- `layout_det_*`
- provider 原始 id/path/score/label
- Paddle 的 `model_settings`
- Paddle 的 `layout_det_res`
- Paddle 的原始 `markdown.images`
- 其他 provider 的原始检测字段

原则：

- 这层可以保留得很全
- 但不应被当成统一语义入口
- 如果某个字段未来被多个 provider 稳定提供，再考虑提升到“通用 trace 层”

### 下游读取原则

推荐顺序：

1. 先读核心结构层
2. 必要时再读通用 trace 层
3. 只有排错或 provider 研究脚本才读 raw trace 层

也就是说：

- 翻译/渲染主链路优先使用 `geometry/content/layout_role/semantic_role/structure_role/policy/provenance`
- 如果需要增强判断，可谨慎读取 `content_format` 这类通用 trace
- 不要直接基于 `layout_det_score`、`source.raw_type`、`metadata.raw_*` 写主逻辑

## 设计目标

- 把上游 OCR provider 的原始结构隔离在 adapter 层
- 给翻译、渲染、策略、API 一个稳定的中间层契约
- 不过度设计，不把 OCR 很难稳定判断的语义强行塞进主类型系统

## 当前链路

主链路约定：

1. 上游 provider 先输出自己的原始结果
2. adapter 把原始结果转成 `normalized_document_v1`
3. `translate` 和 `render` 只围绕这份统一结构工作

以当前 provider 实现为例：

- 原始 OCR：`ocr/unpacked/layout.json`
- 统一中间层：`ocr/normalized/document.v1.json`
- 归一化报告：`ocr/normalized/document.v1.report.json`
- 阶段 spec：`specs/normalize.spec.json`（`normalize.stage.v1`）

注意：

- raw `layout.json` 保留给 adapter、调试和回溯
- 翻译/渲染主链路优先消费 `document.v1.json`
- `document.v1.report.json` 用于查 adapter 探测、默认值补齐和 schema 校验摘要
- Rust 主工作流调用的 normalize worker 现在要求 `--spec <job_root/specs/normalize.spec.json>`
- 如果只是本地手动验证 schema / adapter，见下面「检查入口」

适配器里的顺序（`adapters.py` 的 `adapt_payload_to_document_v1_with_report`）：各家 builder → 补默认值 → 补契约字段 → 把略微超出页边的块夹回页内
（`page_bounds.py`，每条边超出不超过页面边长的 1%；块的行、片段跟着收进块里；夹过的块 `metadata.page_overflow_clamped` 记原来的框，文档
`derived` 和报告记 `page_overflow_clamped_block_count`；超得多的不动，照样校验失败。2026-10-29 起，以前一个超出一两点的块就让整份文档校验失败）
→ 汇总识别打转收掉的重复（见下面「识别打转」）
→ 行间公式编号挂到公式上（`formula_numbers.attach_formula_numbers`：编号块按几何配、没配上的从 LaTeX 的 `\tag` 取，2026-11-26，
见下面「行间公式编号」）→ 校验。

识别打转（`repeated_text.py`，2026-12-27 起）：PaddleOCR、GLM-OCR 偶尔会在一块上停不下来，把同一句话连着写几百遍。
读块时（`paddle/page_reader.py`，GLM-OCR 也走这里）先收成一遍，再分类、估行、送去翻译。只看正文、标题、注释这类文字块，
连着 10 遍以上、而且像句话的才收；表格、代码、公式、目录、点线不动。块的 `metadata.repeated_text_collapsed` 记收掉了什么、几遍，
文档 `derived.repeated_text` 和报告记哪几页（从 1 数），任务详情的 `normalization_summary.repeated_text_pages` 从报告取。
OCR 的原始结果和它自带的 markdown 不改；MinerU 按行给坐标，没见过这种情况，不走这一步。

normalize worker 里的顺序（`normalize_pipeline.py` 的 `build_normalized_artifacts`）：adapter → 缩放到 PDF
（`pdf_geometry.rescale_document_geometry_to_pdf`；缩放完顺带用原文文字层恢复乱码、给还没有编号的行间公式找编号，扫描件的页截图认编号、
补回认丢了的点）→ 行重建（`pdf_geometry.rebuild_estimated_text_geometry`，估行在 `estimated_lines.py`）→ 重新校验；
后三步收在 `finalize.finalize_normalized_document`，命令型 OCR、MinerU 的 Python 直跑也调它。缩放、补行、估行 2026-10-29 以前在
`ocr_provider/paddle_normalize.py` 和 `provider_adapters/paddle/content_extract.py` 里（Paddle 专用的位置，却对所有服务商都跑），
现在在核心包、只依赖文档模型和 `provider_adapters/common/normalize.py`（`devtools/architecture_checks/ocr_layers.py` 钉着：不许导入任何一家的
适配器、不许导入调用服务的层）。

- 缩放按位置配页：OCR 的第 n 页对原文的第 n 页（选了页的任务，原文已经截成所选的页）。OCR 比原文多页时报错；
  比原文少照常缩放，记在 `derived.page_count_mismatch`；有块的页没有原始尺寸时报错（2026-10-29 起，以前都是静默往下走）。
- 行重建只给没有真实行的块：块里有 `bbox_precision = provider_layout` 的行（MinerU 的 middle.json 每行都有框）就保留
  原行、块边也不按文字高度收紧，只从原行生成目录条目。以前对所有服务商都重建，MinerU 的多行段落被压成一行、行内公式的
  标记丢了（2026-10-29 修）。Paddle 只给块，照旧重建。

## Adapter 约定

provider 原始 OCR 不应直接进入翻译/渲染主线。

统一入口在：

- `ocr/document_schema/adapters.py`

当前 adapter 接口：

- `detect_ocr_provider(payload)`
- `adapt_payload_to_document_v1(...)`
- `adapt_payload_to_document_v1_with_report(...)`
- `adapt_path_to_document_v1(...)`
- `adapt_path_to_document_v1_with_report(...)`
- `register_ocr_adapter(...)`

共享约定入口：

- `ocr/document_schema/providers.py`
  稳定 OCR provider 标识常量，adapter、fixture registry、回归脚本优先共用这一层
- `services/pipeline_shared/`
  主线共享的 `pipeline_summary.json`；stdout 标签、JSON IO 在底座包 `retainpdf_base`
- `ocr/mineru_provider/contracts.py`
  仅保留 MinerU provider 私有原始文件名、目录名约定

当前正式 provider adapter 有：

- `mineru -> document.v1`
- `mineru_content_list_v2 -> document.v1`
- `generic_flat_ocr -> document.v1`
- `paddle -> document.v1`
- `glm_ocr -> document.v1`（智谱 GLM-OCR，2026-10-31）

## Provider Adapter 分层

现在的 adapter 分成两层：

1. 通用骨架
2. provider 装配层

通用骨架位于：

- `ocr/document_schema/provider_adapters/common/`

当前包含：

- `document_builder.py`
  负责统一拼装顶层 `document.v1`
- `page_builder.py`
  负责统一拼装 page record
- `block_builder.py`
  负责统一拼装 block record
- `normalize.py`
  负责 `bbox/polygon/segments/lines` 等通用归一化 helper
- `relations.py`
  提供“按前一个锚点推断当前块语义”的页内关系骨架
- `specs.py`
  定义 provider 内部先落到的中间 block/page spec

原则：

- `common/` 不直接读取某个 OCR provider 的原始字段名
- `common/` 只接收已经被 provider 解析好的中间 spec
- 这样未来接新的 OCR，只需要自己把原始 JSON 先转成 spec，再交给通用 builder

provider 装配层位于：

- `ocr/document_schema/provider_adapters/`

其中：

- `paddle/`
  采用目录化拆分，负责把 Paddle 原始 `layoutParsingResults` 解析成通用 spec
  当前又细分为 reader、relations、page trace、rich-content trace。
  现在 reader 层内部再通过 page/block context 收敛接口，不再散传 markdown/layout trace 参数。
- `glm_ocr/`
  智谱 GLM-OCR 的 `layout_details`。版面检测和 PaddleOCR-VL 是同一套（标签相同），所以只把每页改成 Paddle `parsing_res_list`
  的样子、把 GLM 的 markdown 排版（标题的 `#`、`<div align="center">`、`<table border="1">`）洗成和我们请求 Paddle 时一样，
  走 Paddle 的页、块解析，再把来源改回 GLM。没有分组号，不出服务商接续提示；图片块按框挂进图片表，文件由调用层从原文裁。
- `mineru_content_list_v2_adapter.py`
  已经接入通用 builder，但还没有像 Paddle 一样完全目录化
- `generic_flat_ocr_adapter.py`
  目前仍是最薄的一层 passthrough adapter
- `mineru/`
  MinerU `layout.json` 的适配器（`adapter.py`），映射规则见同目录 `NORMALIZATION.md`

也就是说，后续扩展 OCR provider 时，优先目标不是继续堆“大 adapter 文件”，而是：

1. provider 原始 JSON -> provider 内部 spec
2. spec -> `common` builder
3. adapter 注册到 `adapters.py`
4. fixture 接入回归

Paddle 当前 rich-content trace 也已经继续拆分成三层：

- 内容画像：`content_profile.py`
- 资源引用：`asset_links.py`
- markdown 轻匹配：`markdown_match.py`

`rich_content.py` 只保留聚合入口，不再承载具体解析细节。

注意：

- Paddle 的 `content_format / asset_* / markdown_match_*` 当前归入“通用 trace 层”
- Paddle 的 `layout_det_* / model_settings / markdown.images` 当前归入“provider raw trace 层”

新 provider 可以参考：

- `ocr/document_schema/provider_adapters/paddle/`
- `ocr/document_schema/provider_adapters/glm_ocr/`（复用 Paddle 解析的最小例子）

后续新增 OCR provider 时，正确做法是：

1. 新增一个 provider adapter
2. 把原始 JSON 转成 `normalized_document_v1`
3. 服务商自己给了段落接续分组的，映射成块上的 `continuation_hint`
4. 在 adapter 输出后立刻做 schema 校验
5. 下游继续只消费 `document.v1.json`

推荐接入顺序：

1. 先明确字段落位规则
   也就是先决定哪些进入 `content/layout_role/semantic_role/structure_role/policy`，哪些只留在 `tags/derived`，哪些只留在 `metadata/source`。
2. 准备最小 raw fixture
   放到 `backend/pipeline/devtools/tests/document_schema/fixtures/`。
3. 写并注册 adapter
   优先复用 `providers.py` 里的共享 provider 常量，不要在 adapter、fixture、回归入口里各写一份裸字符串。
   如果原始结构比较复杂，优先按 `payload_reader / block_labels / relations / content_extract / trace` 这种职责拆分，而不是继续堆单文件。
4. 把 fixture 登记到 `fixtures/registry.py`
5. 跑 `regression_check.py`
   让 detector、adapt、validation、extractor smoke 一次过。

## 检查入口

- 整套回归：`backend/pipeline/devtools/tests/document_schema/regression_check.py`
  （`--write-report <path>` 存汇总报告），让 detector、adapt、validation、extractor smoke 一次过。
- 单份文档：`validator.py` 的 `validate_document_path(path)` / `validate_document_payload(document)` 校验，
  `build_validation_report(document)` 出摘要；对原始 OCR JSON 先走 `adapters.py` 的
  `adapt_path_to_document_v1_with_report(...)`，拿到文档和 report。
- 真实任务：`retainpdf-pipeline normalize-ocr --spec <job_root>/specs/normalize.spec.json` 和生产同一条路径，
  产出 `document.v1.json` 和 `document.v1.report.json`。

report 里当前会包含：

- adapter/provider 探测结果（`normalization`）
- 默认值补齐统计
- 稳定轻量摘要（`normalization_summary`）
- schema 校验摘要（`validation`）

统一消费入口：

- `ocr/document_schema/reporting.py`
- `load_normalization_report(path)`
- `build_normalization_summary(report)`

约定：

- Python 侧如果只是想展示 provider / detected provider / pages observed / blocks observed / defaulted field counts / validation 摘要，优先走这两个 helper
- 不要在排错脚本或后续 API 层里各自重新手写 `report['defaults']['pages_seen']` 这类读取
- 需要完整原始 report 时，再直接使用 report dict，本身不阻止保留原始字段

回归 smoke 检查：

```bash
python backend/pipeline/devtools/tests/document_schema/regression_check.py
python backend/pipeline/devtools/tests/document_schema/regression_check.py --write-report /tmp/document-schema-regression.json
```

这个回归脚本现在不是简单打印日志，而是会硬校验：

- adapter 注册表里必须包含当前正式 provider
- 当前 `document.v1.json` 必须能通过 schema 校验
- raw layout / `content_list_v2.json` / generic fixture / paddle fixture 都必须能被自动探测、适配并再次通过 schema 校验
- 显式指定 provider 的路径也必须可用，防止“自动探测能过，显式调用反而退化”
- Paddle 这类 provider 还要额外做语义断言，至少锁死：
  - `header/footer`
  - `image_caption/table_caption`
  - `table_footnote`
  - `display_formula -> formula segment`

建议：

- 新 provider 至少补一条“provider 语义断言”
- 不要只看 `pages / blocks`，否则分类回归很容易漏掉

## Block class 决策差异门

内部大类迁移不能靠肉眼抽查。仓库提供：

- 可复用审计模块：`ocr/document_schema/decision_diff.py`
- corpus CLI：`backend/pipeline/devtools/audit_block_class_decisions.py`

它会对同一个 block 同时计算：

- 旧决策：只读取 `content.kind/type + sub_type + tags`
- 新决策：读取 `block_class + layout_role/semantic_role/structure_role`
- 下游 predicate 向量：`caption / footnote / reference / algorithm / body_candidate / document_title`

默认直接扫描 `data/jobs/**/ocr/normalized/document.v1.json`：

```bash
PYTHONPATH=backend/pipeline \
python backend/pipeline/devtools/audit_block_class_decisions.py
```

默认是严格 gate：出现未登记变化，或者显式 `block_class` 与 canonical fields 推导结果冲突时，返回非零退出码。需要先观察而不阻断时，可以运行：

```bash
PYTHONPATH=backend/pipeline \
python backend/pipeline/devtools/audit_block_class_decisions.py \
  --report-only \
  --write-report /tmp/block-class-decision-diff.json
```

内置允许变化目前只有：

- `body -> title`，且 `semantic_role = "abstract"`

这条规则对应 RetainPDF 已确认的内部大类定义。其他差异必须修正，或者通过带有审查原因的 allowlist 显式登记：

```json
{
  "schema": "block_class_decision_diff_allowlist_v1",
  "rules": [
    {
      "name": "reviewed-document-exception",
      "document_id": "document-id",
      "block_id": "p001-b0001",
      "old_class": "title",
      "new_class": "body",
      "reason": "Reviewed against the source page"
    }
  ]
}
```

allowlist 规则至少要限制一个匹配字段，并且必须填写 `reason`。不要添加不带文档、block、role 或 class 约束的全局通配规则。

当前语料库已审查的 predicate 变化保存在
`backend/pipeline/devtools/block_class_decision_allowlist.json`。严格验收命令为：

```bash
PYTHONPATH=backend/pipeline \
python backend/pipeline/devtools/audit_block_class_decisions.py \
  --allowlist backend/pipeline/devtools/block_class_decision_allowlist.json
```

摘要的 class allowlist 不会自动放行 `body_candidate` 变化；predicate 规则必须显式声明
`change_kind` 或 `predicate`。Paddle `algorithm` 的临时规则同样只确认兼容差异，
不会把 provider label 加入 RetainPDF 的 canonical taxonomy。

## 默认值补齐规则

adapter 产出的当前版 `document.v1.json` 在进入主线前，会统一补齐稳定默认值。

### 硬字段

这些字段不能自动猜，缺失时应该视为结构错误：

- 文档级：
  - `schema`
  - `schema_version`
  - `document_id`
  - `source`
  - `pages`
- 页面级：
  - `width`
  - `height`
  - `unit`
  - `blocks`
- block 级：
  - `block_id`
  - `geometry`
  - `content`
  - `layout_role`
  - `semantic_role`
  - `structure_role`
  - `policy`
  - `provenance`

### 软字段

这些字段允许默认值收口层补默认值：

- 文档级：
  - `derived -> {}`
  - `markers -> {}`
  - `page_count -> len(pages)`
- 页面级：
  - `page_index -> 当前页序号`
- block 级：
  - `page_index -> 当前页序号`
  - `order -> 当前块顺序`
  - `reading_order -> order`
  - `geometry -> {bbox:[0,0,0,0]}`
  - `content -> {kind:\"unknown\", text:\"\"}`
  - `layout_role -> \"unknown\"`
  - `semantic_role -> \"unknown\"`
  - `structure_role -> \"\"`
  - `policy -> {translate:false, translate_reason:\"missing_contract_fields\"}`
  - `provenance -> {provider:\"\", raw_label:\"\", raw_sub_type:\"\", raw_bbox:[0,0,0,0], raw_path:\"\"}`
  - `tags -> []`
  - `derived -> {role:\"\", by:\"\", confidence:0.0}`
  - `continuation_hint -> {source:\"\", group_id:\"\", role:\"\", scope:\"\", reading_order:-1, confidence:0.0}`
  - `metadata -> {}`
  - `source -> {}`

原则：

- 默认值收口层只补“稳定默认值明确”的字段
- 默认值收口层只补空缺槽位；正式语义口径仍由 `contract_v1.py` 收口
- 真正的结构错误仍然交给 validator 拦截

## 顶层结构

顶层字段：

- `schema: str`
  固定为 `normalized_document_v1`
- `schema_version: str`
  当前最新版本为 `1.1`
  validator 只接受当前版本 `1.1`
- `document_id: str`
  文档标识，通常对应 job 或输入文档
- `source: dict`
  顶层来源信息，记录 provider 和原始文件
- `page_count: int`
  页数
- `pages: list[dict]`
  页面列表
- `derived: dict`
  文档级派生说明或后处理备注
- `markers: dict`
  文档级稳定标记，例如参考文献起点

示例：

```json
{
  "schema": "normalized_document_v1",
  "schema_version": "1.1",
  "document_id": "20260330145544-14ab20",
  "source": {},
  "page_count": 1,
  "pages": [],
  "derived": {},
  "markers": {}
}
```

## 页面结构

每个页面对象当前包含：

- `page_index: int`
  从 `0` 开始
- `width: number`
  页面宽度
- `height: number`
  页面高度
- `unit: str`
  当前使用 `pt`
- `blocks: list[dict]`
  页面块列表

约束：

- `pages[i].page_index` 应与数组顺序一致
- `blocks` 内的块顺序由 `order` 明确指定

## Block 结构

每个 block 当前包含：

- `block_id: str`
  稳定块 id，例如 `p001-b0000`
- `page_index: int`
  所在页
- `order: int`
  页内顺序
- `reading_order: int`
  规范化后的阅读顺序
- `geometry: dict`
  稳定几何字段，当前至少包含 `bbox`
- `content: dict`
  稳定内容字段，当前至少包含 `kind` 和 `text`
  - `asset_id` 是向后兼容的主资源 id
  - `asset_ids` 保存块关联的完整资源列表，首项必须等于 `asset_id`
  - `formula_number`（行间公式块上的编号）、`number_of_block_id`（编号块属于哪个公式），见「行间公式编号」
- `block_class: str`
  RetainPDF 自己定义的跨 provider 大类：`title/body/formula/image/table/code/caption/footnote/metadata/unknown`
  - `abstract` 归入 `title` 大类，细节保留为 `semantic_role = "abstract"`
  - `formula` 只表示独立行间公式块
  - 行内公式属于文本 block 内的 `segments/spans`，不是 formula block
  - 公式编号属于 `metadata` 大类，细节为 `structure_role = "formula_number"`；它和公式块的关联见「行间公式编号」
- `layout_role: str`
  显式版面角色
- `semantic_role: str`
  显式语义角色
- `structure_role: str`
  显式正文结构角色
- `policy: dict`
  显式执行策略，当前至少包含 `translate`
- `provenance: dict`
  provider 原始标签和回溯信息
- `type: str`
  兼容主类型
- `sub_type: str`
  兼容子类型
- `bbox: [x0, y0, x1, y1]`
  兼容块级边界框
- `text: str`
  块的归一化纯文本
- `lines: list[dict]`
  行级结构
- `segments: list[dict]`
  span/segment 扁平结构
- `tags: list[str]`
  轻量派生标记
- `derived: dict`
  更强的派生语义结论
- `continuation_hint: dict`
  provider 或上游结构层给出的段落连续性提示
- `metadata: dict`
  调试/映射元数据
- `source: dict`
  provider 原始来源信息

## `continuation_hint` 约定

`continuation_hint` 是 block 级稳定字段，用来承接 OCR provider 或后续结构层给出的“这些块本来属于同一段”的提示。

当前字段：

- `source`
  目前保留 `"" | "provider"`
- `group_id`
  同一连续组的稳定 id
- `role`
  `"" | "single" | "head" | "middle" | "tail"`
- `scope`
  `"" | "intra_page" | "cross_page"`
- `reading_order`
  provider 给出的组内阅读顺序；未知时为 `-1`
- `confidence`
  `0.0 ~ 1.0`

当前行为约束：

- `document.v1` 只负责把提示稳定落盘，不在 schema 层硬编码某个 provider 的私有字段
- translation 主线当前优先消费 `source="provider"` 且 `scope="intra_page"` 的提示
- `cross_page` 提示只在 translation 层满足相邻页、顺序明确、layout zone 边界安全、文本长度足够等受控条件时消费；schema 层只负责定义和保存契约
- 新 OCR provider 如果也能稳定产出连续组信息，应优先写入这个字段，而不是把私有 raw 字段直接暴露给下游
- 现在写这个字段的：Paddle（`paddle/continuation.py`，按 `block_order` / `group_id`）；MinerU 只写跨页段落（2026-10-29 起，
  拆回各页的两半连成一组 `scope=cross_page`，见 `mineru/NORMALIZATION.md` 1.1）

## 行间公式编号

2026-11-26 起（`formula_numbers.py`、`formula_number_ocr.py`，方案 `docs/ops/planning/ocr-normalization/20261126-行间公式编号.md`、
`20261126-扫描件公式编号小模型.md`）。三家给编号的方式不同：
PaddleOCR-VL、MinerU 把编号单独出成一块（Paddle `structure_role = "formula_number"`，MinerU 归成 `metadata`、原始标签
`provenance.raw_label = "formula_number"`），不和公式关联；GLM-OCR 没有编号块，少数公式把编号识别进 LaTeX（`\tag{2.19}`）。
归一化按顺序补，和服务商无关：

1. `layout_block`：页内的编号块按几何配到行间公式（`content.kind = "formula"`）上。编号的纵向中心落在公式上下沿各放宽公式高度 0.4 倍的范围里，
   在公式右侧（也认左侧），水平间隔不超过页宽一半；代价 = 水平间隔 / 页宽 + 0.5 × 纵向偏离 + 左侧加价 0.03，取最小的。
   中间隔着别的公式、编号、图表或多行段落的不配；编号上下附近的段落盖着编号、却和公式横向不沾边（不同栏）的不配；
   两个候选的代价差不到 0.02（页宽的 2%）算有歧义，不配；几个编号都挑中同一个公式时，只有一个落在公式上下沿之间就给它，否则都不配；
   不跨页。编号块的文字要像编号（`(1)`、`(2.19)`、`（3）`、`(A.1)`、`(3a)`），「by Eq. 1.2」这种不配。
2. `latex_tag`：没配上编号块的公式，LaTeX 里正好一个 `\tag{X}`（显示成 `(X)`）或 `\tag*{X}`（原样显示）时从里面取；几个不同的 `\tag` 不取。
3. `pdf_text_layer`：缩放到 PDF 之后，还没有编号的公式在原文文字层里找：公式框外、同一行（上下各放宽公式高度 0.2 倍）、一整行就是
   `(1)`、`(2.19)`、`(3a)`、`(A.1)` 这样带圆括号带数字的字；落在别的块里、中间还有别的字或块、跨栏的不要；左边的编号要求公式右边同一行没有字
   （不然是列表序号）；两边都找到、或者两个公式找到同一串字的不配。没有文字层的页（扫描件）不做。
4. `ocr_crop`（`formula_number_ocr.py`，紧跟第 3 步）：页上一个字都取不出来（和第 3 步同一个口径）、页面又不是空白的页，还没有编号的公式截图识别。
   每页按页宽约 2000 像素灰度渲染一次；公式右边同一行（上下各放宽公式高度 15%、至少 4 像素，横向从公式右边缘 +4 像素到页宽 97%）
   截一条窄图只做检测，取离公式最近的字框，四边扩 6 像素切出来只做识别；整段是 `(1.2)`、`(1.3a)`、`(A.1)`、`(5-37)`（全角括号也认）才收。
   右边一个字框都没有才看左边。离公式最近的字框和别的字挨着（横向间隔不到 1.5 倍字高）不收；字框（四边收进 0.2 倍字高）落在别的块里、
   和公式之间隔着别的块、跨栏的不收（和第 3 步同一套规则）；两个公式认到同一个字框都不收。
   引擎是 rapidocr 包里自带的 PP-OCRv6 small 检测、识别模型（ONNX，CPU），先核对 sha256、不联网下载；`rapidocr`、`onnxruntime` 是
   `retainpdf-pipeline[scan-ocr]` 这个 extra，没装、模型不对、加载失败都跳过这一步（记原因），归一化照常。环境变量
   `RETAINPDF_FORMULA_NUMBER_OCR=0` 关掉。

最后补分隔符（`repair_formula_number_separators`）：认出来的编号（`layout_block`、`latex_tag`、`ocr_crop`；文字层是原文的字，不动）丢了
章号后面的点——`(57)`、`(510)`，或者点认成空格、逗号的 `(5 20)`——按全书阅读顺序，连着的一段夹在前后两个「章.序」编号中间、分隔符一样、
只有一种拆法能一个接一个（序号加一、同号字母往后一个 `5.6a → 5.6b`、或者下一章从 1 开始 `5.54 → 6.1`）时，补成 `(5.7)`，记 `repaired`。
补不上时：截图识别读出的 `(5 20)` 去掉；一串数字的 `(58)` 夹在同一章的两个「章.序」编号中间也去掉（肯定丢了点），别的照原样留着；
别的来源照原样留着。

同时有编号块和 `\tag` 时以编号块为准（它是版面上单独印出来的、能双向挂上块 id），`in_latex = true` 记着公式原文里已经带了编号。

字段（只增不改：公式原文不动；编号块照旧是 `metadata`、照旧不翻译）：

- 公式块 `content.formula_number`：
  - `text`：编号原样，例如 `"(2.19)"`（`\tag{2.19}` 记成 `"(2.19)"`，`\tag*{…}` 记里面的原样）
  - `label`：去掉括号的标签，例如 `"2.19"`
  - `source`：`layout_block` / `latex_tag` / `pdf_text_layer` / `ocr_crop`
  - `in_latex`：公式 LaTeX 里已经有 `\tag`（渲染时别再补一遍）
  - `block_id`：编号块的 id（只有 `layout_block` 有）
  - `repaired`、`repaired_from`：分隔符是按前后编号补回来的（`true`），和补之前读到的样子（`"(57)"`）；没补过的没有这两个字段
- 编号块 `content.number_of_block_id`：它属于哪个公式块；`content.related_block_ids` 里也追加这个 id（和图注挂图一样）
- 文档 `derived.formula_numbers`（报告里同名一份）：`formula_count`、`numbered`（按来源计数）、`number_block_count`、
  `unpaired_number_blocks`（没配上的原因：`not_a_number` / `no_candidate` / `ambiguous` / `formula_contested`）、`repaired`（补了分隔符的个数）。
  截图识别要做的时候（有页上取不出字、又不是空白的页，页上有没配上的公式）另有 `ocr_crop`：`pages`、`formulas`（试了几个公式）、
  `rejected`（没收的原因计数：`no_text` 两边都没有字、`crowded` 挨着别的字、`not_a_number` 不像编号、`other_block` 落在别的块里或跨栏、
  `contested` 两个公式认到同一串字、`ocr_error` 识别出错、`unrepaired` 点补不回去被去掉），引擎用不了时 `skipped`
  （`ocr_engine_unavailable` 没装 / import 失败、`ocr_model_unavailable` 包里没有钉住的模型、`ocr_engine_failed` 加载失败、`disabled` 关掉了）。
  没有公式也没有编号块的文档不写

校验器查：`formula_number` 只挂在 formula 块上、三个字符串非空、`source` 在四个取值里、`repaired` 是布尔、`repaired_from` 只在补过的上有；
`block_id` 和 `number_of_block_id` 在同一页、互相指着。

```json
{
  "block_id": "p012-b0007",
  "content": {
    "kind": "formula",
    "text": "E = m c^{2}",
    "formula_number": {"text": "(2.19)", "label": "2.19", "source": "layout_block", "in_latex": false, "block_id": "p012-b0008"}
  }
}
```

扫描件上截图认出来、补过点的：

```json
{"text": "(5.7)", "label": "5.7", "source": "ocr_crop", "in_latex": false, "repaired": true, "repaired_from": "(57)"}
```

## `type / sub_type` 约定

`type / sub_type` 只承载稳定结构，不强行塞入 OCR 很难稳定判断的高层语义。

当前主类型：

- `text`
- `formula`
- `image`
- `table`
- `code`
- `unknown`

当前已使用的 `sub_type` 示例：

- `title`
- `body`
- `metadata`
- `header`
- `footer`
- `page_number`
- `footnote`
- `display_formula`
- `figure`
- `table_body`
- `code_block`

规则：

- `content.kind` 只回答“内容载体是什么”：文字、行间公式、图片、表格或代码
- `block_class` 只回答“我们用哪个大类处理它”，不接受 provider 私有标签
- 标题、正文、caption、脚注和 metadata 的细分信息进入 `layout_role / semantic_role / structure_role`
- `type / sub_type` 仅作为兼容投影，不再作为新代码的分类依据
- 先问“这是内容载体、大类，还是细分语义”，避免在不同字段重复表达同一概念

示例：

- 正文段落：
  - `content.kind = "text"`
  - `block_class = "body"`
- 摘要标题：
  - `content.kind = "text"`
  - `block_class = "title"`
  - `semantic_role = "abstract"`
- 页眉：
  - `content.kind = "text"`
  - `block_class = "metadata"`
  - `layout_role = "header"`
- 行间公式：
  - `content.kind = "formula"`
  - `block_class = "formula"`
- 代码块：
  - `content.kind = "code"`
  - `block_class = "code"`
- OCR 无法稳定细分，但能确认是文字：
  - `content.kind = "text"`
  - `block_class = "body"` 或 `metadata`
  - 无法确认的细节角色保持 `unknown`

接 provider 时只允许映射到上述内部字段。provider 原始标签必须保留在 `provenance`，不得直接扩展 `content.kind` 或 `block_class`。
- `author/date/affiliation/doi` 这类 OCR 经常分不稳、provider 差异又大的内容，默认不要扩成新的稳定 `sub_type`

## `tags / markers / derived` 分层

这是当前 schema 最重要的设计约定。

### `tags`

`tags` 是块级轻量标记。

适合放：

- `caption`
- `image_caption`
- `table_caption`
- `table_footnote`
- `image_footnote`
- `reference_heading`
- `reference_entry`
- `reference_zone`

特点：

- 轻量
- 可并列
- 适合规则快速消费

适合放进 `tags` 的例子：

- 一个块同时是 `caption`，并且还能细分成 `image_caption`
- 一个块已经进入参考文献区，可额外打 `reference_zone`

不适合放进 `tags` 的例子：

- 正文 / 页眉 / 页脚这类稳定结构
- provider 的临时调试字段

### `markers`

`markers` 是文档级稳定标记。

当前已经使用：

- `reference_start`

示例：

```json
{
  "reference_start": {
    "page_index": 10,
    "block_id": "p011-b0021",
    "order": 21
  }
}
```

适合放进 `markers` 的例子：

- 文档级的 `reference_start`

不适合放进 `markers` 的例子：

- 单个 block 的语义
- 只对某一页临时有意义的调试信息

### `derived`

`derived` 是更强的派生语义结论。

块级 `derived` 当前结构：

- `role: str`
- `by: str`
- `confidence: float`

例如：

- `role = "caption"`
- `role = "reference_heading"`
- `role = "reference_entry"`

`derived` 的意义：

- 允许 provider 规则写入
- 允许本地规则写入
- 后续也允许 LLM 写入

也就是说，`derived` 是后续继续进化语义层的主要入口。

适合放进 `derived` 的例子：

- `role = "caption"`
- `role = "reference_heading"`
- `role = "reference_entry"`
- `role = "algorithm"`，但前提是这个结论来自本地规则或更高层判定，而不是硬把 provider 原字段抄进主契约

不适合放进 `derived` 的例子：

- 原始 provider 的 `raw_type`
- 可以直接稳定落进 `type / sub_type` 的结构
- 只对某个本地脚本有意义的临时标记

一个实用判断：

- 如果下游逻辑希望“快速筛一批块”，优先考虑 `tags`
- 如果下游逻辑希望“把这块当成某种明确语义对象处理”，优先考虑 `derived.role`
- 如果这是布局基础事实，不要放 `tags/derived`，直接落到 `type / sub_type`

## `metadata` 与 `source` 的边界

### `metadata`

`metadata` 放本地映射、调试和结构追踪信息。

当前已使用示例：

- `raw_index`
- `raw_angle`
- `raw_sub_type`
- `parent_block_id`

特点：

- 偏本地实现
- 偏调试/追踪
- 不建议上层强绑定太多业务逻辑

### `source`

`source` 放 provider 来源信息。

当前已使用示例：

- `provider`
- `raw_page_index`
- `raw_path`
- `raw_type`
- `raw_sub_type`
- `raw_bbox`
- `raw_text_excerpt`

特点：

- 保留原始映射
- 便于回溯 provider 输出
- 不应成为翻译/渲染主逻辑的长期依赖

## 行和段结构

`lines[*]` 当前字段：

- `bbox`
- `spans`

`lines[*].spans[*]` 当前字段：

- `type`
- `raw_type`
- `text`
- `bbox`
- `score`

`segments[*]` 当前字段：

- `type`
- `raw_type`
- `text`
- `bbox`
- `score`

约定：

- `segments` 是块内扁平序列，便于翻译和公式保护
- `lines` 保留行级结构，便于排版与局部分析；`lines[*].bbox_precision = provider_layout` 表示行框是服务商给的，
  缩放之后的行重建不动它（见上面「当前链路」）
- 行内公式不作为 block 主类型，保留在文本 block 的 `segments/spans` 中，新产物写为 `type = "inline_formula"`
- `content.kind = "formula"` 只表示行间公式 block；旧产物中 segment 的 `type = "formula"` 继续兼容读取

## 稳定契约与非稳定字段

当前建议视为稳定契约的字段：

- 顶层：`schema`, `schema_version`, `document_id`, `page_count`, `pages`, `markers`
- 页面：`page_index`, `width`, `height`, `unit`, `blocks`
- block：`block_id`, `page_index`, `order`, `geometry`, `content`, `block_class`, `layout_role`, `semantic_role`, `structure_role`, `policy`, `provenance`，以及兼容投影字段
- `derived.role/by/confidence`

当前不建议外部强绑定的部分：

- `metadata` 内部细节
- `source.raw_*` 的具体字段集合
- 某些 provider 专属 `tags`

换句话说：

- 上层业务应优先依赖 `type / sub_type / tags / derived / markers`
- 不要把 provider 原始字段重新当成主契约

## 版本演进原则

`v1` 当前已经可用，但还不是“一次定终身”的终极版本。

后续演进原则：

- 小改动尽量追加字段，不轻易改语义
- 如果要破坏现有稳定契约，升级到 `v2`
- provider 适配器负责把上游变化吸收掉，不把变化直接泄漏到主链路

### 当前结论

现阶段不建议启动 `document.v2`。

原因：

- 当前主线刚完成 `raw -> adapter -> defaults -> validator -> document.v1` 的收口，首要目标是把 `v1` 打磨稳定
- 现有新增需求大多还属于 adapter 扩展、`tags/derived/markers` 语义沉淀和回归覆盖增强，还没有到必须破坏契约的程度
- 如果过早开 `v2`，会把 provider 接入、翻译主线、渲染主线和历史任务兼容同时拉进来，收益不如先把 `v1` 做稳

### 只有满足这些条件，才考虑开 `v2`

至少满足其中一类：

1. `v1` 的稳定字段定义必须被整体替换。
   例如：
   - `type / sub_type` 体系需要大改
   - `lines / segments` 的基本组织方式需要改变
   - `tags / derived / markers` 的职责边界需要整体重划

2. 出现跨 provider 的长期共性需求，但无法用“加字段”兼容表达。
   例如：
   - 多个 OCR provider 都稳定产出某类结构，而 `v1` 无法无损承载
   - 现有字段语义已经逼得下游持续写兼容分支

3. 历史兼容成本开始明显高于升级成本。
   例如：
   - 默认值收口层越来越像“半重写”
   - validator 和主链路需要长期维护两套相互冲突的假设

### 在此之前的默认策略

- 优先扩 adapter，不扩主链路契约
- 优先补 `tags / derived / markers` 语义，不轻易改 `type / sub_type`
- 优先追加 machine-readable schema 和回归样本，不先升级版本号

## 当前最重要的实现原则

- 主链路优先围绕 `document.v1.json`
- adapter 层负责 `raw -> normalized`
- 业务层优先消费：
  - `type / sub_type`
  - `tags`
  - `derived`
  - `markers`

不要再把 MinerU 的原始 JSON 结构当成翻译/渲染主契约。

## 协作规矩

这一层是 OCR 和下游模块之间最重要的协议边界。

- `document.v1.json` 是 translation / rendering 可以直接依赖的正式契约
- `document.v1.report.json` 用于校验、排错和兼容摘要，不是下游主输入
- 新增字段时，优先补到核心结构层或通用 trace 层，不要让下游长期依赖 raw trace
- 如果修改 `document.v1` 结构、字段语义或默认文件名，必须同时更新 adapter、README、fixture、schema 校验和下游兼容测试
- translation / rendering 负责人如果需要更多语义，应先在这里定义清楚，再进入各自模块实现，不能直接绕开这一层读取 provider 私有字段
