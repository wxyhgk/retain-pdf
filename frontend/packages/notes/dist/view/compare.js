/**
 * 两份正文差在哪，画在一起看：现在有、那时没有的划掉，那时有、现在没有的灰底。按画出来的样子比，不露 Markdown 记号。
 * 一样的块照画；改过的块按字比（公式、图、角标各算一个字）；列表、表格、引用一层层进去比。
 */
import { matchAnchors } from '../markdown/three-way-merge.js';
import { commonLengths, graphemes } from '../markdown/text-diff.js';
import { drawNote, showDrawn } from './render-note.js';
export { mergeNote } from '../markdown/three-way-merge.js';
/** 里面还是一块一块的，要进去比。 */
const HOLDERS = new Set(['UL', 'OL', 'LI', 'BLOCKQUOTE', 'TABLE', 'TBODY', 'TR', 'DIV']);
/** 表格里的一行、一格：位置就是身份，不管字像不像。 */
const CELLS = new Set(['TR', 'TD', 'TH']);
const ATOMS = '.note-inline-math, .note-display-math, .note-image-away, img, sup, br, hr';
/** 一样的字不到这么多个、两头又都改了，就算在改过的里面：零碎的一两个字夹着看不清。 */
const SPECK = 3;
/** 一样的不到两成：两份整段摆出来。 */
const ALIKE = 0.2;
const MAX_CELLS = 4_000_000;
const isElement = (node) => node.nodeType === 1;
/** 出处角标的号码是按先后排的，前面多一个后面都变：不算改过。 */
const keyOf = (node) => (isElement(node) ? node.outerHTML.replace(/(<sup class="note-cite"[^>]*>)\d+/gu, '$1') : `#${node.textContent}`);
function marked(node, side) {
    if (isElement(node)) {
        node.setAttribute('data-diff', side);
        return node;
    }
    const mark = document.createElement(side === 'now' ? 'del' : 'ins');
    mark.setAttribute('data-diff', side);
    mark.append(node);
    return mark;
}
/** 两段字像不像：一样的字占长的那段几成（不看先后，快）。 */
function alike(a, b) {
    if (!isElement(a) || !isElement(b) || a.tagName !== b.tagName || a.className !== b.className)
        return false;
    const [x, y] = [graphemes(a.textContent ?? ''), graphemes(b.textContent ?? '')];
    const count = new Map();
    for (const one of x)
        count.set(one, (count.get(one) ?? 0) + 1);
    let shared = 0;
    for (const one of y) {
        const left = count.get(one) ?? 0;
        if (left)
            shared += 1;
        count.set(one, left - 1);
    }
    return shared >= Math.max(x.length, y.length) * 0.4;
}
/** 一串块放在一起比，画进 `into`。 */
function compareBlocks(old, now, into) {
    const match = matchAnchors(old.map(keyOf), now.map(keyOf));
    let [o, n] = [0, 0];
    const gap = (oldEnd, nowEnd) => {
        const [was, is] = [old.slice(o, oldEnd), now.slice(n, nowEnd)];
        // 中间这一段里谁是谁改来的：一样多就一个对一个，不然挑像的；不像的各摆各的。
        const table = was.length === is.length ? null : commonLengths(was, is, alike);
        const width = is.length + 1;
        let [i, j] = [0, 0];
        while (i < was.length || j < is.length) {
            const [a, b] = [was[i], is[j]];
            if (a && b && isElement(a) && isElement(b) && (alike(a, b) || (!table && CELLS.has(a.tagName) && a.tagName === b.tagName))) {
                comparePair(a, b, into);
                [i, j] = [i + 1, j + 1];
            }
            else if (b && (!a || !table || table[i * width + j + 1] >= table[(i + 1) * width + j])) {
                into.appendChild(marked(b, 'now'));
                j += 1;
                if (a && !table)
                    into.appendChild(marked(was[i++], 'old'));
            }
            else
                into.appendChild(marked(was[i++], 'old'));
        }
    };
    match.forEach((at, index) => {
        if (at < 0)
            return;
        gap(index, at);
        into.appendChild(now[at]);
        [o, n] = [index + 1, at + 1];
    });
    gap(old.length, now.length);
}
/** 同一块的两份。 */
function comparePair(old, now, into) {
    // 字一样，差在别处（打没打勾、哪种提示块、从几开始数）；或者整个是一个东西（公式、图）。
    if (now.matches(ATOMS) || old.innerHTML === now.innerHTML) {
        into.appendChild(marked(now, 'now'));
        into.appendChild(marked(old, 'old'));
        return;
    }
    const [was, is] = [[...old.childNodes], [...now.childNodes]];
    const made = now.cloneNode(false);
    into.appendChild(made);
    if (HOLDERS.has(now.tagName))
        compareBlocks(was, is, made);
    else
        compareWords(old, now, made);
}
function wordsOf(holder, chain = [], found = []) {
    const around = chain.map((one) => `${one.tagName}${one.getAttribute('href') ?? ''}`).join('>');
    for (const node of holder.childNodes) {
        if (!isElement(node))
            for (const text of graphemes(node.textContent ?? ''))
                found.push({ node, text, chain, key: `${around}|${text}` });
        else if (node.matches(ATOMS))
            found.push({ node, text: '', chain, key: `${around}|${keyOf(node)}` });
        else
            wordsOf(node, [...chain, node], found);
    }
    return found;
}
/** 按字比出来的几截：一样的、现在有的、那时有的。 */
function runsOf(old, now) {
    const whole = [{ side: 'now', words: now }, { side: 'old', words: old }];
    if (old.length * now.length > MAX_CELLS)
        return whole;
    const match = matchAnchors(old.map((word) => word.key), now.map((word) => word.key));
    const shared = match.filter((at) => at >= 0).length;
    if (shared < Math.max(old.length, now.length) * ALIKE)
        return whole;
    const parts = [{ same: [], old: [], now: [] }];
    let n = 0;
    old.forEach((word, index) => {
        const at = match[index];
        let part = parts.at(-1);
        if (at < 0) {
            part.old.push(word);
            return;
        }
        part.now.push(...now.slice(n, at));
        n = at + 1;
        // 一截是「一样的 + 跟着改了的」：前面已经有改了的，就另起一截。
        if (part.old.length || part.now.length)
            parts.push((part = { same: [], old: [], now: [] }));
        part.same.push(now[at]);
    });
    parts.at(-1).now.push(...now.slice(n));
    const joined = [];
    parts.forEach((part, index) => {
        const before = joined.at(-1);
        const changed = part.old.length > 0 || part.now.length > 0;
        if (before && index && changed && (before.old.length || before.now.length) && part.same.length < SPECK && part.same.every((word) => word.text)) {
            before.old.push(...part.same, ...part.old);
            before.now.push(...part.same, ...part.now);
        }
        else
            joined.push(part);
    });
    return joined.flatMap((part) => [{ side: null, words: part.same }, { side: 'now', words: part.now }, { side: 'old', words: part.old }]);
}
function compareWords(old, now, into) {
    for (const { side, words } of runsOf(wordsOf(old), wordsOf(now))) {
        /** 现在写到哪几层里：原来的那层 → 画出来的那层。 */
        let layers = [];
        let text = null;
        for (const word of words) {
            const shared = layers.findIndex((layer, index) => layer.from !== word.chain[index]);
            const depth = shared < 0 ? layers.length : shared;
            if (depth < layers.length || depth < word.chain.length || !text) {
                layers = layers.slice(0, depth);
                for (const from of word.chain.slice(depth)) {
                    const made = from.cloneNode(false);
                    (layers.at(-1)?.made ?? into).appendChild(made);
                    layers.push({ from, made });
                }
                text = null;
            }
            const holder = layers.at(-1)?.made ?? into;
            if (!word.text) {
                const atom = word.node.cloneNode(true);
                holder.appendChild(side ? marked(atom, side) : atom);
                text = null;
            }
            else if (text)
                text.data += word.text;
            else {
                text = document.createTextNode(word.text);
                holder.appendChild(side ? marked(text, side) : text);
            }
        }
    }
}
/** `now` 和 `old` 差在哪，还没放进页面。 */
export function drawDiff(old, now) {
    const into = document.createDocumentFragment();
    compareBlocks([...drawNote(old).childNodes], [...drawNote(now).childNodes], into);
    return into;
}
export function renderDiff(host, old, now) {
    return showDrawn(host, drawDiff(old, now));
}
