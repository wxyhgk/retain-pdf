/** 一条笔记的旧正文，就地看（2026-12-26）：上面是选着的那一份和现在差在哪，下面列着留下来的几份，看好了「换回这一份」。
 * 笔记面板、页边、浮卡都用它；问和换在 use-note-versions。 */
import type { ReactElement } from "react";
import { Button } from "@retainpdf/ui";
import { HistoryIcon, ITEM_ICON } from "@retainpdf/icons";

import type { ReaderNote } from "../../contracts/ask.js";
import { NoteBody, NoteChanges } from "./note-text.js";
import { replacedAt, type NoteVersionsState } from "./use-note-versions.js";
import { noteTitle, type NoteHistory } from "./use-reader-notes.js";

export function NoteVersions({ note, versions, canWrite = true, onCite }: { note: ReaderNote; versions: NoteVersionsState; canWrite?: boolean; onCite?: (ref: string) => void }): ReactElement {
  const { list, picked, pick, restore, close, busy, error } = versions;
  const changed = picked?.body != null;
  return (
    <div className="reader-note-versions">
      {changed ? <NoteChanges old={picked.body!} now={note.body} /> : <NoteBody body={note.body} onCite={onCite} />}
      {list?.length ? (
        <ul className="reader-note-versions-list" aria-label="留着的旧的">
          <li><Button className="reader-note-version" aria-pressed={!picked} onClick={() => pick(null)}>现在的</Button></li>
          {list.map((version) => (
            <li key={version.id}>
              <Button className="reader-note-version" aria-pressed={picked?.id === version.id} onClick={() => pick(version.id)}>
                <span>{replacedAt(version.replacedAt)} 换下的</span>
                <span className="reader-note-version-line">{noteTitle(version.preview, 60)}</span>
              </Button>
            </li>
          ))}
        </ul>
      ) : <p className="reader-note-versions-hint">{list ? "还没有旧的：改掉的字会留一份" : error ? null : "正在读…"}</p>}
      {error ? <p className="reader-note-error" role="alert">{error}</p> : null}
      <div className="reader-note-versions-words">
        {canWrite && picked ? <Button className="reader-note-versions-word" disabled={!changed || busy} onClick={restore}>换回这一份</Button> : null}
        <Button className="reader-note-versions-word" onClick={close}>收起</Button>
      </div>
      {changed ? <p className="reader-note-versions-hint">划掉：那时还没有　灰底：现在没有了</p> : null}
    </div>
  );
}

/** 动作里的那个钟；没有旧的就灰着，原因在悬停里。 */
export function NoteVersionsButton({ versions }: { versions: NoteVersionsState }): ReactElement {
  return (
    <Button className="reader-note-icon" disabled={Boolean(versions.blocked)} aria-expanded={versions.open} aria-label="看旧的" title={versions.blocked || "看旧的"} onClick={versions.toggle}>
      <HistoryIcon {...ITEM_ICON} aria-hidden />
    </Button>
  );
}

/** 刚才存的时候别处也改过：一行灰字，下次改完就没了。 */
export function NoteMixed({ mix, versions }: { mix: NoteHistory["mixed"][string] | undefined; versions: NoteVersionsState | null }): ReactElement | null {
  if (!mix || versions?.open) return null;
  return (
    <p className="reader-note-mixed" role="status">
      {mix === "both" ? "同一段两边都改过，上下都留着" : "别处也改过，合在一起了"}
      {versions && !versions.blocked ? <Button className="reader-note-versions-word" onClick={versions.toggle}>看旧的</Button> : null}
    </p>
  );
}
