# @retainpdf/icons

RetainPDF 自己的图标，都在这一个包里。照 logo（`resources/brand/RetainPDF-logo.svg`）的画法画，只依赖 react，不带样式。

```tsx
import { CompareIcon, BAR_ICON } from "@retainpdf/icons";

<CompareIcon {...BAR_ICON} aria-hidden />
```

颜色跟着文字走（`currentColor`），深色主题不用另画。

## 画法

- 24×24 的格子，四周留 2 左右的空。
- 框：线宽 1.6，外圆角 3，线端切平，不用圆头。
- 每个图标尽量有一块实心墨，和框之间留 1.2 左右的白——就是 logo 右上那个分开的折角。
- 中间的主角粗一点（2 左右）；文字用长短两道 1.6 的横线。
- 一张纸 = 带折角的框，换里面的主角：原文 `A`、译文 `文`、Markdown `M`。
- 只有一个动作的（叉、勾、加减、箭头）用 2 粗的线，拐角是尖的。
- 小尺寸看着糊，就去掉细节，不要把线画细。

## 约定

- 按用途起名（`CompareIcon` 是对照，不叫「两栏」）；一个用途一个图形，同一个图形不给两个用途。
- 要新图标先在这里加，别的地方不从 `lucide-react` 直接引，也不手写 `<svg>`。
- 尺寸用包里的几档（`src/sizes.ts`），不在调用处写数字：

  | 档 | 大小 | 用在 |
  |---|---|---|
  | `BAR_ICON` | 18 | 顶栏、底栏、右缘竖条、停靠栏和左栏的头 |
  | `ITEM_ICON` | 16 | 菜单、选区浮条、列表里的一条、书页上的小按钮 |
  | `SMALL_ICON` | 14 | 挤在一行小字里的 |
  | `CARET_ICON` | 12 | 只给 ▾ ▸（`CaretIcon`、`CaretRightIcon`） |

- 线宽画死在图形里，传 `strokeWidth` 不起作用。开和关要分得开的画两个：`BookmarkIcon` / `BookmarkedIcon`、`PinIcon` / `PinnedIcon`、`DocDarkIcon` / `DocDarkOnIcon`，空的是没有、全实心是有。
- 画图用 `src/create-icon.tsx` 的 `frame`（框）、`bold`（主角）、`line`（别的线）、`solid`（实心，里面套的形状是挖空）。
- 改完 `npm run build --workspace @retainpdf/icons`；`dist/` 要提交。
