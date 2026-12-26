/**
 * 把一条笔记画出来：树（markdown/note-tree.ts）→ DOM。标签、类名和编辑器画的一样，样式（styles/notes.css）只有一份，
 * 看和改长得一样。文字全走 textContent，原始 HTML 显示成它自己的字，不当 HTML 放进页面；公式是 KaTeX 画的。
 */
import { numberEquations } from '../math/equations.js';
import { fitFormulas } from '../math/fit-formulas.js';
import { breakIntoLines } from '../math/line-breaks.js';
import { renderMathHtml } from '../math/render.js';
import { calloutLabel } from '../markdown/note-callouts.js';
import { CITE_TITLE } from '../markdown/note-cites.js';
import { imageLabel, isOwnImage } from '../markdown/note-images.js';
import { parseNote } from '../markdown/note-tree.js';
import { bareMathPieces } from './bare-math.js';
/** 能点的链接：网页、邮件、RetainPDF 自己的（桌面版接 `retainpdf:`）。别的（`javascript:`……）只留文字。 */
const LINK = /^(?:https?:|mailto:|retainpdf:)/iu;
const BLANK_LINE = /^<br\s*\/?>$/iu;
function element(tag, className = '', data = {}) {
    const made = document.createElement(tag);
    if (className)
        made.className = className;
    for (const [name, value] of Object.entries(data))
        made.setAttribute(`data-${name}`, value);
    return made;
}
function inside(holder, node, drawing) {
    for (const child of node.children ?? [])
        holder.append(...draw(child, drawing));
    return holder;
}
/** 读屏听到的是公式的源码（画出来的那堆元素读不成句）。 */
function read(formula, source) {
    formula.setAttribute('role', 'math');
    formula.setAttribute('aria-label', source);
}
function inlineMath(value, drawing) {
    const span = element('span', 'note-inline-math');
    const { html, error } = renderMathHtml(value, false, drawing.labels);
    span.innerHTML = html;
    if (error)
        span.title = error;
    read(span, value);
    span.classList.toggle('is-error', Boolean(error));
    return span;
}
/** 一段字：换行就是换行，裸的 LaTeX 画成公式（画不出来的留原文）。 */
function words(value, drawing) {
    return value.split(/[ \t]*\r?\n/u).flatMap((line, index) => {
        const nodes = bareMathPieces(line).map((piece) => {
            if ('text' in piece)
                return document.createTextNode(piece.text);
            return renderMathHtml(piece.math, false).error ? document.createTextNode(piece.math) : inlineMath(piece.math, drawing);
        });
        return index ? [element('br'), ...nodes] : nodes;
    });
}
function displayMath(drawing) {
    const block = element('div', 'note-display-math');
    const formula = element('div', 'note-display-math-formula');
    const source = drawing.equations.shift() ?? '';
    const { html, error } = renderMathHtml(source, true, drawing.labels);
    formula.innerHTML = html;
    formula.classList.toggle('is-error', Boolean(error));
    read(formula, source);
    const lines = error ? null : breakIntoLines(source);
    const broken = lines ? renderMathHtml(lines, true, drawing.labels) : null;
    if (broken && !broken.error) {
        const holder = document.createElement('div');
        holder.innerHTML = broken.html;
        const display = holder.querySelector('.katex-display');
        if (display) {
            display.classList.add('katex-broken');
            display.hidden = true;
            formula.append(display);
        }
    }
    block.append(formula);
    return block;
}
function image(node) {
    const src = String(node.url ?? '');
    const alt = String(node.alt ?? '');
    if (!isOwnImage(src)) {
        const away = element('span', 'note-image-away');
        away.textContent = imageLabel(alt);
        away.title = src;
        return away;
    }
    const img = element('img');
    img.src = src;
    img.alt = alt;
    img.loading = 'lazy';
    if (node.title)
        img.title = String(node.title);
    return img;
}
function link(node, drawing) {
    const href = String(node.url ?? '').trim();
    const anchor = inside(element('a'), node, drawing);
    if (LINK.test(href)) {
        anchor.href = href;
        if (/^https?:/iu.test(href))
            anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
    }
    return anchor;
}
function listItem(node, drawing) {
    const item = element('li', '', { spread: String(Boolean(node.spread)), ...(typeof node.checked === 'boolean' ? { 'item-type': 'task', checked: String(node.checked) } : {}) });
    return inside(item, node, drawing);
}
function table(node, drawing) {
    const made = element('table');
    const body = element('tbody');
    (node.children ?? []).forEach((row, index) => {
        const line = element('tr', '', index ? {} : { 'is-header': 'true' });
        (row.children ?? []).forEach((cell, column) => {
            const box = inside(element(index ? 'td' : 'th'), cell, drawing);
            const align = node.align?.[column];
            if (align)
                box.style.textAlign = align;
            line.append(box);
        });
        body.append(line);
    });
    made.append(body);
    return made;
}
function html(node) {
    const value = String(node.value ?? '');
    if (BLANK_LINE.test(value.trim()))
        return [element('br')];
    const raw = element('span', '', { type: 'html' });
    raw.textContent = value;
    return [raw];
}
function cite(node, drawing) {
    const ref = String(node.ref);
    if (!drawing.cites.has(ref))
        drawing.cites.set(ref, drawing.cites.size + 1);
    const mark = element('sup', 'note-cite', { ref });
    mark.title = CITE_TITLE;
    mark.textContent = String(drawing.cites.get(ref));
    return mark;
}
const SIMPLE = { paragraph: 'p', blockquote: 'blockquote', strong: 'strong', emphasis: 'em', delete: 'del' };
function draw(node, drawing) {
    const simple = SIMPLE[node.type];
    if (simple)
        return [inside(element(simple), node, drawing)];
    switch (node.type) {
        case 'text':
            return words(node.value ?? '', drawing);
        case 'heading':
            return [inside(element(`h${Math.min(6, Math.max(1, Number(node.depth) || 1))}`), node, drawing)];
        case 'list': {
            const list = inside(element(node.ordered ? 'ol' : 'ul'), node, drawing);
            if (node.ordered && typeof node.start === 'number' && node.start !== 1)
                list.setAttribute('start', String(node.start));
            return [list];
        }
        case 'listItem':
            return [listItem(node, drawing)];
        case 'break':
            return [element('br')];
        case 'thematicBreak':
            return [element('hr')];
        case 'inlineCode': {
            const code = element('code');
            code.textContent = node.value ?? '';
            return [code];
        }
        case 'code': {
            if (String(node.lang ?? '').toLowerCase() === 'math')
                return [displayMath(drawing)];
            const pre = element('pre', '', node.lang ? { language: String(node.lang) } : {});
            const code = element('code');
            code.textContent = node.value ?? '';
            pre.append(code);
            return [pre];
        }
        case 'math':
            return [displayMath(drawing)];
        case 'inlineMath':
            return [inlineMath(node.value ?? '', drawing)];
        case 'inlineMark':
            return [inside(element(node.tag), node, drawing)];
        case 'link':
            return [link(node, drawing)];
        case 'image':
            return [image(node)];
        case 'table':
            return [table(node, drawing)];
        case 'noteCallout':
            return [inside(element('div', 'note-callout', { kind: node.kind, label: calloutLabel(node.kind, node.title) }), node, drawing)];
        case 'noteCite':
            return [cite(node, drawing)];
        case 'footnoteReference': {
            const mark = element('sup', 'note-footnote', { label: String(node.label ?? node.identifier) });
            mark.textContent = String(node.label ?? node.identifier);
            return [mark];
        }
        case 'footnoteDefinition':
            return [inside(element('div', 'note-footnote-text', { label: String(node.label ?? node.identifier) }), node, drawing)];
        case 'html':
            return html(node);
        case 'definition':
            return [];
        default:
            return node.children ? [...inside(element('span'), node, drawing).childNodes] : words(node.value ?? '', drawing);
    }
}
/** 行间公式的源码，按画的先后。 */
function equationsOf(node, found = []) {
    if (node.type === 'math' || (node.type === 'code' && String(node.lang ?? '').toLowerCase() === 'math'))
        found.push(node.value ?? '');
    for (const child of node.children ?? [])
        equationsOf(child, found);
    return found;
}
/** 画好的一条笔记，还没放进页面。 */
export function drawNote(markdown) {
    const tree = parseNote(markdown);
    const { equations, labels } = numberEquations(equationsOf(tree));
    const drawing = { labels, equations: equations.map((equation) => equation.source), cites: new Map() };
    const holder = document.createDocumentFragment();
    for (const child of tree.children ?? [])
        holder.append(...draw(child, drawing));
    return holder;
}
/** 画进 `host`（原来有什么都换掉）。返回：不看了。 */
export function renderNote(host, markdown) {
    return showDrawn(host, drawNote(markdown));
}
/** 把画好的放进 `host`；太宽的行间公式缩到放得下，栏宽变了再量一次。返回：不看了。 */
export function showDrawn(host, drawn) {
    host.replaceChildren(drawn);
    const displays = [...host.querySelectorAll('.katex-display')];
    if (!displays.length)
        return () => { };
    fitFormulas(displays);
    // 字体来得比字晚，来了宽度才对。
    void document.fonts?.ready.then(() => { if (host.isConnected)
        fitFormulas(displays); });
    if (typeof ResizeObserver === 'undefined')
        return () => { };
    let width = host.clientWidth;
    let frame = 0;
    const observer = new ResizeObserver(() => {
        if (host.clientWidth === width)
            return;
        width = host.clientWidth;
        // 下一帧再改：在这里改字号会让框又变高，浏览器报「ResizeObserver loop」。
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => fitFormulas(displays));
    });
    observer.observe(host);
    return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
    };
}
