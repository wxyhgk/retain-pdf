# @retainpdf/notes：写笔记、看笔记

阅读页里自己写的字（批注、笔记）用的编辑器和显示。编辑器边打边排版，进出都是 Markdown；显示走同一套写法、同一份样式，
所以点一下开始改，字不会跳。核心搬自用户的另一个项目 RetainNote（MIT，`6f88550e`）。

这个包不认识书、阅读页、接口：不引用 `@retainpdf/reader`、`@retainpdf/api`、`web`，也不管存哪儿。
由 `frontend/web/tests/architecture/notes-package-boundary.test.mjs` 守着。

## 怎么用

```tsx
import { mergeNotes, NoteDiff, NoteEditor, NoteView, preloadNoteEditor } from "@retainpdf/notes";
import "@retainpdf/notes/styles/notes.css";

<NoteView markdown={body} katexStylesheetUrl={url} onCite={(ref) => goTo(ref)} />

<NoteEditor
  value={text} label="批注" placeholder="写点什么"
  autoFocus={{ x, y }}          // true：光标放最后；一个点：光标落在点的那个字上
  load="focus"                  // 点进来才换成编辑器；默认一出来就换
  onChange={setText} onSubmit={save} onEscape={save} onBlur={save}
/>

<NoteDiff old={before} now={body} />   // 那时和现在差在哪：划掉的是现在才有的，灰底的是现在没有了的

const { body, mix } = await mergeNotes(base, mine, theirs);   // 两边都改了，合成一份；mix："joined" | "both" | null
```

两块代码都按需下载（`src/react/chunks.ts`）：显示约 150 KB、编辑器约 300 KB（gzip，两者有一半是共用的）。编辑器没下好或没下成时是一个
普通输入框，照样能写；下好了带着已经写的字换上，正在用输入法拼字就等拼完。没下成的下次再试。
`preloadNoteEditor()` 先把编辑器下好，在快要写的时候调（打开「笔记」那一栏、展开一条批注）。

## 目录

| 目录 | 是什么 |
|---|---|
| `src/react/` | 两个组件、按需加载 |
| `src/editor/` | 把下面这些装成一个编辑器（`create-note-editor.ts`） |
| `src/view/` | 不经编辑器，Markdown 直接画成 DOM；`compare.ts` 画两份差在哪 |
| `src/markdown/` | 写法（提示块、出处角标、CJK 强调……）；拆块、合并：没改的块原样写回 |
| `src/math/` | KaTeX、`\tag` 编号和引用、长公式折行或缩小 |
| `src/kit/` | 编辑器里的行为：公式原处改、块选中和移动、边打边变、粘贴 |
| `src/blocks/` | 笔记特有的块：提示块、出处角标 `[[p012-b0003#2]]`、图片 |
| `src/milkdown/` | 从 RetainNote 的 Milkdown fork 搬来的 commonmark、gfm、剪贴板、公式（npm 上的那几个包没有这些改动） |
| `styles/notes/` | `text.css` 看和写共用；`editor.css` 只有写的时候用 |

## 改的时候注意

- **没改的字一个不动**：`src/markdown/merge.ts` 按块对齐，只有改过的块重新写。改序列化要跑 `web/tests/notes/note-editor.test.mjs`
  和 `retainnote-merge.test.mjs`。
- **Tab 只在列表、表格、公式里留住**，其它地方照常走焦点。**Esc 不漏到外面**：先归公式和补全，再归 `onEscape`。
- **不加工具条和浮出的菜单**，要的操作走键盘；唯一浮出来的是写公式时的命令补全。
- 地址只放行 http、https、mailto、`retainpdf:`；HTML 当字显示；外站的图只写「图片：说明」，不去下载。
- 样式只用外面的颜色变量（`--ink`、`--paper`……），不写死颜色。
- 测试读的是 `dist/`，改了源码先 `npm run build -w @retainpdf/notes`。

## 出处和许可

每个搬来的文件第一行写着原来的路径。`THIRD_PARTY_LICENSES.txt` 列了 RetainNote、Milkdown、ArcMD（都是 MIT）。
RetainNote 里改写自 Ramet（AGPL-3.0）的部分没有搬：文字颜色、`==高亮==`、它的提示块和目录块、表格的加行按钮、拖放。
这里的提示块和「末格按 Tab 加一行」是重新写的。以后再从 RetainNote 搬东西，先看文件开头写着改自哪里。
