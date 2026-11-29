# render/output/toc_replace

## 负责什么

目录页「原位替换」（2026-11-28 用户定，`docs/ops/planning/toc-agent/20261128-用户定：目录页原位替换.md`）：
目录页不重排，只把每条目录标题的字换成译文；章号、标签列（Chapter 1）、点线、页码、页眉都留在原图上。
开关是渲染参数 `toc_mode`：`replace`（这里，2026-11-29 起默认，用户定「要原位」）/ `reflow`（旧的整条重排 + 页码补画；原位替换定不了的页也退回它）。

- `plan.py`：排版前在原文 PDF 上逐页定计划（每条译文写在哪几行、多大字号、擦哪些字），在这一页的副本上试擦、跑检查；
  擦坏了别的字、擦不干净的条目改成保留原文再试，还不行这一页退回重排。定好的页，目录条目和页码小块在正文排版里当保留原文。
- `apply.py`：正文排完以后，在译文 PDF 上照计划擦字、叠上译文那一层，再跑一遍检查，结果写进渲染诊断 `toc_replace`；
  有阅读页的版面（rpr_fit 排的）就把擦的框和写的字补进去（`rpr_fit/reader_layout.py` 的 `add_reader_layout_toc`）。
- `page_ops.py`：擦字（文字层按字打细探针；扫描件在图上盖这一行周围的底色）和检查 R1–R9。
- `text.py`：读字、找字体、量宽（PyMuPDF 读正文同一份字体文件）、切行、把条目译文剪成只剩标题。

符号表条目（2026-11-29 用户定，`structure_role = symbol_entry`，归一化 `ocr/document_schema/symbol_pages.py`）走同一套：
只擦说明的字（`symbol_entry_description_lines`），符号、分隔符（=、—、:）、单位（逗号后面的 m²、kg/m³……）、说明头尾的公式
当章号页码那样留在原图、受保护；右边没有留下来的字时写到这一栏的右边（`symbol_entry_right_limit`）；说明折行的照原文分行；
说明里夹着公式的条目保留原文。诊断 `toc_replace.roles` 按条目种类（`toc_entry` / `symbol_entry`）分开记各状态条数。
`toc_mode = reflow` 时不做原位替换，符号表条目照普通块交给引擎，各自排在说明的框里（符号、单位不在框里，不擦）。
文档里的块要按位置对：译文条目号是三位块号（`p001-b001`），文档块号是四位（`p001-b0001`），2026-11-29 起按块在本页的位置找。

条目的拆分和每行标题的框来自归一化（`ocr/document_schema/toc_pages.py` 的 `toc_entry_title_lines`，R0）；
认不清条目（作者行、双栏……）是认上下文的 agent（R2，`backend/toc-agent/`）的事，这里只照数据换字。

## 对外入口

- `plan_toc_replace`、`TocReplacePlan.hold`：`render/render_plan.py` 在 `toc_mode = replace` 时调用
- `apply_toc_replace`：`render/workflow/executor.py` 排完正文后调用（出错只记一笔）

## 不该做什么

- 不改拆条目的规则、不判断哪些字是标题（R0 / R2 的事）。
- 不重排目录：放不下的条目缩字号（最低 0.8 倍），再不行保留原文，不挪别的东西。
- 默认：`toc_mode` 缺省、不认识的取值都是 `replace`（2026-11-29 起；R1 合进来时缺省是 `reflow`）。
