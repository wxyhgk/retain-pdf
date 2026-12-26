// 自己写的，写在页边（margin/）：高亮上的批注、右键记的一笔、从回答存的，点字就地改，点到别处就存。
// 怎么存、没存成留着，和笔记面板是同一套（use-annotation-saver），两边不会同时开着编辑框。
import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";
import { preloadNoteEditor } from "@retainpdf/notes";

import { NoteCard } from "../ask/notes/NoteCard.js";
import { NOTE_CLICKABLE, NoteBody, NoteInput } from "../ask/notes/note-text.js";
import { NoteMixed, NoteVersions } from "../ask/notes/NoteVersions.js";
import { useNoteVersions } from "../ask/notes/use-note-versions.js";
import { DRAFT_NOTE_ID, noteTitle, type NoteHistory, type ReaderNotesState } from "../ask/notes/use-reader-notes.js";
import type { ReaderMarginEntry } from "../extensions/types.js";
import { useReaderApi } from "../extensions/registry.js";
import type { ReaderAnnotation } from "../shared/content/reader-annotations.js";
import { AnnotationEditor } from "./AnnotationEditor.js";
import { ANNOTATIONS_PANEL_ID, useReaderAnnotations, type ReaderAnnotationsState } from "./annotations-state.js";

function MarginAnnotation({ entry, writing, focused, state, onDone }: {
  entry: ReaderAnnotation;
  writing: boolean;
  focused: boolean;
  state: Pick<ReaderAnnotationsState, "saver" | "setEditing" | "setImportant" | "remove" | "bridge" | "canWrite"> & { history: NoteHistory };
  /** 写完了：留着看，还是整条收起。 */
  onDone: () => void;
}): ReactElement {
  const { saver, setEditing, setImportant, remove, bridge, canWrite, history } = state;
  const versions = useNoteVersions(entry.note ?? null, history, { writing, now: true });
  const onCite = (ref: string) => bridge.current.openCitation?.(ref);
  const source = entry.note?.source && bridge.current.backToConversation ? entry.note : null;
  const quote = entry.quote ? <p className="reader-margin-quote">{entry.quote}</p> : null;
  const clicked = useRef<{ x: number; y: number } | null>(null);
  // 点开了一条，多半接着要改：先把编辑器下好。
  useEffect(() => { if (canWrite) preloadNoteEditor(); }, [canWrite]);
  if (writing) {
    return <>{quote}<AnnotationEditor key={saver.merges[entry.key] ?? 0} entry={entry} saver={saver} focused={focused} at={clicked.current} onDone={() => { clicked.current = null; onDone(); }} /></>;
  }
  if (versions?.open && entry.note) return <>{quote}<NoteVersions note={entry.note} versions={versions} canWrite={canWrite} onCite={onCite} /></>;
  return (
    <>
      {quote}
      <div
        className="reader-margin-text"
        onClick={(event) => {
          // 点链接、点出处角标、拖选字都不算要改。
          if (!canWrite || (event.target as Element).closest(NOTE_CLICKABLE) || globalThis.getSelection?.()?.isCollapsed === false) return;
          clicked.current = { x: event.clientX, y: event.clientY };
          setEditing(entry.key);
        }}
      >
        <NoteBody body={entry.body} onCite={onCite} />
      </div>
      {entry.note ? <NoteMixed mix={history.mixed[entry.note.id]} versions={versions} /> : null}
      <div className="reader-margin-words">
        {canWrite ? <Button className="reader-margin-word" onClick={() => setEditing(entry.key)}>改</Button> : null}
        {canWrite ? <Button className="reader-margin-word" onClick={() => void setImportant(entry, !entry.important)}>{entry.important ? "取消重点" : "标为重点"}</Button> : null}
        <Button className="reader-margin-word" onClick={() => void remove(entry).catch(() => {})}>删</Button>
        {versions ? <Button className="reader-margin-word" disabled={Boolean(versions.blocked)} title={versions.blocked || undefined} onClick={versions.toggle}>旧的</Button> : null}
        {source ? <Button className="reader-margin-word" title="打开对话，滚到存这条笔记的那一问" onClick={() => bridge.current.backToConversation?.(source)}>回到对话</Button> : null}
      </div>
    </>
  );
}

