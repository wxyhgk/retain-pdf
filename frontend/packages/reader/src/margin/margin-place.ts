// 页边旁注的几何（纯函数）：书页外面有多宽、写在哪边、几条挤在一起时怎么错开。
import { READER_PDF_PANE_CLASS } from "../pdf/reader-dom-contract.js";

/** wide：一条条能展开着写；slim：只放得下号码；none：号码退到书页里面的右边；
 * split：手机，号码也在书页里面，点开书页从那一行裂开，写在缝里（PageSplit）。 */
export type MarginRoom = "wide" | "slim" | "none" | "split";
export type MarginSpace = { room: MarginRoom; side: "left" | "right"; /** 旁注这一列多宽（像素）。 */ width: number };

/** 号码离书页多远加上自己多宽；展开着写至少要多宽、最多用多宽。 */
const SLIM_FROM = 34;
const WIDE_FROM = 222;
const WIDEST = 372;
/** 离书页区的边留这么多，让开右缘竖条（side-rail.css：离边 12、宽 36）；只放号码时留一点就够，竖条自己会收起来（use-rail-room.ts）。 */
const EDGE = 60;
const SLIM_EDGE = 10;
/** 书页区窄到这样算手机（和 hud.css 的 reader-stage 一条线）。 */
const PHONE = 600;

/** 就写在书页旁边或者缝里，不用另外弹一张卡、开一个窗。 */
export const inPlace = (room: MarginRoom): boolean => room === "wide" || room === "split";

export function marginSpace(blank: number, side: "left" | "right" = "right"): MarginSpace {
  const width = Math.min(WIDEST, Math.floor(blank) - EDGE);
  if (width >= WIDE_FROM) return { room: "wide", side, width };
  // 退回书页里面的号码都靠右边，双页的左页也是。
  return Math.floor(blank) - SLIM_EDGE >= SLIM_FROM ? { room: "slim", side, width: 0 } : { room: "none", side: "right", width: 0 };
}

/** 量这一页外面空着多宽。双页时左边那页写在左边，右边那页写在右边，和书一样都在外侧。 */
export function measureMargin(slot: Element | null | undefined): MarginSpace {
  const pane = slot?.closest(`.${READER_PDF_PANE_CLASS}`);
  if (!slot || !pane) return marginSpace(0);
  const stage = slot.closest(".reader-stage");
  if (stage && stage.clientWidth > 0 && stage.clientWidth <= PHONE && !slot.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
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

/**
 * 书页从 `at` 裂开（手机）：到开着的那条（第 `open` 个）为止的号码留在缝上面，挤到断口的往上让，不叠在一起；
 * 后面的从缝下面接着排，跟着那半页一起往下 `gap`。
 */
export function placeAroundSplit(boxes: readonly MarginBox[], { at, gap, open }: { at: number; gap: number; open: number }): Map<string, number> {
  const tops = new Map<string, number>();
  // 后面的里头，说的那一行也在缝上面的，一样留在上面。
  const first = boxes.findIndex((box, index) => index > open && box.at + box.height / 2 >= at);
  const cut = first < 0 ? boxes.length : first;
  let limit = at;
  for (const { key, at: want, height } of boxes.slice(0, cut).reverse()) {
    limit = Math.min(want, limit - height);
    tops.set(key, limit);
  }
  let free = at;
  for (const { key, at: want, height } of boxes.slice(cut)) {
    const top = Math.max(want, free);
    tops.set(key, top + gap);
    free = top + height;
  }
  return tops;
}

/** 一页的旁注排到了页底下面：从末一条往上让，别压着下一页的；一页都写不下就从页头起照旧往下排。 */
export function keepOnPage(tops: Map<string, number>, boxes: readonly MarginBox[], page: number): Map<string, number> {
  const total = boxes.reduce((sum, { height }) => sum + height, 0);
  if (total > page) return tops;
  const kept = new Map(tops);
  let floor = page;
  for (let index = boxes.length - 1; index >= 0; index -= 1) {
    const { key, height } = boxes[index]!;
    const top = Math.min(kept.get(key) ?? 0, floor - height);
    kept.set(key, top);
    floor = top;
  }
  return kept;
}

/** 从书页边上牵到号码的细线：这一条没挪过就是一截横线，让开了就先横、再竖、再横。x 是离书页右边的距离。 */
export function wirePath(from: number, to: number, { start, lane, end }: { start: number; lane: number; end: number }): string {
  const [y1, y2] = [Math.round(from) + 0.5, Math.round(to) + 0.5];
  return Math.abs(y1 - y2) < 3 ? `M${start} ${y2}H${end}` : `M${start} ${y1}H${lane}V${y2}H${end}`;
}
