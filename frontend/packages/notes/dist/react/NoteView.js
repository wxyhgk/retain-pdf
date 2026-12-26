import { jsx as _jsx } from "react/jsx-runtime";
/** 一条笔记，画出来看的：和编辑器同一套写法、同一份样式。没下好、画不出来时是原文。 */
import { useLayoutEffect, useRef } from 'react';
import { copyClean } from '@retainpdf/ui';
import { rendererChunk } from './chunks.js';
import { useKatexStylesheet } from './katex-link.js';
export function NoteView({ markdown, className = '', katexStylesheetUrl, onCite }) {
    const host = useRef(null);
    useKatexStylesheet(katexStylesheetUrl);
    useLayoutEffect(() => {
        const element = host.current;
        if (!element)
            return undefined;
        let alive = true;
        let stop;
        const draw = (renderer) => {
            try {
                stop = renderer.renderNote(element, markdown);
                element.removeAttribute('data-plain');
            }
            catch {
                plain();
            }
        };
        const plain = () => {
            element.textContent = markdown;
            element.setAttribute('data-plain', 'true');
        };
        const ready = rendererChunk.ready();
        if (ready)
            draw(ready);
        else {
            plain();
            rendererChunk.get().then((renderer) => { if (alive)
                draw(renderer); }, () => { });
        }
        return () => {
            alive = false;
            stop?.();
        };
    }, [markdown]);
    return (_jsx("div", { ref: host, className: `note-prose note-view ${className}`.trim(), "data-cites": onCite ? 'true' : undefined, onCopy: (event) => {
            const selection = document.getSelection();
            if (!selection?.rangeCount || selection.isCollapsed)
                return;
            const range = selection.getRangeAt(0);
            if (event.currentTarget.contains(range.commonAncestorContainer) && copyClean(range, event.clipboardData, 'sup.note-cite'))
                event.preventDefault();
        }, onClick: (event) => {
            const ref = event.target.closest?.('sup.note-cite')?.getAttribute('data-ref');
            if (ref && onCite)
                onCite(ref);
        } }));
}
