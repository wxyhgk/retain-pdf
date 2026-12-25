// 画在书页纸上的东西：高亮、笔迹、选区。画成和纸一样大的一张透明图，贴在书页上，跟着纸弯、跟着翻过去；
// 墨怎么吃进纸里是 folio/bookmats.js 的事（浅的当荧光笔，深又不满的当铅笔，深的当墨水）。
import type { ReaderBookPaint } from "../extensions/types.js";
import { NOTE, NOTE_FONT, type PlacedNote } from "./book-notes.js";
import type { PageRect } from "../pdf/selection-bands.js";
import { INK_WIDTH } from "../hooks/use-reader-ink.js";

/** 书页内容在整张纸里占的那一块（比例）：大小和书不一样的页居中放，四周留白。 */
export type PaperBox = { x: number; y: number; w: number; h: number };

/** 一页上要画的全部；key 一样就不用重画。 */
export type BookMarks = {
  paints: readonly ReaderBookPaint[];
  /** 贴在这一页上的便签：盖住底下的字（stage 把它们的位置交给书页的材质）。 */
  notes?: readonly PlacedNote[];
  selection?: { rects: readonly PageRect[]; tone: "pick" | "mark"; ends?: boolean } | null;
  key: string;
};

const YELLOW = "rgba(255, 240, 130, 0.8)";
const PICKED = "rgba(134, 178, 232, 0.55)";
const STICKY = ["#f7d85f", "#fbe68c"];
const STICKY_INK = "#2b2822";
const POINTED = "rgba(24, 23, 22, 0.55)";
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
  // 高亮在最下面，便签压着它，笔迹写在便签上面。
  for (const paint of marks.paints) if (paint.kind === "highlight") {
    wash(paint.rects, YELLOW);
    if (!paint.pointed) continue;
    ctx.strokeStyle = POINTED;
    ctx.lineWidth = W / 500;
    for (const rect of paint.rects) ctx.strokeRect(X(rect.x), Y(rect.y), rect.w * box.w * W, rect.h * box.h * H);
  }
  for (const note of marks.notes ?? []) paintNote(ctx, note, X(note.box.x), Y(note.box.y), note.box.w * box.w * W, note.box.h * box.h * H, box.w * W);
  for (const paint of marks.paints) {
    if (paint.kind !== "stroke") continue;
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

/** 一张便签（或露在页边的小头）；unit 是页宽多少像素。 */
function paintNote(ctx: CanvasRenderingContext2D, note: PlacedNote, x: number, y: number, w: number, h: number, unit: number): void {
  const sheet = note.kind === "sheet";
  const up = note.up ?? 0;
  const cut = note.corner ? (note.corner.w / note.box.w) * w : 0;
  ctx.save();
  // 影子用中灰：太深的会被当成铅笔，颗粒感很重（folio/bookmats.js）。下边翘着一点，影子往下多一些。
  ctx.shadowColor = `rgba(150, 144, 134, ${note.lifted ? 0.95 : 0.8})`;
  ctx.shadowBlur = unit * (note.lifted ? 0.03 : sheet ? 0.013 : 0.006);
  ctx.shadowOffsetY = unit * (note.lifted ? 0.014 : sheet ? 0.005 : 0.002);
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, STICKY[0]);
  fill.addColorStop(sheet ? 0.16 : 1, STICKY[1]);
  fill.addColorStop(1, STICKY[1]);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x, y + h);
  ctx.fill();
  ctx.restore();
  if (cut) {
    // 翘起来的那个角：纸的背面折过来，压着一点影子。
    const back = ctx.createLinearGradient(x + w - cut, y + h - cut, x + w - cut / 2, y + h - cut / 2);
    back.addColorStop(0, "#d9b645");
    back.addColorStop(1, "#fdf0b0");
    ctx.beginPath();
    ctx.moveTo(x + w, y + h - cut);
    ctx.lineTo(x + w - cut, y + h);
    ctx.lineTo(x + w - cut * 0.88, y + h - cut * 0.88);
    ctx.fillStyle = back;
    ctx.fill();
  }
  if (sheet && up >= 1) {
    // 立着的纸，从上面只看得见一条边；压着的字透出来（book-stage 不盖它）。
    ctx.fillStyle = "#e3c050";
    ctx.fillRect(x, y, w, h);
  } else if (sheet) {
    const size = NOTE.font * unit;
    ctx.save();
    ctx.translate(0, y);
    ctx.scale(1, up ? Math.cos((up * Math.PI) / 2) : 1);
    ctx.translate(0, -y);
    ctx.fillStyle = STICKY_INK;
    ctx.font = `${size}px ${NOTE_FONT}`;
    ctx.textBaseline = "middle";
    note.lines.forEach((line, i) => ctx.fillText(line, x + NOTE.pad * unit, y + NOTE.pad * unit + (i + 0.5) * size * NOTE.line));
    ctx.restore();
    if (up) {
      // 掀的时候背着光，越往下越暗。
      const shade = ctx.createLinearGradient(0, y, 0, y + h);
      shade.addColorStop(0, "rgba(120, 88, 20, 0)");
      shade.addColorStop(1, `rgba(120, 88, 20, ${0.4 * up})`);
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, w, h);
    }
  } else {
    // 小头上三道短线：里面有字。
    ctx.fillStyle = "rgba(43, 40, 34, 0.6)";
    for (const [i, long] of [0.52, 0.52, 0.34].entries()) ctx.fillRect(x + 0.24 * w, y + (0.3 + 0.2 * i) * h - unit * 0.001, long * w, unit * 0.002);
  }
  if (!note.pointed) return;
  ctx.strokeStyle = POINTED;
  ctx.lineWidth = unit / 500;
  ctx.strokeRect(x, y, w, h);
}
