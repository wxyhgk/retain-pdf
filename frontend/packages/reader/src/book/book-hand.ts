// 「书本」上的手：同一下按住拖动，是翻页、选字，还是写字，在这里分。翻页、缩放、移动交给 folio/gestures.js，照旧。
// - 鼠标：在字上按下拖是选字；空白处、页边拖是翻页；单击照旧翻页，点在高亮上出它的浮条（highlights 扩展听 click）。
// - 手指：划是翻页；按住一个词不动就选上它，接着拖选更多，两头的把手也能拖。
// - 拿着笔：在书页上拖是写；荧光笔从字上起笔就顺着字走，松手是一条高亮；从空白处起笔是随手画。书页外面照旧能翻页。
import { INK_WIDTH, appendPoint, strokesHitByEraser, type InkStroke, type ReaderInk } from "../hooks/use-reader-ink.js";
import type { ReaderHighlight } from "../contracts/highlights.js";
import type { ReaderBookMarker } from "../extensions/types.js";
import type { BookStage } from "./book-stage.js";
import { before, type BookText, type Caret } from "./book-text.js";
import type { BookHistory } from "./use-book-history.js";

const HOLD_MS = 420;
const MOUSE_STILL = 3;
const TOUCH_STILL = 9;
/** 离把手多近算抓着它。 */
const GRIP = 34;

export type HandEvent = {
  pointerId: number; pointerType: string; buttons: number; width: number; height: number; timeStamp: number; type: string;
  clientX: number; clientY: number;
};
type Word = { start: Caret; end: Caret };

type Doing =
  | { kind: "maybe"; id: number; down: HandEvent; timer?: ReturnType<typeof setTimeout>; quiet: boolean; page: number; from: Caret }
  | { kind: "select"; id: number; page: number; from: Word; words: boolean; mark: boolean }
  | { kind: "draw"; id: number; page: number }
  | { kind: "erase"; id: number; strokes: InkStroke[]; highlights: ReaderHighlight[] };

export type HandTools = { ink: ReaderInk | null; marker: ReaderBookMarker | null; history: BookHistory; pane: "source" | "translated" };

export class BookHand {
  private doing: Doing | null = null;
  /** 正在画的这一笔（还没收进笔迹）。 */
  live: { page: number; stroke: Omit<InkStroke, "id" | "page"> } | null = null;
  /** 刚才那一下拖过：跟着来的 click 不算点。 */
  dragged = false;
  /** 上一次选字用的是手指（画把手）。 */
  touch = false;
  private start: [number, number] = [0, 0];

  constructor(private stage: BookStage, private text: BookText, private tools: () => HandTools, private changed: () => void) {}

  /** 荧光笔正顺着字走：选区画成黄的。 */
  get marking(): boolean {
    return this.doing?.kind === "select" && this.doing.mark;
  }

  down(event: HandEvent): void {
    this.dragged = false;
    this.start = [event.clientX, event.clientY];
    if (this.doing) {
      // 第二根手指：先前那根不算写字、选字了，两根一起放大、移动。
      const first = this.doing.kind === "maybe" ? this.doing.down : null;
      const drawing = this.doing.kind === "draw";
      if (this.doing.kind === "select" || this.doing.kind === "erase") return;
      this.drop();
      if (drawing) return;
      if (first) this.stage.pointerDown(first);
      this.stage.pointerDown(event);
      return;
    }
    const { ink, marker } = this.tools();
    const tool = ink?.tool ?? null;
    const spot = this.stage.inTheAir || this.stage.pointers.size ? null : this.stage.spotAt(event.clientX, event.clientY);
    const id = event.pointerId;
    if (spot && tool && ink) {
      clearSelection();
      if (tool === "eraser") {
        this.doing = { kind: "erase", id, strokes: [], highlights: [] };
        this.erase(spot);
        return;
      }
      if (tool === "highlighter" && marker && this.text.onText(spot.page, spot.x, spot.y)) {
        const word = this.text.wordAt(spot.page, spot.x, spot.y);
        if (word) {
          this.doing = { kind: "select", id, page: spot.page, from: word, words: true, mark: true };
          select(word.start, word.end);
          return;
        }
      }
      this.doing = { kind: "draw", id, page: spot.page };
      this.live = { page: spot.page, stroke: { pane: this.tools().pane, tool, color: tool === "highlighter" ? "gold" : ink.color, width: INK_WIDTH[tool], points: [[spot.x, spot.y]] } };
      this.changed();
      return;
    }
    if (!tool) {
      const grip = event.pointerType !== "mouse" ? this.gripAt(event.clientX, event.clientY) : null;
      if (grip) {
        this.doing = { kind: "select", id, ...grip, words: false, mark: false };
        return;
      }
    }
    // 有选区时点一下只是放开它，不翻页。
    const letGo = clearSelection();
    const caret = spot && !tool && this.text.onText(spot.page, spot.x, spot.y) ? this.text.caretAt(spot.page, spot.x, spot.y) : null;
    if (spot && caret) {
      const doing: Doing = { kind: "maybe", id, down: event, page: spot.page, from: caret, quiet: letGo };
      if (event.pointerType !== "mouse") doing.timer = setTimeout(() => this.hold(spot), HOLD_MS);
      this.doing = doing;
      return;
    }
    this.stage.pointerDown(event);
  }

