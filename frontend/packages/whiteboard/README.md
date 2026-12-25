# @retainpdf/whiteboard

两个入口，分开加载：

| 入口 | 是什么 | 谁在用 |
| --- | --- | --- |
| `@retainpdf/whiteboard/reading` | 阅读页的白板 `ReadingBoard`：Excalidraw 包一层，连存盘、公式框、讲解播放 | 阅读器 `packages/reader/src/whiteboard/`（按需加载） |
| `@retainpdf/whiteboard` | 讲解脚本播放器 `Whiteboard`：不带 Excalidraw，写死的脚本逐帧画 | 演示页 `frontend/web/whiteboard.html` |

两边共用讲解脚本的格式、校验、排版和 MathJax。脚本的设计见
[白板讲解板](../../../docs/ops/planning/learning-system/20261125-白板讲解板.md)。

## 目录

- `src/script/`：脚本格式（`types.ts`）、校验（`validate.ts`，写错的指令变成「跳过」，不抛错）、
  让 AI 写脚本的提示词和从回答里取脚本（`lesson.ts`，会修模型少写一道反斜杠的 LaTeX）。
- `src/layout/`：自动排版，位置对整份脚本一次算定；文字按字符估宽，公式尺寸由 MathJax 给。
- `src/math/engine.ts`：TeX → SVG（mathjax-full，按需加载；去掉链接和事件属性）；`latex-assist.ts` 是命令补全。
- `src/formula/`：公式输入框。框里就是一条 TeX，不带 `$`；正在打命令（`\fra`）或写错时预览留着上一次画对的。
- `src/render/`、`src/react/`：旧播放器的逐帧纯函数和 SVG。
- `src/reading/`：阅读页的白板。

## 阅读页的白板（`src/reading/`）

```tsx
const { ReadingBoard } = await import("@retainpdf/whiteboard/reading");

<ReadingBoard handle={ref} theme="light" initial={doc} onReady onLeave onOpenSource onReplay onFind onChange onExport crop notice />
```

- 它不认识阅读页，也不管存哪儿。往上放东西用 `BoardHandle`（`insertQuote`、`insertFormula`、`insertImage`、`playLesson`、`exportPng`、`snapshot`、`merge`）。
- 存盘走端口 `BoardStore`（`load`、`save`、`revision`），现在是本机 IndexedDB（库 `retainpdf-board`：`boards` 一本书一行，`images` 截图单独存）。
  要换成后端，另写一份 `BoardStore`，在 `ReaderWhiteboardPanel.tsx` 里换掉 `createIndexedDbBoardStore()`。
  `createBoardSaver` 管停手再存、没存上留着、两个窗口都改过时合起来（`mergeBoards`：宁可多，不丢）。
- 公式图不存，只存 TeX（元素的 `customData`），打开时重排。
- 讲解：`compileLesson` 把脚本变成普通的板上元素，`playStep` 一步一步放，每步在撤销里是一笔。

## 换 Excalidraw 的版本

锁在 0.18.1。下面几处靠着它没公开的样子，换版本要逐条看：

- `web/scripts/whiteboard-bundle.mjs`：去掉自带字体、裁字体的 wasm、别的语言包、Mermaid，把字体兜底地址 esm.sh 换成本站。
  地址认不出来编译会报错；产物由 `web/tests/whiteboard/whiteboard-bundle.test.mjs` 看着。
- `ReadingBoard.tsx`：撤销、重做代点它藏着的按钮（`data-testid` 是 `button-undo`、`button-redo`）；按键在它之前截住；挪了位置要叫 `refresh()`。
- `styles/reading-board.css`：把它自带的界面整层藏掉（含窄屏的手机版界面）。
- `script-player.ts` 的 `playStep`：`CaptureUpdateAction.NEVER` 的更新会并进撤销的底稿，最后一帧要先放回原样再记一笔。
- `THIRD_PARTY_LICENSES.txt`：它的许可声明，编译时拷到 `web/dist/`。

颜色只用皮肤变量（`--ink`、`--paper`、`--accent`…）；画布里的颜色在 `elements.ts` 的 `INKS`，深色主题由 Excalidraw 反色。
