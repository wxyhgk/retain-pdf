// 「书本」一次只看一页（底栏「双页」关着时）：每一页是一张单面纸，翻过书脊的那几张折到书后面去，左边什么也不画。
// Folio 的书总是摊开两页，它的模块按「左右各一半」算；这里把其中几个方法换成单页的算法，摊开两页时照走原来的。
// 手上的规矩也跟着变：
// - 点正文不翻页。点页边、书外面才翻（左边往前，右边往后），放没放大都一样；
// - 放大后滚轮、↓、空格顺着往下看，到了页底再来一下才翻，翻过去从页顶看起（往回翻从页底看起）；
// - 双击放大到一页有上下滚动时那么宽，再双击回到整页。
import * as THREE from "three";

import { clamp, lerp, smoothstep } from "./folio/anim.js";
import { leavesOf } from "./folio/leaves.js";

/** 书脊那条布在书缝左边露出来多宽（厘米）。 */
const SPINE = 0.4;
/** 页边占页宽多少：点在这里面是翻页（手指粗，宽一些）。 */
const EDGE = { mouse: 0.12, touch: 0.22 };
/** 放大得比屏幕还宽、看不到页边时，屏幕两边这么宽算页边。 */
const SCREEN_EDGE = 0.1;
/** 双击放大：页宽到这么多像素（屏幕窄就到屏幕那么宽）。 */
const READING_PX = 920;
/** 隔这么久没动，再滚就是另一下（触控板松手后还会滑一阵，那一阵不算）。 */
const PAUSE_MS = 160;
/** 到了页底还要滚多少才翻：新滚的一下、和一直滚着没停过的。 */
const PAST = { fresh: 60, going: 520 };

/** 翻着的那张还看得见多少：过了书脊就慢慢淡掉。t：0 在右边，1 到了左边。 */
export const fadeAt = (t: number): number => 1 - smoothstep(0.5, 0.92, t);

/**
 * 到了页边以后滚轮还在滚：该不该翻页。同一下滚轮里先看到页底、再因为惯性翻过去，会没看完就走了，
 * 所以要停一停再滚，或者一直用力滚。翻完那一下剩下的惯性也不算。
 */
export class WheelPast {
  private at = -Infinity;
  private over = 0;
  private fresh = false;
  private spent = false;

  /** 又来了一下。返回 true：这一下是刚才翻页剩下的惯性，不要理。 */
  ignore(now: number): boolean {
    const paused = now - this.at > PAUSE_MS;
    this.at = now;
    if (paused) {
      this.spent = false;
      this.fresh = true;
    }
    return this.spent;
  }

  /** 页面还滚得动。 */
  moved(): void {
    this.over = 0;
    this.fresh = false;
  }

  /** 滚不动了，又滚了 delta 像素：返回往哪翻，0 是还不翻。 */
  push(delta: number): 1 | -1 | 0 {
    if (this.over * delta < 0) this.over = 0;
    this.over += delta;
    if (Math.abs(this.over) < (this.fresh ? PAST.fresh : PAST.going)) return 0;
    const dir = this.over > 0 ? 1 : -1;
    this.over = 0;
    this.spent = true;
    return dir;
  }
}

type Usual = (...args: any[]) => any;

