import { jsx as _jsx } from "react/jsx-runtime";
/** 一条笔记那时和现在差在哪：现在有、那时没有的划掉，那时有、现在没有的灰底。没下好、画不出来时是那时的原文。 */
import { useLayoutEffect, useRef } from 'react';
import { compareChunk } from './chunks.js';
import { useKatexStylesheet } from './katex-link.js';
export function NoteDiff({ old, now, className = '', katexStylesheetUrl }) {
    const host = useRef(null);
    useKatexStylesheet(katexStylesheetUrl);
    useLayoutEffect(() => {
        const element = host.current;
        if (!element)
            return undefined;
        let alive = true;
        let stop;
        element.textContent = old;
        element.setAttribute('data-plain', 'true');
        const draw = (chunk) => {
            try {
                stop = chunk.renderDiff(element, old, now);
                element.removeAttribute('data-plain');
            }
            catch {
                element.textContent = old;
            }
        };
        const ready = compareChunk.ready();
        if (ready)
            draw(ready);
        else
            compareChunk.get().then((chunk) => { if (alive)
                draw(chunk); }, () => { });
        return () => {
            alive = false;
            stop?.();
        };
    }, [old, now]);
    return _jsx("div", { ref: host, className: `note-prose note-view ${className}`.trim() });
}
