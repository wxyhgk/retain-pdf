// 按住鼠标中键拖着页面走（2026-12-25 用户：「使用“笔”什么的时候，使用鼠标中键可以移动书籍」「上下滚动的页面也加上中键拖动」）：
// 手里拿着笔也不用放下，松开接着写。书本（book/ReaderBookView）和上下滚的书页（hooks/use-middle-drag-scroll）共用这一份。
// 听在最外层、最先接到，不落到笔、选字、桌上的东西上。只按一下没拖的不管：书里的链接照旧能用中键开新标签。

/** 走出这么远才算拖。 */
const START_PX = 3;

export type MiddleDrag = {
  /** 从按下那一处算起走了多远（像素）。 */
  move: (dx: number, dy: number) => void;
  /** 拖着时鼠标的样子。 */
  cursor: string;
};

/** begin：按下时问一次能不能拖，不能就返回 null。返回的函数用来撤掉。 */
export function middleDrag(host: HTMLElement, begin: (target: Element) => MiddleDrag | null): () => void {
  let held: { id: number; x: number; y: number; drag: MiddleDrag; moving: boolean } | null = null;

  const down = (event: PointerEvent) => {
    if (event.button !== 1) return;
    event.stopPropagation();
    const drag = held ? null : begin(event.target as Element);
    if (drag) held = { id: event.pointerId, x: event.clientX, y: event.clientY, drag, moving: false };
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== held?.id) return;
    event.stopPropagation();
    // 在窗口外面松的手，没收到 pointerup。
    if (!(event.buttons & 4)) {
      up(event);
      return;
    }
    const [dx, dy] = [event.clientX - held.x, event.clientY - held.y];
    if (!held.moving) {
      if (Math.hypot(dx, dy) < START_PX) return;
      held.moving = true;
      host.setPointerCapture(event.pointerId);
      host.style.cursor = held.drag.cursor;
    }
    held.drag.move(dx, dy);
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
    host.style.cursor = "";
    for (const [type, listener] of listeners) host.removeEventListener(type, listener as EventListener, true);
  };
}
