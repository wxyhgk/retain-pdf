export declare const rendererChunk: {
    get(): Promise<typeof import("../view/render-note.js")>;
    ready(): typeof import("../view/render-note.js") | null;
};
export declare const editorChunk: {
    get(): Promise<typeof import("../editor/create-note-editor.js")>;
    ready(): typeof import("../editor/create-note-editor.js") | null;
};
/** 看样子就要写了（打开笔记面板、点开一条）：先把编辑器下好，点进去时直接能写。 */
export declare function preloadNoteEditor(): void;
