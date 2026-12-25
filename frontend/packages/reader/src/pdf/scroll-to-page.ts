// 共享滚动壳定位：按「页 + 页内比例」恢复阅读位置。
// 模式切换时必须用切换前锁定的 progress，禁止在恢复过程中重新 measure（会漂到末页）。

import {
  getPageAttr,
  pageSelector,
  type ReaderPaneId,
} from "./reader-dom-contract.js";
import type { PageScrollProgress } from "../shared/types/reader-scroll.js";

export type { PageScrollProgress } from "../shared/types/reader-scroll.js";

/** 视口内「阅读线」相对滚动容器顶的偏移（与 measure/apply / HUD 当前页必须一致）。
 * 跳到某一页时页顶停在这儿：2026-12-25 书页顶上不再浮着东西（四个角上的那一行不盖着书页，书页从它下面开始），56 → 16，和第一页上面留的一样
 * （react-pdf.css 的 --reader-page-top-room 同一个数）。 */
export const READER_SCROLL_FOCUS_PX = 16;

/** Y coordinate of reading focus line in viewport coords */
export function readingFocusY(
  root: HTMLElement,
  readingOffsetPx = READER_SCROLL_FOCUS_PX,
): number {
  return root.getBoundingClientRect().top + readingOffsetPx;
}

/**
 * Pick best page element under focus line from a list of [data-reader-page] elements.
 * Focus rule: last page with size>=8 whose top <= focusY+1 (pages sharing a top — a two-page row — resolve to the first one); else first below / last above.
 */
export function pickPageAtFocus(
  pages: HTMLElement[],
  focusY: number,
): { el: HTMLElement; page: number; fraction: number } | null {
  if (!pages.length) {
    return null;
  }

  let best: HTMLElement | null = null;
  let bestTop = -Infinity;
  for (const el of pages) {
    const rect = el.getBoundingClientRect();
    // 隐藏栏 / 未布局：跳过，避免量到 0 高导致误判末页
    if (rect.height < 8 || rect.width < 8) {
      continue;
    }
    // 同一高度（差 1px 以内）的几页是双页的一行：认先排的那页（左边、页码小），不让后面那页把它顶掉。
    if (rect.top <= focusY + 1 && (best === null || rect.top > bestTop + 1)) {
      best = el;
      bestTop = rect.top;
    }
  }

  if (!best) {
    // 全部在阅读线下方 → 第一页；全部在上方 → 最后一页
    const first = pages.find((el) => {
      const r = el.getBoundingClientRect();
      return r.height >= 8 && r.width >= 8;
    });
    // **一个可见候选都没有就返回 null，不能退到 pages[0]。**
    //
    // 整栏被隐藏时（`.is-hidden { display:none }`，模式切换或从选区问 AI 锁栏
    // 都会这样）每个页槽的 rect 都是 0，上面的循环全被 `height < 8` 跳过，
    // `first` 也是 undefined。退到 pages[0] 就是拿隐藏栏的第 1 页当答案，
    // 再算出 fraction = (focusY - 0) / 1 = 1 —— 一个**看起来合法的假答案**。
    //
    // 而调用方拿它去写阅读锚点和 URL：HUD 恒显示 1/N，localStorage 里 300 页
    // 处的位置被改写成第 1 页，刷新就回到开头。两个调用方都正确处理 null
    // （useCurrentPage 保持原值、measurePageScrollProgress 返回 null），所以
    // 这里该说「我不知道」。
    best = first ?? null;
    if (best) {
      const lastVisible = [...pages].reverse().find((el) => {
        const r = el.getBoundingClientRect();
        return r.height >= 8 && r.width >= 8;
      });
      if (lastVisible) {
        const lastRect = lastVisible.getBoundingClientRect();
        if (lastRect.bottom < focusY) {
          best = lastVisible;
        }
      }
    }
  }

  if (!best) {
    return null;
  }

  const page = getPageAttr(best);
  if (!Number.isFinite(page) || page < 1) {
    return null;
  }

  const rect = best.getBoundingClientRect();
  const height = rect.height > 0 ? rect.height : 1;
  const fraction = Math.min(1, Math.max(0, (focusY - rect.top) / height));
  return { el: best, page, fraction };
}

export function measurePageScrollProgress(
  root: HTMLElement | null | undefined,
  pane?: ReaderPaneId | null,
  readingOffsetPx = READER_SCROLL_FOCUS_PX,
): PageScrollProgress | null {
  if (!root) {
    return null;
  }
  const selector = pageSelector(undefined, pane);
  const pages = Array.from(root.querySelectorAll<HTMLElement>(selector));
  if (!pages.length) {
    return null;
  }
  const rootRect = root.getBoundingClientRect();
  if (rootRect.height <= 0) {
    return null;
  }
  const focusY = readingFocusY(root, readingOffsetPx);
  const picked = pickPageAtFocus(pages, focusY);
  if (!picked) {
    return null;
  }
  return { page: picked.page, fraction: picked.fraction };
}

