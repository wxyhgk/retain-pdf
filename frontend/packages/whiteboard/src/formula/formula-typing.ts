// 打公式时按键怎么办（只算「改哪儿、光标去哪」，不碰界面，好测）。整个框里就是一条公式，不带 `$`：
// `{` 自带 `}`、`}` 跳过已有的、空 `{}` 里退格两个一起删、Tab 跳进下一个 `{}`，没有就跳出这一层。
// 这几样用的是 latex-assist（搬自 notes-studio）。

import { nextSlot, type LatexEdit } from "../math/latex-assist.js";

export function applyTextEdit(text: string, edit: LatexEdit): string {
  return text.slice(0, edit.from) + edit.insert + text.slice(edit.to);
}

/** 贴进来的公式常带着外面的 `$$…$$`、`\[…\]`：去掉，只留里面的。没配对的（打到一半）不动。 */
export function bareTex(text: string): string {
  const tex = text.trim();
  for (const [open, close] of [["$$", "$$"], ["\\[", "\\]"], ["\\(", "\\)"], ["$", "$"]] as const) {
    if (tex.length > open.length + close.length && tex.startsWith(open) && tex.endsWith(close)) return tex.slice(open.length, -close.length).trim();
  }
  return tex;
}

/** 光标所在的那一层 `{…}` 的收尾 `}` 在哪（不在任何 `{}` 里返回 null）。 */
function enclosingClose(tex: string, caret: number): number | null {
  let depth = 0;
  for (let index = caret; index < tex.length; index += 1) {
    if (tex[index] === "\\") index += 1;
    else if (tex[index] === "{") depth += 1;
    else if (tex[index] === "}") {
      if (depth === 0) return index;
      depth -= 1;
    }
  }
  return null;
}

/** 按 Tab：跳进后面下一个 `{}`；没有空了就跳出光标所在的这一层 `{}`；都没有是 null（照常离开输入框）。 */
export function planTab(tex: string, caret: number): LatexEdit | null {
  const slot = nextSlot(tex, caret);
  const close = enclosingClose(tex, caret);
  const target = slot ?? (close === null ? null : close + 1);
  return target === null ? null : { from: caret, to: caret, insert: "", caret: target };
}
