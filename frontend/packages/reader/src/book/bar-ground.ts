// 「书本」开着时，浮着的几条栏直接画在桌面上，不垫白底；底下压着书页或桌上的东西时才垫一层半透明的（styles/book.css 认 data-over）。
// 放大、挪书、拖笔筒时一直在变，所以画面每动一下就看一眼（最多 CHECK_MS 一次，量位置会让浏览器重排）。
export type Box = { left: number; top: number; right: number; bottom: number };
type Point = readonly [number, number];

const CHECK_MS = 120;
/** 和桌上的东西只是挨着不算（按钮的范围比画出来的大一圈，栏的边上也没有图标）。 */
const TOUCH_PX = 12;
const BARS = [
  ".reader-workspace-start", ".reader-workspace-tabs", ".reader-corner-menu", ".reader-book-tray",
  ".reader-bottombar", ".reader-bottombar-start", ".reader-bottombar-center", ".reader-bottombar-end",
].join(", ");

/** 点在不在凸四边形里（四个角顺着一个方向给）。 */
function inside(quad: readonly Point[], x: number, y: number): boolean {
  let sign = 0;
  for (let i = 0; i < quad.length; i++) {
    const [ax, ay] = quad[i];
    const [bx, by] = quad[(i + 1) % quad.length];
    const side = Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax));
    if (side && sign && side !== sign) return false;
    sign ||= side;
  }
  return sign !== 0;
}

/** 这一条底下有没有东西：书（屏幕上的四个角），或者桌上的哪一样。 */
export function isOver(bar: Box, book: readonly Point[], things: readonly Box[]): boolean {
  if (things.some((box) => Math.min(bar.right, box.right) - Math.max(bar.left, box.left) > TOUCH_PX && Math.min(bar.bottom, box.bottom) - Math.max(bar.top, box.top) > TOUCH_PX)) return true;
  if (book.some(([x, y]) => x > bar.left && x < bar.right && y > bar.top && y < bar.bottom)) return true;
  // 栏比书小得多：沿着它的边每隔一小段看一个点就够了。
  for (let i = 0; i <= 8; i++) {
    const x = bar.left + ((bar.right - bar.left) * i) / 8;
    const y = bar.top + ((bar.bottom - bar.top) * i) / 8;
    if (inside(book, x, bar.top) || inside(book, x, bar.bottom) || inside(book, bar.left, y) || inside(book, bar.right, y)) return true;
  }
  return false;
}

/** 画完一帧叫 check；stop 时把标记都拿掉。 */
export function watchBarGround(host: HTMLElement, canvas: HTMLElement, ground: () => { book: readonly Point[]; things: readonly Box[] } | null) {
  const bars = () => host.querySelectorAll<HTMLElement>(BARS);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const look = () => {
    timer = undefined;
    const now = ground();
    if (!now) return;
    const { left, top } = canvas.getBoundingClientRect();
    const seen = [...bars()].map((bar) => {
      const box = bar.getBoundingClientRect();
      const at = { left: box.left - left, top: box.top - top, right: box.right - left, bottom: box.bottom - top };
      return [bar, isOver(at, now.book, now.things)] as const;
    });
    for (const [bar, over] of seen) bar.toggleAttribute("data-over", over);
  };
  return {
    check: () => { timer ??= setTimeout(look, CHECK_MS); },
    stop: () => {
      clearTimeout(timer);
      for (const bar of bars()) bar.removeAttribute("data-over");
    },
  };
}
