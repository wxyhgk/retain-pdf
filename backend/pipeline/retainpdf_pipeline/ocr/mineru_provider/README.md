# MinerU 解开以后的文件

提交、轮询、下载、解包由 Rust 做（`retainpdf-runner` 的 `ocr_flow/mineru*.rs`），生产上的归一化也是（`retainpdf-normalize`）。
这里只剩 Python 版归一化（回填脚本、测试）要用的：

- `artifacts.py`：在 `ocr/unpacked/` 里找版面 JSON，把图片放到阅读页按页取图的目录。
- `contracts.py`：MinerU 的文件名。

`layout.json` 变成 `document.v1.json` 在 [`document_schema/provider_adapters/mineru/`](../document_schema/provider_adapters/mineru/)。
想直接看 MinerU 接口返回什么，用 `backend/pipeline/devtools/tools/mineru_api_example.py`。