export function applyPageScrollProgress(
  root: HTMLElement | null | undefined,
  progress: PageScrollProgress,
  behavior: ScrollBehavior = "auto",
  pane?: ReaderPaneId | null,
  readingOffsetPx = READER_SCROLL_FOCUS_PX,
): boolean {
  if (!root || !progress) {
    return false;
  }
  const page = Math.max(1, Math.floor(Number(progress.page) || 1));
  const fraction = Math.min(1, Math.max(0, Number(progress.fraction) || 0));
  let el: HTMLElement | null = null;
  if (pane) {
    el = root.querySelector<HTMLElement>(pageSelector(page, pane));
  }
  if (!el) {
    el = root.querySelector<HTMLElement>(pageSelector(page));
  }
  if (!el) {
    return false;
  }
  const rootRect = root.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  // 页尚未布局：失败，等下一轮
  if (rootRect.height <= 0 || (elRect.height < 8 && el.offsetHeight < 8)) {
    return false;
  }
  const pageHeight = elRect.height > 0 ? elRect.height : el.offsetHeight;
  const elTop = root.scrollTop + (elRect.top - rootRect.top);
  const nextTop = Math.max(0, elTop + fraction * pageHeight - readingOffsetPx);
  if (behavior === "auto") {
    // 已经在那儿就不写：WebKit 每写一次 scrollTop 都同步把整棵合成层重算一遍（computeCompositingRequirements），
    // 钉页时每帧都放一次，写同一个值也照算，主线程一直满着。
    if (Math.abs(root.scrollTop - nextTop) >= 1) root.scrollTop = nextTop;
  } else {
    root.scrollTo({ top: nextTop, behavior });
  }
  return true;
}

export function scrollShellToPage(
  root: HTMLElement | null | undefined,
  pageNumber: number,
  behavior: ScrollBehavior = "smooth",
  pane?: ReaderPaneId | null,
): boolean {
  return applyPageScrollProgress(
    root,
    { page: pageNumber, fraction: 0 },
    behavior,
    pane,
  );
}

/**
 * 用锁定的 progress 恢复位置。
 * 布局未稳时重试；同一 progress 反复 apply 是幂等的（不会越滚越远）。
 */
export function alignShellToProgress(
  getRoot: () => HTMLElement | null | undefined,
  progress: PageScrollProgress,
  options?: {
    behavior?: ScrollBehavior;
    pane?: ReaderPaneId | null;
    delaysMs?: number[];
    onDone?: () => void;
  },
): () => void {
  const behavior = options?.behavior ?? "auto";
  // 少而稳：等栏宽/页高落稳后再钉几次同一锚点
  const delays = options?.delaysMs ?? [0, 32, 120, 280];
  let cancelled = false;
  let done = false;
  const timers: ReturnType<typeof setTimeout>[] = [];

  const run = () => {
    if (cancelled) return;
    const ok = applyPageScrollProgress(
      getRoot(),
      progress,
      behavior,
      options?.pane,
    );
    if (ok && !done) {
      done = true;
      options?.onDone?.();
    }
  };

  for (const ms of delays) {
    if (ms <= 0) {
      requestAnimationFrame(() => {
        requestAnimationFrame(run);
      });
    } else {
      timers.push(setTimeout(run, ms));
    }
  }

  return () => {
    cancelled = true;
    for (const t of timers) {
      clearTimeout(t);
    }
  };
}

export function alignShellToPage(
  getRoot: () => HTMLElement | null | undefined,
  pageNumber: number,
  options?: {
    behavior?: ScrollBehavior;
    pane?: ReaderPaneId | null;
    delaysMs?: number[];
    onDone?: () => void;
  },
): () => void {
  return alignShellToProgress(
    getRoot,
    { page: pageNumber, fraction: 0 },
    options,
  );
}

export function clampPageNumber(page: number, numPages: number): number {
  if (!Number.isFinite(page)) {
    return 1;
  }
  const target = Math.max(1, Math.floor(page));
  // 总页未知时不要钳到 1（AI 引用跳转会因此全落第 1 页）
  if (!Number.isFinite(numPages) || numPages <= 0) {
    return target;
  }
  return Math.min(numPages, target);
}

export function cloneProgress(p: PageScrollProgress): PageScrollProgress {
  return {
    page: Math.max(1, Math.floor(Number(p.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(p.fraction) || 0)),
  };
}
