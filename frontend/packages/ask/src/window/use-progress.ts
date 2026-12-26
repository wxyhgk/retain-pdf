// 在答没在答、最后问的是哪句、输入框里写着没发的：收起来以后宿主画那一条用（2026-12-26 回答写在页边）。变了才说。
import { useEffect, useRef } from "react";

import { splitQuote } from "./answer-quote.js";

export type AskProgress = {
  running: boolean;
  /** 最后那条回答没答成（连不上、断线）。 */
  failed: boolean;
  /** 最后问的那句；还没问过是空的。 */
  question: string;
  /** 输入框里写着、还没发的。 */
  draft: string;
};

type ThreadLike = {
  subscribe: (listener: () => void) => () => void;
  getState: () => { isRunning: boolean; messages: readonly unknown[] };
  composer: { subscribe: (listener: () => void) => () => void; getState: () => { text: string } };
};

type MessageLike = { role: string; content: readonly { type: string; text?: string }[]; status?: { type?: string; reason?: string } };

/** 最后一问的字（开头引用的那段不算）。 */
export function lastQuestion(messages: readonly unknown[]): string {
  const question = [...(messages as readonly MessageLike[])].reverse().find(({ role }) => role === "user");
  const text = question?.content.map((part) => (part.type === "text" ? part.text : "")).join("").trim() || "";
  return splitQuote(text)?.rest.trim() || text;
}

export function useProgress(thread: ThreadLike, onProgress: ((progress: AskProgress) => void) | undefined): void {
  const listener = useRef(onProgress);
  listener.current = onProgress;
  useEffect(() => {
    let last: AskProgress = { running: false, failed: false, question: "", draft: "" };
    const read = () => {
      const { isRunning, messages } = thread.getState();
      const status = (messages as readonly MessageLike[])[messages.length - 1]?.status;
      const next = { running: isRunning, failed: status?.type === "incomplete" && status.reason === "error", question: lastQuestion(messages), draft: thread.composer.getState().text.trim() };
      if (next.running === last.running && next.failed === last.failed && next.question === last.question && next.draft === last.draft) return;
      last = next;
      listener.current?.(next);
    };
    read();
    const stops = [thread.subscribe(read), thread.composer.subscribe(read)];
    return () => stops.forEach((stop) => stop());
  }, [thread]);
}
