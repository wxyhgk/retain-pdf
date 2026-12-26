import { useEffect, useState } from "react";
import { Button } from "@retainpdf/ui";
import {
  projectReaderRegion,
  readerRegionCopyText,
  readerRegionKindForRegion,
  type ReaderRegionHighlight,
  type ReaderRegionRect,
} from "../shared/data/reader-regions.js";
import { canEditReaderKind } from "../shared/data/block-edit.js";
import type { HoverWordsPlace } from "./hover-words-placement.js";
import { announceReaderCopy } from "../shared/state/reader-copies.js";

export type ReaderTextHoverTarget = {
  itemId: string;
  highlight: ReaderRegionHighlight;
  rect: ReaderRegionRect;
};

const HOVER_KINDS = new Set(["text", "formula", "table", "figure"]);

export function projectReaderTextHoverTargets(
  regions: readonly ReaderRegionHighlight[],
  width: number,
  height: number,
): ReaderTextHoverTarget[] {
  return regions.flatMap((highlight) => {
    // 正文、行间公式、表格、图片。
    if (!HOVER_KINDS.has(readerRegionKindForRegion(highlight.region))) return [];
    const rect = projectReaderRegion(highlight, width, height);
    return rect ? [{ itemId: highlight.itemId, highlight, rect }] : [];
  });
}

export function hitTestReaderTextHoverTarget(
  targets: readonly ReaderTextHoverTarget[],
  x: number,
  y: number,
): ReaderTextHoverTarget | null {
  let best: ReaderTextHoverTarget | null = null;
  let bestArea = Number.POSITIVE_INFINITY;
  for (const target of targets) {
    const { rect } = target;
    if (x < rect.left || x > rect.left + rect.width || y < rect.top || y > rect.top + rect.height) {
      continue;
    }
    const area = rect.width * rect.height;
    if (area < bestArea) {
      best = target;
      bestArea = area;
    }
  }
  return best;
}

/**
 * 写剪贴板。`navigator.clipboard` 在非安全上下文（局域网 IP 打开的 http 页面）里不存在，
 * 退回 execCommand("copy")；两条都失败返回 false，不假装成功。
 */
