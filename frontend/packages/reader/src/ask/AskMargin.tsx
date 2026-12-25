// 在书上问过的，写在页边（margin/，2026-12-25，以前是左边白边的「?」）：收着是问的那句，展开看当时的回答；接着问才打开提问窗。
// 回答点开时才去库里取，取过的留着。
import { useEffect, useState, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import type { ReaderAskPort } from "../contracts/ask.js";
import type { ReaderMarginEntry } from "../extensions/types.js";
import { NoteBody } from "./notes/NoteCard.js";
import type { AskMark, AskPointOf } from "./use-ask-marks.js";

type AnswerPort = Pick<ReaderAskPort, "threads" | "conversations">;

/** 这一问的回答：主对话里紧跟着它的那条；以前按书存的是那一次的第一条回答。没有是空的。 */
export async function loadAnswer(port: AnswerPort, documentId: string, mark: AskMark): Promise<string> {
  if (mark.threadId) {
    const thread = await port.threads?.get(documentId, mark.threadId);
    return thread?.messages?.find(({ role }) => role === "assistant")?.text ?? "";
  }
  if (!mark.stored || !port.conversations) return "";
  const { conversationId, seq } = mark.stored;
  const { messages } = await port.conversations.messages(conversationId, { beforeSeq: seq + 3, limit: 3 });
  const next = messages.filter((message) => message.seq > seq).sort((a, b) => a.seq - b.seq)[0];
  return next?.role === "assistant" ? next.text : "";
}

/** 问的那句：没留下字的（以前的记录）写选中的那段。 */
export const askTitle = ({ title, anchor }: AskMark): string => (title || anchor.selection || anchor.sourceText || `第 ${anchor.page} 页`).replace(/\s+/g, " ").trim();

const answers = new Map<string, string>();

function MarginAnswer({ mark, port, documentId, onOpen, onCite }: { mark: AskMark; port: AnswerPort; documentId: string; onOpen: () => void; onCite: ((ref: string) => void) | null }): ReactElement {
  const id = `${documentId}:${mark.messageId ?? mark.threadId ?? mark.key}`;
  const [answer, setAnswer] = useState<string | null>(() => answers.get(id) ?? null);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    if (answers.has(id)) return undefined;
    let alive = true;
    loadAnswer(port, documentId, mark).then(
      (text) => {
        if (text) answers.set(id, text);
        if (alive) setAnswer(text);
      },
      (error) => { if (alive) setProblem(error instanceof Error ? error.message : String(error)); },
    );
    return () => { alive = false; };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const quote = mark.anchor.selection.trim();
  return (
    <>
      {quote ? <p className="reader-margin-quote">{quote}</p> : null}
      <p className="reader-margin-question">{askTitle(mark)}</p>
      {answer ? <div className="reader-margin-answer"><NoteBody body={answer} onCite={onCite ?? undefined} /></div> : null}
      {problem || answer !== null && !answer ? <p className="reader-margin-quiet">{problem ? `回答没读出来：${problem}` : "这一问没有留下回答"}</p> : null}
      <div className="reader-margin-words">
        <Button className="reader-margin-word" title="打开提问窗，滚到这一问" onClick={onOpen}>接着问</Button>
      </div>
    </>
  );
}

export function askMargin({ marks, pointOf, port, documentId, open, setOpen, onMark, onCite }: {
  marks: readonly AskMark[];
  /** 问的那一块现在在哪（书的块常常比问过的记录晚读出来）。 */
  pointOf: AskPointOf;
  port: AnswerPort;
  documentId: string;
  open: string | null;
  setOpen: (key: string | null) => void;
  /** 打开提问窗，滚到这一问。 */
  onMark: (mark: AskMark) => void;
  onCite: ((ref: string) => void) | null;
}): ReaderMarginEntry[] {
  return marks.map((mark) => {
    const { page, pane, itemId, point } = mark.anchor;
    const key = `ask:${mark.messageId ?? mark.threadId ?? mark.key}`;
    const title = askTitle(mark);
    const more = () => {
      setOpen(null);
      onMark(mark);
    };
    return {
      key, kind: "ask", page, pane, y: (point ?? pointOf(itemId, pane, page))?.y ?? 0,
      title, label: `问过：${title.slice(0, 80)}`,
      open: open === key,
      toggle: (next) => setOpen(next ? key : null),
      body: () => <MarginAnswer mark={mark} port={port} documentId={documentId} onOpen={more} onCite={onCite} />,
      away: more,
    };
  });
}
