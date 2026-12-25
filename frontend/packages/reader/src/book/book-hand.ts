// 「书本」上的手：同一下按住拖动，是翻页、选字，还是写字，在这里分。翻页、缩放、移动交给 folio/gestures.js，照旧。
// - 鼠标：在字上按下拖是选字；空白处、页边拖是翻页；单击照旧翻页，点在高亮上出它的浮条（highlights 扩展听 click）。
// - 手指：划是翻页；按住一个词不动就选上它，接着拖选更多，两头的把手也能拖。
// - 书侧面那一叠书页：指着哪儿就写着哪一页，点一下从那儿翻开，按着滑能接着找；往书里拖照旧是翻一页。
// - 便签：点开，点翘着的角掀起来、点剩下的细边放下，按住能挪；手里拿着一张新的，点哪里贴在哪里。
// - 拿着笔：在书页上拖是写；荧光笔从字上起笔就顺着字走，松手是一条高亮；从空白处起笔是随手画。书页外面照旧能翻页。
import { INK_WIDTH, appendPoint, strokesHitByEraser, type InkStroke, type ReaderInk } from "../hooks/use-reader-ink.js";
import type { ReaderHighlight } from "../contracts/highlights.js";
import { onCorner, type PlacedNote } from "./book-notes.js";
import type { ReaderBookMarker } from "../extensions/types.js";
import type { BookStage } from "./book-stage.js";
import { before, type BookText, type Caret } from "./book-text.js";
import type { BookHistory } from "./use-book-history.js";

const HOLD_MS = 420;
const MOUSE_STILL = 3;
const TOUCH_STILL = 9;
/** 侧面那一叠至少露出多宽（像素）才能按：鼠标准，手指粗。 */
const EDGE_MOUSE = 5;
const EDGE_TOUCH = 16;
/** 按着滑的时候偏出去这么远以内还算在找页。 */
const EDGE_SLACK = 28;
/** 离把手多近算抓着它。 */
const GRIP = 34;

export type HandEvent = {
  pointerId: number; pointerType: string; buttons: number; width: number; height: number; timeStamp: number; type: string;
  clientX: number; clientY: number;
};
const leastEdge = (event: HandEvent) => (event.pointerType === "mouse" ? EDGE_MOUSE : EDGE_TOUCH);
type Word = { start: Caret; end: Caret };

type PageSpot = { page: number; x: number; y: number };

type Doing =
  | { kind: "stick"; id: number }
  | { kind: "note"; id: number; note: PlacedNote; flip: boolean; grab: [number, number]; moved: boolean }
  /** 这一下什么也不做（只是把开着的便签收起来）。 */
  | { kind: "idle"; id: number }
  /** 书合着：点它翻开。 */
  | { kind: "cover"; id: number }
  /** 按着书侧面那一叠书页：滑着找，松手从那儿翻开。 */
  | { kind: "edge"; id: number; down: HandEvent }
  | { kind: "maybe"; id: number; down: HandEvent; timer?: ReturnType<typeof setTimeout>; quiet: boolean; page: number; from: Caret }
  | { kind: "select"; id: number; page: number; from: Word; words: boolean; mark: boolean }
  | { kind: "draw"; id: number; page: number }
  | { kind: "erase"; id: number; strokes: InkStroke[]; highlights: ReaderHighlight[] };

/** 便签那边（ReaderBookView 给）：这一处是哪张、开着没有、挪、点开、贴一张新的。 */
export type HandNotes = {
  /** 手里拿着一张新的。 */
  sheet: boolean;
  at: (spot: PageSpot) => PlacedNote | null;
  /** 有一张开着：收起来，返回 true。 */
  leave: () => boolean;
  open: (id: string) => void;
  /** 掀起来，或者放下。 */
  flip: (id: string) => void;
  stick: (spot: PageSpot) => void;
  drag: (to: ({ id: string } & PageSpot) | null) => void;
  drop: () => void;
};

