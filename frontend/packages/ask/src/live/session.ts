// 接到一个后端托管的会话上（2026-12-26，不认识 React）：打开、换 agent 和设置、订阅事件、断了自己接回来。对话里有哪几轮见 chat.ts。
// 打开是 POST（换 agent、换模型也是它，带 switch）→ 照快照摆好 → 从快照的 seq 往后订阅；补不全就重取快照，会话没了就重新打开。
import type { AskConfigOption } from "../contract.js";
import { normalizeConfigOptions, pendingConfig } from "../acp/config.js";
import { applyLiveEvent } from "./reduce.js";
import type { AskLivePort, LiveEvent, LiveSnapshot } from "./types.js";

type Values = Record<string, string | boolean>;
export type Failure = { status?: number; reason?: string };

export type LiveSessionOptions = {
  port: AskLivePort;
  /** 用户给这个 agent 选过的设置。 */
  getDesired: (agentId: string) => Values;
  /** 会话现在用的是别的 agent（别的窗口换的、正在答的那一问用的）：窗口跟着写。 */
  onAgent: (agentId: string) => void;
  /** 有没有在答的（在答时不换 agent）。 */
  busy: () => boolean;
  /** 整份换了快照（刚打开、重新接上）；接着来的事件；会话没了；设置、断没断开变了。 */
  adopted: (snapshot: LiveSnapshot) => void;
  received: (event: LiveEvent, snapshot: LiveSnapshot) => void;
  lost: (restarted: boolean) => void;
  changed: () => void;
  wait: (ms: number) => Promise<void>;
};

const RETRY_MS = [300, 1000, 2000, 4000, 8000];
/** 开着，但不是照这个窗口要的开的：没在答的时候再换。 */
const OTHERS = "others";

function configOf(snapshot: LiveSnapshot): AskConfigOption[] {
  return normalizeConfigOptions(snapshot.config_options.map(({ current_value, ...option }) => ({ ...option, currentValue: current_value })));
}

export class LiveSession {
  snapshot: LiveSnapshot | null = null;
  /** 断了一小会儿还没接回来。 */
  offline = false;
  agentId = "";
  /** 现在这个会话是照什么开的（agent + 宿主管的设置）；空的是下次发问前要再打开一次。 */
  private openedAs = "";
  private opening: { key: string; done: Promise<string> } | null = null;
  private stream: AbortController | null = null;
  private disposed = false;
  /** 点了设置、后端还没回：先照点的画。 */
  private picked: Values = {};
  private readonly options: LiveSessionOptions;

  constructor(options: LiveSessionOptions) {
    this.options = options;
  }

  /** 开着的会话的编号；没开、没了是 null。 */
  get id(): string | null {
    return this.snapshot && this.snapshot.state !== "closed" ? this.snapshot.session_id : null;
  }

  /** 设置项：宿主管的（自带 agent 的模型）+ agent 报的。 */
  config(): AskConfigOption[] {
    const own = this.snapshot?.agent_id === this.agentId ? configOf(this.snapshot) : [];
    const hosted = own.some(({ category }) => category === "model") ? [] : this.hosted();
    return [...hosted, ...own].map((option) => (option.id in this.picked ? { ...option, currentValue: this.picked[option.id]! } : option));
  }

  /** 用哪个 agent。正在答时先记着，答完再换。 */
  setAgent(agentId: string): void {
    if (!agentId || agentId === this.agentId) return;
    this.agentId = agentId;
    this.picked = {};
    this.options.changed();
    this.settle();
  }

  setConfig(configId: string, value: string | boolean): void {
    this.picked = { ...this.picked, [configId]: value };
    this.options.changed();
    if (this.hosted().some(({ id }) => id === configId)) return this.settle();
    const { id } = this;
    if (!id || this.snapshot?.agent_id !== this.agentId) return;
    void this.push(id, configId, value).finally(() => {
      const { [configId]: _done, ...rest } = this.picked;
      this.picked = rest;
      this.options.changed();
    });
  }

  /** 换了 agent、模型：没在答就马上换过去（好拿到它的设置项）；换不了的，发问时再说清楚。 */
  settle(): void {
    if (this.openedAs && this.openedAs === this.wanted()) return;
    if (!this.options.busy()) void this.ensure().catch(() => {});
  }

  /** 别的窗口动过的不去抢；这里换了 agent、模型还没换成的，答完换过去。 */
  settleAfterTurn(): void {
    if (this.openedAs) this.settle();
  }

  /** 会话开着、而且是照现在要的开的；返回编号。 */
  async ensure(): Promise<string> {
    if (!this.agentId) throw new Error("还没有能用的 agent");
    const key = this.wanted();
    if (this.id && this.openedAs === key) return this.id;
    if (this.opening?.key === key) return this.opening.done;
    const before = this.opening?.done.catch(() => "");
    const mine = { key, done: Promise.resolve(before).then(() => this.open(key)) };
    this.opening = mine;
    try {
      return await mine.done;
    } finally {
      if (this.opening === mine) this.opening = null;
    }
  }

  /** 下次发问前重新打开。 */
  forget(): void {
    this.openedAs = "";
  }

  dispose(): void {
    this.disposed = true;
    this.stream?.abort();
  }

  private desired(): Values {
    return { ...this.options.getDesired(this.agentId), ...this.picked };
  }

