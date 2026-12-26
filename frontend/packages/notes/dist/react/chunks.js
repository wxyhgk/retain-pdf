function once(load) {
    let pending = null;
    let loaded = null;
    return {
        get() {
            pending ??= load().then((chunk) => (loaded = chunk), (error) => {
                pending = null;
                throw error;
            });
            return pending;
        },
        ready: () => loaded,
    };
}
export const rendererChunk = once(() => import('../view/render-note.js'));
export const editorChunk = once(() => import('../editor/create-note-editor.js'));
/** 看样子就要写了（打开笔记面板、点开一条）：先把编辑器下好，点进去时直接能写。 */
export function preloadNoteEditor() {
    void editorChunk.get().catch(() => { });
}
