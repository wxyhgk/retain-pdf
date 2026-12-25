import { type ReactElement, type ReactNode, type Ref } from "react";
import { type BoardDoc, type BoardLesson, type SourceRef } from "./board-doc.js";
export type BoardHandle = {
    insertQuote(quote: {
        text: string;
        source: SourceRef;
    }): void;
    insertImage(image: {
        dataURL: string;
        w: number;
        h: number;
        source: SourceRef;
    }): void;
    /** 排不出来时抛错。 */
    insertFormula(tex: string, source?: SourceRef): Promise<void>;
    /** 一步一步画；同一份讲过的收掉重画。 */
    playLesson(lesson: BoardLesson): Promise<void>;
    exportPng(): Promise<Blob>;
    /** 现在板上是什么（存盘用）；讲解由外面拼上。 */
    snapshot(): Omit<BoardDoc, "lessons">;
    /** 另一个窗口也改过：合好的放上来，不进撤销。 */
    merge(doc: BoardDoc): void;
    focus(): void;
};
export type ReadingBoardProps = {
    handle: Ref<BoardHandle>;
    theme: "light" | "dark";
    initial: BoardDoc;
    /** 画布好了，可以往上放东西了。 */
    onReady: () => void;
    /** 画布要卸掉了，最后的样子（这时 handle 已经不能用）。 */
    onLeave: (board: Omit<BoardDoc, "lessons">) => void;
    /** 点了「↖ 第 N 页」。 */
    onOpenSource: (source: SourceRef) => void;
    /** 点了讲解的标题：再讲一遍。 */
    onReplay: (lessonId: string) => void;
    /** 白板上按 ⌘F：交给阅读页。 */
    onFind: () => void;
    onChange: () => void;
    onExport: () => void;
    crop?: {
        onCrop: () => void;
        why?: string;
    };
    /** 画板底下的一条（正在写讲解、没存上……）；正在讲的时候让给字幕。 */
    notice?: ReactNode;
};
export declare function ReadingBoard({ handle, theme, initial, onReady, onLeave, onOpenSource, onReplay, onFind, onChange, onExport, crop, notice }: ReadingBoardProps): ReactElement;
