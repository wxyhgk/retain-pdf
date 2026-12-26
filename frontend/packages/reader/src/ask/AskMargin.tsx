// 在书上问过的，写在页边（margin/，2026-12-25，以前是左边白边的「?」）：收着是问的那句，展开看当时的回答，「接着问」就在下面写。
// 回答点开时才去库里取，取过的留着。同一处接连问的几句并成一条（2026-12-26）。正在问的那一处见 use-ask-place.ts。
import { useEffect, useState, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import { failureText, stoppedText } from "@retainpdf/ask";
import type { AskConversationMessageRecord } from "@retainpdf/api/ai";
import type { ReaderAskAnchor, ReaderAskPort } from "../contracts/ask.js";
import type { ReaderMarginEntry } from "../extensions/types.js";
import { NoteBody } from "./notes/NoteCard.js";
import { sameSpot } from "./ask-context.js";
import type { AskMark, AskPointOf } from "./use-ask-marks.js";
import { LIVE_KEY, type AskPlace } from "./use-ask-place.js";

type AnswerPort = Pick<ReaderAskPort, "threads" | "conversations">;

/** 一问的回答：正文；没答完的多一句怎么了；settled 是定了（正在答的过会儿还要再取）。 */
export type MarkAnswer = { text: string; quiet: string; settled: boolean };

const whole = (text: string): MarkAnswer => ({ text, quiet: text ? "" : "这一问没有留下回答", settled: Boolean(text) });

function readAnswer({ text, status, error }: Pick<AskConversationMessageRecord, "text" | "status" | "error">): MarkAnswer {
  if (status === "streaming") return { text, quiet: "还在答，「展开到右边」能看着它写", settled: false };
  if (status === "failed" || status === "interrupted") return { text, quiet: failureText(status, error), settled: true };
  if (status === "cancelled") return { text, quiet: stoppedText(status, Boolean(text)), settled: true };
  return whole(text);
}

/** 这一问的回答：主对话里紧跟着它的那条；以前按书存的是那一次的第一条回答。 */
export async function loadAnswer(port: AnswerPort, documentId: string, mark: AskMark): Promise<MarkAnswer> {
  if (mark.threadId) {
    const thread = await port.threads?.get(documentId, mark.threadId);
    return whole(thread?.messages?.find(({ role }) => role === "assistant")?.text ?? "");
  }
  if (!mark.stored || !port.conversations) return whole("");
  const { conversationId, seq } = mark.stored;
  const { messages } = await port.conversations.messages(conversationId, { beforeSeq: seq + 3, limit: 3 });
  const next = messages.filter((message) => message.seq > seq).sort((a, b) => a.seq - b.seq)[0];
  return next?.role === "assistant" ? readAnswer(next) : whole("");
}

/** 问的那句：没留下字的（以前的记录）写选中的那段。 */
export const askTitle = ({ title, anchor }: AskMark): string => (title || anchor.selection || anchor.sourceText || `第 ${anchor.page} 页`).replace(/\s+/g, " ").trim();

/** 对着同一处、一句接一句问的并成一条（按问的先后，认得出是哪一块、选的哪几个字才并）。 */
export function askGroups(marks: readonly AskMark[]): AskMark[][] {
  const groups: AskMark[][] = [];
  const last = new Map<string, AskMark[]>();
  const bySeq = [...marks].sort((a, b) => (a.stored?.seq ?? 0) - (b.stored?.seq ?? 0));
  for (const mark of bySeq) {
    const conversation = mark.stored?.conversationId;
    const group = conversation ? last.get(conversation) : undefined;
    const known: ReaderAskAnchor | undefined = group?.[0].anchor;
    if (group && known && (known.itemId || known.selection) && sameSpot(known, mark.anchor)) {
      group.push(mark);
      continue;
    }
    const next = [mark];
    groups.push(next);
    if (conversation) last.set(conversation, next);
  }
  return groups;
}

const answers = new Map<string, MarkAnswer>();
const answerKey = (documentId: string, mark: Pick<AskMark, "messageId" | "threadId" | "key">) => `${documentId}:${mark.messageId ?? mark.threadId ?? mark.key}`;
/** 刚答完的先记着：收起来再点开不用再去取。 */
export function rememberAnswer(documentId: string, messageId: string, record: Pick<AskConversationMessageRecord, "text" | "status" | "error">): void {
  const answer = readAnswer(record);
  if (answer.settled) answers.set(answerKey(documentId, { messageId, key: 0 }), answer);
}

function MarginAnswer({ mark, port, documentId, onCite }: { mark: AskMark; port: AnswerPort; documentId: string; onCite: ((ref: string) => void) | null }): ReactElement {
  const id = answerKey(documentId, mark);
  const [answer, setAnswer] = useState<MarkAnswer | null>(() => answers.get(id) ?? null);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    if (answers.has(id)) return undefined;
    let alive = true;
    loadAnswer(port, documentId, mark).then(
      (loaded) => {
        if (loaded.settled) answers.set(id, loaded);
        if (alive) setAnswer(loaded);
      },
      (error) => { if (alive) setProblem(error instanceof Error ? error.message : String(error)); },
    );
    return () => { alive = false; };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <p className="reader-margin-question">{askTitle(mark)}</p>
      {answer?.text ? <div className="reader-margin-answer"><NoteBody body={answer.text} onCite={onCite ?? undefined} /></div> : null}
      {problem || answer?.quiet ? <p className="reader-margin-quiet">{problem ? `回答没读出来：${problem}` : answer?.quiet}</p> : null}
    </>
  );
}

