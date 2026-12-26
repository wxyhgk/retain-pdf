/** 一条笔记，画出来看的：和编辑器同一套写法、同一份样式。没下好、画不出来时是原文。 */
import { useLayoutEffect, useRef, type ReactElement } from 'react';
import { copyClean } from '@retainpdf/ui';

import { rendererChunk } from './chunks.js';
import { useKatexStylesheet } from './katex-link.js';

export type NoteViewProps = {
	markdown: string;
	className?: string;
	/** KaTeX 样式表的地址（宿主自己托管字体）。 */
	katexStylesheetUrl?: string | undefined;
	/** 点了出处角标。 */
	onCite?: ((ref: string) => void) | undefined;
};

export function NoteView({ markdown, className = '', katexStylesheetUrl, onCite }: NoteViewProps): ReactElement {
	const host = useRef<HTMLDivElement | null>(null);
	useKatexStylesheet(katexStylesheetUrl);
	useLayoutEffect(() => {
		const element = host.current;
		if (!element) return undefined;
		let alive = true;
		let stop: (() => void) | undefined;
		const draw = (renderer: NonNullable<ReturnType<typeof rendererChunk.ready>>) => {
			try {
				stop = renderer.renderNote(element, markdown);
				element.removeAttribute('data-plain');
			} catch {
				plain();
			}
		};
		const plain = () => {
			element.textContent = markdown;
			element.setAttribute('data-plain', 'true');
		};
		const ready = rendererChunk.ready();
		if (ready) draw(ready);
		else {
			plain();
			rendererChunk.get().then((renderer) => { if (alive) draw(renderer); }, () => {});
		}
		return () => {
			alive = false;
			stop?.();
		};
	}, [markdown]);
	return (
		<div
			ref={host}
			className={`note-prose note-view ${className}`.trim()}
			data-cites={onCite ? 'true' : undefined}
			onCopy={(event) => {
				const selection = document.getSelection();
				if (!selection?.rangeCount || selection.isCollapsed) return;
				const range = selection.getRangeAt(0);
				if (event.currentTarget.contains(range.commonAncestorContainer) && copyClean(range, event.clipboardData, 'sup.note-cite')) event.preventDefault();
			}}
			onClick={(event) => {
				const ref = (event.target as Element).closest?.('sup.note-cite')?.getAttribute('data-ref');
				if (ref && onCite) onCite(ref);
			}}
		/>
	);
}
