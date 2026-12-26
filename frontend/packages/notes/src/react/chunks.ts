/**
 * 按需下载的代码：画笔记的（KaTeX、remark）、写笔记的（再加 ProseMirror、Milkdown）、比较和合并两份正文的。打开阅读页时都不下载，
 * 用到才下；没下成的下次再试，这期间显示原文、用普通输入框。
 */
import type { NoteMix } from '../markdown/three-way-merge.js';

type Renderer = typeof import('../view/render-note.js');
type CompareChunk = typeof import('../view/compare.js');
type EditorChunk = typeof import('../editor/create-note-editor.js');

function once<T>(load: () => Promise<T>): { get(): Promise<T>; ready(): T | null } {
	let pending: Promise<T> | null = null;
	let loaded: T | null = null;
	return {
		get() {
			pending ??= load().then(
				(chunk) => (loaded = chunk),
				(error: unknown) => {
					pending = null;
					throw error;
				},
			);
			return pending;
		},
		ready: () => loaded,
	};
}

export const rendererChunk = once<Renderer>(() => import('../view/render-note.js'));
export const editorChunk = once<EditorChunk>(() => import('../editor/create-note-editor.js'));
export const compareChunk = once<CompareChunk>(() => import('../view/compare.js'));

/** 一条笔记两边都改了（`base` 是动笔时的样子）：合成一份，两边写的都在。 */
export async function mergeNotes(base: string, mine: string, theirs: string): Promise<{ body: string; mix: NoteMix | null }> {
	return (await compareChunk.get()).mergeNote(base, mine, theirs);
}

/** 看样子就要写了（打开笔记面板、点开一条）：先把编辑器下好，点进去时直接能写。 */
export function preloadNoteEditor(): void {
	void editorChunk.get().catch(() => {});
}
