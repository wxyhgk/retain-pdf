// 「书本」开着时底栏中间的撤销、重做、换纸、合上；书桌上摆不下的时候（手机、竖着的平板）笔、便签和台灯的开关也立在这里。
// 笔是同一套（components/react-pdf/InkTools）：荧光笔顺着字划就是一条高亮（和选字后点「高亮」存在一处），空白处是随手画。
import type { ReactElement } from "react";
import { Book, LampDesk, Redo2, StickyNote, Undo2 } from "lucide-react";
import { Button } from "@retainpdf/ui";

import { BAR_ICON } from "../components/react-pdf/bar-icon.js";
import { InkToolRow } from "../components/react-pdf/InkTools.js";
import { BookPaper } from "./BookPaper.js";
import { useBookTools } from "./use-book-tools.js";
import type { ReaderBookPaper } from "../shared/state/reader-book-paper.js";
import type { BookLight } from "./use-reader-book.js";
import type { BookHistory } from "./use-book-history.js";

const TITLES = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };

export function BookTray({ history, desk, lit, onLamp, sheet, onSheet, light, onLight, paper, onPaper, shut, onShut }: {
  history: BookHistory;
  desk: boolean;
  lit: boolean;
  onLamp: () => void;
  /** 手里拿着一张要贴的便签。 */
  sheet: boolean;
  onSheet: (sheet: boolean) => void;
  light: BookLight;
  onLight: (next: Partial<BookLight>) => void;
  paper: ReaderBookPaper;
  onPaper: (paper: ReaderBookPaper) => void;
  /** 书合着。 */
  shut: boolean;
  onShut: () => void;
}): ReactElement | null {
  const { ink, notes } = useBookTools();
  if (!ink) return null;
  return (
    <div className="reader-book-tray" data-desk-open={desk ? "true" : undefined} role="group" aria-label="笔">
      {desk ? null : <InkToolRow ink={ink} titles={TITLES} />}
      {desk || !notes ? null : (
        <Button className="reader-react-hud-btn" aria-label="便签" title="便签：点在书上哪里就贴在哪里" aria-pressed={sheet} onClick={() => onSheet(!sheet)}>
          <StickyNote {...BAR_ICON} aria-hidden />
        </Button>
      )}
      <Button className="reader-react-hud-btn" aria-label="撤销" title="撤销（⌘Z）" disabled={!history.canUndo} onClick={history.undo}>
        <Undo2 {...BAR_ICON} aria-hidden />
      </Button>
      <Button className="reader-react-hud-btn" aria-label="重做" title="重做（⇧⌘Z）" disabled={!history.canRedo} onClick={history.redo}>
        <Redo2 {...BAR_ICON} aria-hidden />
      </Button>
      {desk ? null : (
        <Button className="reader-react-hud-btn" aria-label="台灯" title={lit ? "关灯" : "开灯"} aria-pressed={lit} onClick={onLamp}>
          <LampDesk {...BAR_ICON} aria-hidden />
        </Button>
      )}
      <BookPaper paper={paper} onPaper={onPaper} light={light} lit={lit} onLight={onLight} />
      <Button className="reader-react-hud-btn reader-book-shut" aria-label="合上书" title={shut ? "翻开" : "合上书"} aria-pressed={shut} onClick={onShut}>
        <Book {...BAR_ICON} aria-hidden />
      </Button>
    </div>
  );
}