export type HandTools = { notes: HandNotes | null; ink: ReaderInk | null; marker: ReaderBookMarker | null; words?: (page: number, pane: "source" | "translated") => RegExp | null; history: BookHistory; pane: "source" | "translated" };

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
      const first = this.doing.kind === "maybe" || this.doing.kind === "edge" ? this.doing.down : null;
      const drawing = this.doing.kind === "draw";
      if (!first && !drawing) return;
      this.drop();
      if (drawing) return;
      if (first) this.stage.pointerDown(first);
      this.stage.pointerDown(event);
      return;
    }
    if (this.stage.phase !== "reading") {
      this.doing = { kind: "cover", id: event.pointerId };
      return;
    }
    const { ink, marker, notes } = this.tools();
    if (notes?.leave()) {
      this.doing = { kind: "idle", id: event.pointerId };
      return;
    }
    const tool = ink?.tool ?? null;
    const id = event.pointerId;
    const inHand = Boolean(tool || notes?.sheet);
    // 手里拿着东西：刚翻的那页还没落下就点，什么也不做（别再翻一页）；翘着的页角不碍事。
    if (inHand && this.stage.flying) {
      this.doing = { kind: "idle", id };
      return;
    }
    if (!this.stage.pointers.size && this.stage.pointEdge([event.clientX, event.clientY], leastEdge(event))) {
      clearSelection();
      this.doing = { kind: "edge", id, down: event };
      return;
    }
    const spot = (this.stage.inTheAir && !inHand) || this.stage.pointers.size ? null : this.stage.spotAt(event.clientX, event.clientY);
    if (spot && notes?.sheet) {
      clearSelection();
      this.doing = { kind: "stick", id };
      return;
    }
    const note = spot && !tool ? notes?.at(spot) : null;
    if (spot && note) {
      clearSelection();
      // 抓着的地方离便签上边的正中多远：挪的时候不跳。
      this.doing = { kind: "note", id, note, flip: Boolean(note.up) || onCorner(note, spot.x, spot.y), grab: [spot.x - note.box.x - note.box.w / 2, spot.y - note.box.y], moved: false };
      return;
    }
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
    if (doing.kind === "edge") {
      if (this.stage.pointEdge([event.clientX, event.clientY], leastEdge(event), EDGE_SLACK)) return;
      // 拖到书页上来了：是捏着页边翻一页。
      if (!this.stage.hitPage(event.clientX, event.clientY)) return;
      this.doing = null;
      this.stage.pointerDown(doing.down);
      this.stage.pointerMove(event);
      return;
    }
    if (doing.kind === "select") return this.extend(event);
    if (doing.kind === "stick" || doing.kind === "idle" || doing.kind === "cover") return;
    if (doing.kind === "note") {
      const still = event.pointerType === "mouse" ? MOUSE_STILL : TOUCH_STILL;
      if (doing.note.kind !== "sheet" || (!doing.moved && Math.hypot(event.clientX - this.start[0], event.clientY - this.start[1]) <= still)) return;
      const at = this.stage.spotAt(event.clientX, event.clientY);
      if (!at) return;
      doing.moved = true;
      this.tools().notes?.drag({ id: doing.note.id, page: at.page, x: at.x - doing.grab[0], y: at.y - doing.grab[1] });
      return;
    }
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
      if (cancelled || doing.quiet || (spot && (marker?.at(spot.page, pane, spot.x, spot.y) || this.onWord(spot)))) return;
      this.stage.pointerDown(doing.down);
      this.stage.pointerUp(event);
      return;
    }
    this.doing = null;
    if (doing.kind === "edge") {
      const { edge } = this.stage;
      this.dragged = true;
      this.stage.pointEdge(null);
      if (edge && !cancelled) this.stage.goToPage(edge.page);
      return;
    }
    if (doing.kind === "cover") {
      const gone = Math.hypot(event.clientX - this.start[0], event.clientY - this.start[1]);
      if (!cancelled && gone <= TOUCH_STILL && this.stage.onCover(event.clientX, event.clientY)) this.stage.unshut();
      this.dragged = true;
      return;
    }
    if (doing.kind === "stick" || doing.kind === "note" || doing.kind === "idle") {
      // 跟着来的 click 不算点在书页上。
      this.dragged = true;
      const { notes } = this.tools();
      if (doing.kind === "note" && doing.moved) {
        if (cancelled) notes?.drag(null);
        else notes?.drop();
      } else if (doing.kind === "note" && !cancelled) notes?.[doing.flip ? "flip" : "open"](doing.note.id);
      const at = doing.kind === "stick" && !cancelled ? this.stage.spotAt(event.clientX, event.clientY) : null;
      if (at) notes?.stick(at);
      return;
    }
    if (doing.kind === "select") {
      const { marker } = this.tools();
      if (doing.mark && !cancelled && marker) void this.mark(marker);
      else if (doing.mark || cancelled) clearSelection();
    }
    if (doing.kind === "draw") this.finishStroke(!cancelled);
    if (doing.kind === "erase") this.finishErase(doing);
    this.changed();
  }

  /** 鼠标离开了画布。 */
  leave(): void {
    if (!this.doing) this.stage.pointEdge(null);
  }

  /** 离开书本、换了书：手里的都放下。 */
  drop(): void {
    if (this.doing?.kind === "maybe") clearTimeout(this.doing.timer);
    if (this.doing?.kind === "note") this.tools().notes?.drag(null);
    if (this.doing?.kind === "edge") this.stage.pointEdge(null);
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
    if (stage.phase !== "reading") {
      style.cursor = stage.onCover(event.clientX, event.clientY) ? "pointer" : "default";
      return;
    }
    if (stage.pointEdge([event.clientX, event.clientY], EDGE_MOUSE)) {
      stage.hover.target = 0;
      style.cursor = "pointer";
      return;
    }
    const { ink, marker, pane, notes } = this.tools();
    const inHand = Boolean(ink?.tool || notes?.sheet);
    // 手里拿着东西：页边不翘起来等着翻。
    if (inHand) stage.hover.target = 0;
    const spot = (inHand ? stage.flying : stage.inTheAir) ? null : stage.spotAt(event.clientX, event.clientY);
    if (notes?.sheet) {
      style.cursor = stage.desk.follows ? "none" : spot ? "copy" : "default";
      return;
    }
    if (!ink?.tool && spot && notes?.at(spot)) {
      stage.hover.target = 0;
      style.cursor = "pointer";
      return;
    }
    if (ink?.tool) {
      // 桌上拿的笔自己跟着鼠标画出来，不再画光标。
      style.cursor = stage.desk.follows ? "none" : spot ? (ink.tool === "eraser" ? "cell" : "crosshair") : "default";
      return;
    }
    if (!spot || !this.text.onText(spot.page, spot.x, spot.y)) return;
    stage.hover.target = 0;
    style.cursor = marker?.at(spot.page, pane, spot.x, spot.y) || this.onWord(spot) ? "pointer" : "text";
  }

  /** 点了有反应的词：不翻页。 */
  private onWord({ page, x, y }: { page: number; x: number; y: number }): boolean {
    const { words, pane } = this.tools();
    return this.text.onWord(page, x, y, words?.(page, pane));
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
