# `@retainpdf/reader` 样式真值

Reader 的生产样式由 `frontend/packages/reader/styles/entry.css` 统一装配。`frontend/web/src/styles/entries/reader.css` 只是 Web MPA 的薄代理，新的 Reader 样式不要写回 `frontend/web/src/styles/reader`。

## 消费链

Web MPA：

```text
frontend/web/src/styles/entries/reader.css
  → frontend/packages/reader/styles/entry.css
  → frontend/web/dist/css/reader.css
```

Reader 包：

```text
frontend/packages/reader/scripts/styles.css
  → frontend/packages/reader/styles/entry.css
  → frontend/packages/reader/dist/styles.css
```

（以前另有 AI 回答样式 `dist/ai.css`，2026-11-03 随 RetainPDF 自己的 AI 删了。）

## 结构

```text
frontend/packages/reader/styles/
├── entry.css               # Reader 完整样式入口
├── tokens.css              # Reader 主题 token
├── themes/                 # classic/jiangnan/mojia/night/seacliff
├── core/                   # Tailwind theme、氛围底与下载反馈
├── layout.css / chrome.css / content.css / react-pdf.css
├── assistant-dock.css / panel-shell.css / finder.css / live-translation.css
├── float-markdown.css / hud.css / markdown.css / markdown-blocks.css
├── doc-theme.css           # 深色文档（书页黑底白字：画布反色滤镜 + 叠层深色纸墨）
├── ask.css                 # 阅读页提问（src/ask/）：浮动问答窗、书页上的「?」
├── quiz.css                # 考考我和复习（src/quiz/）：题卡、页边小圆点、批注面板最上面的复习
├── zoom.css                # 放大查看一块（ReaderZoomViewer）：盖在书上的大框、高分辨率重画的那一块
└── dialog-shell.css / reader.utilities.css
```

旧抽屉/收藏/区域菜单等未进入 `entry.css` 的孤儿分片（`annotations.css` / `favorites.css` / `selection.css` / `region-popover.css` / `side-drawer.css`，共 1349 行）已删除：它们零引用，包括桌面端打包配置。可拖动圆钮的 `fab*.css` 随圆钮本身一起删除。新增分片必须在 `entry.css` 里显式 `@import`，否则它不会被构建，也不会有人发现。

`frontend/web/src/styles/reader/*` 是迁移后残留的旧镜像，已经与本目录发生差异，不应继续双写或用作对照真值。

## 归属规则

- Reader 组件、工具、主题和内容呈现样式写在本目录。
- 不引入书架、上传、状态卡、凭据等 `frontend/web` 主页领域样式。
- 新选择器使用 `reader-*` 或 Reader 组件明确拥有的命名空间。
- 需要宿主通用能力时，优先在包内提供稳定样式，而不是反向 import `frontend/web` 页面样式。
- `entry.css` 是完整 Reader 入口。
- 当前 Reader 非模态浮层（下载 toast、选区浮条、快捷键面板）统一从 `dialog-shell.css` 获取 `reader-floating-surface` 与 `reader-floating-close`；业务分片只负责定位、尺寸和内部内容。
- 面板、菜单、卡片的标题行高、描边、圆角、投影、悬停 / 选中底色、高亮黄都取 `dialog-shell.css` 顶上那几个变量（`--reader-head-height`、`--reader-pop-*`、`--reader-menu-radius`、`--reader-card-radius`、`--reader-row-*`、`--reader-marker`），别在分片里另写一份。
- Dock 面板**不是浮层**：它们贴在右栏（`.reader-notes-panel--workspace`），既不可拖动也不叠在 PDF 上。浮窗形态与 `--docked` 形态已随 `ReaderPanelShell` 一起删除。

## 验证

```bash
npm --prefix frontend/packages/reader run build
npm --prefix frontend/web run build:css
npm --prefix frontend/web test -- 'tests/reader/*.test.mjs'
npm --prefix frontend/web test -- 'tests/architecture/*.test.mjs'
npm --prefix frontend/web run build
npm --prefix frontend/web run visual:check -- --base main --states reader
```

和 main 比阅读页（每个皮肤一张，翻译中、实时译文出齐后截）；只有打算改的地方允许不一样，用法见 `frontend/web/tests/README.md`。
