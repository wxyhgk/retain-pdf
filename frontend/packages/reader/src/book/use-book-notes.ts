// 「书本」上的便签和手势、存库之间的那一段：哪一页贴着哪几张、点开、挪、贴一张新的（手势在 book-hand.ts，写字在 BookNotes.tsx）。
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";

import type { ReaderNoteAnchor } from "../contracts/ask.js";
import type { ReaderBookNotes } from "../extensions/types.js";
import type { ReaderInk } from "../hooks/use-reader-ink.js";
import { isReaderPanelTarget } from "../hooks/use-reader-keyboard.js";
import type { HandNotes } from "./book-hand.js";
import { isRich, isSheet, measureNote, noteAt, placeNotes, sheetAnchor, type PlacedNote } from "./book-notes.js";
import type { BookStage } from "./book-stage.js";
import type { BookHistory } from "./use-book-history.js";

const STORE = "retainpdf.reader.notes-up.v1";
/** 掀起来、放下要多久。 */
const FLIP_MS = 260;

/** 掀着的那几张，记在这台电脑上（只是眼前怎么摆，不进书库）。 */
function loadUp(): Map<string, number> {
  try {
    const ids: unknown = JSON.parse(globalThis.localStorage?.getItem(STORE) ?? "[]");
    return new Map(Array.isArray(ids) ? ids.map((id) => [String(id), 1]) : []);
  } catch {
    return new Map();
  }
}

function saveUp(ids: string[]): void {
  try {
    globalThis.localStorage?.setItem(STORE, JSON.stringify(ids.slice(-500)));
  } catch {
    // 存不下就只在这次打开里有效。
  }
}

type BookNotesOptions = {
  notes: ReaderBookNotes | null;
  ink: ReaderInk | null;
  pane: "source" | "translated";
  history: BookHistory;
  /** 手里拿着一张要贴的。 */
  sheet: boolean;
  setSheet: (sheet: boolean) => void;
  stage: RefObject<BookStage | null>;
  /** 书页上的重画一遍。 */
  refresh: () => void;
};

export function useBookNotes(options: BookNotesOptions) {
  const live = useRef(options);
  live.current = options;
  const { ink, sheet, setSheet } = options;
  /** 正拖着的那张现在在哪。 */
  const moved = useRef<({ id: string; page: number; x: number; y: number }) | null>(null);

  /** 掀起来的便签 → 现在掀了多少；flips 是正在动的。 */
  const [up] = useState(loadUp);
  const flips = useRef(new Map<string, number>());
  const flip = useCallback((id: string, to: 0 | 1) => {
    if ((up.get(id) ?? 0) === to) return;
    cancelAnimationFrame(flips.current.get(id) ?? 0);
    const from = up.get(id) ?? 0;
    const start = performance.now();
    const long = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : FLIP_MS;
    const step = () => {
      const t = long ? Math.min(1, (performance.now() - start) / long) : 1;
      const at = from + (to - from) * t * t * (3 - 2 * t);
      if (at > 0) up.set(id, at);
      else up.delete(id);
      if (t < 1) flips.current.set(id, requestAnimationFrame(step));
      else {
        flips.current.delete(id);
        saveUp([...up.keys()]);
      }
      live.current.refresh();
    };
    step();
  }, [up]);
  useEffect(() => () => { for (const frame of flips.current.values()) cancelAnimationFrame(frame); }, []);
  // 批注面板里点了它、要改它：放下来给人看。
  const wanted = options.notes?.pointed;
  useEffect(() => { if (wanted) flip(wanted.id, 0); }, [wanted, flip]);

  // 手里只拿一样：拿了便签，笔放回去；拿了笔，便签放回去。
  const tool = ink?.tool ?? null;
  const setTool = ink?.setTool;
  useEffect(() => { if (sheet) setTool?.(null); }, [sheet, setTool]);
  useEffect(() => { if (tool) setSheet(false); }, [tool, setSheet]);
  useEffect(() => {
    if (!sheet) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || isReaderPanelTarget(event.target)) return;
      event.stopImmediatePropagation();
      setSheet(false);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [sheet, setSheet]);

  // 开着看的那张：按 Esc 收起来；去拿一张新的时也收。
  const reading = Boolean(options.notes?.state.open && !options.notes.state.open.editing);
  useEffect(() => {
    if (!reading) return undefined;
    if (sheet) {
      live.current.notes?.state.close();
      return undefined;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || isReaderPanelTarget(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      live.current.notes?.state.close();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [reading, sheet]);

  /** 第 page 页上贴着的；正写着的那张由输入框代替，不算。pointed：批注面板里刚点的那条要不要框着。 */
  const on = useCallback((page: number, pointed: (serial: number) => boolean = () => false): PlacedNote[] => {
    const { notes, stage } = live.current;
    const aspect = stage.current?.aspectOf(page);
    if (!notes || !aspect) return [];
    const { open } = notes.state;
    return placeNotes({
      notes: notes.state.notes,
      page,
      aspect,
      right: stage.current!.onRightHand(page),
      measure: measureNote,
      hidden: open?.editing ? open.id : null,
      moved: moved.current,
      up: (id) => up.get(id) ?? 0,
      pointed: notes.pointed && pointed(notes.pointed.serial) ? notes.pointed : null,
    });
  }, [up]);

  const hand = useMemo<Omit<HandNotes, "sheet">>(() => ({
    at: (spot) => noteAt(on(spot.page), spot.x, spot.y),
    leave: () => {
      const state = live.current.notes?.state;
      if (!state?.open) return false;
      // 正写着：让输入框失焦，它自己会存。
      if (state.open.editing) (document.activeElement as HTMLElement | null)?.blur?.();
      else state.close();
      return true;
    },
    open: (id) => {
      const state = live.current.notes?.state;
      const note = state?.notes.find((entry) => entry.id === id);
      if (note) state!.setOpen({ id, editing: isSheet(note) && !isRich(note.body) });
    },
    flip: (id) => flip(id, up.get(id) ? 0 : 1),
    stick: (spot) => {
      const { notes, pane, setSheet } = live.current;
      setSheet(false);
      notes?.state.startDraft(sheetAnchor(spot, pane, notes.versionId));
    },
    drag: (to) => {
      moved.current = to;
      live.current.refresh();
    },
    drop: () => {
      const to = moved.current;
      const { notes, history } = live.current;
      const before = to && notes?.state.notes.find((note) => note.id === to.id)?.anchor;
      const box = to && on(to.page).find((note) => note.id === to.id)?.box;
      moved.current = null;
      if (!to || !before || !box) {
        live.current.refresh();
        return;
      }
      // 记推回页里以后的位置；挪开了就不再认原来那一段。
      const after: ReaderNoteAnchor = { ...before, page: to.page, itemId: null, point: { x: box.x + box.w / 2, y: box.y } };
      const go = (anchor: ReaderNoteAnchor) => live.current.notes?.state.move(to.id, anchor);
      void go(after);
      history.push({ undo: () => go(before), redo: () => go(after) });
    },
  }), [on, flip, up]);

  /** 给手势的那一份；这里存不了笔记就没有。 */
  const forHand = useCallback((): HandNotes | null => (live.current.notes ? { ...hand, sheet: live.current.sheet } : null), [hand]);
  return { on, forHand };
}
