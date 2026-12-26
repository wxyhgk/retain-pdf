// 在这条对话里找字（2026-12-26，提问窗第三批）：并在问题目录里，不另加按钮。找问题和回答的正文（思考、工具不找），一条消息一行，
// 按对话的先后排；点了滚到回答里写着它的那一段。纯函数。
import { withoutCitations } from "./answer-citations.js";

type ThreadMessage = { id: string; role: string; content: readonly { type: string; text?: string }[] };

export type FoundMessage = {
  id: string;
  /** 第几问（回答算在它答的那一问上）。 */
  n: number;
  role: "user" | "assistant";
  before: string;
  hit: string;
  after: string;
  /** 这一条里一共几处。 */
  count: number;
};

const BEFORE = 14;
const AFTER = 60;

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

/** Markdown 的记号不算字：「**最**大」也能按「最大」找到；公式去掉两头的 $。 */
const plain = (text: string) => oneLine(withoutCitations(text).replace(/^[ \t]*(?:#{1,6}|>|[-*+])[ \t]+/gm, "").replace(/\*\*|`+/g, "").replace(/\$\$?([^$]+)\$\$?/g, "$1"));

/** 找的字 → 正则：不分大小写，空格多少不管；没写字是 null。 */
export function findPattern(query: string): RegExp | null {
  const words = oneLine(query).split(" ").filter(Boolean).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return words.length ? new RegExp(words.join("\\s+"), "giu") : null;
}

export function findInMessages(messages: readonly ThreadMessage[], query: string): FoundMessage[] {
  const pattern = findPattern(query);
  if (!pattern) return [];
  const out: FoundMessage[] = [];
  let n = 0;
  for (const { id, role, content } of messages) {
    if (role === "user") n += 1;
    else if (role !== "assistant") continue;
    const text = plain(content.map((part) => (part.type === "text" ? part.text || "" : "")).join("\n"));
    const hits = [...text.matchAll(pattern)];
    const first = hits[0];
    if (!first) continue;
    const end = first.index + first[0].length;
    const before = [...text.slice(0, first.index)];
    const after = [...text.slice(end)];
    out.push({
      id,
      n,
      role,
      before: `${before.length > BEFORE ? "…" : ""}${before.slice(-BEFORE).join("")}`,
      hit: first[0],
      after: `${after.slice(0, AFTER).join("")}${after.length > AFTER ? "…" : ""}`,
      count: hits.length,
    });
  }
  return out;
}

/** 这条消息里写着它的最小的一段；画出来的字对不上（在公式里、收起来了）是 null，滚到整条。 */
export function blockWith(message: Element, query: string): HTMLElement | null {
  const pattern = findPattern(query);
  if (!pattern) return null;
  const has = (element: Element) => element.textContent?.search(pattern) !== -1;
  const blocks = Array.from(message.querySelectorAll<HTMLElement>("p, li, h1, h2, h3, h4, h5, h6, pre, blockquote, td, th")).filter(has);
  return blocks.find((block) => !blocks.some((other) => other !== block && block.contains(other))) ?? null;
}
