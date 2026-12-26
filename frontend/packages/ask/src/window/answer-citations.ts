// 回答里精确到句的出处（2026-11-30，后端 #264）：AI 经控制树读书时原文每句前标 ⟨n⟩，回答里写 [[p012-b0003#2]]（第 2 句）、
// [[p012-b0003#2-4]]（几句）、[[p012-b0003]]（整段）。这里把它们换成按出现先后编号的角标链接（remark 插件），
// 查出处交给宿主（AskCitations.resolve），一次最多 50 个、同一处只查一次。
import type { ReactNode } from "react";

/** 查到的一处出处（宿主从后端 reader/citations 换过来）。found 是 false 的照普通字显示。 */
export type AskCitation = {
  ref: string;
  found: boolean;
  page?: number;
  /** 引的是第几句到第几句（从 1 起）、这一段一共几句。 */
  sentences?: [number, number];
  sentenceCount?: number;
  /** 整段原文和那几句的 [start, end)（JS 字符串下标）。 */
  sourceText?: string;
  sourceRange?: [number, number] | null;
  translatedText?: string;
  translatedRange?: [number, number] | null;
};

/** 宿主给的出处：查、点了跳过去、浮卡里画那一处的缩略图。 */
export type AskCitations = {
  resolve: (refs: readonly string[]) => Promise<AskCitation[]>;
  open: (citation: AskCitation) => void;
  preview?: (citation: AskCitation) => ReactNode;
};

/** Markdown 里出处链接的地址前缀（remark 插件生成，markdown-text 的 a 组件认出来画成角标）。 */
export const CITE_HREF_PREFIX = "#retainpdf-cite=";
const MARKER = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
const BATCH = 50;

export function citeFromHref(href: string | undefined): string | null {
  if (!href?.startsWith(CITE_HREF_PREFIX)) return null;
  try {
    return decodeURIComponent(href.slice(CITE_HREF_PREFIX.length)) || null;
  } catch {
    return null;
  }
}

/** 「第 2 句」「第 2–4 句」「整段」。 */
export function citationLabel(citation: Pick<AskCitation, "sentences" | "sentenceCount">): string {
  const [from, to] = citation.sentences ?? [0, 0];
  if (!from) return "整段";
  if (from === 1 && citation.sentenceCount && to >= citation.sentenceCount) return "整段";
  return from === to ? `第 ${from} 句` : `第 ${from}–${to} 句`;
}

/** 去掉出处记号（复制、找字时用），记号前面那个空格一起去掉。 */
export function withoutCitations(text: string): string {
  return text.includes("[[") ? text.replace(new RegExp(`[ \\t]?${MARKER.source}`, "g"), "") : text;
}

type MdNode = { type: string; value?: string; url?: string; children?: MdNode[] };
const SKIP = new Set(["link", "linkReference", "definition", "inlineCode", "code", "inlineMath", "math", "html"]);

function rewrite(node: MdNode, numbers: Map<string, number>): void {
  if (!node.children) return;
  // 挨着的字并成一个（方括号有时被拆成几个字节点）。
  const merged: MdNode[] = [];
  for (const child of node.children) {
    const last = merged[merged.length - 1];
    if (child.type === "text" && last?.type === "text") last.value = `${last.value ?? ""}${child.value ?? ""}`;
    else merged.push(child.type === "text" ? { ...child } : child);
  }
  const next: MdNode[] = [];
  for (const child of merged) {
    if (child.type !== "text" || !child.value?.includes("[[")) {
      if (!SKIP.has(child.type)) rewrite(child, numbers);
      next.push(child);
      continue;
    }
    let last = 0;
    for (const match of child.value.matchAll(MARKER)) {
      const start = match.index ?? 0;
      if (start > last) next.push({ type: "text", value: child.value.slice(last, start) });
      const ref = match[1];
      if (!numbers.has(ref)) numbers.set(ref, numbers.size + 1);
      next.push({ type: "link", url: `${CITE_HREF_PREFIX}${encodeURIComponent(ref)}`, children: [{ type: "text", value: String(numbers.get(ref)) }] });
      last = start + match[0].length;
    }
    if (last < child.value.length) next.push({ type: "text", value: child.value.slice(last) });
  }
  node.children = next;
}

/** remark 插件：[[段号#句号]] 换成角标链接，一条回答里按出现先后编 1、2、3，同一处同一个号。 */
export function remarkAnswerCitations() {
  return (tree: MdNode) => rewrite(tree, new Map());
}

/** 攒一小会儿一起查（同一条回答里的角标一起），同一处只查一次；查失败的下次再查。 */
export function createCitationResolver(resolve: AskCitations["resolve"]) {
  const cache = new Map<string, Promise<AskCitation>>();
  let pending: { ref: string; done: (citation: AskCitation) => void; fail: (error: unknown) => void }[] = [];
  let timer: ReturnType<typeof setTimeout> | null = null;
  const flush = () => {
    const batch = pending;
    pending = [];
    timer = null;
    for (let at = 0; at < batch.length; at += BATCH) {
      const chunk = batch.slice(at, at + BATCH);
      resolve(chunk.map((entry) => entry.ref)).then((list) => {
        const byRef = new Map(list.map((citation) => [citation.ref, citation]));
        for (const entry of chunk) entry.done(byRef.get(entry.ref) ?? { ref: entry.ref, found: false });
      }, (error) => {
        for (const entry of chunk) {
          cache.delete(entry.ref);
          entry.fail(error);
        }
      });
    }
  };
  return {
    get(ref: string): Promise<AskCitation> {
      const known = cache.get(ref);
      if (known) return known;
      const promise = new Promise<AskCitation>((done, fail) => {
        pending.push({ ref, done, fail });
        if (!timer) timer = setTimeout(flush, 20);
      });
      cache.set(ref, promise);
      return promise;
    },
  };
}

export type CitationResolver = ReturnType<typeof createCitationResolver>;

/** 那几句前后各留一些字，太长的两头写「…」。 */
export function clipAround(text: string, range: [number, number] | null | undefined, context = 70): { before: string; hit: string; after: string } {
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
