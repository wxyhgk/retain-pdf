import type { ReaderNote, ReaderNoteVersion } from "../../contracts/ask.js";
import type { NoteHistory } from "./use-reader-notes.js";
/** 「今天 14:20」。 */
export declare function replacedAt(at: string, now?: Date): string;
export type NoteVersionsState = {
    open: boolean;
    /** 开、收；看不了时灰着，原因在这里。 */
    toggle: () => void;
    close: () => void;
    blocked: string;
    list: readonly ReaderNoteVersion[] | null;
    /** 看着哪一份，和它的正文（还没读来是空的）；没有就是看着现在的。 */
    picked: {
        id: string;
        body: string | null;
    } | null;
    pick: (id: string | null) => void;
    restore: () => void;
    busy: boolean;
    error: string;
    /** 放在整条上：移上来、走到时先问一声。 */
    warm: {
        onPointerEnter: () => void;
        onPointerLeave: () => void;
        onFocus: () => void;
    };
};
/** writing：正在写，不给看旧的。now：一出来就问（页边点开的那条、浮卡）。 */
export declare function useNoteVersions(note: ReaderNote | null, history: NoteHistory | null, { writing, now }?: {
    now?: boolean;
    writing?: boolean;
}): NoteVersionsState | null;
//# sourceMappingURL=use-note-versions.d.ts.map