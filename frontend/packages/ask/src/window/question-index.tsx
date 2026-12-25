// 问题目录（2026-12-02，用户：对话超级长怎么办）：标题栏一个按钮，列出这条对话里问过的每一问（第几问、问的什么、在哪一页问的），
// 点一问滚到那里、闪一下；还有更早的没读进来时，最上面一项「看更早的」。打开时才读一次窗口里的消息，平时不跟着重画。
import { useState, type ReactElement, type RefObject } from "react";
import { ITEM_ICON, OutlineIcon, UpIcon } from "@retainpdf/icons";

import type { AskMessageContext } from "../contract.js";
import { AskHeadMenu, AskHeadMenuItem } from "./head-menu.js";
import { scrollToMessage } from "./focus-message.js";

type ThreadMessage = { id: string; role: string; content: readonly { type: string; text?: string }[]; metadata?: { custom?: unknown } };
type ThreadLike = { getState: () => { messages: readonly ThreadMessage[] } };

export type AskIndexEntry = { id: string; n: number; text: string; where: string };

/** 一问一行：问题的第一行（太长截断），在哪儿问的（出处标签的页码那段）。只有图没有字的写「（图）」。 */
export function questionIndex(messages: readonly ThreadMessage[], contexts: ReadonlyMap<string, AskMessageContext | null> = new Map(), limit = 60): AskIndexEntry[] {
  const out: AskIndexEntry[] = [];
  for (const message of messages) {
    if (message.role !== "user") continue;
    const text = message.content.map((part) => (part.type === "text" ? part.text || "" : "")).join(" ").replace(/\s+/g, " ").trim();
    const short = [...text].length > limit ? `${[...text].slice(0, limit).join("")}…` : text;
    const context = (message.metadata?.custom as { context?: AskMessageContext } | undefined)?.context || contexts.get(message.id) || null;
    out.push({ id: message.id, n: out.length + 1, text: short || "（图）", where: context?.page ? `第 ${context.page} 页` : "" });
  }
  return out;
}

export function AskQuestionIndex({ thread, root, contexts, earlier }: {
  thread: ThreadLike;
  root: RefObject<HTMLElement | null>;
  contexts: ReadonlyMap<string, AskMessageContext | null>;
  earlier?: { loading: boolean; load: () => void } | null;
}): ReactElement {
  const [entries, setEntries] = useState<AskIndexEntry[]>([]);
  return (
    <AskHeadMenu
      className="ask-index"
      title="问题目录：这条对话里问过的每一问，点了滚过去"
      label={<OutlineIcon {...ITEM_ICON} aria-hidden />}
      onOpenChange={(open) => { if (open) setEntries(questionIndex(thread.getState().messages, contexts)); }}
    >
      {(close) => (
        <>
          {earlier ? (
            <AskHeadMenuItem icon={<UpIcon {...ITEM_ICON} aria-hidden />} label="看更早的" hint="更早的几问还没读进来" disabled={earlier.loading} onClick={() => { close(); earlier.load(); }} />
          ) : null}
          {entries.length ? entries.map((entry) => (
            <AskHeadMenuItem
              key={entry.id}
              icon={<span className="ask-index-n">{entry.n}</span>}
              label={entry.text}
              trailing={entry.where || undefined}
              onClick={() => { close(); scrollToMessage(root.current, entry.id); }}
            />
          )) : <p className="ask-index-empty">还没有问过。</p>}
        </>
      )}
    </AskHeadMenu>
  );
}
