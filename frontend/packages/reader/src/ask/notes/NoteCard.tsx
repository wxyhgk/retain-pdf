/** 一条笔记的浮卡（2026-11-29）：Markdown 和公式照样画，能改、删、回到对话；右键「在这里记一笔」那张还没存的也是它，开着改。
 * 「书本」上的便签、页边写不下时点号码弹出来的都是这张；页边写得下就直接写在页边（annotations/AnnotationMargin）。 */
import { useEffect, useState, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";
import { AskIcon, CloseIcon, DeleteIcon, EditIcon, ImportantIcon, ImportantOnIcon, ITEM_ICON, StickyIcon } from "@retainpdf/icons";

import type { ReaderNote, ReaderNoteAnchor } from "../../contracts/ask.js";
import { NoteBody, NoteInput } from "./note-text.js";
import { NoteMixed, NoteVersions, NoteVersionsButton } from "./NoteVersions.js";
import { useNoteVersions } from "./use-note-versions.js";
import { DRAFT_NOTE_ID, noteTitle, type ReaderNotesState } from "./use-reader-notes.js";

export { NoteBody };

export function NoteCard({ note, anchor, editing, notes, important, onBack, onCite }: {
  note: ReaderNote | null;
  anchor: ReaderNoteAnchor;
  editing: boolean;
  notes: ReaderNotesState;
  /** 能标重点的地方才给（「书本」上的便签不给，在笔记面板里标）。 */
  important?: { on: boolean; toggle: () => void };
  onBack?: (note: ReaderNote) => void;
  onCite?: (ref: string) => void;
}): ReactElement {
  const id = note?.id ?? DRAFT_NOTE_ID;
  const [text, setText] = useState(note?.body ?? "");
  const versions = useNoteVersions(note, notes.history, { writing: editing, now: true });
  const [busy, setBusy] = useState(false);
  useEffect(() => setText(note?.body ?? ""), [note?.body, editing]);
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
    } catch {
      // 错误写在卡片底下（notes.error）。
    } finally {
      setBusy(false);
    }
  };
  const save = () => { if (text.trim()) void run(() => notes.save(id, text.trim())); };
  return (
    <div
      className="reader-note-card reader-floating-surface"
      role="dialog"
      aria-label={note ? `笔记：${noteTitle(note.body)}` : "记一笔"}
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          notes.close();
        }
      }}
    >
      <div className="reader-note-head">
        <StickyIcon {...ITEM_ICON} aria-hidden />
        <span>{`第 ${anchor.page} 页${anchor.selectedText ? ` · ${[...anchor.selectedText].slice(0, 18).join("")}${[...anchor.selectedText].length > 18 ? "…" : ""}` : ""}`}</span>
        <Button className="reader-note-icon" aria-label="收起" title="收起" onClick={notes.close}><CloseIcon {...ITEM_ICON} aria-hidden /></Button>
      </div>
      {editing ? (
        <form className="reader-note-edit" onSubmit={(event) => { event.preventDefault(); save(); }}>
          <NoteInput
            autoFocus
            rows={5}
            value={text}
            placeholder="记点什么"
            label="笔记正文"
            onChange={setText}
            onSubmit={save}
            // 写了字按 Esc 是写完，不是扔掉；要扔掉点「取消」。
            onEscape={() => { if (text.trim() && text !== (note?.body ?? "")) save(); else notes.close(); }}
          />
          <div className="reader-note-actions">
            <Button type="button" variant="ghost" size="sm" onClick={() => (note ? notes.setOpen({ id, editing: false }) : notes.close())}>取消</Button>
            <Button type="submit" variant="primary" size="sm" pending={busy} disabled={!text.trim()}>存</Button>
          </div>
        </form>
      ) : note && versions?.open ? (
        <NoteVersions note={note} versions={versions} onCite={onCite} />
      ) : note ? (
        <>
          <NoteBody body={note.body} onCite={onCite} />
          <NoteMixed mix={notes.history.mixed[note.id]} versions={versions} />
          <div className="reader-note-actions">
            {note.source && onBack ? (
              <Button variant="ghost" size="sm" onClick={() => onBack(note)} title="打开对话，滚到存这条笔记的那一问">
                <AskIcon {...ITEM_ICON} aria-hidden />回到对话
              </Button>
            ) : null}
            <span className="reader-note-spacer" />
            {important ? (
              <Button className="reader-note-icon" aria-pressed={important.on} aria-label={important.on ? "取消重点" : "标为重点"} title={important.on ? "取消重点" : "标为重点"} onClick={important.toggle}>
                {important.on ? <ImportantOnIcon {...ITEM_ICON} aria-hidden /> : <ImportantIcon {...ITEM_ICON} aria-hidden />}
              </Button>
            ) : null}
            {versions ? <NoteVersionsButton versions={versions} /> : null}
            {/* 删掉不先问：底下浮一句「已删除 · 撤销」（annotations/AnnotationUndo，2026-12-24）。 */}
            <Button className="reader-note-icon" disabled={busy} aria-label="删掉这条笔记" title="删掉" onClick={() => void run(() => notes.remove(note.id))}><DeleteIcon {...ITEM_ICON} aria-hidden /></Button>
            <Button className="reader-note-icon" aria-label="改这条笔记" title="改" onClick={() => notes.setOpen({ id: note.id, editing: true })}><EditIcon {...ITEM_ICON} aria-hidden /></Button>
          </div>
        </>
      ) : null}
      {notes.error ? <p className="reader-note-error" role="alert">{notes.error}</p> : null}
    </div>
  );
}
