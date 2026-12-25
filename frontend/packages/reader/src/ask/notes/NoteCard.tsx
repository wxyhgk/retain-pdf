/** 一条笔记的浮卡（2026-11-29）：Markdown 和公式照样画，能改、删、回到对话；右键「在这里记一笔」那张还没存的也是它，开着改。
 * 「书本」上的便签、页边写不下时点号码弹出来的都是这张；页边写得下就直接写在页边（annotations/AnnotationMargin）。 */
import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { Button, Textarea } from "@retainpdf/ui";
import { AskIcon, CloseIcon, DeleteIcon, EditIcon, ImportantIcon, ImportantOnIcon, ITEM_ICON, StickyIcon } from "@retainpdf/icons";

import type { ReaderNote, ReaderNoteAnchor } from "../../contracts/ask.js";
import { useMarkdownBody } from "../../shared/react/use-markdown-body.js";
import { DRAFT_NOTE_ID, noteTitle, type ReaderNotesState } from "./use-reader-notes.js";

const CITE_MARK = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;

/** 从回答存下来的出处 [[段号#句号]] 换成按先后编号的角标（行内代码里的不动），原文照存。 */
export function citeMarks(body: string): string {
  const numbers = new Map<string, number>();
  return body.split(/(`[^`\n]*`)/).map((part) => (part.startsWith("`") ? part : part.replace(CITE_MARK, (_, ref: string) => {
    if (!numbers.has(ref)) numbers.set(ref, numbers.size + 1);
    return `<sup class="reader-note-cite" data-ref="${ref.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${numbers.get(ref)}</sup>`;
  }))).join("");
}

/** 正文：marked 加公式（和 Markdown 面板同一套），消毒后挂上去；出处角标点了交给 onCite。 */
export function NoteBody({ body, onCite }: { body: string; onCite?: (ref: string) => void }): ReactElement {
  const host = useRef<HTMLDivElement | null>(null);
  useMarkdownBody(host, useMemo(() => citeMarks(body), [body]));
  return (
    <div
      ref={host}
      className="reader-note-body"
      data-cites={onCite ? "true" : undefined}
      onClick={(event) => {
        const ref = (event.target as Element).closest?.("sup.reader-note-cite")?.getAttribute("data-ref");
        if (ref && onCite) onCite(ref);
      }}
    />
  );
}

export function NoteCard({ note, anchor, editing, notes, important, onBack, onCite }: {
  note: ReaderNote | null;
  anchor: ReaderNoteAnchor;
  editing: boolean;
  notes: ReaderNotesState;
  /** 能标重点的地方才给（「书本」上的便签不给，在批注面板里标）。 */
  important?: { on: boolean; toggle: () => void };
  onBack?: (note: ReaderNote) => void;
  onCite?: (ref: string) => void;
}): ReactElement {
  const id = note?.id ?? DRAFT_NOTE_ID;
  const [text, setText] = useState(note?.body ?? "");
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
        <form className="reader-note-edit" onSubmit={(event) => { event.preventDefault(); if (text.trim()) void run(() => notes.save(id, text.trim())); }}>
          <Textarea
            autoFocus
            rows={5}
            value={text}
            placeholder="记点什么（Markdown，公式写 $…$）"
            aria-label="笔记正文"
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                if (text.trim()) void run(() => notes.save(id, text.trim()));
              }
            }}
          />
          <div className="reader-note-actions">
            <Button type="button" variant="ghost" size="sm" onClick={() => (note ? notes.setOpen({ id, editing: false }) : notes.close())}>取消</Button>
            <Button type="submit" variant="primary" size="sm" pending={busy} disabled={!text.trim()}>存</Button>
          </div>
        </form>
      ) : note ? (
        <>
          <NoteBody body={note.body} onCite={onCite} />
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
