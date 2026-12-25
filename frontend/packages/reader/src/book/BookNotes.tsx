// 「书本」里开着的那张便签：自己写的就在原处放大，直接打字，点别处、按 Esc 就存（清空了就是删掉）；从回答存的、有公式的先看排好的样子，再点铅笔改。
// 书页上别的便签画在纸里（book-notes.ts、book-paint.ts）。
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type RefObject } from "react";
import { Button, Textarea } from "@retainpdf/ui";
import { DeleteIcon, SMALL_ICON } from "@retainpdf/icons";

import { NoteCard } from "../ask/notes/ReaderNotePins.js";
import { DRAFT_NOTE_ID } from "../ask/notes/use-reader-notes.js";
import type { ReaderNote, ReaderNoteAnchor } from "../contracts/ask.js";
import type { ReaderBookNotes } from "../extensions/types.js";
import { NOTE, NOTE_FONT, isSheet, measureNote, noteText, sheetBox, tabBox, wrapNote } from "./book-notes.js";
import type { BookStage } from "./book-stage.js";
import type { BookHistory } from "./use-book-history.js";

/** 打字的时候便签最窄这么宽（像素）：字正好 16 像素，手机上点进去浏览器不会自己放大。 */
const WRITE_WIDE = 206;
/** 离书页区的边、下面的底栏留多少。 */
const EDGE = 10;
const FOOT = 60;

type BookNotesProps = {
  stage: RefObject<BookStage | null>;
  notes: ReaderBookNotes;
  history: BookHistory;
  pages: readonly [number, number];
  /** 登记一个「画完一帧叫我」；返回取消。 */
  onFrame: (listener: () => void) => () => void;
};

export function BookNotes({ stage, notes, history, pages, onFrame }: BookNotesProps): ReactElement | null {
  const { state } = notes;
  const { open, draft, error, setError } = state;
  // 挪位置没存成：说一句，几秒后自己没（写字没存成写在便签底下）。
  useEffect(() => {
    if (!error || open) return undefined;
    const timer = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(timer);
  }, [error, open, setError]);

  const note = open ? state.notes.find((entry) => entry.id === open.id) ?? null : null;
  const anchor = open?.id === DRAFT_NOTE_ID ? draft : note?.anchor ?? null;
  if (!open || !anchor) return error ? <div className="reader-highlight-error" role="status">{error}</div> : null;
  const place = { stage, anchor, onFrame };
  if (open.editing) return <Writing key={open.id} {...place} note={note} notes={notes} history={history} shown={anchor.page >= pages[0] && anchor.page <= pages[1]} />;
  return note ? (
    <Reading {...place} sheet={isSheet(note)}>
      <NoteCard note={note} anchor={anchor} editing={false} notes={state} onBack={notes.onBack} onCite={notes.onCite} />
    </Reading>
  ) : null;
}

type Place = { stage: RefObject<BookStage | null>; anchor: ReaderNoteAnchor; onFrame: BookNotesProps["onFrame"] };

/** 便签（或小头）现在在屏幕哪里：左上角、宽；那一页没躺在眼前是 null。 */
function spotOf(stage: BookStage | null, anchor: ReaderNoteAnchor, lines: number, sheet: boolean): { x: number; y: number; w: number } | null {
  const aspect = stage?.aspectOf(anchor.page);
  if (!stage || !aspect) return null;
  const box = sheet ? sheetBox(anchor.point, lines, aspect) : tabBox(anchor.point, aspect, stage.onRightHand(anchor.page));
  const from = stage.pointOf(anchor.page, box.x, box.y);
  const to = stage.pointOf(anchor.page, box.x + box.w, box.y);
  return from && to ? { x: from[0], y: from[1], w: Math.hypot(to[0] - from[0], to[1] - from[1]) } : null;
}

const clamp = (value: number, least: number, most: number) => Math.max(least, Math.min(value, most));

function Reading({ stage, anchor, onFrame, sheet, children }: Place & { sheet: boolean; children: ReactElement }): ReactElement {
  const host = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const put = () => {
      const element = host.current;
      const spot = spotOf(stage.current, anchor, NOTE.minLines, sheet);
      const area = element?.parentElement;
      if (!element || !area) return;
      element.style.visibility = spot ? "" : "hidden";
      if (!spot) return;
      // 放在便签朝书沟的那一边，不挡着它。
      const right = stage.current!.onRightHand(anchor.page);
      const x = right ? spot.x - element.offsetWidth - 8 : spot.x + spot.w + 8;
      element.style.left = `${clamp(x, EDGE, area.clientWidth - element.offsetWidth - EDGE)}px`;
      element.style.top = `${clamp(spot.y, EDGE, area.clientHeight - element.offsetHeight - FOOT)}px`;
    };
    put();
    // 公式画好以后卡片会变高。
    const grown = new ResizeObserver(put);
    if (host.current) grown.observe(host.current);
    const stop = onFrame(put);
    return () => {
      grown.disconnect();
      stop();
    };
  }, [stage, anchor, onFrame, sheet]);
  return <div ref={host} className="reader-book-note">{children}</div>;
}

