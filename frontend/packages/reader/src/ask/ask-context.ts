// 书上的位置（ReaderAskAnchor）→ 提问窗（@retainpdf/ask）认的 AskContext：标题栏的页码和位置、顶上引的那段、发给 agent 的出处。
// 纯函数，测试在 frontend/web/tests/reader/reader-ask.test.mjs。

import type { AskContext, AskPort } from "@retainpdf/ask";
import type { AskSelectionInput } from "@retainpdf/api/ai";

import type { ReaderAskAnchor, ReaderAskPort } from "../contracts/ask.js";

const QUOTE_LIMIT = 4000;

/**
 * 出处最后一行（2026-12-02）：本机 agent 先用读书工具，别去翻本机文件。用户换了个把 MCP 工具藏在 execute / 工具搜索后面的 harness，
 * 问「评价这篇工作」，agent 先读数据目录、仓库根目录，再一层层 control_list，就是不调 read_pages。工具名照 retainpdf mcp 的写。
 */
export const BOOK_TOOLS_HINT =
  "有 RetainPDF 的读书工具就用它读这本书（read_pages 读几页、search_book 搜全书、view_page 看页面图；问整本书先用 control_read 读 /book/overview 看页数和目录），不用去翻本机的文件和文件夹。";

function clip(text: string, limit = QUOTE_LIMIT): string {
  const value = `${text || ""}`.trim();
  return value.length > limit ? `${value.slice(0, limit)}…` : value;
}

/** 只带了几句时写明第几句（「这一块的原文」→「这一块原文的第 3–5 句（共 9 句）」）。 */
function blockLabel(anchor: ReaderAskAnchor, side: "原文" | "译文"): string {
  const range = anchor.sentences;
  if (!range) return `这一块的${side}：`;
  const which = range.from === range.to ? `第 ${range.from} 句` : `第 ${range.from}–${range.to} 句`;
  return side === "原文" ? `这一块原文的${which}（共 ${range.count} 句，只带了这几句）：` : "这几句的译文：";
}

/** 块号；只带了几句时加上句号（和回答里的出处一个写法），告诉有读书工具的 agent 整块能自己去读。 */
function blockRef(anchor: ReaderAskAnchor): string {
  if (!anchor.itemId) return "";
  const range = anchor.sentences;
  if (!range) return `，块 ${anchor.itemId}`;
  return `，块 ${anchor.itemId}#${range.from === range.to ? range.from : `${range.from}-${range.to}`}（整块要看就按块号 ${anchor.itemId} 去读）`;
}

/** 第一问前面的出处：一段文字，agent 不管有没有接书的工具都看得懂；带上任务号和块号，接了 retainpdf mcp 的 agent 能自己去读。 */
export function anchorPreamble(anchor: ReaderAskAnchor, jobId: string, bookTitle = ""): string {
  const lines: string[] = [];
  const where = [`第 ${anchor.page} 页`, anchor.section ? `「${anchor.section}」` : ""].filter(Boolean).join("，");
  lines.push(`我在读${bookTitle ? `《${bookTitle}》` : "一本书"}，${where}（${anchor.pane === "source" ? "原文" : "译文"}栏）。`);
  if (anchor.selection) lines.push("", "我选中的这段：", clip(anchor.selection));
  if (anchor.sourceText) lines.push("", blockLabel(anchor, "原文"), clip(anchor.sourceText));
  if (anchor.translatedText) lines.push("", blockLabel(anchor, "译文"), clip(anchor.translatedText));
  if (!anchor.selection && !anchor.sourceText && !anchor.translatedText) lines.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。");
  lines.push("", `（RetainPDF 任务 ${jobId}${blockRef(anchor)}，第 ${anchor.page} 页）`);
  lines.push(BOOK_TOOLS_HINT);
  return lines.join("\n");
}

/**
 * 没选字、没右键就打开提问时，下一问只带「我在读第 N 页」（2026-11-29：随手问「这页的图什么意思」AI 得知道是哪页）。
 * 不放 _meta：书页上不画「?」，认结构化出处的 agent 也照读这段字（acp/adapter）。
 */
export function pageContext(page: number, pane: "source" | "translated", jobId: string, bookTitle = ""): AskContext {
  return {
    page,
    label: `第 ${page} 页`,
    preamble: [
      `我在读${bookTitle ? `《${bookTitle}》` : "一本书"}，现在停在第 ${page} 页（${pane === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它，问的是整本书（评价、总结）就先看目录再挑几页读。`,
      "",
      `（RetainPDF 任务 ${jobId}，第 ${page} 页）`,
      BOOK_TOOLS_HINT,
    ].join("\n"),
  };
}

