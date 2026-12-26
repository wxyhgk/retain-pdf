/**
 * 存回去的正文：打开不改一个字不变，改了一处只动那一处。
 *
 * 编辑器从自己的文档写出 Markdown，写法会和原文有出入（`*` 变 `-`、表格对齐），个别东西它还装不下（链接的定义行、
 * 段内的 `<br>`）。所以记着三份：原文、刚打开时编辑器写出来的（基线）、现在写出来的。
 * - 现在的和基线一样：就是没改，还原文；
 * - 不一样：先把「没动过、但编辑器写不出原文意思」的那几块换回原文，再按块合并（merge.ts），没改的块用原文的字节。
 */
import { parseMarkdownBodyBlocks } from './blocks.js';
import { alignBodyBlocks, mergeMarkdownBody } from './merge.js';
import { withoutTrailingEmptyLines } from './empty-lines.js';
/** 原文和基线对不上的地方。 */
function swaps(original, opened) {
    const aligned = alignBodyBlocks(original, opened);
    const found = [];
    let written = [];
    let next = 0;
    let before = -1;
    const close = (until) => {
        if (written.length || until > next)
            found.push({ original: original.slice(next, until).map((block) => block.raw), written, before });
        written = [];
    };
    aligned.forEach((at, index) => {
        if (at === null) {
            written.push(index);
            return;
        }
        close(at);
        next = at + 1;
        before = index;
    });
    close(original.length);
    return found;
}
const joined = (parts) => {
    let body = '';
    for (const part of parts) {
        if (body && !/\n[ \t\r]*\n$/u.test(body))
            body += body.endsWith('\n') ? '\n' : '\n\n';
        body += part;
    }
    return body;
};
/** 现在写出来的正文里，没动过的「写不出原文意思」的块换回原文。 */
function restoreUntouched(source, baseline, written) {
    const opened = parseMarkdownBodyBlocks(baseline);
    const lost = swaps(parseMarkdownBodyBlocks(source), opened);
    if (!lost.length)
        return written;
    const now = parseMarkdownBodyBlocks(written);
    /** 基线的每一块现在在哪。 */
    const place = new Map();
    alignBodyBlocks(opened, now).forEach((at, index) => {
        if (at !== null)
            place.set(at, index);
    });
    const parts = now.map((block) => [block.raw]);
    const front = [];
    let changed = false;
    for (const swap of lost) {
        const at = swap.written.map((index) => place.get(index));
        // 有一块被改了、删了，或者被拆开了：那是人改的，不换回去。
        if (at.some((index, step) => index === undefined || index !== at[0] + step))
            continue;
        if (at.length) {
            at.forEach((index, step) => (parts[index] = step ? [] : [...swap.original]));
        }
        else {
            // 编辑器里没有它的影子（链接的定义行）：跟在原来前面那块后面；那块没了就放到最后，不丢。
            const after = swap.before < 0 ? undefined : place.get(swap.before);
            if (swap.before < 0)
                front.push(...swap.original);
            else
                (parts[after ?? parts.length - 1] ?? front).push(...swap.original);
        }
        changed = true;
    }
    return changed ? joined([...front, ...parts.flat()]) : written;
}
/** 一篇笔记的原文和基线，给出「现在该存成什么」。 */
export class SourceKeeper {
    source;
    baseline;
    /** `baseline`：刚读进编辑器、还没动时写出来的 Markdown。 */
    constructor(source, baseline) {
        this.source = source;
        this.baseline = withoutTrailingEmptyLines(baseline);
    }
    /** `written`：编辑器现在写出来的 Markdown。 */
    keep(written) {
        const now = withoutTrailingEmptyLines(written);
        if (now === this.baseline)
            return this.source;
        if (!this.source.trim())
            return now.replace(/\n+$/u, '');
        const merged = mergeMarkdownBody(this.source, restoreUntouched(this.source, this.baseline, now)).body;
        return /\n$/u.test(this.source) ? merged : merged.replace(/\n+$/u, '');
    }
}
