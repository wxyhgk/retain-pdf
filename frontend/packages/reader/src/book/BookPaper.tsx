// 换纸、换光：底栏上的一个按钮，点开是四张纸样、窗外的天、桌上的灯，点哪样马上换；开着不收，好来回比。点别处、按 Esc 收起。
import { useEffect, useRef, useState, type ReactElement } from "react";
import { Layers } from "lucide-react";
import { Button, SegmentedControl } from "@retainpdf/ui";

import { BAR_ICON } from "../components/react-pdf/bar-icon.js";
import { ROOM_LAMPS, ROOM_WINDOWS } from "../shared/state/reader-book-light.js";
import type { BookLight } from "./use-reader-book.js";
import { READER_BOOK_PAPERS, type ReaderBookPaper } from "../shared/state/reader-book-paper.js";

const OPTIONS = READER_BOOK_PAPERS.map(({ key, label }) => ({
  value: key,
  label: (
    <>
      <i className="reader-book-paper-swatch" data-paper={key} aria-hidden />
      {label}
    </>
  ),
}));

const WINDOWS = ROOM_WINDOWS.map(({ key, label }) => ({ value: key, label }));
const LAMPS = ROOM_LAMPS.map(({ key, label }) => ({ value: key, label }));

export function BookPaper({ paper, onPaper, light, lit, onLight }: {
  paper: ReaderBookPaper;
  onPaper: (paper: ReaderBookPaper) => void;
  light: BookLight;
  lit: boolean;
  onLight: (next: Partial<BookLight>) => void;
}): ReactElement {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node && root.current?.contains(event.target))) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setOpen(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);
  return (
    <div ref={root} className="reader-book-paper">
      <Button className="reader-react-hud-btn" aria-label="纸" title="纸和光" aria-expanded={open} aria-pressed={open} onClick={() => setOpen((was) => !was)}>
        <Layers {...BAR_ICON} aria-hidden />
      </Button>
      {open ? (
        <div className="reader-book-paper-panel reader-floating-surface">
          <SegmentedControl label="纸" value={paper} options={OPTIONS} columns={READER_BOOK_PAPERS.length} onChange={onPaper} />
          {/* 台灯亮着是夜里，看不见窗外；灯灭着，三样都没选中，点哪样就点着哪样。 */}
          <div className="reader-book-light">
            <SegmentedControl label="窗外" value={lit && light.lamp === "desk" ? "day" : light.window} options={WINDOWS} columns={WINDOWS.length} onChange={(window) => onLight({ window })} />
            <SegmentedControl label="灯" value={lit ? light.lamp : ("" as BookLight["lamp"])} options={LAMPS} columns={LAMPS.length} onChange={(lamp) => onLight({ lamp })} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
