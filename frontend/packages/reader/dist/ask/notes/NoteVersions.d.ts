/** 一条笔记的旧正文，就地看（2026-12-26）：上面是选着的那一份和现在差在哪，下面列着留下来的几份，看好了「换回这一份」。
 * 笔记面板、页边、浮卡都用它；问和换在 use-note-versions。 */
import type { ReactElement } from "react";
import type { ReaderNote } from "../../contracts/ask.js";
import { type NoteVersionsState } from "./use-note-versions.js";
import { type NoteHistory } from "./use-reader-notes.js";
export declare function NoteVersions({ note, versions, canWrite, onCite }: {
    note: ReaderNote;
    versions: NoteVersionsState;
    canWrite?: boolean;
    onCite?: (ref: string) => void;
}): ReactElement;
/** 动作里的那个钟；没有旧的就灰着，原因在悬停里。 */
export declare function NoteVersionsButton({ versions }: {
    versions: NoteVersionsState;
}): ReactElement;
/** 刚才存的时候别处也改过：一行灰字，下次改完就没了。 */
export declare function NoteMixed({ mix, versions }: {
    mix: NoteHistory["mixed"][string] | undefined;
    versions: NoteVersionsState | null;
}): ReactElement | null;
//# sourceMappingURL=NoteVersions.d.ts.map