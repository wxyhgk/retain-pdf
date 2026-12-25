# 界面设计规矩

给写界面的人和 agent 看。数值的真值在 `packages/ui/styles/scale.css` 和 `packages/ui/styles/themes/`，这里说怎么用。
为什么这么定、分几批收拢，见[方案](../docs/ops/planning/frontend-engineering/20261225-全面收拢设计规矩.md)。

## 数值

| 项 | 只用这些 |
|---|---|
| 字号 | `--ui-text-2xs` 10、`xs` 11、`sm` 12、`md` 13、`base` 14、`lg` 16、`xl` 20 |
| 圆角 | `--ui-radius-sm` 6、`md` 10、`lg` 14、`pill` 999 |
| 阴影 | `--ui-shadow-sm`（角标、分段这类贴着纸的）、`md`（书卡、小按钮）、`lg`（悬停的书卡、底栏、弹出面板） |
| 间距 | 1、2、4、6、8、10、12、16、20、24、32、40、48、64 px |
| 过渡 | `--ui-motion-fast` 120ms（按下、变色）、`base` 160ms（悬停、展开）、`slow` 220ms（位移、进度条） |
| 颜色 | 皮肤变量（`--ink`、`--paper`、`--surface`……）或由它们 `color-mix` 出来的，不写 `#hex`、`rgb()` |

变量带后备值写：`var(--ui-text-sm, 12px)`。旧代码里还有刻度外的数，改到那一处时顺手收进来。

## 组件和图标

- 按钮、输入框、下拉、勾选、分段选择用 `@retainpdf/ui`，不手写，不新造 `*-btn`、`*-button` 类名。
- 弹窗、菜单的键盘和焦点交给 Radix，不自己处理 Esc。
- 图标都用 `@retainpdf/icons`：一个用途一个图形，线宽 1.75；不引 lucide，不手写 `<svg>`。

## 每个界面都要有

- 载入、空、出错三种样子；出错写明原因和下一步。
- 悬停、键盘焦点（`:focus-visible`）、按下、禁用。禁用的变灰并写明原因，不藏起来。
- 悬停不许让旁边的东西挪位置。
- 长文字截断，悬停能看全。
- 6 套皮肤都看过，夜间皮肤单独看一眼。

## 克制

- 大面积只用黑、白、灰，强调色只给一处。
- 同一个动作只放一个入口；不加多余的提示和二次确认。
- 动画只动 `transform` 和 `opacity`，优先当场响应。

## 查

- `tests/architecture/ui-primitives-ratchet.test.mjs`：写死的字号、圆角、时长、阴影、刻度外的间距、手写控件，只减不增。
- `npm run visual:check -- --base main`：6 套皮肤 × 10 个页面和 `main` 逐像素比。没打算改样子时应当全部一样。