  move(event: HandEvent): void {
    if (Math.hypot(event.clientX - this.start[0], event.clientY - this.start[1]) > MOUSE_STILL && (this.doing || this.stage.pointers.size)) this.dragged = true;
    const { doing } = this;
    if (!doing || doing.id !== event.pointerId) {
      this.stage.pointerMove(event);
      if (!doing && event.pointerType === "mouse" && !event.buttons) this.hover(event);
      return;
    }
    if (doing.kind === "maybe") {
      const gone = Math.hypot(event.clientX - doing.down.clientX, event.clientY - doing.down.clientY);
      if (gone <= (event.pointerType === "mouse" ? MOUSE_STILL : TOUCH_STILL)) return;
      if (event.pointerType === "mouse") {
        this.touch = false;
        this.doing = { kind: "select", id: doing.id, page: doing.page, from: { start: doing.from, end: doing.from }, words: false, mark: false };
        this.extend(event);
        return;
      }
      this.drop();
      this.stage.pointerDown(doing.down);
      this.stage.pointerMove(event);
      return;
    }
    if (doing.kind === "select") return this.extend(event);
    const spot = this.stage.spotAt(event.clientX, event.clientY, doing.kind === "draw" ? doing.page : null);
    if (!spot) return;
    if (doing.kind === "erase") return this.erase(spot);
    if (this.live) {
      const { stroke } = this.live;
      stroke.points = appendPoint(stroke.points, clamp01(spot.x), clamp01(spot.y));
      this.changed();
    }
  }

  up(event: HandEvent): void {
    const { doing } = this;
    if (!doing || doing.id !== event.pointerId) {
      this.stage.pointerUp(event);
      return;
    }
    const cancelled = event.type === "pointercancel";
    if (doing.kind === "maybe") {
      this.drop();
      const spot = this.stage.spotAt(event.clientX, event.clientY);
      const { marker, pane } = this.tools();
      const highlight = spot && marker?.at(spot.page, pane, spot.x, spot.y);
      if (cancelled || doing.quiet || highlight) return;
      this.stage.pointerDown(doing.down);
      this.stage.pointerUp(event);
      return;
    }
    this.doing = null;
    if (doing.kind === "select") {
      const { marker } = this.tools();
      if (doing.mark && !cancelled && marker) void this.mark(marker);
      else if (doing.mark || cancelled) clearSelection();
    }
    if (doing.kind === "draw") this.finishStroke(!cancelled);
    if (doing.kind === "erase") this.finishErase(doing);
    this.changed();
  }

  /** 离开书本、换了书：手里的都放下。 */
  drop(): void {
    if (this.doing?.kind === "maybe") clearTimeout(this.doing.timer);
    this.doing = null;
    if (this.live) {
      this.live = null;
      this.changed();
    }
  }

  /** 鼠标在字上：光标换成选字的，页角也不翘起来。 */
  private hover(event: HandEvent): void {
    const { stage } = this;
    const { style } = stage.app.canvas as HTMLCanvasElement;
    const spot = stage.inTheAir ? null : stage.spotAt(event.clientX, event.clientY);
    const { ink, marker, pane } = this.tools();
    if (ink?.tool) {
      // 桌上拿的笔自己跟着鼠标画出来，不再画光标。
      style.cursor = stage.desk.follows ? "none" : spot ? (ink.tool === "eraser" ? "cell" : "crosshair") : "default";
      if (spot) stage.hover.target = 0;
      return;
    }
    if (!spot || !this.text.onText(spot.page, spot.x, spot.y)) return;
    stage.hover.target = 0;
    style.cursor = marker?.at(spot.page, pane, spot.x, spot.y) ? "pointer" : "text";
  }

  /** 手指按住不动：选上那个词。 */
  private hold(spot: { page: number; x: number; y: number }): void {
    if (this.doing?.kind !== "maybe") return;
    const word = this.text.wordAt(spot.page, spot.x, spot.y);
    if (!word) return;
    this.touch = true;
    this.doing = { kind: "select", id: this.doing.id, page: spot.page, from: word, words: true, mark: false };
    select(word.start, word.end);
  }

