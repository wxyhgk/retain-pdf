import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import type { BoardScript } from "../script/types.js";
import type { BoardElement, SourceRef } from "./board-doc.js";
import { type FormulaImage } from "./formula.js";
export type PlayStep = {
    say: string;
    add: BoardElement[];
    /** 这一步擦掉的（编号）。 */
    erase: string[];
    /** 镜头看向哪几样；没有就看这一步新加的。 */
    look: string[];
};
export type CompiledLesson = {
    steps: PlayStep[];
    files: FormulaImage["file"][];
};
type LessonHead = {
    id: string;
    title: string;
    source: SourceRef;
};
export declare function compileLesson(script: BoardScript, head: LessonHead, origin: {
    x: number;
    y: number;
}, prefix: string): Promise<CompiledLesson>;
/** 画一步：新的淡入（箭头从起点长出来），要擦的淡出。中间几帧不进撤销，最后记一笔：⌘Z 一次撤一整步。 */
export declare function playStep(api: ExcalidrawImperativeAPI, step: PlayStep, still?: boolean, ms?: number): Promise<void>;
export {};
