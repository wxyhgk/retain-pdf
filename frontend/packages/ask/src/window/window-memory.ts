// 右边那一栏多宽、上次用的 agent：记在本机浏览器里（localStorage），重开阅读页照旧（2026-11-27 用户：每次都要重新调宽度、切 agent）。
// 以前还记摆法和浮窗的位置，2026-12-26 没有浮窗了，旧的读到不管。
// 只是图方便：读不到、写不进（隐私窗口、存储被禁）就当没记过。

const KEY = "retainpdf.ask.window.v1";

export type AskWindowMemory = {
  dockWidth?: number;
  agentId?: string;
};

export function loadWindowMemory(): AskWindowMemory {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    const value = raw ? JSON.parse(raw) : null;
    if (!value || typeof value !== "object") return {};
    return {
      ...(Number.isFinite(value.dockWidth) ? { dockWidth: value.dockWidth } : {}),
      ...(typeof value.agentId === "string" && value.agentId ? { agentId: value.agentId } : {}),
    };
  } catch {
    return {};
  }
}

export function saveWindowMemory(patch: AskWindowMemory): void {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify({ ...loadWindowMemory(), ...patch }));
  } catch {
    // 存不进就只管这一次。
  }
}

/** 列表里挑默认的 agent：上次用的（还能用的话），不然推荐的（2026-12-02 起是 OpenCode，有免费模型），再不然第一个能用的。 */
export function pickAgent(agents: readonly { id: string; available?: boolean; recommended?: boolean }[], remembered: string | undefined): string {
  const usable = agents.filter((agent) => agent.available !== false);
  if (remembered && usable.some((agent) => agent.id === remembered)) return remembered;
  return (usable.find((agent) => agent.recommended) || usable[0])?.id || "";
}
