// 按住鼠标中键拖着书走（2026-12-25 用户：「使用“笔”什么的时候，使用鼠标中键可以移动书籍」）：手里拿着笔也不用放下，松开接着写。
// 听在最外层、最先接到：指着桌上的笔筒、台灯按中键，动的也是书。书整本都看得见时没有可移的，不动。
import type { BookStage } from "./book-stage.js";

export function carryBook(host: HTMLElement, stageOf: () => BookStage | null): () => void {
  let held: { id: number; x: number; y: number; from: [number, number] } | null = null;

  const down = (event: PointerEvent) => {
    if (event.button !== 1) return;
    event.stopPropagation();
    const stage = stageOf();
    if (!stage?.zoomed || held || stage.pointers.size) return;
    held = { id: event.pointerId, x: event.clientX, y: event.clientY, from: stage.takeHold() };
    host.setPointerCapture(event.pointerId);
    // 手里有笔时画的是笔，不再叠一个手。
    host.style.cursor = stage.desk.follows ? "none" : "grabbing";
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== held?.id) return;
    event.stopPropagation();
    stageOf()?.carry(held.from, event.clientX - held.x, event.clientY - held.y);
  };
  const up = (event: PointerEvent) => {
    if (event.pointerId !== held?.id) return;
    event.stopPropagation();
    held = null;
    host.style.cursor = "";
  };
  // Windows 上按中键会变成自动滚动。
  const plain = (event: MouseEvent) => {
    if (event.button === 1) event.preventDefault();
  };

  const listeners = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["mousedown", plain]] as const;
  for (const [type, listener] of listeners) host.addEventListener(type, listener as EventListener, true);
  return () => {
    for (const [type, listener] of listeners) host.removeEventListener(type, listener as EventListener, true);
  };
}
