/** 写在页边的提问（2026-12-26，「不弹窗，问的那句写在哪儿，回答就写在哪儿」）：阅读页把它画进书页外面的旁注那一列。
 * 和右边那一栏是同一个对话、同一个 runtime，这里只画眼前这几问（从 start 起）：问的那句加粗、回答是印书的宋体，
 * 底下一条线是输入框，接着问就写在那条线上。思考、用过的工具不画，要用户点头的、agent 反问的照旧画卡片。
 * 想看全的（思考、工具、用量、以前的对话）「展开到右边」。
 */
import { useContext, useEffect, useRef, useSyncExternalStore, type ReactElement, type ReactNode, type Ref, type RefObject } from "react";
import {
  ActionBarPrimitive,
  ComposerPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  groupPartByType,
  useAuiState,
  type ToolCallMessagePartProps,
} from "@assistant-ui/react";
import { ArrowUpIcon, ITEM_ICON, StopIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import type { AskToolCall } from "../acp/parts.js";
import { ComposerAttachments, UserMessageAttachments } from "../ui/elements/attachment.aui.js";
import { MarkdownText } from "../ui/elements/markdown-text.js";
import { UserText } from "./answer-quote.js";
import { AskQuestions } from "./ask-question.js";
import { AskSendContext } from "./ask-send.js";
import { PermissionContext, ToolCard, Waiting, startersFor } from "./blocks.js";
import { AskConversationContext, MessageAfter } from "./conversation.js";
import { QueueStrip } from "./queue-strip.js";
import { toolQuestions } from "./question-tool.js";

export type AskMarginPlace = {
  /** 画进哪儿；null 是这会儿没地方画（那一页滚远了、收起来了），会话照旧开着。 */
  host: HTMLElement | null;
  /** 换了就是另起一处：从下一问起画，前面的不画。 */
  serial: number;
  /** 「展开到右边」：宿主把 margin 去掉，同一个对话就画回右边那一栏。 */
  onExpand: () => void;
};

/** 从哪儿起：after 那条以后的（null 是从头）；那条没有了（改过、作废了）就从第 count 条起。按编号认，前面再读进来更早的也不会错。 */
export type AskMarginStart = { after: string | null; count: number };

type ThreadLike = { getState: () => { messages: readonly { id: string }[] } };

/** 这一处从哪条消息以后起；serial 是 null（不在页边）时照旧记着。opening：刚打开窗口时对话到哪儿了（那时 runtime 里可能还没有）。 */
export function useMarginStart(thread: ThreadLike, serial: number | null, opening: AskMarginStart): AskMarginStart {
  const start = useRef<{ serial: number; from: AskMarginStart } | null>(null);
  if (serial !== null && start.current?.serial !== serial) {
    const { messages } = thread.getState();
    start.current = { serial, from: messages.length ? { after: messages[messages.length - 1]!.id, count: messages.length } : opening };
  }
  return start.current?.from ?? NOWHERE;
}

const NOWHERE: AskMarginStart = { after: null, count: 0 };

/** 现在是第几条起。 */
export function marginFrom({ after, count }: AskMarginStart, messages: readonly { id: string }[]): number {
  if (!count) return 0;
  const at = after === null ? -1 : messages.findIndex(({ id }) => id === after);
  return at >= 0 ? at + 1 : Math.min(count, messages.length);
}

const quietly = groupPartByType<"group-quiet">({ reasoning: ["group-quiet"], "tool-call": ["group-quiet"], "standalone-tool-call": [] });

/** 只画要用户管的：等许可、agent 反问。 */
function MarginTool(props: ToolCallMessagePartProps): ReactElement | null {
  const store = useContext(PermissionContext);
  useSyncExternalStore(store?.subscribe ?? (() => () => {}), store?.snapshot ?? (() => 0));
  const asks = Boolean(store?.get(props.toolCallId)) || Boolean(toolQuestions((props as { args?: unknown }).args, props.argsText));
  return asks ? <ToolCard {...props} /> : null;
}

/** 还没写出字来（在想、在翻书）：正用着工具就写它在做什么，不然是「在想」。 */
function MarginWaiting(): ReactElement | null {
  const waiting = useAuiState((state) => {
    if (state.message.status?.type !== "running") return false;
    const last = state.message.content[state.message.content.length - 1];
    return !(last?.type === "text" && last.text);
  });
  const doing = useAuiState((state) => {
    const last = state.message.content[state.message.content.length - 1];
    const tool = last?.type === "tool-call" ? (last.artifact as AskToolCall["artifact"] | undefined) : undefined;
    return tool && tool.status !== "completed" && tool.status !== "failed" ? tool.title || "" : "";
  });
  if (!waiting) return null;
  return doing ? <p className="ask-margin-quiet" role="status">{doing}</p> : <Waiting />;
}

function MarginQuestion(): ReactElement {
  const text = useAuiState((state) => state.message.content.map((part) => (part.type === "text" ? part.text : "")).join(""));
  return (
    <MessagePrimitive.Root className="ask-margin-question">
      <UserMessageAttachments />
      <UserText text={text} />
    </MessagePrimitive.Root>
  );
}

function MarginAnswer(): ReactElement {
  const failed = useAuiState((state) => state.message.status?.type === "incomplete" && state.message.status.reason === "error");
  const failure = useAuiState((state) => (state.message.metadata?.custom as { failure?: string } | undefined)?.failure || "");
  return (
    <MessagePrimitive.Root className="ask-margin-answer" data-role="assistant">
      <MessagePrimitive.GroupedParts groupBy={quietly}>
        {({ part, children }) => {
          switch (part.type) {
            case "group-quiet": return <>{children}</>;
            case "text": return <MarkdownText />;
            case "tool-call": return <MarginTool {...part} />;
            default: return null;
          }
        }}
      </MessagePrimitive.GroupedParts>
      <MarginWaiting />
      <MessageAfter />
      {failure ? <p className="ask-margin-quiet" role="alert">{failure}</p> : null}
      {failed ? <ActionBarPrimitive.Reload asChild><Button className="ask-margin-word">再问一次</Button></ActionBarPrimitive.Reload> : null}
    </MessagePrimitive.Root>
  );
}

function MarginMessage({ from }: { from: number }): ReactElement | null {
  const index = useAuiState((state) => state.message.index);
  const role = useAuiState((state) => state.message.role);
  if (index < from) return null;
  return role === "user" ? <MarginQuestion /> : <MarginAnswer />;
}

/** 还没问、也没写字时，线上面几个现成的问法；宿主给的（考考我）跟在后面。 */
function MarginStarters(): ReactElement | null {
  const { pending, starters } = useContext(AskConversationContext);
  const send = useContext(AskSendContext);
  const empty = useAuiState((state) => !state.composer.text.trim());
  const hasImage = useAuiState((state) => state.composer.attachments.some((attachment) => attachment.type === "image"));
  if (!empty || !send) return null;
  return (
    <div className="ask-margin-words" role="group" aria-label="常问">
      {startersFor(pending, hasImage).slice(0, 2).map(({ text, prompt }) => <Button key={text} className="ask-margin-word" title={prompt} onClick={() => send(prompt)}>{text}</Button>)}
      {starters?.map(({ key, label, title, run }) => <Button key={key} className="ask-margin-word" title={title} onClick={run}>{label}</Button>)}
    </div>
  );
}

function MarginComposer({ asked, autoFocus }: { asked: boolean; autoFocus: boolean }): ReactElement {
  const running = useAuiState((state) => state.thread.isRunning);
  // 正在答时写了字：发出去排在后面（后端托管的会话才行）；没写字就是「停下」。
  const next = useAuiState((state) => state.thread.isRunning && state.thread.capabilities.queue && Boolean(state.composer.text.trim()));
  return (
    <ComposerPrimitive.Root className="ask-margin-composer">
      <ComposerAttachments />
      <div className="ask-margin-line">
        <ComposerPrimitive.Input className="ask-margin-input" rows={1} autoFocus={autoFocus} enterKeyHint="send" placeholder={asked ? "接着问" : running ? "问点什么，上一问答完就答" : "问点什么"} aria-label="输入问题" title="Enter 发送，Shift+Enter 换行" />
        {running && !next
          ? <ComposerPrimitive.Cancel asChild><Button className="ask-margin-send" aria-label="停下" title="停下"><StopIcon {...ITEM_ICON} aria-hidden /></Button></ComposerPrimitive.Cancel>
          : <ComposerPrimitive.Send asChild><Button className="ask-margin-send" aria-label="发送" title="发送"><ArrowUpIcon {...ITEM_ICON} aria-hidden /></Button></ComposerPrimitive.Send>}
      </div>
    </ComposerPrimitive.Root>
  );
}

export function MarginThread({ start, serial, focused, onExpand, children, ref }: {
  start: AskMarginStart;
  serial: number;
  /** 光标放进来过的是哪一处：只在刚开始问的那一下放，滚远了再滚回来重画时不抢。 */
  focused: RefObject<number>;
  onExpand: () => void;
  /** 装 agent、连不上这类要说一声的。 */
  children?: ReactNode;
  ref: Ref<HTMLDivElement>;
}): ReactElement {
  const count = useAuiState((state) => state.thread.messages.length);
  const from = useAuiState((state) => marginFrom(start, state.thread.messages));
  const blocked = useAuiState((state) => state.thread.isRunning && !state.thread.capabilities.queue);
  const asked = count > from;
  const autoFocus = focused.current !== serial;
  useEffect(() => { focused.current = serial; }, [focused, serial]);
  return (
    // 点在这里不算点在书页上（书页区在外面听着）。
    <div className="ask-margin" ref={ref} onPointerDown={(event) => event.stopPropagation()}>
      <ThreadPrimitive.Root className="ask-margin-thread">
        <ThreadPrimitive.Messages>{() => <MarginMessage from={from} />}</ThreadPrimitive.Messages>
        {children}
        {asked ? null : blocked ? <p className="ask-margin-quiet">上一问还没答完，答完就能问这一处</p> : <MarginStarters />}
        <AskQuestions />
        <QueueStrip />
        <MarginComposer asked={asked} autoFocus={autoFocus} />
        <div className="ask-margin-words">
          <Button className="ask-margin-word" title="在右边那一栏接着看：整段对话、思考过程、换模型" onClick={onExpand}>展开到右边</Button>
        </div>
      </ThreadPrimitive.Root>
    </div>
  );
}
