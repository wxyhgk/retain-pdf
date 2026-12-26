import { type RefObject } from "react";
export type ReaderShellApi = {
    shellRef: RefObject<HTMLDivElement | null>;
    /** same node as shellRef.current; state for children that need re-render when mounted */
    shellEl: HTMLElement | null;
    /** 书页能用的宽度：钉住的旁注那一条已经扣掉。 */
    shellWidth: number;
    /** 旁注钉在右边、这会儿放得下：让出这么多；没有是 0。 */
    notesRoom: number;
    /** 放不放得下旁注那一条（图钉给不给点）。 */
    notesFit: boolean;
    bindShell: (node: HTMLDivElement | null) => void;
};
/** notesPinned：右边钉着旁注（use-side-pins）。 */
export declare function useReaderShell(notesPinned?: boolean): ReaderShellApi;
//# sourceMappingURL=use-reader-shell.d.ts.map