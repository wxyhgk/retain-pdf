# 字体与排版密度文档

> 历史文档：讲的是旧 Typst 路线的字号算法，2026-12-28 和那条路线一起删了。现在字号由排版引擎按测量决定（`backend/rendering-engine`）。下面写的代码路径要看删除以前的提交。

这组文档记录 RetainPDF 在翻译回填时的字体缩放、文本密度和版面容量估算逻辑。

建议阅读顺序：

1. [字体随页面变化的算法](./字体随页面变化的算法.md)
2. [密度算法说明](./密度.md)

相关代码主要在：

- `backend/pipeline/retainpdf_pipeline/render/layout/payload/`
- `backend/pipeline/retainpdf_pipeline/render/layout/typography/`