export async function copyReaderText(text: string): Promise<boolean> {
  const value = `${text || ""}`;
  if (!value.trim()) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // 落到下面的兜底
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * 白边里要不要写翻译编号（和翻译调试、日志里的 item_id 同一个）：读者用不上，默认不显示；排查翻译问题时在阅读页地址后
 * 加 `?debug=1`（或 `&debug=1`）就出来，点一下复制。2026-11-12 以前每个读者都看得到。
 */
export function readerShowsItemIds(search: string = typeof window === "undefined" ? "" : window.location.search): boolean {
  try {
    const value = new URLSearchParams(search).get("debug");
    return value === "1" || value === "true";
  } catch {
    return false;
  }
}
/** 白边里的那几个小字（停在上面、按上去不算离开这一段）。 */
export const READER_TEXT_HOVER_WORDS_CLASS = "reader-text-hover-words";

export type HoverWord = "id" | "source" | "edit" | "copy" | "zoom";

/**
 * 停在一段上写哪几个词。鼠标：只看译文时「原文」（就地换成原文，SourceBlocks.tsx），译文的正文、公式「改」，
 * 图、公式、表格「放大」；复制、放大一段字在右键菜单里（block-menu-items.ts）。手指没有右键：都写。
 */
export function hoverWords(target: ReaderTextHoverTarget | null, { pane, touch, canSource = false, canEdit, canZoom, showId = false }: {
  pane: "source" | "translated";
  /** 手指点出来的。 */
  touch: boolean;
  /** 能就地换成原文。 */
  canSource?: boolean;
  canEdit: boolean;
  canZoom: boolean;
  showId?: boolean;
}): HoverWord[] {
  if (!target) return [];
  const { region } = target.highlight;
  const kind = readerRegionKindForRegion(region);
  const words: HoverWord[] = showId ? ["id"] : [];
  if (canSource) words.push("source");
  if (canEdit && pane === "translated" && canEditReaderKind(kind)) words.push("edit");
  if (touch && readerRegionCopyText(region, pane)) words.push("copy");
  if (canZoom && (touch || kind !== "text")) words.push("zoom");
  return words;
}

/**
 * 停在内容块上（2026-12-26 用户同意去掉灰框和三颗圆钮）：停住约半秒，左边白边里淡淡写出「改」「放大」；
 * 只是路过什么都不出（出来的早晚在 CSS 里，react-pdf.css）。对照时左右两栏的同一段各有一条细线，看得出哪段对哪段
 * （悬停的 itemId 由 ReaderCompareGrid 共享）。双击 / 三击留给浏览器选词选段。
 */
export function ReaderTextHoverLayer({ target, pane = "source", words, rect, place, touch = false, revisedCount = 0, sourceShown = false, onSource, onEdit, onZoom }: {
  target: ReaderTextHoverTarget | null;
  pane?: "source" | "translated";
  words: readonly HoverWord[];
  /** 这一段贴着字的范围（不给就是原块）。 */
  rect?: ReaderRegionRect | null;
  place?: HoverWordsPlace | null;
  touch?: boolean;
  /** 这一块改过几次（精修、手改、助手改），写在「改」的提示里。 */
  revisedCount?: number;
  /** 这一段正换成原文看着。 */
  sourceShown?: boolean;
  onSource?: (itemId: string) => void;
  onEdit?: (itemId: string) => void;
  onZoom?: (itemId: string) => void;
}) {
  const [copied, setCopied] = useState<HoverWord | null>(null);
  const itemId = target?.itemId || "";
  // 换了块，「已复制」跟着消，上一块的定时器也一起清掉。
  useEffect(() => setCopied(null), [itemId]);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(null), 1200);
    return () => window.clearTimeout(timer);
  }, [copied]);
  if (!target) return null;
  const { region, box } = target.highlight;
  const kind = readerRegionKindForRegion(region);
  const frame = rect || target.rect;
  const copy = async (word: HoverWord, value: string) => {
    if (!await copyReaderText(value)) return;
    if (word === "copy") announceReaderCopy({ text: value, page: box.page, pane });
    setCopied(word);
  };
  const say: Record<HoverWord, { text: string; label: string; act: () => void }> = {
    id: { text: itemId, label: `复制翻译编号 ${itemId}`, act: () => { void copy("id", itemId); } },
    source: { text: sourceShown ? "译文" : "原文", label: sourceShown ? "换回译文" : "这一段换成原文看", act: () => onSource?.(itemId) },
    edit: { text: "改", label: revisedCount > 0 ? `改这段译文（E；改过 ${revisedCount} 次）` : "改这段译文（E）", act: () => onEdit?.(itemId) },
    copy: { text: "复制", label: kind === "formula" ? "复制 LaTeX" : pane === "translated" ? "复制这段译文" : "复制这段原文", act: () => { void copy("copy", readerRegionCopyText(region, pane)); } },
    zoom: { text: "放大", label: kind === "figure" ? "放大看（也可以双击图片）" : "放大看这一块", act: () => onZoom?.(itemId) },
  };
  return (
    <div className="reader-text-hover-layer" data-reader-text-hover-id={itemId} data-reader-text-hover-kind={kind}>
      <span className="reader-text-hover-line" style={{ left: frame.left, top: frame.top, height: frame.height }} aria-hidden />
      {words.length && place ? (
        <div className={READER_TEXT_HOVER_WORDS_CLASS} data-side={place.side} data-touch={touch || undefined} style={{ left: place.left, top: place.top }}>
          {words.map((word) => (
            <Button
              key={word}
              className="reader-text-hover-word"
              data-word={word}
              aria-label={copied === word ? "已复制" : say[word].label}
              title={say[word].label}
              // 不让这次点击冒到页面上（触屏下会被当成「点了另一块」）。
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                say[word].act();
              }}
            >
              {copied === word ? "✓" : say[word].text}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