type MarginCommon = {
  port: AnswerPort;
  documentId: string;
  onCite: ((ref: string) => void) | null;
};

export function askMargin({ marks, pointOf, port, documentId, open, setOpen, onMark, onFollow, onCite }: MarginCommon & {
  marks: readonly AskMark[];
  /** 问的那一块现在在哪（书的块常常比问过的记录晚读出来）。 */
  pointOf: AskPointOf;
  open: string | null;
  setOpen: (key: string | null) => void;
  /** 打开右边那一栏，滚到这一问。 */
  onMark: (mark: AskMark) => void;
  /** 接着问：写在这几句下面（页边写不下时自己会放右边）。以前按书存的只能看。 */
  onFollow: (marks: readonly AskMark[]) => void;
}): ReaderMarginEntry[] {
  return askGroups(marks).map((group) => {
    const [mark] = group;
    const { page, pane, itemId, point, selection } = mark.anchor;
    const key = `ask:${mark.messageId ?? mark.threadId ?? mark.key}`;
    const title = askTitle(mark);
    const quote = selection.trim();
    const more = () => {
      setOpen(null);
      onMark(group[group.length - 1]!);
    };
    return {
      key, kind: "ask", page, pane, y: (point ?? pointOf(itemId, pane, page))?.y ?? 0,
      title, ...(group.length > 1 ? { meta: `问了 ${group.length} 句` } : {}), label: `问过：${title.slice(0, 80)}`,
      ...(group[group.length - 1]!.at ? { at: group[group.length - 1]!.at } : {}),
      open: open === key,
      toggle: (next) => setOpen(next ? key : null),
      body: () => (
        <>
          {quote ? <p className="reader-margin-quote">{quote}</p> : null}
          {group.map((one) => <MarginAnswer key={one.key} mark={one} port={port} documentId={documentId} onCite={onCite} />)}
          <div className="reader-margin-words">
            {mark.threadId ? null : <Button className="reader-margin-word" onClick={() => onFollow(group)}>接着问</Button>}
            <Button className="reader-margin-word" title="在右边那一栏看整段对话，滚到这一问" onClick={more}>展开到右边</Button>
          </div>
        </>
      ),
      away: more,
    };
  });
}

/** 正在问的那一处：开着时提问窗画进 setHost 的那个元素里。 */
export function liveMargin({ place, setOpen, port, documentId, onCite }: MarginCommon & { place: AskPlace; setOpen: (key: string | null) => void }): ReaderMarginEntry[] {
  const { live, progress, opened, expand, setHost, docked } = place;
  if (!live) return [];
  const { page, pane, point } = live.anchor;
  const last = live.rects[live.rects.length - 1];
  const title = (live.asked ? progress.question : progress.draft) || "在这里提问";
  return [{
    key: LIVE_KEY, kind: "ask", page, pane, y: point?.y ?? 0,
    ...(last ? { foot: { x: last.x, y: last.y + last.h } } : {}),
    title, ...(progress.running && live.asked ? { meta: "在答" } : live.asked ? {} : { meta: "没发" }),
    label: `正在问：${title.slice(0, 80)}`,
    fresh: !live.asked,
    stays: true,
    open: opened,
    // 右边那一栏开着时就在那里，点了不动。
    toggle: (next) => { if (!docked) setOpen(next ? LIVE_KEY : null); },
    body: () => (
      <>
        {live.before.map((mark) => <MarginAnswer key={mark.key} mark={mark} port={port} documentId={documentId} onCite={onCite} />)}
        <div className="reader-margin-live" ref={setHost} />
      </>
    ),
    away: expand,
  }];
}
