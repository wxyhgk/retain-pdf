// 逐字打出来（2026-11-30，翻译过程直播）：目标字变长了就从已经打出的地方接着打；不是接着前面的（作废重来、审校改了）从头打。
// 落后太多时加速，总在一秒内追上；系统设了「减弱动态效果」直接整段出。
import { useEffect, useRef, useState } from "react";

const CHARS_PER_SECOND = 45;
const CATCH_UP_SECONDS = 0.9;

function reducedMotion(): boolean {
  try {
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function useTypewriter(text: string, enabled = true): string {
  const chars = [...text];
  const instant = !enabled || reducedMotion() || typeof requestAnimationFrame !== "function";
  const [shown, setShown] = useState(instant ? chars.length : 0);
  const previous = useRef(text);
  const count = useRef(shown);

  useEffect(() => {
    if (!text.startsWith([...previous.current].slice(0, count.current).join(""))) count.current = 0;
    previous.current = text;
    const total = [...text].length;
    if (instant) {
      count.current = total;
      setShown(total);
      return;
    }
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const behind = total - count.current;
      const rate = Math.max(CHARS_PER_SECOND, behind / CATCH_UP_SECONDS);
      count.current = Math.min(total, count.current + Math.max(1, Math.round(rate * dt)));
      setShown(count.current);
      if (count.current < total) frame = requestAnimationFrame(step);
    };
    if (count.current < total) frame = requestAnimationFrame(step);
    else setShown(total);
    return () => cancelAnimationFrame(frame);
  }, [text, instant]);

  return chars.slice(0, Math.min(shown, chars.length)).join("");
}
