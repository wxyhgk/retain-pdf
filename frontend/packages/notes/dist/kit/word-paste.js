// 来自 RetainNote（MIT）：packages/editor-kit/word-paste.ts @ 6f88550e
/**
 * Lists copied from Word as lists. Word puts each item on the clipboard as a paragraph (`<p class=MsoListParagraph
 * style="mso-list:l0 level1 lfo1">`), its number or bullet as text in a span marked `mso-list:Ignore`; pasted as it
 * is, `1.第一条` was a paragraph. Each run of them becomes a list (numbered when its marks are numbers or letters),
 * deeper levels lists within; the marks go.
 */
export function wordListsAsLists(html) {
    if (!/mso-list/iu.test(html))
        return html;
    const page = new DOMParser().parseFromString(html, 'text/html');
    const levelOf = (element) => {
        const style = element.getAttribute('style') ?? '';
        if (!/mso-list:\s*l\d+/iu.test(style) || /mso-list:\s*Ignore/iu.test(style))
            return null;
        return Number(/level(\d+)/iu.exec(style)?.[1] ?? 1);
    };
    for (const first of [...page.querySelectorAll('p, h1, h2, h3, h4, h5, h6')]) {
        if (!first.isConnected || levelOf(first) === null)
            continue;
        const previous = first.previousElementSibling;
        if (previous && levelOf(previous) !== null)
            continue;
        // The run: this item and those right after it.
        const items = [];
        for (let at = first; at && levelOf(at) !== null; at = at.nextElementSibling)
            items.push({ element: at, level: levelOf(at) });
        const holder = page.createElement('div');
        first.before(holder);
        // The open lists, one a level: an item deeper than the last goes in a list in that item.
        const open = [];
        for (const { element, level } of items) {
            const mark = element.querySelector('[style*="mso-list:Ignore" i], [style*="mso-list: Ignore" i]');
            const numbered = /^\s*(?:\d+|[a-z]|[ivxlc]+)[.)、．]/iu.test(mark?.textContent ?? '');
            mark?.remove();
            while (open.length && open.at(-1).level > level)
                open.pop();
            if (!open.length || open.at(-1).level < level) {
                const list = page.createElement(numbered ? 'ol' : 'ul');
                (open.at(-1)?.list.lastElementChild ?? holder).append(list);
                open.push({ list, level });
            }
            const item = page.createElement('li');
            const paragraph = page.createElement('p');
            paragraph.innerHTML = element.innerHTML.replace(/^(?:\s|&nbsp;| )+/u, '');
            item.append(paragraph);
            open.at(-1).list.append(item);
            element.remove();
        }
        holder.replaceWith(...holder.childNodes);
    }
    return page.body.innerHTML;
}
