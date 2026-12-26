// 写了没发的问题（2026-12-26，提问窗第三批）：一个对话记一份，刷新、关页再回来还在输入框里；发出去、删空了就不记。
// 记在本机浏览器里（localStorage），最多 20 个对话，旧的先丢；附件和出处不记。读不到、写不进就当没有这回事。
import { useEffect } from "react";

const KEY = "retainpdf.ask.drafts.v1";
const KEEP = 20;
const LONGEST = 20_000;
const WAIT_MS = 300;

type Draft = { text: string; at: number };

function readAll(): Record<string, Draft> {
  try {
    const value = JSON.parse(globalThis.localStorage?.getItem(KEY) || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value as Record<string, Partial<Draft> | null>).filter((entry): entry is [string, Draft] => typeof entry[1]?.text === "string" && Number.isFinite(entry[1]?.at)));
  } catch {
    return {};
  }
}

export function loadDraft(id: string): string {
  return readAll()[id]?.text ?? "";
}

export function saveDraft(id: string, text: string, now = Date.now()): void {
  const all = readAll();
  if (text.trim() && text.length <= LONGEST) all[id] = { text, at: now };
  else if (id in all) delete all[id];
  else return;
  const kept = Object.entries(all).sort(([, a], [, b]) => b.at - a.at).slice(0, KEEP);
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(Object.fromEntries(kept)));
  } catch {
    // 存不进就只在这次打开时有。
  }
}

type ComposerLike = { subscribe: (listener: () => void) => () => void; getState: () => { text: string }; setText: (text: string) => void };

/** 打开时放回输入框（已经写着字就不动），之后跟着记；id 不给就不记。 */
export function keepDraft(composer: ComposerLike, id: string, page: Pick<EventTarget, "addEventListener" | "removeEventListener"> = window): () => void {
  const before = loadDraft(id);
  if (before && !composer.getState().text) composer.setText(before);
  let saved = composer.getState().text;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const save = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    const { text } = composer.getState();
    if (text === saved) return;
    saved = text;
    saveDraft(id, text);
  };
  const stop = composer.subscribe(() => {
    // 清空（发出去了）马上记，免得一刷新又冒出来。
    if (!composer.getState().text) save();
    else timer ??= setTimeout(save, WAIT_MS);
  });
  page.addEventListener("pagehide", save);
  return () => {
    save();
    stop();
    page.removeEventListener("pagehide", save);
  };
}

export function useDraft(composer: ComposerLike, id: string | undefined): void {
  useEffect(() => (id ? keepDraft(composer, id) : undefined), [composer, id]);
}
