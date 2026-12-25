# @retainpdf/icons

整个网页（书架、书详情、设置、阅读页、提问窗、白板）用的图标，都在这一个包里：按用途起名，图形是 [lucide](https://lucide.dev) 的细线图标，不带样式。

```tsx
import { CompareIcon, BAR_ICON } from "@retainpdf/icons";

<CompareIcon {...BAR_ICON} aria-hidden />
```

颜色跟着文字走（`currentColor`），深色主题不用另画。

2026-12-25 试过照 logo 自己画一套（带折角的框、一块实心墨），用户看了还是要回十二月初的细线图标；包和名字留着，只换了图形。

## 约定

- 按用途起名（`CompareIcon` 是对照，不叫「两栏」）；一个用途一个图形，除了箭头，同一个图形不给两个用途。
- 要新图标、要换图形都在 `src/icons.tsx` 里改，别的地方不从 `lucide-react` 直接引，也不手写 `<svg>`。
- 尺寸和线宽用包里的几档（`src/sizes.ts`），不在调用处写数字：

  | 档 | 大小 | 用在 |
  |---|---|---|
  | `BAR_ICON` | 16 | 顶栏、底栏、右缘竖条、停靠栏和左栏的头 |
  | `ITEM_ICON` | 14 | 菜单、选区浮条、列表里的一条、书页上的小按钮 |
  | `SMALL_ICON` | 12 | 挤在一行小字里的 |
  | `CARET_ICON` | 12 | 只给 ▾ ▸（`CaretIcon`、`CaretRightIcon`） |
  | `COVER_ICON` | 34 | 空封面、空文件夹这种大的；线宽 1.25，放大了才不显粗 |

- 线宽一律 1.75（`COVER_ICON` 除外），样式表里不改 `stroke-width`；填色圆点里 10–14px 的小勾例外，细了看不清。「加过了」是同一个图形涂实（`BookmarkedIcon`）；开着关着的靠按钮自己的底色分（深色文档）。
- 改完 `npm run build --workspace @retainpdf/icons`；`dist/` 要提交。
