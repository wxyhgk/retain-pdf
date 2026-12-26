/** Markdown 里出处链接的地址前缀（remark 插件生成，markdown-text 的 a 组件认出来画成角标）。 */
export const CITE_HREF_PREFIX = "#retainpdf-cite=";
const MARKER = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
const BATCH = 50;
export function citeFromHref(href) {
    if (!href?.startsWith(CITE_HREF_PREFIX))
        return null;
    try {
        return decodeURIComponent(href.slice(CITE_HREF_PREFIX.length)) || null;
    }
    catch {
        return null;
    }
}
/** 「第 2 句」「第 2–4 句」「整段」。 */
export function citationLabel(citation) {
    const [from, to] = citation.sentences ?? [0, 0];
    if (!from)
        return "整段";
    if (from === 1 && citation.sentenceCount && to >= citation.sentenceCount)
        return "整段";
    return from === to ? `第 ${from} 句` : `第 ${from}–${to} 句`;
}
/** 去掉出处记号（复制、找字时用），记号前面那个空格一起去掉。 */
export function withoutCitations(text) {
    return text.includes("[[") ? text.replace(new RegExp(`[ \\t]?${MARKER.source}`, "g"), "") : text;
}
const SKIP = new Set(["link", "linkReference", "definition", "inlineCode", "code", "inlineMath", "math", "html"]);
function rewrite(node, numbers) {
    if (!node.children)
        return;
    // 挨着的字并成一个（方括号有时被拆成几个字节点）。
    const merged = [];
    for (const child of node.children) {
        const last = merged[merged.length - 1];
        if (child.type === "text" && last?.type === "text")
            last.value = `${last.value ?? ""}${child.value ?? ""}`;
        else
            merged.push(child.type === "text" ? { ...child } : child);
    }
    const next = [];
    for (const child of merged) {
        if (child.type !== "text" || !child.value?.includes("[[")) {
            if (!SKIP.has(child.type))
                rewrite(child, numbers);
            next.push(child);
            continue;
        }
        let last = 0;
        for (const match of child.value.matchAll(MARKER)) {
            const start = match.index ?? 0;
            if (start > last)
                next.push({ type: "text", value: child.value.slice(last, start) });
            const ref = match[1];
            if (!numbers.has(ref))
                numbers.set(ref, numbers.size + 1);
            next.push({ type: "link", url: `${CITE_HREF_PREFIX}${encodeURIComponent(ref)}`, children: [{ type: "text", value: String(numbers.get(ref)) }] });
            last = start + match[0].length;
        }
        if (last < child.value.length)
            next.push({ type: "text", value: child.value.slice(last) });
    }
    node.children = next;
}
/** remark 插件：[[段号#句号]] 换成角标链接，一条回答里按出现先后编 1、2、3，同一处同一个号。 */
export function remarkAnswerCitations() {
    return (tree) => rewrite(tree, new Map());
}
/** 攒一小会儿一起查（同一条回答里的角标一起），同一处只查一次；查失败的下次再查。 */
export function createCitationResolver(resolve) {
    const cache = new Map();
    let pending = [];
    let timer = null;
    const flush = () => {
        const batch = pending;
        pending = [];
        timer = null;
        for (let at = 0; at < batch.length; at += BATCH) {
            const chunk = batch.slice(at, at + BATCH);
            resolve(chunk.map((entry) => entry.ref)).then((list) => {
                const byRef = new Map(list.map((citation) => [citation.ref, citation]));
                for (const entry of chunk)
                    entry.done(byRef.get(entry.ref) ?? { ref: entry.ref, found: false });
            }, (error) => {
                for (const entry of chunk) {
                    cache.delete(entry.ref);
                    entry.fail(error);
                }
            });
        }
    };
    return {
        get(ref) {
            const known = cache.get(ref);
            if (known)
                return known;
            const promise = new Promise((done, fail) => {
                pending.push({ ref, done, fail });
                if (!timer)
                    timer = setTimeout(flush, 20);
            });
            cache.set(ref, promise);
            return promise;
        },
    };
}
/** 那几句前后各留一些字，太长的两头写「…」。 */
export function clipAround(text, range, context = 70) {
    if (!range) {
        const head = text.slice(0, context * 3);
        return { before: "", hit: "", after: head.length < text.length ? `${head}…` : head };
    }
    const [start, end] = range;
    const from = Math.max(0, start - context);
    const to = Math.min(text.length, end + context);
    return {
        before: `${from > 0 ? "…" : ""}${text.slice(from, start)}`,
        hit: text.slice(start, end),
        after: `${text.slice(end, to)}${to < text.length ? "…" : ""}`,
    };
}
