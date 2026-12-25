// 一小段 Markdown（带公式）排好挂到元素上：笔记、考考我的题都用它。没排好之前、排不出来时是原文。
import { useEffect, type RefObject } from "react";

import { extractMarkdownMath, materializeMarkdownMathHtml } from "../content/markdown-math.js";
import { loadMarked, mountRenderedMarkdown } from "../content/markdown-render.js";

export function useMarkdownBody(host: RefObject<HTMLElement | null>, body: string, { inline = false }: { inline?: boolean } = {}): void {
  useEffect(() => {
    const element = host.current;
    if (!element) return undefined;
    let alive = true;
    element.textContent = body;
    void (async () => {
      try {
        const { marked } = await loadMarked();
        const { text, slots } = extractMarkdownMath(body, { bareLatex: true });
        const parsed = String(inline ? marked.parseInline(text, { async: false }) : marked.parse(text, { async: false }));
        const html = slots.length ? await materializeMarkdownMathHtml(parsed, slots) : parsed;
        if (alive) mountRenderedMarkdown(element, html, "");
      } catch {
        // 画不出来就留着原文。
      }
    })();
    return () => { alive = false; };
  }, [host, body, inline]);
}
