# Folio 的书

这个目录是从 [Folio](https://github.com/proclus381/folio) 搬来的：摊开的书、书页弯曲、翻页手势、纸和布的样子。

- 来源提交：`a158af032972846b8e803809348fd7e8ce88d636`（2026-12-24），原来在它的 `js/` 和 `assets/` 下。
- 许可：那个提交的仓库里没有许可证文件。2026-12-25 用户说已经在 X 上和作者联系过，可以直接用。
  **作者同意的具体范围（改、再分发、署名写法、贴图算不算）还没记下来，推送这个目录之前要补上。**
- 用到的库：`three` 0.170.0（MIT），在 `packages/reader/package.json` 里。

## 改了什么

没列出来的文件和原来一字不差，要跟上游更新时直接换掉就行。

| 文件 | 改动 |
|---|---|
| `markers.js` | 书签小旗没搬，只留取景要用的 `FLAG` 尺寸 |
| `reader-fit.js` | 书架没搬，`SHELF_Z` 写在本文件里；上下和两边让出的地方改由外面给（`app.room`） |
| `papermaps.js`、`bookmats.js`、`binding.js` | 贴图改从 `assets.js` 取 |
| `spots.js` | 从 `words.js`（没搬）里摘出来的两个方法，原样：书页上的一处和屏幕上的一点互相换算 |
| `tool-pictures.js`、`assets/tray.webp` | 从 `ui-pictures.js`（没搬）里摘出来的一段：底栏里立着的笔和橡皮 |
| `assets.js` | 新加的：贴图由打包器带进「书本」那一块，只在打开书本时下载 |

没搬的：书架、封面、灯的样子和开关、书签旗、放大镜。灯照在书上的光（`booklight.js`）搬了，用的是我们自己的台灯。
接到阅读页上的代码是我们自己写的，在上一层：
`book-stage.ts`（渲染循环、画 PDF 页）、`use-reader-book.ts`（开关、页码对接）、`ReaderBookView.tsx`（画布和输入）、
`desk.ts` 和 `desk-things.ts`（书桌上的笔筒、橡皮、台灯，模型是自己做的）。
