// 问题目录（2026-12-02，用户：对话超级长怎么办）：标题栏一个按钮，列出这条对话里问过的每一问（第几问、问的什么、在哪一页问的），
// 点一问滚到那里、闪一下；还有更早的没读进来时，最上面一项「看更早的」。打开着才读窗口里的消息，平时不跟着重画。
// 最上面写几个字就是在这条对话里找（2026-12-26，find-text.ts）：问的、答的都找，点一条滚到那一段。
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactElement, type RefObject } from "react";
import { ITEM_ICON, OutlineIcon, UpIcon } from "@retainpdf/icons";
import { Input } from "@retainpdf/ui";

import type { AskMessageContext } from "../contract.js";
import { AskHeadMenu, AskHeadMenuItem } from "./head-menu.js";
import { findInMessages } from "./find-text.js";
import { scrollToMessage } from "./focus-message.js";

type ThreadMessage = { id: string; role: string; content: readonly { type: string; text?: string }[]; metadata?: { custom?: unknown } };
type ThreadLike = { getState: () => { messages: readonly ThreadMessage[] }; subscribe: (listener: () => void) => () => void };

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

type IndexProps = {
  thread: ThreadLike;
  root: RefObject<HTMLElement | null>;
  contexts: ReadonlyMap<string, AskMessageContext | null>;
  earlier?: { loading: boolean; load: () => void } | null;
};

function IndexBody({ thread, root, contexts, earlier, close }: IndexProps & { close: () => void }): ReactElement {
  const [messages, setMessages] = useState(() => thread.getState().messages);
  useEffect(() => thread.subscribe(() => setMessages(thread.getState().messages)), [thread]);
  const [query, setQuery] = useState("");
  const finding = Boolean(query.trim());
  const entries = useMemo(() => (finding ? [] : questionIndex(messages, contexts)), [finding, messages, contexts]);
  const found = useMemo(() => (finding ? findInMessages(messages, query) : []), [finding, messages, query]);
  const input = useRef<HTMLInputElement | null>(null);
  // 手机上不抢光标：键盘一弹出来目录就看不见了。
  useEffect(() => { if (window.matchMedia?.("(pointer: fine)").matches) input.current?.focus(); }, []);
  const show = (id: string) => {
    close();
    scrollToMessage(root.current, id, query);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing && found[0]) show(found[0].id);
  };
  return (
    <>
      <div className="ask-index-find">
        <Input ref={input} size="sm" value={query} placeholder="在这条对话里找" aria-label="在这条对话里找" autoComplete="off" onChange={(event) => setQuery(event.target.value)} onKeyDown={onKeyDown} />
      </div>
      {earlier ? (
        <AskHeadMenuItem
          icon={<UpIcon {...ITEM_ICON} aria-hidden />}
          label="看更早的"
          hint={finding ? "更早的还没读进来，读了接着找" : "更早的几问还没读进来"}
          disabled={earlier.loading}
          onClick={() => { if (!finding) close(); earlier.load(); }}
        />
      ) : null}
      {finding ? found.map(({ id, n, role, before, hit, after, count }) => (
        <AskHeadMenuItem
          key={id}
          icon={<span className="ask-index-n">{n}</span>}
          label={<>{before}<mark className="ask-index-hit">{hit}</mark>{after}</>}
          trailing={`${role === "user" ? "问" : "答"}${count > 1 ? ` · ${count} 处` : ""}`}
          onClick={() => show(id)}
        />
      )) : entries.map((entry) => (
        <AskHeadMenuItem
          key={entry.id}
          icon={<span className="ask-index-n">{entry.n}</span>}
          label={entry.text}
          trailing={entry.where || undefined}
          onClick={() => show(entry.id)}
        />
      ))}
      {finding && !found.length ? <p className="ask-index-empty">没有找到。</p> : null}
      {!finding && !entries.length ? <p className="ask-index-empty">还没有问过。</p> : null}
    </>
  );
}

export function AskQuestionIndex(props: IndexProps): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <AskHeadMenu
      className="ask-index"
      title="问题目录：这条对话里问过的每一问，点了滚过去；也能在对话里找字"
      label={<OutlineIcon {...ITEM_ICON} aria-hidden />}
      onOpenChange={setOpen}
    >
      {(close) => (open ? <IndexBody {...props} close={close} /> : null)}
    </AskHeadMenu>
  );
}