/** 右键「在这里记一笔」还没存的：点到别处、Esc、⌘Enter 都算写完，空着就不要了。 */
function MarginDraft({ notes }: { notes: ReaderNotesState }): ReactElement {
  const [text, setText] = useState("");
  const saving = useRef(false);
  const finish = async () => {
    if (saving.current) return;
    if (!text.trim()) {
      notes.close();
      return;
    }
    saving.current = true;
    // 没存成的原因在 notes.error，框和字都留着。
    await notes.save(DRAFT_NOTE_ID, text.trim()).catch(() => {});
    saving.current = false;
  };
  return (
    <div className="reader-annotation-editor">
      <NoteInput
        autoFocus
        value={text}
        placeholder="写点什么"
        label="笔记"
        onChange={setText}
        // 切到别的窗口也会失焦：不算写完。
        onBlur={() => { if (document.hasFocus()) void finish(); }}
        onSubmit={() => void finish()}
        onEscape={() => void finish()}
      />
      {notes.error ? <p className="reader-annotation-failure" role="alert">没存成：{notes.error}</p> : null}
    </div>
  );
}

/** 写了字的都在页边有一条；只划了没写的不占地方。 */
export function useAnnotationMargin(): readonly ReaderMarginEntry[] {
  const { activePanel } = useReaderApi();
  const { annotations, notes, editing, setEditing, saver, setImportant, remove, bridge, canWrite } = useReaderAnnotations();
  const { open, draft, setOpen, close } = notes;
  // 面板开着时在面板里写。
  const inPanel = activePanel === ANNOTATIONS_PANEL_ID;
  return useMemo<ReaderMarginEntry[]>(() => {
    if (!canWrite) return [];
    const state = { saver, setEditing, setImportant, remove, bridge, canWrite, history: notes.history };
    const onBack = (note: Parameters<NonNullable<typeof bridge.current.backToConversation>>[0]) => bridge.current.backToConversation?.(note);
    const onCite = (ref: string) => bridge.current.openCitation?.(ref);
    const list = annotations.flatMap((entry): ReaderMarginEntry[] => {
      const { key, note, page, pane, y } = entry;
      const focused = !inPanel && editing === key;
      const failed = !inPanel && Boolean(saver.failures[key]);
      const writing = focused || failed;
      if (!note && !writing) return [];
      const shown = writing || Boolean(note && open?.id === note.id);
      const collapse = () => {
        setEditing((current) => (current === key ? null : current));
        close();
      };
      const title = note ? noteTitle(note.body, 80) : "正在写";
      const last = entry.highlight?.rects.at(-1);
      return [{
        key, kind: "note", page, pane, y, title,
        ...(last ? { foot: { x: last.x, y: last.y + last.h } } : null),
        label: `${note ? "笔记" : "批注"}：${title}`,
        open: shown,
        toggle: (next) => {
          if (!next) collapse();
          else if (note) {
            setEditing(null);
            setOpen({ id: note.id, editing: false });
          }
        },
        body: (floating) => {
          const written = (
            <MarginAnnotation
              entry={entry}
              writing={writing}
              focused={focused}
              state={state}
              onDone={() => setEditing((current) => (current === key ? null : current))}
            />
          );
          if (!floating) return written;
          return note && !writing
            ? <NoteCard note={note} anchor={note.anchor} editing={open?.editing ?? false} notes={notes} important={{ on: entry.important, toggle: () => void setImportant(entry, !entry.important) }} onBack={bridge.current.backToConversation ? onBack : undefined} onCite={onCite} />
            : <div className="reader-note-card reader-floating-surface">{written}</div>;
        },
      }];
    });
    if (draft) {
      list.push({
        key: `note:${DRAFT_NOTE_ID}`, kind: "note", page: draft.page, pane: draft.pane, y: draft.point?.y ?? 0.04,
        title: "正在记", label: "正在记的这一笔", fresh: true,
        open: open?.id === DRAFT_NOTE_ID,
        toggle: (next) => { if (!next) close(); },
        body: (floating) => (floating ? <NoteCard note={null} anchor={draft} editing notes={notes} /> : <MarginDraft notes={notes} />),
      });
    }
    return list;
  }, [annotations, notes, open, draft, setOpen, close, editing, setEditing, saver, setImportant, remove, bridge, canWrite, inPanel]);
}
