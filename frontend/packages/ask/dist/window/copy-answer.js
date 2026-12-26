/** 复制回答（2026-12-26，提问窗第三批）。两条路都给干净的字：
 * - 选一段按 ⌘C：公式还原成 TeX（KaTeX 画出来的字复制下来是重的），出处角标不带，列表、代码、表格的换行照旧；没有公式和角标的不管，照浏览器的。
 * - 回答底下的「复制」：Markdown 原文，只要回答（中途那句「我先翻一下」不要），公式统一写成 $…$ / $$…$$，出处记号不带。
 */
import { useEffect, useRef, useState } from "react";
import { normalizeMathDelimiters } from "@assistant-ui/react-markdown";
import { useAui, useAuiState } from "@assistant-ui/react";
import { withoutCitations } from "./answer-citations.js";
import { processParts } from "./process-parts.js";
const CITE = ".ask-cite, .ask-cite-missing";
const elementOf = (node) => (node && node.nodeType === 1 ? node : node?.parentElement ?? null);
/** 一头落在公式里，就把整个公式算进来（切一半的公式读不回 TeX）。 */
export function wholeFormulas(range) {
    const whole = range.cloneRange();
    const formula = (node) => {
        const math = elementOf(node)?.closest(".katex");
        return math?.closest(".katex-display") ?? math;
    };
    const start = formula(range.startContainer);
    const end = formula(range.endContainer);
    if (start)
        whole.setStartBefore(start);
    if (end)
        whole.setEndAfter(end);
    return whole;
}
const texOf = (math) => math.querySelector('annotation[encoding="application/x-tex"]')?.textContent?.trim() || "";
/** 公式换成 $…$（单独一行的用 display 写），角标拿掉。改的是抄下来的那份。 */
export function plainFormulas(box, display = (tex) => `$${tex}$`) {
    for (const cite of Array.from(box.querySelectorAll(CITE))) {
        const before = cite.previousSibling;
        if (before?.nodeType === 3)
            before.textContent = (before.textContent || "").replace(/\s+$/, "");
        cite.remove();
    }
    for (const math of Array.from(box.querySelectorAll(".katex"))) {
        const tex = texOf(math);
        const shown = !tex ? math.textContent || "" : math.closest(".katex-display") ? display(tex) : `$${tex}$`;
        math.replaceWith(box.ownerDocument.createTextNode(shown));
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
        const { tagName, classList } = node;
        if (tagName === "BR") {
            out += "\n";
            return;
        }
        const block = BLOCKS.has(tagName) || classList.contains("katex-display");
        if (block)
            newline();
        if ((tagName === "TD" || tagName === "TH") && node.previousElementSibling)
            out += "\t";
        for (const child of Array.from(node.childNodes))
            walk(child, code || tagName === "PRE" || classList.contains("katex-display"));
        if (block)
            newline();
    };
    walk(box, false);
    return out.replace(/[ ]+\n/g, "\n").trim();
}
/** 选区里有公式或角标才收拾；没有给 null，照浏览器的。 */
export function copyOf(range) {
    const box = range.startContainer.ownerDocument.createElement("div");
    box.appendChild(wholeFormulas(range).cloneContents());
    if (!box.querySelector(`.katex, ${CITE}`))
        return null;
    plainFormulas(box, (tex) => `$$\n${tex}\n$$`);
    const text = textOf(box);
    // 带格式的那份只要结构，不带页面上的类名和样式。
    for (const element of Array.from(box.querySelectorAll("*")))
        for (const { name } of Array.from(element.attributes))
            if (name !== "href")
                element.removeAttribute(name);
    return { text, html: box.innerHTML };
}
/** 窗口里选一段按 ⌘C。 */
export function useCleanCopy(root) {
    useEffect(() => {
        const onCopy = (event) => {
            const selection = document.getSelection();
            if (event.defaultPrevented || !event.clipboardData || !selection || selection.isCollapsed || !selection.rangeCount)
                return;
            if (elementOf(event.target)?.closest("input, textarea"))
                return;
            const range = selection.getRangeAt(0);
            if (!root.current?.contains(range.commonAncestorContainer))
                return;
            const copied = copyOf(range);
            if (!copied)
                return;
            event.preventDefault();
            event.clipboardData.setData("text/plain", copied.text);
            event.clipboardData.setData("text/html", copied.html);
        };
        document.addEventListener("copy", onCopy);
        return () => document.removeEventListener("copy", onCopy);
    }, [root]);
}
/** 「复制」给的字。 */
export function answerMarkdown(parts) {
    const process = processParts(parts, false);
    const said = parts.filter((part) => part.type === "text" && !process.has(part)).map(({ text }) => (text ?? "").trim()).filter(Boolean);
    return withoutCitations(normalizeMathDelimiters(said.join("\n\n")));
}
/** 局域网里用 http 打开时没有 navigator.clipboard，退回老办法。 */
async function writeClipboard(text) {
    try {
        if (navigator.clipboard) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    }
    catch {
        // 不让写：再试老办法。
    }
    const give = (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        event.clipboardData?.setData("text/plain", text);
    };
    document.addEventListener("copy", give, true);
    try {
        return document.execCommand("copy");
    }
    finally {
        document.removeEventListener("copy", give, true);
    }
}
export function useCopyAnswer() {
    const aui = useAui();
    const empty = useAuiState((state) => !state.message.content.some((part) => part.type === "text" && part.text));
    const [copied, setCopied] = useState(false);
    const timer = useRef(null);
    useEffect(() => () => { if (timer.current)
        clearTimeout(timer.current); }, []);
    const copy = async () => {
        if (!(await writeClipboard(answerMarkdown(aui.message.getState().content))))
            return;
        setCopied(true);
        if (timer.current)
            clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 3000);
    };
    return { copied, empty, copy: () => void copy() };
}
/** 「导出成 Markdown」：和「复制」一样的字，存成文件。 */
export function useSaveAnswer() {
    const aui = useAui();
    return () => {
        const url = URL.createObjectURL(new Blob([answerMarkdown(aui.message.getState().content)], { type: "text/markdown" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = `回答-${new Date().toISOString().slice(0, 10)}.md`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 40_000);
    };
}
