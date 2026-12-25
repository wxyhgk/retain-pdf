// 排版和显示的开关（双页、书本、深色文档）、缩放：「书本」的底栏（ReaderZoomHud）、左下角（ReaderCorners）、手机那条线（ReaderLine）用同一份。
// 平时一排图标；栏上放不下、进了「更多」时一行一个写名字，灰着的写原因。
import type { ReactElement, ReactNode } from "react";
import { Button } from "@retainpdf/ui";
import { BAR_ICON, BookIcon, DocDarkIcon, DocDarkOnIcon, SpreadIcon, ZoomInIcon, ZoomOutIcon } from "@retainpdf/icons";

import {
  readerViewportWidth,
  READER_ZOOM_DEFAULT,
  READER_ZOOM_MAX,
  READER_ZOOM_MIN,
  defaultZoomForMode,
  stepReaderZoom,
  zoomToDisplayPercent,
  type ReaderZoomMode,
} from "../../pdf/reader-zoom.js";
import { ReaderBarItem } from "./ReaderBarMore.js";
import { useReaderContext } from "./reader-context.js";

/** pageTo：眼前右边那一页；shut：书合着；onTurn：往前、往后翻一页；tray：立在中间的那排笔（book/BookTray）。 */
export type ReaderHudBook = { pageTo: number; shut: boolean; onTurn: (dir: 1 | -1) => void; tray?: ReactNode; on: boolean; available: boolean; zoom: number; onToggle: () => void; onZoom: (dir: 1 | -1) => void; onZoomReset: () => void };

export type ReaderHudSpread = { on: boolean; fits: boolean; available: boolean; onToggle: () => void };

function spreadTitle(spread: ReaderHudSpread): string {
  if (!spread.available) return "双页：对照已经是两栏，切到原文或译文再用";
  if (!spread.on) return "双页：一行放两页（S）";
  return spread.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）";
}

/** close：在「更多」里（一行一个、写名字），点了收起来。 */
export function ReaderDisplayToggles({ close, ...props }: { spread?: ReaderHudSpread | null; book?: ReaderHudBook | null; close?: () => void }): ReactElement | null {
  const ctx = useReaderContext();
  const book = props.book?.on ? props.book : null;
  if (!ctx?.toggleDocDark && !props.spread && !props.book) return null;
  const spreadNote = props.spread && !props.spread.available ? "对照已经是两栏" : props.spread?.on && !props.spread.fits && !book ? "这里太窄，先照单页排" : undefined;
  const pick = (act: () => void) => () => { act(); close?.(); };
  return (
    <div className="reader-react-hud-group" aria-label="显示">
      {props.spread ? (
        <ReaderBarItem
          name={close ? "双页" : undefined}
          note={spreadNote}
          className="reader-react-hud-btn reader-react-hud-spread"
          aria-pressed={props.spread.on && props.spread.available && !book ? "true" : "false"}
          aria-label="双页"
          title={book ? "双页：换回上下滚，一行放两页（S）" : spreadTitle(props.spread)}
          disabled={!props.spread.available}
          onClick={pick(props.spread.onToggle)}
        >
          <SpreadIcon {...BAR_ICON} aria-hidden />
        </ReaderBarItem>
      ) : null}
      {props.book ? (
        <ReaderBarItem
          name={close ? "书本" : undefined}
          note={props.book.available ? undefined : "对照已经是两栏"}
          className="reader-react-hud-btn reader-react-hud-book"
          aria-pressed={book ? "true" : "false"}
          aria-label="书本"
          title={props.book.available ? (book ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻") : "书本：对照已经是两栏，切到原文或译文再用"}
          disabled={!props.book.available}
          onClick={pick(props.book.onToggle)}
        >
          <BookIcon {...BAR_ICON} aria-hidden />
        </ReaderBarItem>
      ) : null}
      {ctx?.toggleDocDark ? (
      <ReaderBarItem
        name={close ? "深色文档" : undefined}
        note={book ? "书本里还不能用" : undefined}
        className="reader-react-hud-btn reader-react-hud-doc-dark"
        aria-pressed={ctx.docDark ? "true" : "false"}
        aria-label={ctx.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字"}
        title={book ? "深色文档：书本里还不能用" : ctx.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）"}
        disabled={Boolean(book)}
        onClick={pick(ctx.toggleDocDark)}
      >
        {ctx.docDark ? <DocDarkOnIcon {...BAR_ICON} aria-hidden /> : <DocDarkIcon {...BAR_ICON} aria-hidden />}
      </ReaderBarItem>
      ) : null}
    </div>
  );
}

export function ReaderZoomKeys({ mode = "compare", ...props }: {
  /** 点百分比时重置到该模式默认缩放 */
  mode?: ReaderZoomMode | string;
  userZoom?: number;
  onZoomChange?: (zoom: number) => void;
  /** 「书本」开着时缩放按书算。 */
  book?: ReaderHudBook | null;
}): ReactElement {
  const ctx = useReaderContext();
  const userZoom = props.userZoom ?? ctx?.userZoom ?? READER_ZOOM_DEFAULT;
  const onZoomChange = props.onZoomChange ?? ctx?.onZoomChange ?? (() => {});
  const book = props.book?.on ? props.book : null;
  // zoom 本身就是「占阅读区全宽的比例」：0.5→50%，1→100%
  const percent = book ? Math.round(book.zoom * 100) : zoomToDisplayPercent(userZoom);
  const canZoomOut = book ? !book.shut && book.zoom > 0.86 : userZoom > READER_ZOOM_MIN + 0.001;
  const canZoomIn = book ? !book.shut && book.zoom < 3.99 : userZoom < READER_ZOOM_MAX - 0.001;
  const resetZoom = defaultZoomForMode(mode, readerViewportWidth());
  // 窄屏单栏的默认是铺满（见 reader-zoom.ts 的 READER_NARROW_VIEWPORT_PX）。
  const resetLabel = book ? "恢复整本刚好放下" : resetZoom >= READER_ZOOM_MAX ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return (
    <div className="reader-react-hud-group" aria-label="缩放">
      <Button
        className="reader-react-hud-btn"
        aria-label="缩小"
        disabled={!canZoomOut}
        onClick={() => (book ? book.onZoom(-1) : onZoomChange(stepReaderZoom(userZoom, -1)))}
      >
        <ZoomOutIcon {...BAR_ICON} aria-hidden />
      </Button>
      <Button
        className="reader-react-hud-btn reader-react-hud-zoom-label"
        aria-label={`${percent}%，点击${resetLabel}`}
        title={resetLabel}
        onClick={() => (book ? book.onZoomReset() : onZoomChange(resetZoom))}
      >
        {percent}%
      </Button>
      <Button
        className="reader-react-hud-btn"
        aria-label="放大"
        disabled={!canZoomIn}
        onClick={() => (book ? book.onZoom(1) : onZoomChange(stepReaderZoom(userZoom, 1)))}
      >
        <ZoomInIcon {...BAR_ICON} aria-hidden />
      </Button>
    </div>
  );
}
