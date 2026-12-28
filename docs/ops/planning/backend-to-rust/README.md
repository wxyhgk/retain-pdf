# 后端转 Rust

- [20261228-后端全面转成Rust.md](20261228-后端全面转成Rust.md)：用户的决定、现状、替换顺序、自己写的包

## 进度

| 子命令 | 状态 |
|---|---|
| `side-by-side-pdf`、`watermark-pdf`、`merge-translated-pdf` | 已换（2026-12-28，`retainpdf-pdf`） |
| `merge-translated-artifacts` | 已换（2026-12-28，`retainpdf-library` 的 `merge/artifacts.rs`，用 `retainpdf-json`） |
| `normalize-ocr`、`provider-ocr` | 下一步 |
| `translation-revise`、`translation-replay`、`translate-only`、`translate-from-ocr`、`diagnose-failure` | 未开始 |
| `render-only`、`layout-docx`、`book`、`provider-case` | 未开始 |

和 Python 版对照的结果（本机真实文件）：

- 引擎：3499 份不同的 PDF 打开再存，页数、目录、链接、文字、画面（每份抽约 9 页）全部一致，体积合计 2.78 GB → 2.70 GB。
- 45 组真实任务：合并、盖水印全部一致；对照 34 组一致，11 组只有抗锯齿和断词的差别。对照 53 → 16 秒，盖水印 52 → 3 秒，
  合并 24 → 5 秒，产物都比原来小。
- 合并 JSON：50 组任务、1.95 GB 产物逐字节一致，122 → 24 秒。
- 坏文件：随机破坏 6 万次没有崩溃；RC4、AES-128、AES-256 加密（空密码）都能读。
