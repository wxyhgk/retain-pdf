// 对话里画什么：库里存好的（宿主读的 records）+ 这个窗口看着的几轮（chat.ts 的 entries），按编号对上。纯函数，另有一份缓存。
// - 看着的那一轮比库里的新（库里 2 秒存一次），用它；没看到怎么结束的（lost）反过来，用库里的。
// - 以前在库里、后来没有了的：别的窗口改了那一问，作废了，不画。
// - 没变的消息给出同一个对象：assistant-ui 按对象认，答完一轮重读一遍，前面几十条不会跟着重画。
import type { AskMessage, AskMessageContext } from "../contract.js";
import { toAssistantParts, toInitialMessages } from "../acp/messages.js";
import { questionIdOf, type LiveEntry, type LiveSent, type LiveTold } from "./chat.js";
import { answerStatus, blockParts, failureText, liveTurnFooter, stoppedText } from "./parts.js";
import { besideThread } from "./queue.js";
import type { LiveNotice } from "./types.js";

export type LiveMessage = Omit<ReturnType<typeof toInitialMessages>[number], "content" | "metadata" | "status"> & {
  content: string | readonly unknown[];
  status?: ReturnType<typeof answerStatus>;
  attachments?: readonly unknown[];
  metadata?: { custom: Record<string, unknown> };
};

const NO_NOTICES: readonly LiveNotice[] = [];

/** 回答那条在后端给编号以前用的。 */
const pendingAnswer = (sent: LiveSent) => `${sent.prompt.clientId}-answer`;

function question(id: string, text: string, sent: LiveSent | null): LiveMessage {
  const context = sent?.prompt.context;
  // 只带了「读到第几页」、没有指着哪一处的，库里不记出处：答完重读时小标签会没了，索性不画。
  const where: AskMessageContext | null = context?.meta ? { page: context.page, label: context.label, data: context.meta } : null;
  return {
    id,
    role: "user",
    content: text,
    ...(sent?.attachments.length ? { attachments: sent.attachments } : {}),
    ...(where ? { metadata: { custom: { context: where } } } : {}),
  };
}

/** 后端告诉用户一声的：压缩由宿主去做，不用说。 */
const spoken = (notices: readonly LiveNotice[]) => notices.filter(({ code }) => code !== "compaction_due").map(({ message }) => message);

function answer({ turn, tally, lost }: LiveTold, notices: readonly LiveNotice[], stored: AskMessage | undefined): LiveMessage {
  const parts = blockParts(turn.blocks);
  const status = lost && turn.status === "streaming" ? "complete" : turn.status;
  const failure = failureText(status, turn.error);
  const said = spoken(notices);
  const stopped = stoppedText(status, turn.blocks.some((block) => block.type === "text" && Boolean(block.text.trim())));
  return {
    id: turn.answer_message_id,
    role: "assistant",
    content: toAssistantParts(parts),
    status: answerStatus(status, turn.stop_reason, turn.error),
    metadata: {
      custom: {
        ...liveTurnFooter(turn, parts, tally),
        stored: { id: turn.answer_message_id, marks: stored?.marks },
        ...(failure ? { failure } : {}),
        ...(said.length ? { notices: said } : {}),
        ...(stopped ? { stopped } : {}),
      },
    },
  };
}

function sentAnswer(sent: LiveSent): LiveMessage[] {
  const error = `没发出去：${sent.error}`;
  return [{
    id: pendingAnswer(sent),
    role: "assistant",
    content: [],
    status: sent.state === "failed" ? { type: "incomplete", reason: "error", error } : { type: "running" },
    metadata: { custom: sent.state === "failed" ? { failure: error } : {} },
  }];
}

/** 一个窗口一份：记着上次给出的对象，和哪几轮在库里出现过。 */
export function createLiveMessages() {
  const fromStore = new Map<string, { message: AskMessage; key: string; shown: LiveMessage }>();
  const fromEntry = new WeakMap<LiveEntry, { notices: readonly LiveNotice[]; stored: AskMessage | undefined; shown: LiveMessage[] }>();
  const withFiles = new WeakMap<LiveMessage, LiveMessage>();
  const seen = new Set<string>();

  /** 会话还没打开时，库里「正在答」的那条照正在答画；打开了还没对上的，是没答完就断了的。 */
  const stored = (message: AskMessage, opened: boolean): LiveMessage => {
    const waiting = message.status === "streaming" && !opened;
    const known = message.id ? fromStore.get(message.id) : undefined;
    const key = known?.message === message && message.status !== "streaming" ? known.key : `${waiting}${JSON.stringify(message)}`;
    if (known && known.key === key) {
      known.message = message;
      return known.shown;
    }
    const [plain] = toInitialMessages([message.status === "streaming" && !waiting ? { ...message, status: "interrupted" } : message]);
    const shown = (waiting ? { ...plain, status: { type: "running" } } : plain) as LiveMessage;
    if (message.id) fromStore.set(message.id, { message, key, shown });
    return shown;
  };

  const drawn = (entry: LiveEntry, notices: readonly LiveNotice[], record: AskMessage | undefined): LiveMessage[] => {
    const known = fromEntry.get(entry);
    if (known && known.notices === notices && known.stored === record) return known.shown;
    const shown = entry.kind === "sent"
      ? [question(questionIdOf(entry), entry.prompt.text, entry), ...sentAnswer(entry)]
      : [question(questionIdOf(entry), entry.turn.text, entry.sent), answer(entry, notices, record)];
    fromEntry.set(entry, { notices, stored: record, shown });
    return shown;
  };

  return (records: readonly AskMessage[], { entries, notices, opened }: { entries: readonly LiveEntry[]; notices: readonly LiveNotice[]; opened: boolean }): LiveMessage[] => {
    const turns = entries.filter((entry): entry is LiveTold => entry.kind === "turn");
    const byAnswer = new Map(turns.map((entry) => [entry.turn.answer_message_id, entry]));
    const byQuestion = new Map(turns.map((entry) => [entry.turn.user_message_id, entry]));
    const present = new Set(records.map(({ id }) => id));
    const last = turns[turns.length - 1];
    const noticesOf = (entry: LiveEntry) => (entry === last && notices.length ? notices : NO_NOTICES);
    const out: LiveMessage[] = [];
    for (const message of records) {
      const asked = byQuestion.get(message.id ?? "");
      const told = byAnswer.get(message.id ?? "");
      if (told && !told.lost) out.push(drawn(told, noticesOf(told), message)[1]!);
      else if (asked?.sent?.attachments.length) {
        // 图不存库：这个窗口发的还留着，照画。
        const plain = stored(message, opened);
        const shown = withFiles.get(plain) ?? { ...plain, attachments: asked.sent.attachments };
        withFiles.set(plain, shown);
        out.push(shown);
      }
      else out.push(stored(message, opened));
    }
    const beside = besideThread(entries);
    for (const entry of entries) {
      if (beside(entry)) continue;
      if (entry.kind === "sent") {
        out.push(...drawn(entry, NO_NOTICES, undefined));
        continue;
      }
      const { user_message_id: asked, answer_message_id: told } = entry.turn;
      if (present.has(asked)) {
        seen.add(asked);
        // 问的那条在、回答还没读到。
        if (!present.has(told)) out.push(drawn(entry, noticesOf(entry), undefined)[1]!);
      } else if (!seen.has(asked)) out.push(...drawn(entry, noticesOf(entry), undefined));
    }
    return out;
  };
}