/** 单页时换掉的方法：第一个参数是原来那个。this 是 BookStage。 */
const ONE: Record<string, (this: any, usual: Usual, ...args: any[]) => any> = {
  // ------------------------------------------------------------------ 第几张是第几页：一张一页，都在右手边
  spreadPages(_, s = this.s) {
    return { left: null, right: s < this.d.pages ? s + 1 : null };
  },
  spreadWith: (_, n: number) => n - 1,
  sideWith: () => 1,
  leafWith: (_, n: number) => n - 1,
  sidesOf(_, k: number) {
    return [k >= 0 && k < this.d.pages ? k + 1 : null, null];
  },
  pageHere(_, s = this.s) {
    return Math.min(this.d.pages, s + 1);
  },

  // ------------------------------------------------------------------ 书有多大、在哪
  bookLocalBox() {
    const { d } = this;
    return (this.oneBox ??= new THREE.Box3(new THREE.Vector3(-SPINE, -d.Hc / 2, -d.bt), new THREE.Vector3(this.halfWidth, d.Hc / 2, d.tp * 0.8))
      .translate(d.center.clone().negate()));
  },
  /** Folio 的「窄屏一次看一页」是把镜头挪到半边书上；这里整本就是一页，用不着。 */
  measureView() {
    this.alone = this.flagRoom = 0;
    this.both = false;
    this.side = 1;
    this.setRest();
  },
  pageAt: (usual, _side: number, z: number) => usual(1, z),
  /** 右边那一叠越翻越薄；合上的时候翻过去的都回来，一本整书。 */
  layStacks() {
    if (this.fan) return false;
    const { tp, leaves } = this.d;
    const left = tp * (1 - this.leftCount() / leaves);
    if (!this.model.set(0, lerp(tp, left, smoothstep(0.5, 1, this.openness)), this.openness)) return false;
    this.lightStale = true;
    return true;
  },

  // ------------------------------------------------------------------ 放大以后看哪里
  clampPan() {
    const z = this.zoomTarget;
    if (z <= 1) {
      this.panTarget.set(0, 0);
      return;
    }
    const { width: W, height: H, room } = this.app;
    const p = this.pageAt(1, z);
    const u = this.worldPerPx(z);
    const k = clamp((z - 1) * 4, 0, 1);
    // 页放得下就待在正中，放不下只到页边为止；上下让出浮着的两条栏。
    const within = (at: number, far: number, near: number) => (far <= near ? (far + near) / 2 : clamp(at, near, far));
    const wide = Math.max(0, (p.w - W) / 2 + 12) * u;
    const x = p.w > W ? within(this.panTarget.x, p.x + wide, p.x - wide) : p.x;
    const top = p.y + (room.top - H / 2 + p.h / 2) * u;
    const foot = p.y + (H / 2 - room.bottom - p.h / 2) * u;
    this.panTarget.set(x * k, lerp(0, within(this.panTarget.y, top, foot), k));
  },
  arrive(_, dir: number) {
    this.panTarget.set(-1e4, dir < 0 ? -1e4 : 1e4);
    this.clampPan();
    this.panSoft = 0.17;
    this.app.invalidate();
  },
  toggleZoomAt(_, x: number, y: number) {
    if (this.zoomed) return this.home();
    const { width } = this.app;
    this.panSoft = 0.14;
    this.zoomAround(x, y, this.zoomTarget, clamp(Math.min(width * 0.94, READING_PX) / this.pageAt(1, 1).w, 1.3, 2.6), this.panTarget.clone());
    this.app.invalidate();
  },

  // ------------------------------------------------------------------ 点哪里、抓哪里
  besideText(_, bp: { x: number } | null) {
    if (!bp) return 0;
    const at = bp.x / this.d.Wp;
    const edge = this.touching ? EDGE.touch : EDGE.mouse;
    return at > 1 - edge ? 1 : at < edge ? -1 : 0;
  },
  turnAt(_, x: number, y: number) {
    const beside = this.besideText(this.bookPoint(x, y));
    const { width } = this.app;
    if (beside || this.pageAt(1, this.zoomTarget).w < width) return beside;
    return x > width * (1 - SCREEN_EDGE) ? 1 : x < width * SCREEN_EDGE ? -1 : 0;
  },
  inMargin(_, x: number, y: number) {
    return this.turnAt(x, y) !== 0;
  },
  tap(usual, x: number, y: number, type: string, at: number) {
    this.touching = type !== "mouse";
    usual(x, y, type, at);
    this.touching = false;
  },
  /** 左边没有书页可抓：往回翻是从左往右拖一下。 */
  hitEdge: (usual, x: number, y: number, slack?: number) => Math.max(0, usual(x, y, slack)),
  startDrag: (usual, dir: number, x: number, y: number, fromSwipe = false) => usual(dir, x, y, fromSwipe || dir < 0),
  mouseHover(usual, x: number, y: number) {
    const bp = this.bookPoint(x, y);
    if (bp && bp.x >= 0) usual(x, y);
    else this.hover.target = 0;
    if (!this.tool && this.hover.target === 0) this.app.canvas.style.cursor = this.turnAt(x, y) ? "pointer" : this.zoomed ? "grab" : "default";
  },
  wheel(usual, event: WheelEvent) {
    if (!this.active || this.phase !== "reading") return;
    const past: WheelPast = (this.wheelPast ??= new WheelPast());
    if (event.ctrlKey || event.metaKey) return usual(event);
    if (past.ignore(performance.now()) || !this.zoomed) {
      if (!this.zoomed) usual(event);
      return;
    }
    const was = this.panTarget.y;
    usual(event);
    const lines = event.deltaMode === 1 ? 40 : 1;
    if (Math.abs(this.panTarget.y - was) > 1e-4 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) past.moved();
    else {
      const dir = past.push(event.deltaY * lines);
      if (dir) this.turn(dir);
    }
  },
};

