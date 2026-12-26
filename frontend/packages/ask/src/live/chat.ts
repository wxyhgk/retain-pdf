// 提问窗接到后端托管的会话上（2026-12-26，不认识 React）：会话的正本在后端，关页、刷新、断网 agent 照样答，这里只是接上去看、把用户点的交过去。
// - 发问：先把问的那句摆出来（sent），后端说这一轮开始了（turn_started）再换成它的那份；没发成的留着，再发用同一个幂等号，不会问两遍。
// - 正在答时又问的排到后面（queue.ts）；撤回、停住以后接着发也在这里。
// - 改一问、重新回答：正在答先停，宿主把那一问和之后的作废，再问。
// 会话怎么开、怎么订阅见 session.ts；对话里已经存好的消息由宿主读，和这里的几轮怎么拼见 messages.ts。
import type { AskConfigOption, AskContext } from "../contract.js";
import { turnMemoryIds } from "../acp/parts.js";
import { blockParts, countText, emptyTally, millis, type LiveTally } from "./parts.js";
import { isQueued, markPlaced } from "./queue.js";
import { LiveRequests } from "./requests.js";
import { LiveSession, type Failure } from "./session.js";
import type { AskLivePort, AskLiveSettled, LiveEvent, LivePrompt, LiveSnapshot, LiveTurn } from "./types.js";

export type LiveSent = {
  kind: "sent";
  prompt: LivePrompt;
  /** 界面上画的附件（assistant-ui 的那份）；图不存库，刷新以后就没有了。 */
  attachments: readonly unknown[];
  /** sending 在路上；queued 前一问还没答完，排着；failed 没发成。 */
  state: "sending" | "queued" | "failed";
  error: string;
  /** 后端收下了。 */
  accepted: boolean;
  /** 问的时候前面还有没答完的：排到后面去。 */
  behind: boolean;
  /** 在后端的队列里见过它。 */
  placed: boolean;
};
export type LiveTold = {
  kind: "turn";
  turn: LiveTurn;
  sent: LiveSent | null;
  tally: LiveTally;
  /** 没看到它怎么结束的（断开时后端重启、落后太多）：以库里的为准。 */
  lost: boolean;
};
export type LiveEntry = LiveSent | LiveTold;

export type LiveChatState = {
  snapshot: LiveSnapshot | null;
  /** 这个窗口看着的几轮，按先后。 */
  entries: readonly LiveEntry[];
  /** 和后端断开了、正在接回来（断了一小会儿的不说）。 */
  offline: boolean;
  config: AskConfigOption[];
  /** 要跟用户说一声的（改不了这一问……）。 */
  problem: string;
};

export type LiveChatOptions = {
  port: AskLivePort;
  /** 发问那一刻的出处；发出去以后交 onAsked，宿主清掉。 */
  getContext: () => AskContext | null;
  onAsked: (context: AskContext) => void;
  /** 改了 / 重问这一问：宿主把它和之后的作废，返回原来的出处。 */
  onRewrite?: (questionId: string) => Promise<AskContext | null | void>;
  onSettled: (turn: AskLiveSettled) => void;
  /** 库里有这里没看到的（别的窗口问的、断开时答完的）：宿主重读一次。 */
  onStale: () => void;
  /** 前文太长，该压缩了。 */
  onCompactionDue?: () => void;
  onAgent: (agentId: string) => void;
  getDesired: (agentId: string) => Record<string, string | boolean>;
  wait?: (ms: number) => Promise<void>;
};

/** 停了还没停下来：后端保证 10 秒内一定结束，多等一点。 */
const CANCEL_LIMIT_MS = 15_000;
/** 正文一段一段来的时候，这么久画一次。 */
const PAINT_MS = 40;
const NO_REQUESTS: LiveSnapshot["requests"] = [];

