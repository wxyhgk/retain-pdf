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
export const compareChunk = once(() => import('../view/compare.js'));
/** 一条笔记两边都改了（`base` 是动笔时的样子）：合成一份，两边写的都在。 */
export async function mergeNotes(base, mine, theirs) {
    return (await compareChunk.get()).mergeNote(base, mine, theirs);
}
/** 看样子就要写了（打开笔记面板、点开一条）：先把编辑器下好，点进去时直接能写。 */
export function preloadNoteEditor() {
    void editorChunk.get().catch(() => { });
}
