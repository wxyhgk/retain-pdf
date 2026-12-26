// 文献号「[12]」作为内置扩展（2026-12-26）：点一下，那条文献写在页边、对着这一行；再点一下、点别处、Esc 就没了。
// 它不是笔记：不编号，不进单子，书页也不为它挪地方。页边写不下（对照、窗口窄）时浮在号码旁边。
// 认哪些号见 shared/content/reader-refs.ts，认不准的不标。
import { useCallback, useEffect, useMemo, useState, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import { useReaderAnnotations } from "../../annotations/annotations-state.js";
import { placeXrefPreview } from "../../components/react-pdf/ReaderXrefPreview.js";
import { inPlace, measureMargin } from "../../margin/margin-place.js";
import { READER_PAGE_ATTR, READER_PANE_ATTR } from "../../pdf/reader-dom-contract.js";
import { buildRefIndex, READER_REF_ATTR, READER_REF_CLASS, refTextMarks, type ReaderRef } from "../../shared/content/reader-refs.js";
import { useReaderApi, useReaderContribution } from "../registry.js";
import type { ReaderContribution, ReaderExtension } from "../types.js";

/** 页边那一条的键：和问过的、做过的题共用「同一时间只开一条」。 */
export const REF_KEY = "ref";
const CARD = { width: 340, height: 160 };

type Cited = {
  refs: readonly ReaderRef[];
  page: number;
  pane: "source" | "translated";
  y: number;
  /** 页边写不下：号码在屏幕上的位置。 */
  anchor: { left: number; top: number; right: number; bottom: number } | null;
};

function RefEntries({ refs, onJump }: { refs: readonly ReaderRef[]; onJump: (ref: ReaderRef) => void }): ReactElement {
  return (
    <>
      {refs.map((ref) => (
        <p key={ref.number} className="reader-ref-entry">
          [{ref.number}] {ref.text} <Button className="reader-margin-word" title="翻到参考文献里的这一条" onClick={() => onJump(ref)}>第 {ref.page} 页</Button>
        </p>
      ))}
    </>
  );
}

function RefsExtension(): ReactElement | null {
  const { shellEl, regions, jumpToBlock, resetKey, visibleMode } = useReaderApi();
  const { open, setOpen } = useReaderAnnotations().margin;
  const index = useMemo(() => buildRefIndex(regions), [regions]);
  const [cited, setCited] = useState<Cited | null>(null);
  const shown = open === REF_KEY ? cited : null;
  const close = useCallback(() => setOpen(null), [setOpen]);
  useEffect(() => setCited(null), [resetKey]);

  useEffect(() => {
    if (!shellEl || !index.size) return undefined;
    const onClick = (event: MouseEvent) => {
      const mark = (event.target as Element | null)?.closest?.(`.${READER_REF_CLASS}`);
      if (!mark || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      // 拖着选字时松手也会来 click：选了字就不算。
      if (`${globalThis.getSelection?.() || ""}`.trim()) return;
      const slot = mark.closest<HTMLElement>(`[${READER_PAGE_ATTR}]`);
      const refs = (mark.getAttribute(READER_REF_ATTR) || "").split(",").flatMap((number) => index.get(Number(number)) ?? []);
      if (!slot || !refs.length) return;
      event.preventDefault();
      event.stopPropagation();
      const page = slot.getBoundingClientRect();
      const { left, top, right, bottom } = mark.getBoundingClientRect();
      const next: Cited = {
        refs,
        page: Number(slot.getAttribute(READER_PAGE_ATTR)),
        pane: slot.getAttribute(READER_PANE_ATTR) === "source" ? "source" : "translated",
        y: page.height > 0 ? (top - page.top) / page.height : 0,
        anchor: inPlace(measureMargin(slot).room) ? null : { left, top, right, bottom },
      };
      setCited(next);
      setOpen(REF_KEY);
    };
    shellEl.addEventListener("click", onClick, true);
    return () => shellEl.removeEventListener("click", onClick, true);
  }, [shellEl, index, setOpen]);

  // 点别处、Esc 收起；浮着的那张滚一下也收，页边的跟着书走。
  const floating = Boolean(shown?.anchor);
  useEffect(() => {
    if (!shown) return undefined;
    const onPointer = (event: PointerEvent) => {
      if (!(event.target as Element | null)?.closest?.(`.reader-ref-card, [data-margin-key="${REF_KEY}"], .reader-split`)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      close();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey, true);
    if (floating) shellEl?.addEventListener("scroll", close, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey, true);
      shellEl?.removeEventListener("scroll", close);
    };
  }, [shown, floating, shellEl, close]);

  const jump = useCallback((ref: ReaderRef) => {
    close();
    jumpToBlock(ref.itemId, visibleMode === "source" ? "source" : undefined, "文献");
  }, [close, jumpToBlock, visibleMode]);
  const contribution = useMemo<ReaderContribution>(() => ({
    // 一条都认不出就不改文字层。
    textMarks: index.size ? (text, { page }) => refTextMarks(text, page, index) : undefined,
    ...(shown && !shown.anchor ? {
      margin: [{
        key: REF_KEY, kind: "ref", page: shown.page, pane: shown.pane, y: shown.y,
        title: "", label: `文献 ${shown.refs.map(({ number }) => number).join("、")}`,
        open: true, toggle: (next) => { if (!next) close(); },
        body: () => <RefEntries refs={shown.refs} onJump={jump} />,
      }],
    } : {}),
  }), [index, shown, close, jump]);
  useReaderContribution(contribution);

  if (!shown?.anchor) return null;
  const place = placeXrefPreview(shown.anchor, CARD, { width: window.innerWidth, height: window.innerHeight });
  return (
    <div className="reader-ref-card reader-floating-surface" role="group" aria-label="文献" style={{ ...place, width: CARD.width }}>
      <RefEntries refs={shown.refs} onJump={jump} />
    </div>
  );
}

export const readerRefsExtension: ReaderExtension = { id: "refs", title: "文献号（「[12]」）", Component: RefsExtension };