/** 装到 BookStage 上（Folio 的几个模块混进去以后）。 */
export function installOnePage(proto: any): void {
  for (const [name, one] of Object.entries(ONE)) {
    const usual: Usual = proto[name];
    if (typeof usual !== "function") throw new Error(`书本：没有 ${name}`);
    proto[name] = function (this: any, ...args: any[]) {
      return this.single ? one.call(this, (...rest: any[]) => usual.apply(this, rest), ...args) : usual.apply(this, args);
    };
  }
  Object.defineProperties(proto, {
    /** 眼前这本书的正中离书缝多远、半宽多少（桌上的东西按它摆）。 */
    mid: { get() { return this.single ? (this.halfWidth - SPINE) / 2 : 0; } },
    span: { get() { return this.single ? (this.halfWidth + SPINE) / 2 : this.halfWidth; } },
    /** 最多翻过去几张：单页时最后一张留在眼前。 */
    turns: { get() { return this.d.leaves - (this.single ? 1 : 0); } },
  });
  Object.assign(proto, {
    leavesNow(this: any): number {
      return this.single ? this.d.pages : leavesOf(this.d.pages, this.d.from);
    },
    /** 翻过书脊的那张淡掉。 */
    fadeLeaf(this: any, leaf: any, t: number): void {
      const seen = this.single ? fadeAt(t) : 1;
      leaf.u.fade.value = seen;
      leaf.airMat.transparent = this.single;
      leaf.mesh.visible = seen > 0.004;
    },
    /** 一叠一起翻的那几条边也一样（和书底下那叠用同一种料，只有浓淡是自己的）。 */
    blockEdge(this: any, edge: any): any {
      const { vertexShader, fragmentShader, side, uniforms } = edge;
      return new THREE.ShaderMaterial({ vertexShader, fragmentShader, side, uniforms: { ...uniforms, fade: { value: 1 } } });
    },
    fadeBlock(this: any, { edges, e, dir }: any): void {
      const { material } = edges.mesh;
      material.uniforms.fade.value = this.single ? fadeAt(dir > 0 ? e : 1 - e) : 1;
      material.transparent = this.single;
    },
    /** 键盘往下看：放大着就先滚，到头了再翻。far：一屏（空格、PageDown），不然是几行。 */
    readOn(this: any, dir: 1 | -1, far: boolean): void {
      if (!this.single || !this.zoomed || this.phase !== "reading") return this.turn(dir);
      const { height, room } = this.app;
      const was = this.panTarget.y;
      this.panTarget.y -= dir * (far ? 0.88 * (height - room.top - room.bottom) : 90) * this.worldPerPx(this.zoomTarget);
      this.clampPan();
      this.panSoft = 0.12;
      this.app.invalidate();
      if (Math.abs(this.panTarget.y - was) < 1e-4) this.turn(dir);
    },
  });
}