/** 同一问另外带的几处（「再加一段」）：一段字，认结构化出处的 agent 也照带（_meta 只放得下第一处）。 */
export function extraPreamble(extras: readonly ReaderAskAnchor[]): string {
  return extras.map((anchor, index) => {
    const lines = [`另外一处（${index + 2}）：第 ${anchor.page} 页${anchor.section ? `，「${anchor.section}」` : ""}（${anchor.pane === "source" ? "原文" : "译文"}栏）。`];
    if (anchor.selection) lines.push("选中的这段：", clip(anchor.selection));
    else if (anchor.sourceText || anchor.translatedText) {
      if (anchor.sourceText) lines.push(blockLabel(anchor, "原文"), clip(anchor.sourceText));
      if (anchor.translatedText) lines.push(blockLabel(anchor, "译文"), clip(anchor.translatedText));
    }
    if (anchor.itemId) lines.push(`（${blockRef(anchor).slice(1)}）`);
    return lines.join("\n");
  }).join("\n\n");
}

/** selection 给了就放进这一问的 _meta.retainpdf.selection（自带 agent 认结构化出处，追加消息也存它）。extras 是另外带的几处；key 是写在页边的那一处的记号（use-ask-place.ts）。 */
export function toAskContext(anchor: ReaderAskAnchor, jobId: string, bookTitle = "", selection?: AskSelectionInput, extras: readonly ReaderAskAnchor[] = [], key?: string): AskContext {
  const range = anchor.sentences;
  const which = range ? `第 ${range.from === range.to ? range.from : `${range.from}–${range.to}`} 句` : "";
  const main = [`第 ${anchor.page} 页`, anchor.section, which].filter(Boolean).join(" · ");
  return {
    page: anchor.page,
    label: [main, ...extras.map((extra) => (extra.page === anchor.page ? "同页另一段" : `第 ${extra.page} 页`))].join(" + "),
    quote: {
      selection: anchor.selection || undefined,
      source: anchor.sourceText || undefined,
      translated: anchor.translatedText || undefined,
      prefer: anchor.pane === "translated" ? "translated" : "source",
    },
    preamble: anchorPreamble(anchor, jobId, bookTitle),
    ...(selection ? { meta: { retainpdf: { selection } } } : {}),
    ...(extras.length ? { extra: extraPreamble(extras) } : {}),
    ...(key ? { key } : {}),
  };
}

/**
 * 阅读页的端口 → 提问窗的端口：开会话时绑上这本书的任务号（自带 agent 拿它读书）和对话编号（自带 agent 自己取前文）。
 * 本机 agent 不认对话：新会话第一问前面带上下文接口拼好的前文（conversationPreamble）。
 */
export function bindAskPort(port: ReaderAskPort, jobId: string, conversation?: { id: string; documentId: string } | null): AskPort {
  const conversations = port.conversations;
  return {
    listAgents: () => port.listAgents(),
    openSession: (options, handlers) => port.openSession({ ...options, jobId, ...(conversation ? { conversationId: conversation.id } : {}) }, handlers),
    ...(port.installAgent ? { installAgent: port.installAgent } : {}),
    ...(conversation && conversations ? { conversationPreamble: () => conversations.contextText(conversation.id, conversation.documentId) } : {}),
    ...(conversation && conversations && port.openLive ? { live: port.openLive({ conversationId: conversation.id, documentId: conversation.documentId, jobId }) } : {}),
  };
}

/** 是不是同一处（同一页、同一栏、同一块、选的字一样）：同一段再点「提问」不问换不换。 */
export function sameSpot(a: ReaderAskAnchor, b: ReaderAskAnchor): boolean {
  return a.page === b.page && a.pane === b.pane && a.itemId === b.itemId && a.selection === b.selection;
}

/** 「换成这段 / 再加一段」那一行写的：第几页、选了多少字（没选字写那一块）。 */
export function offerLabel(anchor: ReaderAskAnchor): string {
  const size = [...anchor.selection].length;
  const range = anchor.sentences;
  return `第 ${anchor.page} 页 · ${size ? `${size} 字` : range ? `第 ${range.from === range.to ? range.from : `${range.from}–${range.to}`} 句` : "这一块"}`;
}