const reasonOf = (error: unknown) => (error instanceof Error ? error.message : String(error));
const newClientId = () => `ask-${globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`}`;
const turnAnswering = (entry: LiveEntry): boolean => entry.kind === "turn" && entry.turn.status === "streaming" && !entry.lost;
export const isAnswering = (entry: LiveEntry): boolean => turnAnswering(entry) || (entry.kind === "sent" && entry.state === "sending" && !entry.behind);
/** 问的那条在窗口里的编号：后端收下以后是库里的编号。 */
export const questionIdOf = (entry: LiveEntry): string => (entry.kind === "turn" ? entry.turn.user_message_id : entry.prompt.clientId);

/** 这一轮放回它的位置：看着的那轮换新的；刚开始的（自己发的那句换成它）接在最后，还排着的几问前面。 */
function placeTurn(entries: readonly LiveEntry[], turn: LiveTurn, count: (tally: LiveTally) => LiveTally): LiveEntry[] {
  const at = entries.findIndex((entry) => (entry.kind === "turn" ? entry.turn.prompt_id === turn.prompt_id : entry.prompt.clientId === turn.client_message_id));
  const before = entries[at];
  const next: LiveTold = {
    kind: "turn",
    turn,
    sent: before?.kind === "turn" ? before.sent : before ?? null,
    tally: count(before?.kind === "turn" ? before.tally : emptyTally(false)),
    lost: false,
  };
  if (before?.kind === "turn") return entries.map((entry, index) => (index === at ? next : entry));
  const rest = entries.filter((entry) => entry !== before);
  return [...rest.filter((entry) => !isQueued(entry)), next, ...rest.filter(isQueued)];
}

function countEvent(tally: LiveTally, event: LiveEvent): LiveTally {
  if (event.type === "block_delta") return countText(tally, event.text, event.at);
  if (event.type === "block_added" && (event.block.type === "text" || event.block.type === "thought")) return countText(tally, event.block.text, event.at);
  return tally;
}

export class LiveChat {
  private state: LiveChatState = { snapshot: null, entries: [], offline: false, config: [], problem: "" };
  private shown: LiveChatState = this.state;
  private listeners = new Set<() => void>();
  private paint: ReturnType<typeof setTimeout> | null = null;
  private disposed = false;
  /** 还在路上就按了停的那一问：后端收下以后马上停。 */
  private stopping: string | null = null;
  private readonly options: LiveChatOptions;
  private readonly session: LiveSession;
  private readonly wait: (ms: number) => Promise<void>;
  /** 一问一问地发：先问的先到后端，排队的先后才对。 */
  private line: Promise<void> = Promise.resolve();
  readonly requests: LiveRequests;

  constructor(options: LiveChatOptions) {
    this.options = options;
    this.wait = options.wait ?? ((ms) => new Promise((done) => setTimeout(done, ms)));
    this.session = new LiveSession({
      port: options.port,
      getDesired: options.getDesired,
      onAgent: options.onAgent,
      busy: () => this.answering,
      adopted: (snapshot) => this.adopted(snapshot),
      received: (event, snapshot) => this.received(event, snapshot),
      lost: (restarted) => this.lost(restarted),
      changed: () => this.change({}),
      wait: this.wait,
    });
    this.requests = new LiveRequests(async (requestId, answer) => {
      const { id } = this.session;
      if (id) await options.port.answer(id, requestId, answer);
    });
  }

  get = (): LiveChatState => this.shown;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  get answering(): boolean {
    return this.state.entries.some(isAnswering);
  }

  setAgent(agentId: string): void {
    this.session.setAgent(agentId);
  }

  setConfig(configId: string, value: string | boolean): void {
    this.session.setConfig(configId, value);
  }

  /** 发一问。context 不给就用现在的出处（发出去就交给宿主清掉）。 */
  send(input: { text: string; images: LivePrompt["images"]; attachments?: readonly unknown[]; context?: AskContext | null; editedFrom?: string }): Promise<void> {
    const context = input.context !== undefined ? input.context : this.options.getContext();
    const clientId = newClientId();
    const prompt: LivePrompt = { clientId, text: input.text, images: input.images, context, ...(input.editedFrom ? { editedFrom: input.editedFrom } : {}) };
    this.change({ entries: [...this.state.entries, { kind: "sent", prompt, attachments: input.attachments ?? [], state: "sending", error: "", accepted: false, behind: this.answering, placed: false }], problem: "" });
    if (context && input.context === undefined) this.options.onAsked(context);
    return this.deliver(clientId);
  }

  /** 重新回答、改了再问。questionId 是问的那条在窗口里的编号；没给图就用原来那一问带的。 */
  async askAgain(questionId: string, question: { text: string; images?: LivePrompt["images"]; attachments?: readonly unknown[] }): Promise<void> {
    const entry = this.state.entries.find((one) => questionIdOf(one) === questionId);
    const before = entry?.kind === "turn" ? entry.sent : entry ?? null;
    const images = question.images ?? before?.prompt.images ?? [];
    const attachments = question.attachments ?? before?.attachments ?? [];
    if (entry?.kind === "sent") {
      if (entry.state !== "failed") return;
      // 没发成的：后端没有这一问，不用作废。照原样再发用原来那个幂等号（上次可能其实收到了）。
      const same = question.text === entry.prompt.text && !question.images;
      const next: LiveSent = { ...entry, prompt: { ...entry.prompt, text: question.text, images, clientId: same ? entry.prompt.clientId : newClientId() }, attachments, state: "sending", error: "", behind: this.answering };
      this.change({ entries: this.state.entries.map((one) => (one === entry ? next : one)), problem: "" });
      return this.deliver(next.prompt.clientId);
    }
    try {
      if (this.answering) {
        this.cancel();
        await this.stopped();
      }
      const asked = await this.options.onRewrite?.(questionId);
      // 这个窗口问的还记着当时的出处（带着写在页边哪一处）；别的照宿主从库里读的。
      const context = before ? before.prompt.context : asked || null;
      const from = this.state.entries.findIndex((one) => questionIdOf(one) === questionId);
      const kept = from >= 0 ? this.state.entries.slice(0, from) : [];
      // 后面的几轮作废了；还排着的不算在内。
      this.change({ entries: [...kept.filter((one) => !isQueued(one)), ...this.state.entries.filter(isQueued)] });
      await this.send({ text: question.text, images, attachments, context, editedFrom: questionId });
    } catch (error) {
      this.change({ problem: `改不了这一问：${reasonOf(error)}` });
    }
  }

  cancel(): void {
    const asking = this.state.entries.find(isAnswering);
    if (!asking) return;
    if (asking.kind === "sent") this.stopping = asking.prompt.clientId;
    else if (this.session.id) void this.options.port.cancel(this.session.id).catch((error) => this.change({ problem: `没停下来：${reasonOf(error)}` }));
  }

  /** 撤回排着的一问，返回还没问出去的那句（好放回输入框）；已经问出去了是 null。 */
  async withdraw(clientId: string): Promise<string | null> {
    const sent = this.find(clientId);
    const queued = this.state.snapshot?.queue.find(({ client_message_id: id }) => id === clientId);
    if (queued && this.session.id) {
      try {
        await this.options.port.withdraw(this.session.id, queued.prompt_id);
      } catch (error) {
        const { status, reason } = error as Failure;
        // 刚好轮到它了：对话里会画出来，不用说。
        if (status !== 404 && reason !== "ask_prompt_already_sent") this.change({ problem: `没撤回来：${reasonOf(error)}` });
        return null;
      }
    } else if (sent?.state !== "failed") return null;
    this.change({ entries: this.state.entries.filter((entry) => entry.kind === "turn" || entry.prompt.clientId !== clientId) });
    return queued?.text ?? sent?.prompt.text ?? null;
  }

  /** 停住的队列接着发。 */
  resumeQueue(): void {
    if (this.session.id) void this.options.port.resume(this.session.id).catch((error) => this.change({ problem: `没能接着发：${reasonOf(error)}` }));
  }

  dispose(): void {
    this.disposed = true;
    this.session.dispose();
    if (this.paint) clearTimeout(this.paint);
    this.listeners.clear();
  }

  private async stopped(): Promise<void> {
    for (const until = Date.now() + CANCEL_LIMIT_MS; this.answering;) {
      if (Date.now() > until) throw new Error("上一问还没停下来");
      await this.wait(50);
    }
  }

  private find(clientId: string): LiveSent | undefined {
    return this.state.entries.find((entry): entry is LiveSent => entry.kind === "sent" && entry.prompt.clientId === clientId);
  }

  private patch(clientId: string, patch: Partial<LiveSent>): void {
    const sent = this.find(clientId);
    if (sent) this.change({ entries: this.state.entries.map((entry) => (entry === sent ? { ...sent, ...patch } : entry)) });
  }

  private deliver(clientId: string): Promise<void> {
    this.line = this.line.then(() => this.post(clientId));
    return this.line;
  }

  private async post(clientId: string): Promise<void> {
    const { port } = this.options;
    try {
      for (let tries = 0; ; tries += 1) {
        // 前一问还在答：排到它后面，这时不换 agent。
        const id = (this.state.entries.some(turnAnswering) && this.session.id) || await this.session.ensure();
        if (this.session.snapshot?.agent_blocked) await port.resume(id);
        const prompt = this.find(clientId)?.prompt;
        if (!prompt) return;
        try {
          const { state } = await port.prompt(id, prompt);
          // 事件可能先到：那时这一条已经换成后端的那份了，下面都不起作用。
          this.patch(clientId, { accepted: true, ...(state === "queued" ? { state: "queued" } : {}) });
          if (state === "finished" && this.find(clientId)) this.missed([clientId]);
          return;
        } catch (error) {
          const { status, reason } = error as Failure;
          if (tries > 0) throw error;
          if (reason === "ask_conversation_not_open" && port.reopenConversation) await port.reopenConversation();
          else if (status === 404) this.session.forget();
          else throw error;
        }
      }
    } catch (error) {
      this.patch(clientId, { state: "failed", error: reasonOf(error) });
    }
  }

  /** 这几问在没看着的时候就答完了：去库里读。 */
  private missed(clientIds: readonly string[]): void {
    this.change({ entries: this.state.entries.filter((entry) => entry.kind === "turn" || !clientIds.includes(entry.prompt.clientId)) });
    this.options.onStale();
  }

  private adopted(snapshot: LiveSnapshot): void {
    const { turn, queue } = snapshot;
    const known = this.state.entries.find((entry): entry is LiveTold => entry.kind === "turn" && entry.turn.prompt_id === turn?.prompt_id);
    const here = (clientId: string) => turn?.client_message_id === clientId || queue.some(({ client_message_id }) => client_message_id === clientId);
    // 收下过、现在既不在答也没排着，或者答着答着换成了别的一轮：断开那会儿的事，去库里读。
    const kept = this.state.entries
      .filter((entry) => entry.kind === "turn" || !entry.accepted || here(entry.prompt.clientId))
      .map((entry) => (turnAnswering(entry) && entry !== known ? { ...entry, lost: true } as LiveTold : entry));
    const cut = kept.length < this.state.entries.length || kept.some((entry, index) => entry !== this.state.entries[index]);
    const placed = markPlaced(kept, queue);
    this.change({ entries: turn ? placeTurn(placed, turn, (tally) => ({ ...tally, partial: true })) : placed });
    if (turn && known?.turn.status === "streaming" && turn.status !== "streaming") this.settled(turn);
    else if (cut || (turn && !known)) this.options.onStale();
  }

  private lost(restarted: boolean): void {
    const cut = this.state.entries.some((entry) => turnAnswering(entry) || (entry.kind === "sent" && entry.accepted));
    this.change({
      entries: this.state.entries
        // 排着的只在后端内存里：会话没了就没问出去，留着，再发用同一个幂等号。
        .map((entry) => (entry.kind === "sent" && entry.state === "queued" ? { ...entry, state: "failed", accepted: false, placed: false, error: "后端断过，排着的这一问没问出去" } as LiveSent : entry))
        .filter((entry) => entry.kind === "turn" || !entry.accepted)
        .map((entry) => (turnAnswering(entry) ? { ...entry, lost: true } as LiveTold : entry)),
    });
    if (cut || restarted) this.options.onStale();
  }

  private received(event: LiveEvent, snapshot: LiveSnapshot): void {
    const { turn } = snapshot;
    const moved = turn && turn !== this.state.snapshot?.turn;
    if (event.type === "queue_changed") return this.change({ entries: markPlaced(this.state.entries, event.queue) });
    this.change(moved ? { entries: placeTurn(this.state.entries, turn, (tally) => countEvent(tally, event)) } : {}, event.type === "block_delta");
    if (event.type === "turn_started") {
      const { client_message_id: clientId } = event.turn;
      const mine = this.state.entries.some((entry) => entry.kind === "turn" && entry.turn === turn && entry.sent);
      if (!mine) this.options.onStale();
      else if (this.stopping === clientId) {
        this.stopping = null;
        this.cancel();
      }
    } else if (event.type === "turn_finished" && turn) this.settled(turn);
    else if (event.type === "notice" && event.notice.code === "compaction_due") this.options.onCompactionDue?.();
  }

  private settled(turn: LiveTurn): void {
    const entry = this.state.entries.find((one): one is LiveTold => one.kind === "turn" && one.turn.prompt_id === turn.prompt_id);
    this.options.onSettled({
      questionId: turn.user_message_id,
      answerId: turn.answer_message_id,
      status: turn.status,
      context: entry?.sent?.prompt.context ?? null,
      memoryIds: turnMemoryIds(blockParts(turn.blocks)),
      startedAt: millis(turn.started_at) ?? Date.now(),
    });
    this.session.settleAfterTurn();
  }

  private change(patch: Partial<LiveChatState>, soon = false): void {
    const { snapshot, offline } = this.session;
    const { config: before } = this.state;
    // 正文一个字一个字来的时候设置不会变，不用重算。
    const config = soon ? before : this.session.config();
    this.state = { ...this.state, ...patch, snapshot, offline, config: JSON.stringify(config) === JSON.stringify(before) ? before : config };
    if (this.disposed) return;
    this.requests.sync(snapshot?.requests ?? NO_REQUESTS);
    if (!soon) this.tell();
    else this.paint ??= setTimeout(() => this.tell(), PAINT_MS);
  }

  private tell(): void {
    if (this.paint) clearTimeout(this.paint);
    this.paint = null;
    this.shown = this.state;
    for (const listener of this.listeners) listener();
  }
}