function Writing({ stage, anchor, onFrame, note, notes, history, shown }: Place & { note: ReaderNote | null; notes: ReaderBookNotes; history: BookHistory; shown: boolean }): ReactElement {
  const { state } = notes;
  const host = useRef<HTMLDivElement | null>(null);
  const field = useRef<HTMLTextAreaElement | null>(null);
  const [text, setText] = useState(note?.body ?? "");
  const saving = useRef(false);
  const gone = useRef(false);
  const noteRef = useRef(note);
  noteRef.current = note;
  const latest = useRef({ text, state, shown });
  latest.current = { text, state, shown };

  const leave = async () => {
    if (saving.current) return;
    saving.current = true;
    const { text, state } = latest.current;
    const body = text.trim();
    try {
      if (!note && body) {
        let { id } = await state.create(anchor, body);
        history.push({ undo: () => state.drop(id), redo: async () => { ({ id } = await state.create(anchor, body)); } });
      } else if (note && !body) await state.remove(note.id);
      else if (note && body !== note.body) await state.updateBody(note.id, body);
      // 已经换成别的便签了，就不能把那张关掉。
      if (!gone.current) state.close();
    } catch {
      // 没存成：便签留着，字不丢，原因写在底下。
      saving.current = false;
    }
  };
  const leaveRef = useRef(leave);
  leaveRef.current = leave;

  // 翻到别的页了：先存上。刚从批注面板跳过来的，等翻到了再算。
  const seen = useRef(false);
  useEffect(() => {
    if (shown) seen.current = true;
    else if (seen.current) void leaveRef.current();
  }, [shown]);
  // 合上书、点开了另一张：没存的字也存上。
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      if (latest.current.text.trim() !== (noteRef.current?.body ?? "")) void leaveRef.current();
    };
  }, []);

  useLayoutEffect(() => {
    const element = field.current;
    if (element) {
      element.style.height = "0";
      element.style.height = `${element.scrollHeight}px`;
    }
  }, [text]);

  useLayoutEffect(() => {
    const lines = wrapNote(noteText(note?.body ?? ""), measureNote).length;
    let first = true;
    const put = () => {
      const element = host.current;
      const area = element?.parentElement;
      const spot = spotOf(stage.current, anchor, lines, true);
      if (!element || !area) return;
      element.style.visibility = spot ? "" : "hidden";
      if (!spot) return;
      const wide = Math.max(spot.w, WRITE_WIDE);
      element.style.width = `${wide}px`;
      element.style.fontSize = `${(wide / NOTE.wide) * NOTE.font}px`;
      element.style.left = `${clamp(spot.x + (spot.w - wide) / 2, EDGE, area.clientWidth - wide - EDGE)}px`;
      element.style.top = `${clamp(spot.y, EDGE, area.clientHeight - element.offsetHeight - FOOT)}px`;
      if (!first) return;
      first = false;
      // 从书页上那么大长到能打字这么大。
      element.style.setProperty("--from", `${spot.w / wide}`);
      field.current?.focus({ preventScroll: true });
      const end = field.current?.value.length ?? 0;
      field.current?.setSelectionRange(end, end);
    };
    put();
    const grown = new ResizeObserver(put);
    if (host.current) grown.observe(host.current);
    const stop = onFrame(put);
    return () => {
      grown.disconnect();
      stop();
    };
  }, [stage, anchor, note?.body, onFrame]);

  return (
    <div
      ref={host}
      className="reader-book-sticky"
      style={{ fontFamily: NOTE_FONT }}
      role="dialog"
      aria-label={note ? "便签" : "新便签"}
      onPointerDown={(event) => event.stopPropagation()}
      // 按在留白上不让输入框失焦（触屏上手指抬起来才补的 mousedown 也落在这里）。
      onMouseDown={(event) => { if (event.target === event.currentTarget) event.preventDefault(); }}
      onContextMenu={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
    >
      <Textarea
        ref={field}
        rows={NOTE.minLines}
        value={text}
        aria-label="便签上的字"
        maxLength={20000}
        onChange={(event) => setText(event.target.value)}
        onBlur={(event) => { if (!host.current?.contains(event.relatedTarget)) void leave(); }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" && !(event.key === "Enter" && (event.metaKey || event.ctrlKey))) return;
          event.preventDefault();
          event.stopPropagation();
          void leave();
        }}
      />
      {note ? (
        <Button className="reader-note-icon" aria-label="删掉这张便签" title="删掉" onPointerDown={(event) => event.preventDefault()} onClick={() => { saving.current = true; void state.remove(note.id).catch(() => { saving.current = false; }); }}>
          <DeleteIcon {...SMALL_ICON} aria-hidden />
        </Button>
      ) : null}
      {state.error ? <p className="reader-note-error" role="alert">{state.error}</p> : null}
    </div>
  );
}
