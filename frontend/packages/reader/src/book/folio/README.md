# Folio 的书

这个目录是从 [Folio](https://github.com/proclus381/folio) 搬来的：摊开的书、书页弯曲、翻页手势、纸和布的样子。

- 来源提交：`a158af032972846b8e803809348fd7e8ce88d636`（2026-12-24），原来在它的 `js/` 和 `assets/` 下。
- 许可：那个提交的仓库里没有许可证文件。用户在 X 上联系过作者，2026-12-25 转告：「同意了！可以修改」。
  署名就是这份说明：书的样子、弯曲、翻页手势出自 Folio，改动列在下面。
- 用到的库：`three` 0.170.0（MIT），在 `packages/reader/package.json` 里。

## 改了什么

没列出来的文件和原来一字不差，要跟上游更新时直接换掉就行。

| 文件 | 改动 |
|---|---|
| `markers.js` | 书签做成一条红纸，比原来的小旗宽一点、长一点；书签存在哪由阅读页管；书架上的那套没搬 |
| `flags.js` | 从 `reader.js`（没搬）里摘出来的几个方法：书签跟着它那一页走；`single` 时翻过去的几页，书签立在书后面 |
| `openbook.js` | 多导出 `tableLines`、`tableAt`，给合上时的桌面用（`shut-table.ts`）；`single` 时只画右半边的书壳和书页，封面合到一半才出来 |
| `turning.js`、`gestures.js` | `single`（一次看一页）时：没有左边那张，翻过书脊的淡掉，最后一页留在眼前；点正文不翻页 |
| `bookmats.js`、`leaf.js` | 加了 `fade`：翻过书脊的那张还看得见多少 |
| `reader-fit.js` | 书架没搬，`SHELF_Z` 写在本文件里；上下和两边让出的地方改由外面给（`app.room`） |
| `papermaps.js`、`bookmats.js`、`binding.js` | 贴图改从 `assets.js` 取 |
| `bookmats.js`、`leaf.js` | 加了 `lidFront`、`lidBack`：贴在书页上的便签盖住底下的字（原来画在纸上的都是叠在字上的墨） |
| `bookmats.js`、`leaf.js`、`paper.js` | 加了 `shineK`、`groundFront`、`groundBack`：铜版纸上图有光泽、字没有，窗光和台灯在翻页时从图上扫过，摊平后只剩一点（原来台灯在书页上没有高光，图和字反光一样多）；别的纸不走这一段 |
| `spots.js` | 从 `words.js`（没搬）里摘出来的两个方法，原样：书页上的一处和屏幕上的一点互相换算 |
| `press.js` | 原样：书页上的字画成油墨印出来的样子，按哪种纸印由 `book-stage.ts` 给 |
| `stamping.js` | 只留封面，书脊没搬；五张封面拆到上一层 `covers/`，书名按封面留的框排；中文能换行、竖排、用宋体；化学式、缩写不变成大写 |
| `fonts.js` | 新加的：封面用的 Folio Serif，合上书才下载。字体出自 GFS Didot（OFL），许可在 `assets/fonts/` |
| `lights.js` | 原样：晴窗、雨窗、炉火、蜡烛、油灯怎么亮、怎么晃（台灯用我们自己的） |
| `beams.js`、`lampshow.js` | 图从 `assets.js` 取；`lampshow.js` 只留从书桌上方看的那一面，油灯玻璃罩的上沿在原图里缺一截，补画了（`oil-table.webp`） |
| `assets.js` | 新加的：贴图由打包器带进「书本」那一块，只在打开书本时下载；米白以外的纸选了才下载（`papermaps.js` 多一个 `await`） |

没搬的：书架、书脊上的字、蜡烛计时、放大镜。灯照在书上的光（`booklight.js`）搬了，台灯是我们自己的，别的光由上一层 `room-lights.ts` 安排（照 `lighting.js`（没搬）的规矩和算法）。
接到阅读页上的代码是我们自己写的，在上一层：
`book-stage.ts`（渲染循环、画 PDF 页）、`use-reader-book.ts`（开关、页码对接）、`ReaderBookView.tsx`（画布和输入）、
`one-page.ts`（一次看一页：换掉 Folio 按左右两半算的那几个方法）、`book-keys.ts`（书管的键）、
`page-edge.ts`（指着书侧面是第几页）、`shut-table.ts`（合上时的桌面）、
`covers/`（100 张封面）、`cover-title.ts`（书名怎么收拾、怎么断行）、`room-lights.ts`（窗光、炉火、蜡烛、油灯）、
`leaf-over-desk.ts`（翻着的纸从桌上的东西上面过去）、
`desk.ts` 和 `desk-things.ts`（书桌上的笔筒、橡皮、台灯，模型是自己做的；
`assets/tools.webp` 是从这套模型画出来的小图）。
