# Rust 排版的字体资源和旧版对照引擎

普通翻译的公式质检在 `backend/packages/retainpdf-math/src/typeset.rs`，正文、公式和表格排版在
`backend/packages/retainpdf-render/src/native/`。运行时只使用这里的 `engine/data/fonts/fallback/` 字体和许可。
`RETAIN_RPR_ENGINE_DIR` 仍指向本目录。桌面和 Docker 打包保留同样的字体相对路径。

## 旧版对照引擎

下文只用于复现旧版输出。后端不会解析或运行这里的 JavaScript，也不需要这里的 npm 依赖。

`engine/` 是 [retain-pdf-rendering](https://github.com/wxyhgk/retain-pdf-rendering)（MIT）运行时文件的**复制品**，
固定在 `UPSTREAM` 记录的提交上。不用 npm git 依赖或子模块：Docker 镜像和桌面包构建时不能依赖联网拉 GitHub。

| 文件 | 作用 |
| --- | --- |
| `engine/` | 引擎源码最小集合（`bin/rpr-retain.js`、`bin/rpr-fit.js`、`bin/rpr-table.js`（表格排版：表格译文按原表的框重排，`retainpdf-render` 的 `tables.rs` 用）、`bin/rpr-math-check.js`（公式检查服务，`retainpdf-math` 用它判断译文公式能不能渲染）、`src/`、`data/fonts`（宽度表与后备字体；思源宋体用本仓库 `resources/fonts` 那份，`sync.sh` 不复制）、`package.json`、`LICENSE`）与 `COMMIT` |
| `package.json` / `package-lock.json` | 运行时 npm 依赖：`mathjax-full`（锁 3.2.1，公式）与 `fontkit`（锁 2.0.4，旧版引擎直接写 PDF 时嵌入、整形字体） |
| `UPSTREAM` | 来源仓库、ref、提交号、同步时间 |
| `sync.sh` | 从引擎仓库指定提交重新复制 `engine/` |

**不要直接改 `engine/` 里的文件**：改引擎仓库，再 `./sync.sh <提交>` 同步过来。

## 开发环境

需要 Node ≥ 22.8。引擎自己写 PDF，不需要 Typst。

```sh
cd backend/rendering-engine
npm ci --omit=dev --ignore-scripts   # 装 mathjax-full、fontkit 到 ./node_modules（已被 gitignore）
```

以上安装命令只用于运行旧版对照。

同步新版本引擎：

```sh
backend/rendering-engine/sync.sh                      # 默认 ~/Code/retain-pdf-rendering 的 main
backend/rendering-engine/sync.sh <ref> <引擎仓库路径>
```

## 重画旧版 layout.json

旧版引擎直接写 PDF 时，在输出目录（`rendered/typst/rpr-fit-engine/out/`）
里同时写 `layout.json`（schema `rpr_layout_v1`）：PDF 只从它画出。逐行记录整行文字、基线、每个字簇的
横坐标与文字、每个公式的 LaTeX 与盒子，坐标单位 pt、原点在页面左上角、y 朝下（与 OCR 框同一坐标系）。
看、比对或手改它之后重画：

```bash
node engine/bin/rpr-layout-pdf.js --layout <out>/layout.json --out /tmp/overlay.pdf --font-path resources/fonts
```

没改过的文件重画出逐字节相同的 PDF。重画的是叠加层；要看成品，把它叠回底图（rpr_fit 的
`rpr-fit-base.pdf`）即可。

