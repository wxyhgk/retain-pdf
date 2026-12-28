# source_cleanup 策略

`render.source_cleanup_strategy` 控制渲染前如何处理原 PDF 里的原文。现在只有一种做法：按译文要盖住的框，从原 PDF 的内容流里删掉
那些文字，公式框里的不删，再把译文叠上去。

收这几个值，结果都一样：`pikepdf_text_strip`（默认）、`bbox_text_strip`、`legacy`、`redact_restore_formulas`（旧名字）。
别的值是 400。前端不用把它做成选项。
