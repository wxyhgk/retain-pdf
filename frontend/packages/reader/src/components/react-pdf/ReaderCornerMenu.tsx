// 书页区右上角的小胶囊（2026-12-26）：提问、笔记在外面，别的（Markdown、白板、HTML 页、待改的译文、下载）在「⋯」里，一行一个、写着名字。
// 以前是右缘竖着居中的一条图标（2026-11-28 起），右缘让给了全书的尺子（ruler/）。按钮来自贡献表 place 不写或 "side" 的那些。
// 右边停着面板时它在书页区里，跟着停在面板左边。
// 书页旁边放不下时（use-rail-room.ts）收成贴着右边的一个小把手，待在纸的白边上；点开是同一张单子，提问排在最上面。
import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import { BAR_ICON, EditIcon, MoreIcon, PrevIcon } from "@retainpdf/icons";
import { useReaderContributions } from "../../extensions/registry.js";
import { marginWritten } from "../../margin/margin-order.js";
import { ReaderBarItem } from "./ReaderBarMore.js";
import { ReaderBarPart, ReaderBarTools } from "./ReaderBarTools.js";
import { ReaderDownloadActions } from "./ReaderDownloadActions.js";
import { useReaderContext } from "./reader-context.js";
import { useRailRoom } from "./use-rail-room.js";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";

const OUTSIDE = { part: "bar" } as const;

export function ReaderCornerMenu({ active, margins = false, issues }: {
  active: ReaderAssistantPanel | null;
  /** 页边写不写旁注（对照、「书本」不写，margin/）：写着时胶囊不盖号码。 */
  margins?: boolean;
  /** 译文里待改的几处（没翻成、放不下……），点了在左栏列出来；没有就不写这一行。 */
  issues?: { count: number; open: () => void };
}): ReactElement {
  const ctx = useReaderContext();
  const root = useRef<HTMLDivElement | null>(null);
  const written = marginWritten(useReaderContributions());
  const tight = useRailRoom(root, [ctx?.userZoom, ctx?.spread, ctx?.mountSource, ctx?.mountTranslated, ctx?.shellWidth, Boolean(ctx?.toggleDocDark)].join(), margins && written);
  const [open, setOpen] = useState(false);
  const inside = useMemo(() => ({ part: tight ? "list" as const : "more" as const, close: () => setOpen(false) }), [tight]);

  useEffect(() => {
    if (!open) return undefined;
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
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="reader-corner-menu" role="toolbar" aria-label="面板和下载" data-tight={tight ? "true" : undefined} data-open={open ? "true" : undefined}>
      {tight ? null : <ReaderBarPart.Provider value={OUTSIDE}><ReaderBarTools place="side" active={active} /></ReaderBarPart.Provider>}
      <Button
        className={tight ? "reader-corner-grip" : "reader-bar-tool reader-corner-more"}
        aria-label="面板和下载"
        title={tight ? "面板和下载" : "Markdown、白板、下载"}
        aria-expanded={open}
        aria-pressed={open || Boolean(active)}
        onClick={() => setOpen((now) => !now)}
      >
        {tight ? <PrevIcon {...BAR_ICON} aria-hidden /> : <MoreIcon {...BAR_ICON} aria-hidden />}
      </Button>
      {/* 收着时也留在 DOM 里：下载到一半收起来，进行中的样子不丢。 */}
      <div
        className="reader-bar-more-panel reader-corner-panel reader-floating-surface"
        hidden={!open}
        onClick={(event) => {
          // 会再展开一层的（HTML 页）留着，别的点了就收。
          if ((event.target as Element).closest("button:not([aria-expanded])")) setOpen(false);
        }}
      >
        <ReaderBarPart.Provider value={inside}>
          <ReaderBarTools place="side" active={active} />
        </ReaderBarPart.Provider>
        {issues?.count ? (
          <ReaderBarItem className="reader-panel-toggle" name={`译文待改 ${issues.count} 处`} onClick={issues.open}><EditIcon {...BAR_ICON} aria-hidden /></ReaderBarItem>
        ) : null}
        <span className="reader-corner-sep" aria-hidden />
        <ReaderDownloadActions />
      </div>
    </div>
  );
}
