// 正在问的是哪几行：选着的字、截的那一块垫一层淡灰，整段在左边立一条细线（2026-12-26）。问的时候浏览器的选区已经没了，不垫就看不出问的是哪儿。
import type { ReactElement } from "react";

import type { LiveAsk } from "./use-ask-place.js";

export function AskSpot({ live, page, pane, width, height }: { live: LiveAsk; page: number; pane: string; width: number; height: number }): ReactElement | null {
  if (live.anchor.page !== page || live.anchor.pane !== pane || !live.rects.length) return null;
  const { selection, itemId } = live.anchor;
  const block = !selection && itemId ? "" : undefined;
  return (
    <div className="reader-ask-spot" aria-hidden>
      {live.rects.map((rect, index) => <span key={index} data-block={block} style={{ left: rect.x * width, top: rect.y * height, width: rect.w * width, height: rect.h * height }} />)}
    </div>
  );
}
