// 出处：在书页上标黄、滚到能看见；题卡摆在它旁边。书页还没画好（离得远的页只是占位）就等一等，等不到标整块。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Question } from "@retainpdf/quiz";

import type { ReaderApi } from "../extensions/types.js";
import { pageSurfaceOf } from "../pdf/page-surface.js";
import { pageSelector, READER_PANE_ATTR } from "../pdf/reader-dom-contract.js";
import { bandsToPageRects, pageBoxOf, rangeBands, type PageBox, type PageRect } from "../pdf/selection-bands.js";
import { revealBy, type Box } from "./card-place.js";
import { spotOf, type QuizSpot } from "./quiz-blocks.js";
import { quoteRange } from "./quote-range.js";

export type QuizMark = { page: number; pane: "source" | "translated"; rects: PageRect[] };

const TRIES = 30;
const WAIT = 120;

export const stageOf = (api: ReaderApi): Element | null => api.shellEl?.closest(".reader-stage") ?? api.shellEl;

/** 书页区里能放东西的地方：让开顶上的返回和页签、底下那条、右边的竖条。 */
export function roomOf(stage: Element): Box {
  const box = stage.getBoundingClientRect();
  const rail = stage.querySelector(".reader-side-rail")?.getBoundingClientRect();
  return { left: box.left + 12, top: box.top + 60, right: rail?.width ? rail.left - 12 : box.right - 12, bottom: box.bottom - 60 };
}

/** 这一处的页槽：「书本」开着时是它平铺的那份，不然是上下滚的书页。还没画出来是 null。 */
function slotOf(api: ReaderApi, spot: Pick<QuizSpot, "page" | "pane">): Element | null {
  const stage = stageOf(api);
  if (stage?.querySelector(":scope > .reader-book")) return stage.querySelector(`.reader-book ${pageSelector(spot.page)}`);
  return api.shellEl?.querySelector(pageSelector(spot.page, spot.pane)) ?? null;
}

const toScreen = (slot: Element, box: PageBox, rect: PageRect): Box | null => {
  const flat = { left: box.left + rect.x * box.width, top: box.top + rect.y * box.height, right: box.left + (rect.x + rect.w) * box.width, bottom: box.top + (rect.y + rect.h) * box.height };
  const surface = pageSurfaceOf(slot);
  return surface ? surface.project(flat) : flat;
};

/** 出处那一页、那一处在屏幕上的位置（摆题卡用）；没在眼前是 null。 */
export function spotOnScreen(api: ReaderApi, spot: QuizSpot | null, rects: readonly PageRect[] = []): { page: Box; source: Box | null } | null {
  const slot = spot && slotOf(api, spot);
  const box = slot && pageBoxOf(slot);
  const page = box && toScreen(slot, box, { x: 0, y: 0, w: 1, h: 1 });
  if (!page) return null;
  const boxes = (rects.length ? rects : spot.box ? [spot.box] : []).flatMap((rect) => toScreen(slot, box, rect) ?? []);
  return {
    page,
    source: boxes.length ? { left: Math.min(...boxes.map((at) => at.left)), top: Math.min(...boxes.map((at) => at.top)), right: Math.max(...boxes.map((at) => at.right)), bottom: Math.max(...boxes.map((at) => at.bottom)) } : null,
  };
}

/** 引文那几行（页宽高的比例）；文字层还没画好是 null，画好了但找不到是空的。 */
function quoteRects(slot: Element, spot: QuizSpot): PageRect[] | null {
  // 照版面画的那页底下还压着原文的文字层，先看上面的。
  const layer = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((name) => slot.querySelector(name)).find((element) => element?.textContent?.trim());
  const box = layer && pageBoxOf(slot);
  if (!box) return null;
  const rectsOf = (range: Range) => bandsToPageRects(rangeBands(range), [box])[0]?.rects ?? [];
  const block = spot.box;
  const range = quoteRange(layer, spot.quote, (found) => {
    const first = rectsOf(found)[0];
    return !block || Boolean(first && first.y + first.h > block.y - 0.01 && first.y < block.y + block.h + 0.01);
  });
  return range ? rectsOf(range) : [];
}

export function useQuizSource(api: ReaderApi) {
  const live = useRef(api);
  live.current = api;
  const [marks, setMarks] = useState<readonly QuizMark[]>([]);
  const turn = useRef(0);

  const clear = useCallback(() => {
    turn.current += 1;
    setMarks((current) => (current.length ? [] : current));
  }, []);

  const show = useCallback(async (question: Question, card: () => Element | null) => {
    turn.current += 1;
    const mine = turn.current;
    const spots = question.sources.map((source) => spotOf(source, live.current));
    const [first] = spots;
    if (!first) return;
    if (!spotOnScreen(live.current, first)) live.current.goToPage(first.page, first.pane, "复习");
    const reveal = (rects: readonly PageRect[]) => {
      const { shellEl } = live.current;
      const stage = stageOf(live.current);
      const at = spotOnScreen(live.current, first, rects)?.source;
      // 「书本」是翻过去的，不用滚。
      if (!shellEl || !stage || !at || stage.querySelector(":scope > .reader-book")) return;
      const by = revealBy({ room: roomOf(stage), source: at, card: card()?.getBoundingClientRect() ?? null });
      // 写滚到哪，不写再滚多少：上一次还在滚着时会加两遍。
      if (by) shellEl.scrollTo?.({ top: shellEl.scrollTop + by, behavior: "smooth" });
    };
    const found: (QuizMark | null)[] = spots.map(() => null);
    for (let attempt = 0; attempt <= TRIES; attempt += 1) {
      const last = attempt === TRIES;
      spots.forEach((spot, index) => {
        if (found[index]) return;
        const slot = slotOf(live.current, spot);
        const rects = spot.quote && slot ? quoteRects(slot, spot) : spot.quote ? null : [];
        if (rects === null && !last) return;
        const drawn = rects?.length ? rects : spot.box ? [spot.box] : [];
        // 「书本」按它自己那一栏画。
        const pane = slot?.closest(".reader-book") ? (slot.getAttribute(READER_PANE_ATTR) as QuizMark["pane"]) : spot.pane;
        found[index] = { page: spot.page, pane, rects: drawn };
        if (index === 0) requestAnimationFrame(() => { if (turn.current === mine) reveal(drawn); });
      });
      setMarks(found.filter((mark): mark is QuizMark => Boolean(mark?.rects.length)));
      if (found.every(Boolean)) return;
      if (attempt === 0) reveal([]);
      await new Promise((resolve) => setTimeout(resolve, WAIT));
      if (turn.current !== mine) return;
    }
  }, []);

  useEffect(() => () => { turn.current += 1; }, []);
  return useMemo(() => ({ marks, show, clear }), [marks, show, clear]);
}
