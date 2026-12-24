import { type Dispatch, type ReactElement, type ReactNode, type SetStateAction } from "react";
import { type ReaderNotesState } from "../ask/notes/use-reader-notes.js";
import type { ReaderNote } from "../contracts/ask.js";
import type { ReaderHighlight } from "../contracts/highlights.js";
import type { ReaderExtension } from "../extensions/types.js";
import { type ReaderHighlights } from "../hooks/use-reader-highlights.js";
import { type ReaderAnnotation } from "../shared/content/reader-annotations.js";
export declare const ANNOTATIONS_PANEL_ID = "annotations";
/** 眼下指着哪一条：在列表里点的，书页上那一条亮一下；在书页上点的，列表滚到那一条。 */
export type AnnotationFocus = {
    key: string;
    from: "list" | "page";
    serial: number;
};
export type RemovedAnnotation = {
    label: string;
    restore: () => Promise<unknown>;
    serial: number;
};
/** 笔记卡、面板都要、但只有提问那边做得到的两件事；提问没开（没有端口）就没有。 */
export type AnnotationBridge = {
    backToConversation?: (note: ReaderNote) => void;
    openCitation?: ((ref: string) => void) | null;
};
export type ReaderAnnotationsState = {
    /** 能不能划高亮、能不能写字（宿主给没给端口、这本书在不在书库）。 */
    canHighlight: boolean;
    canWrite: boolean;
    highlights: ReaderHighlights;
    /** remove 换成了能撤销的。 */
    notes: ReaderNotesState;
    annotations: readonly ReaderAnnotation[];
    focus: AnnotationFocus | null;
    point: (key: string, from: AnnotationFocus["from"]) => void;
    /** 面板里正在写的那一条。 */
    editing: string | null;
    setEditing: Dispatch<SetStateAction<string | null>>;
    /** 打开面板，开始给这条高亮写批注。 */
    annotate: (highlight: ReaderHighlight) => void;
    /** 存这一条写的字：没有就新建，清空了就是删掉批注。没存成会抛错。 */
    saveBody: (entry: ReaderAnnotation, body: string) => Promise<void>;
    remove: (entry: ReaderAnnotation) => Promise<void>;
    removed: RemovedAnnotation | null;
    undo: () => void;
    bridge: {
        current: AnnotationBridge;
    };
};
export declare function useReaderAnnotations(): ReaderAnnotationsState;
export declare function ReaderAnnotationsProvider({ children }: {
    children: ReactNode;
}): ReactElement;
/** 批注状态包着所有扩展。memo：阅读页重画不带着它重画，理由和 ReaderExtensionOutlets 一样。 */
export declare const ReaderAnnotationsRoot: import("react").MemoExoticComponent<({ extensions }: {
    extensions: readonly ReaderExtension[];
}) => ReactElement>;
//# sourceMappingURL=annotations-state.d.ts.map