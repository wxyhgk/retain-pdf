// 画在书页纸上的东西：高亮、笔迹、选区。画成和纸一样大的一张透明图，贴在书页上，跟着纸弯、跟着翻过去；
// 墨怎么吃进纸里是 folio/bookmats.js 的事（浅的当荧光笔，深又不满的当铅笔，深的当墨水）。
import type { ReaderBookPaint } from "../extensions/types.js";
import type { PageRect } from "../pdf/selection-bands.js";
import { INK_WIDTH } from "../hooks/use-reader-ink.js";

/** 书页内容在整张纸里占的那一块（比例）：大小和书不一样的页居中放，四周留白。 */
export type PaperBox = { x: number; y: number; w: number; h: number };

/** 一页上要画的全部；key 一样就不用重画。 */
export type BookMarks = {
  paints: readonly ReaderBookPaint[];
  selection?: { rects: readonly PageRect[]; tone: "pick" | "mark"; ends?: boolean } | null;
  key: string;
};

const YELLOW = "rgba(255, 240, 130, 0.8)";
const PICKED = "rgba(134, 178, 232, 0.55)";
const HANDLE = "rgba(34, 92, 176, 0.96)";
const GRAPHITE = "rgba(48, 48, 52, 0.78)";

/** color：笔迹颜色的名字 → 能画的颜色（跟着皮肤）。 */
export function paintMarks(ctx: CanvasRenderingContext2D, box: PaperBox, marks: BookMarks, color: (name: string) => string): void {
  const { width: W, height: H } = ctx.canvas;
  ctx.clearRect(0, 0, W, H);
  const X = (x: number) => (box.x + x * box.w) * W;
  const Y = (y: number) => (box.y + y * box.h) * H;
  const wash = (rects: readonly PageRect[], fill: string) => {
    // 一次填完：叠着的地方不会深一块。
    ctx.beginPath();
    for (const rect of rects) ctx.rect(X(rect.x), Y(rect.y), rect.w * box.w * W, rect.h * box.h * H);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  for (const paint of marks.paints) {
    if (paint.kind === "highlight") {
      wash(paint.rects, YELLOW);
      if (paint.pointed) {
        ctx.strokeStyle = "rgba(24, 23, 22, 0.55)";
        ctx.lineWidth = W / 500;
        for (const rect of paint.rects) ctx.strokeRect(X(rect.x), Y(rect.y), rect.w * box.w * W, rect.h * box.h * H);
      }
      continue;
    }
    const { points } = paint;
    if (!points.length) continue;
    ctx.beginPath();
    ctx.moveTo(X(points[0][0]), Y(points[0][1]));
    if (points.length === 1) ctx.lineTo(X(points[0][0]) + 0.1, Y(points[0][1]));
    // 点和点之间走弧线，不走折线。
    for (let i = 1; i < points.length; i += 1) {
      const [x, y] = points[i];
      const next = points[i + 1];
      if (next) ctx.quadraticCurveTo(X(x), Y(y), X((x + next[0]) / 2), Y((y + next[1]) / 2));
      else ctx.lineTo(X(x), Y(y));
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(1, (paint.width || INK_WIDTH[paint.tool]) * box.w * W);
    ctx.strokeStyle = paint.tool === "pencil" ? GRAPHITE : paint.tool === "highlighter" && paint.color === "gold" ? YELLOW : color(paint.color);
    ctx.globalAlpha = paint.tool === "highlighter" && paint.color !== "gold" ? 0.4 : 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  const picked = marks.selection;
  if (!picked?.rects.length) return;
  wash(picked.rects, picked.tone === "mark" ? YELLOW : PICKED);
  if (!picked.ends) return;
  // 触屏上选着字：两头各一根把手，按住能接着拖。
  ctx.fillStyle = HANDLE;
  const first = picked.rects[0];
  const last = picked.rects[picked.rects.length - 1];
  for (const [x, y, h, up] of [[first.x, first.y, first.h, -1], [last.x + last.w, last.y, last.h, 1]]) {
    const bar = Math.max(2.5, 0.09 * h * box.h * H);
    ctx.fillRect(X(x) - bar / 2, Y(y), bar, h * box.h * H);
    ctx.beginPath();
    ctx.arc(X(x), up < 0 ? Y(y) - bar : Y(y + h) + bar, bar * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
