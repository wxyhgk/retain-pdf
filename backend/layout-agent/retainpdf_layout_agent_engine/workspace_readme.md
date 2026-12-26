# 这个目录里有什么

- `source.pdf`：原文的这几页。用 `render` 看；Typst 里也能直接放进来：`image("source.pdf", page: 1)`，矢量的，配合 `box(clip: true)` 可以只露出一块。
- `pages/page-NNN.json`：一页一个，NNN 是书里的页码。
- `figures/`：从原文裁出来的图和表（表格也有文字，见下）。
- `fonts.txt`：能用的字体。中文正文用 `Source Han Serif SC`（有 Regular 和 Bold）。
- `main.typ`：你来写，成品就是它编译出来的 PDF。别的文件随便建。

上面这些准备好的文件只读。不联网，也不能用 `@preview` 包。

## 页

@PAGES@

## `pages/page-NNN.json` 的字段

`width`、`height` 是页面大小；`blocks` 按阅读顺序排，每块有：

- `id`、`type`（`title`、`heading`、`body`、`formula`、`image`、`table`、`figure_caption`、`footnote`、`header`、`page_number`、页边的 `aside_text`……，是识别出来的，可能不准）
- `bbox`：在原页上的框 `[左, 上, 右, 下]`，单位 pt，原点在左上角
- `source` 原文；`translation` 译文，没有这一项的是没翻（公式、参考文献、图），用原文
- `group`：有这一项、而且相同的几块，是被分栏或分页切断的同一段；译文分开存着，前后接上才是完整的句子
- `figure`：裁好的图。表格的 `source`、`translation` 是 HTML

文字是识别出来的，换行和缩进可能丢了（代码、算法、诗），表格合并的格子也可能没标出来；拿不准就看 `source.pdf`。

文字里的公式是 LaTeX：行内 `$…$`，单独成行的 `$$…$$`。

译文不用重抄进源码，可以用 `json()` 读进来按块取，不会抄漏抄错：

```typst
#let blocks = json("pages/@FIRST@").blocks
#let t(id) = { let b = blocks.find(b => b.id == id); b.at("translation", default: b.source) }
```

## 公式

@MATH@
