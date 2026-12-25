// 页边旁注的几何（纯函数）：书页外面有多宽、写在哪边、几条挤在一起时怎么错开。
import { READER_PDF_PANE_CLASS } from "../pdf/reader-dom-contract.js";

/** wide：一条条能展开着写；slim：只放得下号码；none：号码退到书页里面的右边。 */
export type MarginRoom = "wide" | "slim" | "none";
export type MarginSpace = { room: MarginRoom; side: "left" | "right"; /** 旁注这一列多宽（像素）。 */ width: number };

/** 号码离书页多远加上自己多宽；展开着写至少要多宽、最多用多宽。 */
const SLIM_FROM = 34;
const WIDE_FROM = 250;
const WIDEST = 372;
/** 离书页区的边留一点。 */
const EDGE = 10;

export function marginSpace(blank: number, side: "left" | "right" = "right"): MarginSpace {
  const width = Math.min(WIDEST, Math.floor(blank) - EDGE);
  if (width >= WIDE_FROM) return { room: "wide", side, width };
  // 退回书页里面的号码都靠右边，双页的左页也是。
  return width >= SLIM_FROM ? { room: "slim", side, width: 0 } : { room: "none", side: "right", width: 0 };
}

/** 量这一页外面空着多宽。双页时左边那页写在左边，右边那页写在右边，和书一样都在外侧。 */
export function measureMargin(slot: Element | null | undefined): MarginSpace {
  const pane = slot?.closest(`.${READER_PDF_PANE_CLASS}`);
  if (!slot || !pane) return marginSpace(0);
  const page = slot.getBoundingClientRect();
  const area = pane.getBoundingClientRect();
  const spread = slot.closest("[data-reader-spread]");
  const left = Boolean(spread) && page.left + page.width / 2 < area.left + area.width / 2;
  return left ? marginSpace(page.left - area.left, "left") : marginSpace(area.right - page.right);
}

export type MarginBox = { key: string; /** 想放的高度（像素）。 */ at: number; height: number };

/** 从上往下错开，不叠在一起；开着的那条不动，挤到它的让开：上面的往上、下面的往下。返回每条的 top。 */
export function placeMargin(boxes: readonly MarginBox[], openKey: string | null = null): Map<string, number> {
  const tops = new Map<string, number>();
  const down = (list: readonly MarginBox[], from: number) => {
    let free = from;
    for (const { key, at, height } of list) {
      const top = Math.max(at, free);
      tops.set(key, top);
      free = top + height;
    }
    return free;
  };
  const open = boxes.findIndex(({ key }) => key === openKey);
  if (open < 0) {
    down(boxes, 0);
    return tops;
  }
  let limit = boxes[open].at;
  for (const { key, at, height } of boxes.slice(0, open).reverse()) {
    limit = Math.min(at, limit - height);
    tops.set(key, limit);
  }
  // 上面放不下了（顶出了页头）：从页头重新往下排，开着的那条跟着往下让。
  if (limit < 0) down(boxes, 0);
  else down(boxes.slice(open), boxes[open].at);
  return tops;
}
