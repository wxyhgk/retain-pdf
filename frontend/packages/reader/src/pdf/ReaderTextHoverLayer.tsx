import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { CloseIcon, CopyIcon, DoneIcon, EditIcon, EnlargeIcon, ITEM_ICON } from "@retainpdf/icons";
import {
  projectReaderRegion,
  readerRegionCopyText,
  readerRegionKindForRegion,
  type ReaderRegionHighlight,
  type ReaderRegionRect,
} from "../shared/data/reader-regions.js";
import { canEditReaderKind } from "../shared/data/block-edit.js";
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
    // 正文、行间公式、表格能悬停复制、放大；图片只能放大（没有可复制的文字）。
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

export const READER_TEXT_HOVER_COPY_CLASS = "reader-text-hover-copy";
export const READER_TEXT_HOVER_EDIT_CLASS = "reader-text-hover-edit";
export const READER_TEXT_HOVER_ZOOM_CLASS = "reader-text-hover-zoom";
export const READER_TEXT_HOVER_ID_CLASS = "reader-text-hover-id";

/**
 * 框上要不要显示翻译编号（和翻译调试、日志里的 item_id 同一个）：读者用不上，默认不显示；排查翻译问题时在阅读页地址后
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
export const READER_TEXT_HOVER_TOOLS_CLASS = "reader-text-hover-tools";

type CopyState = "idle" | "copied" | "failed";

/** 工具条上的小按钮（编号、复制）：按下不冒到页面上（触屏下会被当成「点了另一块」）。 */
function HoverToolButton({
  className,
  state,
  label,
  title,
  onClick,
  children,
}: {
  className: string;
  state: CopyState;
  label: string;
  title?: string;
  onClick: (event: ReactMouseEvent<HTMLButtonElement>) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      data-copy-state={state}
      aria-label={label}
      title={title}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/**
 * 工具条放哪（hover-presentation 的 placeHoverTools 选）：框外右边 / 左边的页边（竖排）、框外上方（outside）、
 * 框外下方（below）、框里最后一行的右边（tail，段尾空着的地方）；inside（框里右上角）只在没量位置时用。
 */
export type HoverToolsPlacement = "side-right" | "side-left" | "inside" | "outside" | "below" | "tail";

/** 工具条（编号 + 复制）大约占的尺寸：放进框内放不下时才挪到框外上方。 */
export const HOVER_TOOLS_HEIGHT = 26;
export const HOVER_TOOLS_WIDTH = 220;

/**
 * 工具条放哪：一般的块放在框内右上角 —— 它就在块的命中范围里，鼠标走过去不会换块，
 * 也不盖住上一块。框太矮或太窄（行间公式常常只有一行高）放不下时才挪到框外上方。
 */
export function hoverToolsOutside(rect: ReaderRegionRect, toolsWidth = HOVER_TOOLS_WIDTH): boolean {
  return rect.height < HOVER_TOOLS_HEIGHT * 2 || rect.width < toolsWidth;
}

/** 「复制」的图标：复制好了变勾、失败变叉。 */
function CopyStateIcon({ state }: { state: CopyState }) {
  const Icon = state === "copied" ? DoneIcon : state === "failed" ? CloseIcon : CopyIcon;
  return <Icon {...ITEM_ICON} aria-hidden />;
}

/**
 * 悬停内容块：淡色的框 + 「改」「复制」两个图标按钮（2026-11-20 起只画图标，名字在悬停提示和读屏里；
 * 行间公式的复制是「复制 LaTeX」）。地址带 ?debug=1 时前面多一个翻译编号。
 * 框和工具条位置由页面量好传进来（frameRect 贴着字、placement 放页边，见 hover-presentation）；不传就照原块、按旧规则放。
 * 2026-11-20 以前是红色虚线框、工具条压在框里第一行字上。
 *
 * 对照阅读时左右两栏一起画（悬停的 itemId 由 ReaderCompareGrid 共享），左栏复制原文、
 * 右栏复制译文 —— 这是 4.1.x 旧引擎里最常用的那个交互，React 引擎替换时丢了。
 * 只有这一种块级交互：双击 / 三击留给浏览器选词选段（以前双击会整块复制，把选词弄坏了）。
 */
export function ReaderTextHoverLayer({
  target,
  pane = "source",
  revisedCount = 0,
  onEdit,
  onZoom,
  frameRect,
  placement,
  tailTop = 0,
}: {
  target: ReaderTextHoverTarget | null;
  /** 框画多大：贴着字的范围（不给就是原块）。 */
  frameRect?: ReaderRegionRect | null;
  /** 工具条放哪（不给按框的大小选框里 / 框外上方）。 */
  placement?: HoverToolsPlacement;
  /** placement 是 tail 时，工具条离框顶多高（对齐最后一行）。 */
  tailTop?: number;
  pane?: "source" | "translated";
  /** 这一块改过几次（精修、手改、助手改）；写在译文栏「改」的提示里。 */
  revisedCount?: number;
  /** 译文栏的「改」：打开侧栏「改译文」改这一块。不给就不画。 */
  onEdit?: (itemId: string) => void;
  /** 「放大」：盖在书上的大框里高分辨率看这一块（ReaderZoomViewer）。不给就不画。 */
  onZoom?: (itemId: string) => void;
}) {
  const [state, setState] = useState<CopyState>("idle");
  const [idState, setIdState] = useState<CopyState>("idle");
  // 地址不会在阅读页里变，算一次。
  const [showItemId] = useState(() => readerShowsItemIds());
  const timersRef = useRef<number[]>([]);
  const itemId = target?.itemId || "";
  // 换了块，「已复制」必须跟着消 —— 否则它在说另一段的话；上一块的定时器也一起清掉，
  // 不然在 A 上复制、1.2 秒内换到 B 再复制，B 的「已复制」会被 A 的旧定时器提前收掉。
  useEffect(() => {
    setState("idle");
    setIdState("idle");
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
  }, [itemId]);
  if (!target) return null;
  const text = readerRegionCopyText(target.highlight.region, pane);
  const kind = readerRegionKindForRegion(target.highlight.region);
  const { page } = target.highlight.box;
  const copyWith = (value: string, set: (next: CopyState) => void, remember = false) =>
    async (event: ReactMouseEvent<HTMLButtonElement>) => {
      // 不让这次点击冒到页面上（触屏下会被当成「点了另一块」）。
      event.preventDefault();
      event.stopPropagation();
      const ok = await copyReaderText(value);
      if (ok && remember) announceReaderCopy({ text: value, page, pane: pane === "translated" ? "translated" : "source" });
      set(ok ? "copied" : "failed");
      timersRef.current.push(window.setTimeout(() => set("idle"), 1200));
    };
  const idleLabel = kind === "formula" ? "复制 LaTeX" : "复制";
  const rect = frameRect || target.rect;
  const where: HoverToolsPlacement = placement || (hoverToolsOutside(rect) ? "outside" : "inside");
  return (
    <div className="reader-text-hover-layer">
      <div
        className="reader-text-hover-frame"
        data-reader-text-hover-id={target.itemId}
        data-reader-text-hover-kind={kind}
        style={rect}
      >
        {/* 复制；地址带 ?debug=1 时前面多一个编号（和翻译调试、日志里的 item_id 同一个，点一下复制）。 */}
        <div
          className={READER_TEXT_HOVER_TOOLS_CLASS}
          data-placement={where}
          style={where === "tail" ? { top: tailTop } : undefined}
        >
          {showItemId ? (
            <HoverToolButton
              className={READER_TEXT_HOVER_ID_CLASS}
              state={idState}
              label={`复制翻译编号 ${target.itemId}`}
              title="翻译编号，点击复制"
              onClick={copyWith(target.itemId, setIdState)}
            >
              {idState === "copied" ? "已复制编号" : target.itemId}
            </HoverToolButton>
          ) : null}
          {pane === "translated" && onEdit && canEditReaderKind(kind) ? (
            <HoverToolButton
              className={READER_TEXT_HOVER_EDIT_CLASS}
              state="idle"
              label="改这段译文"
              title={revisedCount > 0 ? `改这段译文（E；改过 ${revisedCount} 次）` : "改这段译文（E）"}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onEdit(target.itemId);
              }}
            >
              <EditIcon {...ITEM_ICON} aria-hidden />
            </HoverToolButton>
          ) : null}
          {text ? (
            <HoverToolButton
              className={READER_TEXT_HOVER_COPY_CLASS}
              state={state}
              label={pane === "translated" ? "复制这段译文" : "复制这段原文"}
              title={state === "copied" ? "已复制" : state === "failed" ? "复制失败" : idleLabel}
              onClick={copyWith(text, setState, true)}
            >
              <CopyStateIcon state={state} />
            </HoverToolButton>
          ) : null}
          {onZoom ? (
            <HoverToolButton
              className={READER_TEXT_HOVER_ZOOM_CLASS}
              state="idle"
              label="放大看这一块"
              title={kind === "figure" ? "放大看（也可以双击图片）" : "放大看"}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onZoom(target.itemId);
              }}
            >
              <EnlargeIcon {...ITEM_ICON} aria-hidden />
            </HoverToolButton>
          ) : null}
        </div>
      </div>
    </div>
  );
}
