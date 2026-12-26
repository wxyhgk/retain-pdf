/** 一条笔记那时和现在差在哪：现在有、那时没有的划掉，那时有、现在没有的灰底。没下好、画不出来时是那时的原文。 */
import { useLayoutEffect, useRef, type ReactElement } from 'react';

import { compareChunk } from './chunks.js';
import { useKatexStylesheet } from './katex-link.js';

export type NoteDiffProps = {
	old: string;
	now: string;
	className?: string;
	katexStylesheetUrl?: string | undefined;
};

export function NoteDiff({ old, now, className = '', katexStylesheetUrl }: NoteDiffProps): ReactElement {
	const host = useRef<HTMLDivElement | null>(null);
	useKatexStylesheet(katexStylesheetUrl);
	useLayoutEffect(() => {
		const element = host.current;
		if (!element) return undefined;
		let alive = true;
		let stop: (() => void) | undefined;
		element.textContent = old;
		element.setAttribute('data-plain', 'true');
		const draw = (chunk: NonNullable<ReturnType<typeof compareChunk.ready>>) => {
			try {
				stop = chunk.renderDiff(element, old, now);
				element.removeAttribute('data-plain');
			} catch {
				element.textContent = old;
			}
		};
		const ready = compareChunk.ready();
		if (ready) draw(ready);
		else compareChunk.get().then((chunk) => { if (alive) draw(chunk); }, () => {});
		return () => {
			alive = false;
			stop?.();
		};
	}, [old, now]);
	return <div ref={host} className={`note-prose note-view ${className}`.trim()} />;
}
