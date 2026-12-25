// 尺寸档。用法：<CopyIcon {...ITEM_ICON} aria-hidden />。
/** 顶栏、底栏、右缘竖条、停靠栏和左栏的头。 */
export const BAR_ICON = { size: 16, strokeWidth: 1.75 } as const;
/** 菜单、选区浮条、列表里的一条、书页上的小按钮。 */
export const ITEM_ICON = { size: 14, strokeWidth: 1.75 } as const;
/** 挤在一行小字里的。 */
export const SMALL_ICON = { size: 12, strokeWidth: 1.75 } as const;
/** 只给 ▾ ▸。 */
export const CARET_ICON = { size: 12, strokeWidth: 1.75 } as const;
/** 空封面、空合集这种大的：线宽跟着放大会显粗，单独收细，画出来和 16 的差不多粗。 */
export const COVER_ICON = { size: 34, strokeWidth: 1.25 } as const;
