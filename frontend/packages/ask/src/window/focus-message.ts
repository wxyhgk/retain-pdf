// 宿主要窗口滚到某一条消息（阅读页：点书页上的「?」，滚到主对话里当时那一问，2026-11-29）：滚到中间，闪一下（data-ask-flash）。
// 窗口可能刚换了一批消息（往前读了几页、重画），找不到就每帧再找，最多 1.5 秒。问题目录（question-index.tsx）点一问也走这里。
import { useEffect, type RefObject } from "react";

import { blockWith } from "./find-text.js";

/** 找到就滚过去、闪一下，返回 true；还没画出来返回 false。给了 text（在对话里找的字）就滚到写着它的那一段。 */
export function scrollToMessage(root: HTMLElement | null, id: string, text = ""): boolean {
  const message = root?.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(id)}"]`);
  if (!message) return false;
  const node = blockWith(message, text) ?? message;
  node.scrollIntoView({ block: "center", behavior: "smooth" });
  node.removeAttribute("data-ask-flash");
  void node.offsetWidth;
  node.setAttribute("data-ask-flash", "");
  window.setTimeout(() => node.removeAttribute("data-ask-flash"), 1800);
  return true;
}

export function useFocusMessage(root: RefObject<HTMLElement | null>, focus: { id: string; serial: number } | null | undefined): void {
  const id = focus?.id;
  const serial = focus?.serial;
  useEffect(() => {
    if (!id) return;
    let frame = 0;
    const until = performance.now() + 1500;
    const find = () => {
      if (!scrollToMessage(root.current, id) && performance.now() < until) frame = requestAnimationFrame(find);
    };
    frame = requestAnimationFrame(find);
    return () => cancelAnimationFrame(frame);
  }, [root, id, serial]);
}
