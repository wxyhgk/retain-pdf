// 书页区右缘的竖图标条（2026-11-28 用户：顶栏右边的「AI 回答 / Markdown」和「下载」拿掉，放到右侧，悬浮）。
// 和左缘的目录短横线对称：竖着居中浮在书页区右边，不占一栏；上面是打开右边停靠栏的面板按钮（提问、Markdown，
// 来自贡献表 place 不写或 "side" 的那些），一道细线，下面是下载（点开往左弹出原文 / 对照 / 译文 PDF）。
// 停靠栏开着时它在书页区里，跟着停在停靠栏左边。
// 书页旁边放不下时（use-rail-room.ts）收成贴着右边的一个小把手，待在纸的白边上：鼠标指到、点一下（或 Tab 到了按回车）整条出来，
// 移开、点别处、按 Esc 收回去（12-25）。
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import { BAR_ICON, PrevIcon } from "@retainpdf/icons";
import { useReaderContributions } from "../../extensions/registry.js";
import { ReaderBarTools } from "./ReaderBarTools.js";
import { ReaderDownloadActions } from "./ReaderDownloadActions.js";
import { useReaderContext } from "./reader-context.js";
import { useRailRoom } from "./use-rail-room.js";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";

const LEAVE_MS = 300;

export function ReaderSideRail({ active, margins = false }: {
  active: ReaderAssistantPanel | null;
  /** 页边写不写旁注（对照、「书本」不写，margin/）：写着时竖条不盖号码。 */
  margins?: boolean;
}): ReactElement {
  const ctx = useReaderContext();
  const root = useRef<HTMLDivElement | null>(null);
  const written = useReaderContributions().some(({ contribution }) => contribution.margin?.length);
  const tight = useRailRoom(root, [ctx?.userZoom, ctx?.spread, ctx?.mountSource, ctx?.mountTranslated, ctx?.shellWidth, Boolean(ctx?.toggleDocDark)].join(), margins && written);
  const [open, setOpen] = useState(false);
  const leave = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const byTouch = useRef(false);
  const folded = tight && !open;

  useEffect(() => {
    if (!tight || !open) return undefined;
    const close = () => setOpen(false);
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(leave.current);
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [tight, open]);

  const onEnter = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return;
    clearTimeout(leave.current);
    setOpen(true);
  };
  const onLeave = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return;
    clearTimeout(leave.current);
    // 弹出的菜单（下载、画译文）还开着时不收：鼠标正要过去。
    leave.current = setTimeout(() => {
      if (!root.current?.querySelector("details[open], .reader-bar-tools-popup")) setOpen(false);
    }, LEAVE_MS);
  };

  return (
    <div
      ref={root}
      className="reader-side-rail"
      role="toolbar"
      aria-orientation="vertical"
      aria-label="面板和下载"
      data-tight={tight ? "true" : undefined}
      data-folded={folded ? "true" : undefined}
      onPointerDown={(event) => { byTouch.current = event.pointerType !== "mouse"; }}
      onPointerEnter={tight ? onEnter : undefined}
      onPointerLeave={tight ? onLeave : undefined}
      onClick={(event) => {
        // 手指点了一颗就收回去，不挡着；会弹菜单的（aria-expanded、下载的 summary）留着。
        if (byTouch.current && open && (event.target as Element).closest("button:not([aria-expanded])")) setOpen(false);
      }}
    >
      {folded ? (
        <Button className="reader-side-rail-grip" aria-label="面板和下载" title="面板和下载" aria-expanded={false} onClick={() => setOpen(true)}>
          <PrevIcon {...BAR_ICON} aria-hidden />
        </Button>
      ) : null}
      <div className="reader-side-rail-body">
        <ReaderBarTools place="side" active={active} />
        <span className="reader-side-rail-sep" aria-hidden />
        <ReaderDownloadActions />
      </div>
    </div>
  );
}
