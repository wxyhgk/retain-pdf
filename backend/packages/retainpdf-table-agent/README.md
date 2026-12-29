# retainpdf-table-agent

RetainPDF 的表格 agent：一张表一个有上限的循环，翻格子、逐格校验（数字、上下标、真翻了、同表同译），
到了上限还有格子没定就整表保留原文，不半翻。表格模型标了结构不可信的表，先看原表截图用结构工具修（定结构），
修好了再翻。方案见
[表格 agent 独立成包](../../../docs/ops/planning/table-translation/20261123-表格agent独立成包.md)。

这个包只有核心（循环、动作、校验、术语记忆、整表译文、定结构），模型调用由调用方传进来一个闭包：
`translate_table(model, context, memory, chat)`。提示词在 `assets/`。

接线在 `retainpdf-translate` 的 `tables.rs`（同一套重试、协议、执行器开关、用量台账），截原表在 `screenshot.rs`。

## 定结构（G4 前半，`src/structure/`）

`fix_structure(model, source, caption, footnotes, chat)`，只修有文字层、OCR 给了网格的表
（`row_swallows_rows`、`columns_not_found`；没文字层、OCR 没给网格的照旧跳过）。

- 调用方给 `StructureSource`：文字层每一行的字、结构初稿（每格起始行列和跨度、每行表格占哪几行文字）、`rebuild(draft)`
  （按改过的结构重新从文字层取格子原文、重算 issues，`retainpdf-normalize` 的 `tables/structure.rs`）、`screenshot()`（原表截图，
  长边约 1000 像素，核心不看内容，原样放进 user 消息）。
- 模型每轮回一个 `edit`（一组改动 + `done`）或 `give_up`。工具：`move_to_caption`、`split_row`、`confirm_rows`、`set_span`、
  `delete_cell`、`delete_column`、`merge_cells`、`set_header_rows`。编号按这一轮开头给它看的结构。
- 每条改动做完就重建、用文字层核对：表格行里的字一个都不能丢（落进某个格子，或者是移出去的表题表注），丢了就撤回、连原因退回。
  规则检查（`row_swallows_rows`、`columns_not_found`）都过了、字一个没丢才算修好；最多 3 轮，不行整张保留原表。
- 提示词版本 `table_structure.v1`；要定结构的表缓存键另带初稿和文字层的指纹（`structure_fingerprint`），不定结构的表键不变。
- 请求的 `purpose` 是 `table_structure`，接线里请求标签 `table-translate-structure`（用量台账照旧记表格翻译）。

## 来历

2026-11-25（G1）从普通翻译包的 `retainpdf_translation_classic/services/tables`（T3）原样搬来：提示词、提示词版本 `table_translate.v1`、
缓存键都没变，已有的表格缓存照样命中；2026-12-29 换成 Rust，这些也没变。同日 G4 加了定结构（见
[G4 定结构实现记录](../../../docs/ops/planning/table-translation/20261125-G4定结构实现记录.md)）。

## 测试

```bash
cargo test -p retainpdf-table-agent -p retainpdf-translate
```

评测数据（人工标的结构和译法）在 `tests/fixtures/tables/`。以前的 Python 评测脚本 2026-12-29 删了，要用从 git 历史里取。
