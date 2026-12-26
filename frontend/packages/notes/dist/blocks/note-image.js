/** 编辑器里的图（哪些画、哪些只写一行字，见 ../markdown/note-images.ts）。 */
import { imageLabel, isOwnImage } from '../markdown/note-images.js';
import { imageSchema } from '../milkdown/commonmark/index.js';
export const noteImageSchema = imageSchema.extendSchema((prev) => (ctx) => {
    const base = prev(ctx);
    return {
        ...base,
        parseDOM: [
            ...(base.parseDOM ?? []),
            {
                tag: 'span[data-type="note-image"]',
                getAttrs: (dom) => {
                    const { src = '', alt = '', title = '' } = dom.dataset;
                    return { src, alt, title };
                },
            },
        ],
        toDOM: (node) => {
            const { src, alt, title } = node.attrs;
            if (isOwnImage(src))
                return ['img', { src, alt, ...(title ? { title } : {}) }];
            return ['span', { class: 'note-image-away', 'data-type': 'note-image', 'data-src': src, 'data-alt': alt, 'data-title': title, title: src }, imageLabel(alt)];
        },
    };
});
