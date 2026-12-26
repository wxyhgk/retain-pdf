/**
 * 按需下载的代码：画笔记的（KaTeX、remark）、写笔记的（再加 ProseMirror、Milkdown）、比较和合并两份正文的。打开阅读页时都不下载，
 * 用到才下；没下成的下次再试，这期间显示原文、用普通输入框。
 */
import type { NoteMix } from '../markdown/three-way-merge.js';
export declare const rendererChunk: {
    get(): Promise<typeof import("../view/render-note.js")>;
    ready(): typeof import("../view/render-note.js") | null;
};
export declare const editorChunk: {
    get(): Promise<typeof import("../editor/create-note-editor.js")>;
    ready(): typeof import("../editor/create-note-editor.js") | null;
};
export declare const compareChunk: {
    get(): Promise<typeof import("../view/compare.js")>;
    ready(): typeof import("../view/compare.js") | null;
};
/** 一条笔记两边都改了（`base` 是动笔时的样子）：合成一份，两边写的都在。 */
export declare function mergeNotes(base: string, mine: string, theirs: string): Promise<{
    body: string;
    mix: NoteMix | null;
}>;
/** 看样子就要写了（打开笔记面板、点开一条）：先把编辑器下好，点进去时直接能写。 */
export declare function preloadNoteEditor(): void;
