/** 书页上的笔记（2026-11-29）：右边白边里一个小便签，悬停看头一行；点开浮卡（Markdown 和公式照样画），能改、删、回到对话。
 * 右键「在这里记一笔」那张还没存的也画在这里，开着改。和左边的「?」（ReaderAskMarks）分两边，不挤。 */
import { useEffect, useRef, useState, type ReactElement } from "react";
import { Button, Textarea } from "@retainpdf/ui";
import { MessageSquareText, Pencil, StickyNote, Trash2, X } from "lucide-react";

import type { ReaderNote, ReaderNoteAnchor } from "../../contracts/ask.js";
import { extractMarkdownMath, materializeMarkdownMathHtml } from "../../shared/content/markdown-math.js";
import { loadMarked, mountRenderedMarkdown } from "../../shared/content/markdown-render.js";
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
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let alive = true;
    element.textContent = body;
    void (async () => {
      try {
        const { marked } = await loadMarked();
        const { text, slots } = extractMarkdownMath(citeMarks(body), { bareLatex: true });
        const parsed = String(marked.parse(text, { async: false }));
        const html = slots.length ? await materializeMarkdownMathHtml(parsed, slots) : parsed;
        if (alive) mountRenderedMarkdown(element, html, "");
      } catch {
        // 画不出来就留着原文。
      }
    })();
    return () => { alive = false; };
  }, [body]);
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

function NoteCard({ note, anchor, editing, notes, onBack, onCite }: {
  note: ReaderNote | null;
  anchor: ReaderNoteAnchor;
  editing: boolean;
  notes: ReaderNotesState;
  onBack?: (note: ReaderNote) => void;
  onCite?: (ref: string) => void;
}): ReactElement {
  const id = note?.id ?? DRAFT_NOTE_ID;
  const [text, setText] = useState(note?.body ?? "");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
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
        <StickyNote size={13} aria-hidden />
        <span>{`第 ${anchor.page} 页${anchor.selectedText ? ` · ${[...anchor.selectedText].slice(0, 18).join("")}${[...anchor.selectedText].length > 18 ? "…" : ""}` : ""}`}</span>
        <Button className="reader-note-icon" aria-label="收起" title="收起" onClick={notes.close}><X size={13} aria-hidden /></Button>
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
                <MessageSquareText size={13} aria-hidden />回到对话
              </Button>
            ) : null}
            <span className="reader-note-spacer" />
            {confirmDelete ? (
              <>
                <span className="reader-note-confirm">删掉这条？</span>
                <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>不删</Button>
                <Button variant="danger" size="sm" pending={busy} onClick={() => void run(() => notes.remove(note.id))}>删</Button>
              </>
            ) : (
              <>
                <Button className="reader-note-icon" aria-label="删掉这条笔记" title="删掉" onClick={() => setConfirmDelete(true)}><Trash2 size={13} aria-hidden /></Button>
                <Button className="reader-note-icon" aria-label="改这条笔记" title="改" onClick={() => notes.setOpen({ id: note.id, editing: true })}><Pencil size={13} aria-hidden /></Button>
              </>
            )}
          </div>
        </>
      ) : null}
      {notes.error ? <p className="reader-note-error" role="alert">{notes.error}</p> : null}
    </div>
  );
}

/** 一页上的笔记：便签按页内高低摆在右边白边，开着的那张旁边浮卡片。 */
export function ReaderNotePins({ notes, page, height, onBack, onCite, pane, single = true }: {
  notes: ReaderNotesState;
  page: number;
  /** 这一页画出来多高（像素）。 */
  height: number;
  onBack?: (note: ReaderNote) => void;
  /** 笔记里的出处角标点了（跳到书页那一处）。 */
  onCite?: ((ref: string) => void) | null;
  /** 画在哪一栏；对照时（single 是 false）卡片只在笔记钉的那一栏弹，两栏不重复。 */
  pane?: "source" | "translated" | "compare";
  single?: boolean;
}): ReactElement | null {
  const here = notes.notes.filter((note) => note.anchor.page === page);
  const draft = notes.draft && notes.draft.page === page ? notes.draft : null;
  if (!here.length && !draft) return null;
  const top = (anchor: ReaderNoteAnchor) => Math.round((anchor.point?.y ?? 0.04) * height);
  const pins: { note: ReaderNote | null; anchor: ReaderNoteAnchor; id: string }[] = [
    ...here.map((note) => ({ note, anchor: note.anchor, id: note.id })),
    ...(draft ? [{ note: null, anchor: draft, id: DRAFT_NOTE_ID }] : []),
  ];
  return (
    <div className="reader-note-pins" aria-label="这一页的笔记">
      {pins.map(({ note, anchor, id }) => {
        const open = notes.open?.id === id;
        return (
          <div key={id} className="reader-note-pin-slot" style={{ top: top(anchor) }} data-open={open ? "true" : undefined}>
            <Button
              className="reader-note-pin"
              data-draft={note ? undefined : "true"}
              aria-expanded={open}
              aria-label={note ? `笔记：${noteTitle(note.body)}` : "正在记的这一笔"}
              title={note ? noteTitle(note.body, 80) : "正在记的这一笔"}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => (open ? notes.close() : notes.setOpen({ id, editing: !note }))}
            >
              <StickyNote size={12} aria-hidden />
            </Button>
            {open && (single || !pane || pane === anchor.pane) ? <NoteCard note={note} anchor={anchor} editing={notes.open?.editing ?? false} notes={notes} onBack={onBack} onCite={onCite ?? undefined} /> : null}
          </div>
        );
      })}
    </div>
  );
}
