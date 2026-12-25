import { type Dispatch, type ReactElement, type ReactNode, type SetStateAction } from "react";
import { type ReaderNotesState } from "../ask/notes/use-reader-notes.js";
import type { ReaderNote } from "../contracts/ask.js";
import type { ReaderHighlight } from "../contracts/highlights.js";
import type { ReaderExtension } from "../extensions/types.js";
import { type ReaderHighlights } from "../hooks/use-reader-highlights.js";
import { type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import { type AnnotationSaver } from "./use-annotation-saver.js";
import { type RemovedAnnotations } from "./use-annotation-undo.js";
export declare const ANNOTATIONS_PANEL_ID = "annotations";
/** 眼下指着哪一条：在列表里点的，书页上那一条亮一下；在书页上点的，列表滚到那一条。 */
export type AnnotationFocus = {
    key: string;
    from: "list" | "page";
    serial: number;
};
export type PanelView = "all" | "notes" | "quiz";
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
    /** 开始给这条高亮写批注：页边够宽就写在页边、手机上写在裂开的缝里（margin/），不够宽、面板已经开着就写在面板里。 */
    annotate: (highlight: ReaderHighlight) => void;
    /** 草稿、排队存、没存成的原因。 */
    saver: AnnotationSaver;
    remove: (entry: ReaderAnnotation) => Promise<void>;
    removed: RemovedAnnotations | null;
    undo: () => void;
    /** 别的扩展删了东西也走这一条「已删除 · 撤销」。 */
    offerUndo: (label: string, restore: () => Promise<void>) => void;
    /** 面板最上面留给复习的地方（quiz/）：面板开着才有元素；占着时批注那一行跟在它下面。 */
    top: {
        host: HTMLElement | null;
        setHost: (host: HTMLElement | null) => void;
        taken: boolean;
        setTaken: (taken: boolean) => void;
    };
    /** 批注面板里看哪些：右上角的「笔记」只看写过的，「考题」只看题；从别处打开是都看。点开着的那个字就收起。 */
    view: PanelView;
    toggleView: (view: "notes" | "quiz") => void;
    /** 页边开着的是哪条问过的、做过的题（笔记开没开在 notes.open）；页边同一时间只开一条。 */
    margin: {
        open: string | null;
        setOpen: (key: string | null) => void;
    };
    /** 没删成的原因（面板关着时在书页底下说一句，几秒后自己没）。 */
    problem: string;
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