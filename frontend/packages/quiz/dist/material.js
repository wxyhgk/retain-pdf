/** 一次最多考这么多块（选了好几页时只取前面的）。 */
const MAX_FOCUS = 8;
/** 一块最多带这么多字（整页的表、代码）。 */
const MAX_BLOCK = 4000;
const MAX_SELECTION = 2000;
/** blocks 是整本书按阅读顺序排好的（页眉页脚去掉）。点在标题上时考它底下的两块。一块都对不上是 null。 */
export function buildMaterial(blocks, focus, options) {
    const wanted = new Set(focus);
    const at = blocks.flatMap((block, index) => (wanted.has(block.ref) ? [index] : []));
    if (!at.length)
        return null;
    const first = at[0];
    let last = Math.min(at[at.length - 1], first + MAX_FOCUS - 1);
    if (blocks.slice(first, last + 1).every((block) => block.heading)) {
        for (let more = 0; more < 2 && blocks[last + 1] && !blocks[last + 1].heading; more += 1)
            last += 1;
    }
    const picked = blocks.slice(first, last + 1).filter((block) => block.text.trim());
    if (!picked.length)
        return null;
    return {
        blocks: blocks.slice(Math.max(0, first - 1), last + 2).filter((block) => block.text.trim()).map((block) => ({ ...block, text: block.text.trim().slice(0, MAX_BLOCK) })),
        focus: picked.map((block) => block.ref),
        selection: (options.selection ?? "").trim().slice(0, MAX_SELECTION),
        pane: options.pane,
    };
}