  private hosted(): AskConfigOption[] {
    return this.options.port.hostConfig?.(this.agentId, this.desired()) ?? [];
  }

  private wanted(): string {
    return JSON.stringify([this.agentId, ...this.hosted().map(({ id, currentValue }) => [id, currentValue])]);
  }

  private async open(key: string): Promise<string> {
    const { port } = this.options;
    const { agentId } = this;
    const desired = this.desired();
    const first = !this.snapshot;
    let snapshot: LiveSnapshot;
    let taken = true;
    try {
      snapshot = await port.open({ agentId, config: desired, switch: true });
    } catch (error) {
      if ((error as Failure)?.reason !== "ask_session_busy") throw error;
      // 正在答，换不了：先接上去看。刚打开窗口时跟着它用的那个 agent 写；用户自己换的，等答完再换。
      snapshot = await port.open({ agentId, config: desired, switch: false });
      taken = false;
    }
    if (this.disposed) return snapshot.session_id;
    if (!taken && first && this.agentId === agentId) this.follow(snapshot.agent_id);
    this.openedAs = taken ? key : OTHERS;
    this.adopt(snapshot);
    if (taken && this.agentId === agentId) void this.restore(snapshot, desired);
    return snapshot.session_id;
  }

  private follow(agentId: string): void {
    if (agentId === this.agentId) return;
    this.agentId = agentId;
    this.picked = {};
    this.options.onAgent(agentId);
  }

  private async push(sessionId: string, configId: string, value: string | boolean): Promise<void> {
    const config_options = await this.options.port.setConfig(sessionId, configId, value).catch(() => null);
    if (!config_options || this.disposed || this.snapshot?.session_id !== sessionId) return;
    this.snapshot = { ...this.snapshot, config_options };
    this.options.changed();
  }

  /** 用户在这个浏览器里选过的设置再设一次；设不上就用 agent 现在的。没起过的 agent 不知道有哪些设置，后端先记着。 */
  private async restore(snapshot: LiveSnapshot, desired: Values): Promise<void> {
    const hosted = new Set(this.hosted().map(({ id }) => id));
    const options = configOf(snapshot);
    for (const [id, value] of options.length ? pendingConfig(options, desired) : Object.entries(desired)) {
      if (!hosted.has(id) && this.id === snapshot.session_id && !this.options.busy()) await this.push(snapshot.session_id, id, value);
    }
  }

  private adopt(snapshot: LiveSnapshot): void {
    const before = this.snapshot;
    const same = before?.session_id === snapshot.session_id && before.state !== "closed";
    // 事件跑在前头了：手上的比它新。
    if (same && this.stream && before.seq >= snapshot.seq) return this.options.changed();
    this.snapshot = snapshot;
    this.options.adopted(snapshot);
    this.watch(snapshot.session_id);
  }

  private watch(sessionId: string): void {
    this.stream?.abort();
    const stream = new AbortController();
    this.stream = stream;
    void this.listen(sessionId, stream.signal).finally(() => {
      if (this.stream === stream) this.stream = null;
    });
  }

  private setOffline(offline: boolean): void {
    if (this.offline === offline) return;
    this.offline = offline;
    this.options.changed();
  }

  private async listen(sessionId: string, signal: AbortSignal): Promise<void> {
    const { port, wait } = this.options;
    for (let tries = 0; !signal.aborted;) {
      let reset = false;
      let failure: Failure | null = null;
      try {
        await port.subscribe(sessionId, {
          after: this.snapshot?.seq ?? 0,
          signal,
          onOpen: () => {
            tries = 0;
            if (!signal.aborted) this.setOffline(false);
          },
          onEvent: (event) => {
            if (signal.aborted) return;
            if (event.type === "reset") reset = true;
            else this.receive(event);
          },
        });
      } catch (error) {
        failure = error as Failure;
      }
      if (signal.aborted) return;
      if (this.snapshot?.state === "closed") return this.gone(false);
      if (reset) {
        try {
          const snapshot = await port.snapshot(sessionId);
          if (signal.aborted) return;
          this.stream = null;
          return this.adopt(snapshot);
        } catch (error) {
          failure = error as Failure;
        }
      }
      if (failure?.status === 404) return this.gone(true);
      await wait(RETRY_MS[Math.min(tries, RETRY_MS.length - 1)]!);
      tries += 1;
      if (!signal.aborted && tries >= 2) this.setOffline(true);
    }
  }

  /** 会话没了（空闲太久放掉、别的窗口关了、后端重启过）：下次发问重新打开；重启过的马上再开一个，好接着看。 */
  private gone(restarted: boolean): void {
    this.openedAs = "";
    this.offline = false;
    if (this.snapshot) this.snapshot = { ...this.snapshot, state: "closed", requests: [] };
    this.options.lost(restarted);
    if (restarted) void this.ensure().catch(() => {});
  }

  private receive(event: LiveEvent): void {
    const { snapshot } = this;
    if (!snapshot || event.seq <= snapshot.seq) return;
    this.snapshot = applyLiveEvent(snapshot, event);
    // 自己换的不用管；别的窗口换的跟着写，下次发问前再打开一次（书可能也换了）。
    if (event.type === "agent_changed" && !this.opening) {
      this.follow(event.agent_id);
      this.openedAs = "";
    }
    this.options.received(event, this.snapshot);
  }
}