  private extend(event: HandEvent): void {
    const { doing } = this;
    if (doing?.kind !== "select") return;
    // 拖到对面那一页就算那一页的（选区能跨两页；荧光笔也是一页一条），拖出书外算起笔的那一页。
    const spot = this.stage.spotAt(event.clientX, event.clientY) ?? this.stage.spotAt(event.clientX, event.clientY, doing.page);
    if (!spot) return;
    const caret = this.text.caretAt(spot.page, spot.x, spot.y);
    const to = doing.words ? this.text.wordAt(spot.page, spot.x, spot.y) : caret && { start: caret, end: caret };
    if (!to) return;
    const start = before(to.start, doing.from.start) ? to.start : doing.from.start;
    const end = before(doing.from.end, to.end) ? to.end : doing.from.end;
    select(start, end);
  }

  /** 按在选区的把手上：另一头不动。 */
  private gripAt(x: number, y: number): { page: number; from: Word } | null {
    const selection = globalThis.getSelection?.();
    if (!selection?.rangeCount || selection.isCollapsed) return null;
    const range = selection.getRangeAt(0);
    if (range.startContainer.nodeType !== 3 || range.endContainer.nodeType !== 3) return null;
    const start = { node: range.startContainer as Text, offset: range.startOffset };
    const end = { node: range.endContainer as Text, offset: range.endOffset };
    for (const [held, stays] of [[end, start], [start, end]]) {
      const slot = held.node.parentElement?.closest(".reader-book-flat-page");
      const flat = slot && this.text.pageOfSlot(slot);
      if (!flat) return null;
      const box = held.node.parentElement!.getBoundingClientRect();
      const origin = flat.slot.getBoundingClientRect();
      const at = document.createRange();
      at.setStart(held.node, held.offset);
      at.collapse(true);
      const left = at.getBoundingClientRect().left || box.right;
      const point = this.stage.pointOf(flat.page, (left - origin.left) / flat.width, ((held === start ? box.top : box.bottom) - origin.top) / flat.height);
      if (point && Math.hypot(point[0] - x, point[1] - y) < GRIP) return { page: flat.page, from: { start: stays, end: stays } };
    }
    return null;
  }

  private async mark(marker: ReaderBookMarker): Promise<void> {
    let added = await marker.mark();
    if (!added.length) return;
    this.tools().history.push({
      undo: async () => { await Promise.all(added.map((highlight) => this.tools().marker?.remove(highlight))); },
      redo: async () => { added = (await Promise.all(added.map((highlight) => this.tools().marker?.restore(highlight)))).flatMap((highlight) => highlight ?? []); },
    });
  }

  private finishStroke(keep: boolean): void {
    const { live } = this;
    this.live = null;
    const { ink, history } = this.tools();
    if (!live || !keep || !ink) return;
    const stroke = { ...live.stroke, page: live.page };
    const id = ink.add(stroke);
    history.push({ undo: () => this.tools().ink?.erase([id]), redo: () => this.tools().ink?.restore([{ ...stroke, id }]) });
  }

  private erase(spot: { page: number; x: number; y: number }): void {
    const { ink, marker, pane } = this.tools();
    if (this.doing?.kind !== "erase" || !ink) return;
    const flat = this.text.slotOf(spot.page);
    const gone = strokesHitByEraser(ink.strokes, spot.page, pane, spot.x, spot.y, flat ? flat.height / flat.width : 1.414);
    if (gone.length) {
      const seen = new Set(this.doing.strokes.map(({ id }) => id));
      this.doing.strokes.push(...ink.strokes.filter(({ id }) => gone.includes(id) && !seen.has(id)));
      ink.erase(gone);
    }
    const highlight = marker?.at(spot.page, pane, spot.x, spot.y);
    if (highlight && marker?.erasable(highlight) && !this.doing.highlights.some(({ id }) => id === highlight.id)) {
      this.doing.highlights.push(highlight);
      void marker.remove(highlight);
    }
  }

  private finishErase({ strokes, highlights }: { strokes: InkStroke[]; highlights: ReaderHighlight[] }): void {
    if (!strokes.length && !highlights.length) return;
    let back = highlights;
    this.tools().history.push({
      undo: async () => {
        this.tools().ink?.restore(strokes);
        back = (await Promise.all(back.map((highlight) => this.tools().marker?.restore(highlight)))).flatMap((highlight) => highlight ?? []);
      },
      redo: async () => {
        this.tools().ink?.erase(strokes.map(({ id }) => id));
        await Promise.all(back.map((highlight) => this.tools().marker?.remove(highlight)));
      },
    });
  }
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function select(start: Caret, end: Caret): void {
  globalThis.getSelection?.()?.setBaseAndExtent(start.node, start.offset, end.node, end.offset);
}

/** 放开选区；原来选着书上的字返回 true。 */
function clearSelection(): boolean {
  const selection = globalThis.getSelection?.();
  if (!selection || selection.isCollapsed) return false;
  selection.removeAllRanges();
  return true;
}
