// 选一段带 KaTeX 公式的字来复制（2026-12-26，提问窗的回答和笔记共用）：公式还原成 TeX（画出来的字复制下来是重的），
// drop 选中的（出处角标）不带，列表、代码、表格的换行照旧。
const elementOf = (node) => (node && node.nodeType === 1 ? node : node?.parentElement ?? null);
/** 整个公式：笔记外面那层（源码写在 aria-label 上），单独一行的，行内的。 */
const outer = (math) => math?.closest('[role="math"][aria-label]') ?? math?.closest(".katex-display") ?? math;
/** 一头落在公式里，就把整个公式算进来（切一半的公式读不回 TeX）。 */
export function wholeFormulas(range) {
    const whole = range.cloneRange();
    const formula = (node) => outer(elementOf(node)?.closest(".katex") ?? null);
    const start = formula(range.startContainer);
    const end = formula(range.endContainer);
    if (start)
        whole.setStartBefore(start);
    if (end)
        whole.setEndAfter(end);
    return whole;
}
const texOf = (math) => (math.querySelector('annotation[encoding="application/x-tex"]')?.textContent || (math.matches('[role="math"]') ? math.getAttribute("aria-label") : "") || "").trim();
/** 公式换成 $…$（单独一行的用 display 写），角标拿掉。改的是抄下来的那份。 */
export function plainFormulas(box, drop, display = (tex) => `$${tex}$`) {
    // 藏着的那份（窄处折行用的长公式）不算。
    for (const hidden of Array.from(box.querySelectorAll("[hidden]")))
        hidden.remove();
    for (const cite of Array.from(box.querySelectorAll(drop))) {
        const before = cite.previousSibling;
        if (before?.nodeType === 3)
            before.textContent = (before.textContent || "").replace(/\s+$/, "");
        cite.remove();
    }
    for (const katex of Array.from(box.querySelectorAll(".katex"))) {
        const math = outer(katex);
        // 外面那层已经换掉了（一个公式画了两份）。
        if (!math || !box.contains(math))
            continue;
        const tex = texOf(math);
        if (tex && (math.matches(".katex-display") || math.querySelector(".katex-display"))) {
            const line = box.ownerDocument.createElement("div");
            line.setAttribute("data-tex", "");
            line.textContent = display(tex);
            math.replaceWith(line);
        }
        else
            math.replaceWith(box.ownerDocument.createTextNode(tex ? `$${tex}$` : math.textContent || ""));
    }
}
const BLOCKS = new Set(["P", "DIV", "LI", "UL", "OL", "H1", "H2", "H3", "H4", "H5", "H6", "PRE", "BLOCKQUOTE", "TABLE", "TR", "HR"]);
/** 照看到的样子写成纯文字：段落换行，代码里的空格留着，表格一格一个制表符。 */
function textOf(box) {
    let out = "";
    const newline = () => { if (out && !out.endsWith("\n"))
        out += "\n"; };
    const walk = (node, code) => {
        if (node.nodeType === 3) {
            const text = node.textContent || "";
            const shown = code ? text : text.replace(/\s+/g, " ");
            out += !code && (!out || /\s$/.test(out)) ? shown.trimStart() : shown;
            return;
        }
        if (node.nodeType !== 1)
            return;
        const { tagName } = node;
        if (tagName === "BR") {
            out += "\n";
            return;
        }
        const block = BLOCKS.has(tagName) || node.hasAttribute("data-tex");
        if (block)
            newline();
        if ((tagName === "TD" || tagName === "TH") && node.previousElementSibling)
            out += "\t";
        for (const child of Array.from(node.childNodes))
            walk(child, code || tagName === "PRE" || node.hasAttribute("data-tex"));
        if (block)
            newline();
    };
    walk(box, false);
    return out.replace(/[ ]+\n/g, "\n").trim();
}
/** 选区里有公式或角标才收拾；没有给 null，照浏览器的。 */
export function copyOf(range, drop) {
    const box = range.startContainer.ownerDocument.createElement("div");
    box.appendChild(wholeFormulas(range).cloneContents());
    if (!box.querySelector(`.katex, ${drop}`))
        return null;
    plainFormulas(box, drop, (tex) => `$$\n${tex}\n$$`);
    const text = textOf(box);
    // 带格式的那份只要结构，不带页面上的类名和样式。
    for (const element of Array.from(box.querySelectorAll("*")))
        for (const { name } of Array.from(element.attributes))
            if (name !== "href")
                element.removeAttribute(name);
    return { text, html: box.innerHTML };
}
/** 复制事件里用：收拾过就写进剪贴板、返回 true；没有公式和角标的返回 false，照浏览器的。 */
export function copyClean(range, clipboard, drop) {
    const copied = copyOf(range, drop);
    if (!copied)
        return false;
    clipboard.setData("text/plain", copied.text);
    clipboard.setData("text/html", copied.html);
    return true;
}
//# sourceMappingURL=clean-copy.js.map