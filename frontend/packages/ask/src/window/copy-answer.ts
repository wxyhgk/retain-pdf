/** 复制回答（2026-12-26，提问窗第三批）。两条路都给干净的字：
 * - 选一段按 ⌘C：公式还原成 TeX（KaTeX 画出来的字复制下来是重的），出处角标不带，列表、代码、表格的换行照旧；没有公式和角标的不管，照浏览器的。
 * - 回答底下的「复制」：Markdown 原文，只要回答（中途那句「我先翻一下」不要），公式统一写成 $…$ / $$…$$，出处记号不带。
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import { normalizeMathDelimiters } from "@assistant-ui/react-markdown";
import { useAui, useAuiState } from "@assistant-ui/react";
import { copyClean } from "@retainpdf/ui";

import { withoutCitations } from "./answer-citations.js";
import { processParts, type ProcessPart } from "./process-parts.js";

/** 复制时不带的：出处角标。 */
export const CITE = ".ask-cite, .ask-cite-missing";

/** 窗口里选一段按 ⌘C。 */
export function useCleanCopy(root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const onCopy = (event: ClipboardEvent) => {
      const selection = document.getSelection();
      if (event.defaultPrevented || !event.clipboardData || !selection || selection.isCollapsed || !selection.rangeCount) return;
      if ((event.target as Element | null)?.closest?.("input, textarea")) return;
      const range = selection.getRangeAt(0);
      if (!root.current?.contains(range.commonAncestorContainer)) return;
      if (copyClean(range, event.clipboardData, CITE)) event.preventDefault();
    };
    document.addEventListener("copy", onCopy);
    return () => document.removeEventListener("copy", onCopy);
  }, [root]);
}

/** 「复制」给的字。 */
export function answerMarkdown(parts: readonly ProcessPart[]): string {
  const process = processParts(parts, false);
  const said = parts.filter((part) => part.type === "text" && !process.has(part)).map(({ text }) => (text ?? "").trim()).filter(Boolean);
  return withoutCitations(normalizeMathDelimiters(said.join("\n\n")));
}

/** 局域网里用 http 打开时没有 navigator.clipboard，退回老办法。 */
async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 不让写：再试老办法。
  }
  const give = (event: ClipboardEvent) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    event.clipboardData?.setData("text/plain", text);
  };
  document.addEventListener("copy", give, true);
  try {
    return document.execCommand("copy");
  } finally {
    document.removeEventListener("copy", give, true);
  }
}

export function useCopyAnswer(): { copied: boolean; empty: boolean; copy: () => void } {
  const aui = useAui();
  const empty = useAuiState((state) => !state.message.content.some((part) => part.type === "text" && part.text));
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = async () => {
    if (!(await writeClipboard(answerMarkdown(aui.message.getState().content as readonly ProcessPart[])))) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 3000);
  };
  return { copied, empty, copy: () => void copy() };
}

/** 「导出成 Markdown」：和「复制」一样的字，存成文件。 */
export function useSaveAnswer(): () => void {
  const aui = useAui();
  return () => {
    const url = URL.createObjectURL(new Blob([answerMarkdown(aui.message.getState().content as readonly ProcessPart[])], { type: "text/markdown" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `回答-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 40_000);
  };
}
