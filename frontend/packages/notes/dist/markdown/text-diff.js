// 来自 RetainNote（MIT）：packages/document/text-diff.ts @ 6f88550e
// 没搬：按行比较、没有 Intl.Segmenter 时自己切字（这里退回按码点切）。
/*
 * Ported from ArcMD (https://github.com/Ciao1019/ArcMD), internal/history/history.go: Diff, splitGraphemes.
 * MIT License, Copyright (c) 2026 ArcMD contributors.
 */
const segmenter = (() => {
    const Make = Intl.Segmenter;
    return Make ? new Make(undefined, { granularity: 'grapheme' }) : null;
})();
/** The text's characters as they are seen (grapheme clusters). */
export function graphemes(text) {
    if (!text)
        return [];
    if (segmenter)
        return Array.from(segmenter.segment(text), (part) => part.segment);
    return Array.from(text);
}
/**
 * The longest common subsequence's lengths of `a[i…]` and `b[j…]`, as one array (row `i`, column `j`, `b.length + 1`
 * wide): what is walked to say which items are in both.
 */
export function commonLengths(a, b, same = Object.is) {
    const width = b.length + 1;
    const table = new Int32Array((a.length + 1) * width);
    for (let i = a.length - 1; i >= 0; i -= 1) {
        for (let j = b.length - 1; j >= 0; j -= 1) {
            table[i * width + j] = same(a[i], b[j]) ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
        }
    }
    return table;
}
