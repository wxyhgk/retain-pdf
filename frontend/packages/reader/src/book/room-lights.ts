// 屋里的光（2026-12-25 用户：「还有就是原始项目里面的光影什么的都拿过来」）：窗外的晴天、雨天，旁边的炉火，桌上能换成蜡烛、油灯。
// 每种光怎么亮、怎么晃在 folio/lights.js；这里管同时亮哪几样、各在哪儿、屋里还剩多少天光，交给书（booklight.js 认 slots）和书桌。
// 照 Folio 的规矩：第 0 盏是火苗（蜡烛、油灯），第 1 盏是带灯罩的台灯或窗、炉火，后面这几样一次只有一样。
import * as THREE from "three";

import { Beams } from "./folio/beams.js";
import { Card, TAKEN_FROM } from "./folio/lampshow.js";
import { makeLight } from "./folio/lights.js";
import { roomUniforms } from "./folio/room.js";
import { roomLight } from "./folio/roomlight.js";
import type { RoomLamp, RoomWindow } from "../shared/state/reader-book-light.js";

/** 各样光平常的样子（Folio 的默认值）：色温、多亮、多活。time 是几点钟的太阳。 */
const USUAL: Record<string, Record<string, number>> = {
  candle: { warmth: 1900, brightness: 1, liveliness: 1 },
  oil: { warmth: 2050, brightness: 1, liveliness: 0.6 },
  fire: { warmth: 1950, brightness: 1, liveliness: 1 },
  sun: { time: 16.5, brightness: 1, liveliness: 0.8 },
  rain: { warmth: 6500, brightness: 1, liveliness: 0.8 },
};
/** 火苗一秒画几次：够活，又不让显卡一直忙。 */
const RATE = 20;
/** 窗子投下来的那块光有多大（厘米）。 */
const BEAM = 66;
/** 窗、炉火在书的哪一边：和平常的天光一样从左边来。 */
const FROM = -1;
/** 火苗有多高（厘米）：照真的高度，远的那一页就看不清字了，抬高一些。 */
const FLAME_HIGH = 17;
const FLAME_POWER = 1.35;
/** 点了灯屋里剩多少天光：深色皮肤是夜里；浅色的留多一点，界面上的字还要看得清。 */
const LEFT = { light: 0.32, dark: 0.07 };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const _a = new THREE.Vector3();
const _d = new THREE.Vector3();
const _u = new THREE.Vector3();
const _v = new THREE.Vector3();
const _m = new THREE.Matrix4();

export class RoomLights {
  /** 给 booklight.js：两盏正照着书的灯。 */
  slots: any[] = [null, null];
  pagesRead = 0;
  /** 画蜡烛、油灯的那一层，坐标是屋里的。 */
  readonly group = new THREE.Group();
  /** 火苗、窗各自现在有多亮，给桌上的东西用。 */
  flame: any = null;
  far: any = null;
  private sources: Record<string, any> = {};
  private cards: Record<string, any> = {};
  private beams: any;
  private last = 0;

  constructor(private app: any, private still: boolean) {
    app.lightRate = RATE;
    this.beams = new Beams(app);
    roomLight.beamOn.value = 0;
  }

  private source(id: string): any {
    if (!this.sources[id]) {
      const source = (makeLight as any)[id](this.app);
      source.applySettings({ ...USUAL[id], liveliness: this.still ? 0 : USUAL[id].liveliness });
      source.side = FROM;
      this.sources[id] = source;
    }
    return this.sources[id];
  }

  private get active(): any[] {
    return Object.values(this.sources).filter((source) => source.active);
  }

  /** 翻页带起的风吹到火苗。 */
  gust(dir: number, strength: number): void {
    for (const source of this.active) source.gust?.(dir, strength);
  }

  /** 台灯能亮了：窗的光已经收掉。 */
  get deskFree(): boolean {
    return !this.far || this.far.level < 0.12;
  }

  /** 该亮的亮、该灭的灭，走一步；返回一秒要画几次（0：不用自己动）。desk：台灯现在多亮。 */
  update(window: RoomWindow, lamp: RoomLamp, lit: boolean, desk: number): number {
    const now = performance.now();
    const dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    const want = { far: window === "day" || (lit && lamp === "desk") ? "" : window, flame: lit && lamp !== "desk" ? lamp : "" };
    this.turn(want.far, ["sun", "rain", "fire"], desk < 0.05);
    this.turn(want.flame, ["candle", "oil"], true);
    let fps = 0;
    for (const source of this.active) {
      if (this.still) for (let i = 0; i < 80 && source.settling; i++) source.update(0.1);
      else if (source.update(dt)) fps = Math.max(fps, source.fps);
    }
    const strongest = (ids: string[]) => ids.map((id) => this.sources[id]).filter((source) => source?.active).sort((a, b) => b.level - a.level || b.dim - a.dim)[0] ?? null;
    this.far = strongest(["sun", "rain", "fire"]);
    this.flame = strongest(["candle", "oil"]);
    if (!fps) this.last = 0;
    return fps;
  }

  /** 同一处的几样光一次一样：上一样差不多灭了，下一样才亮。 */
  private turn(want: string, ids: string[], free: boolean): void {
    for (const id of ids) if (id !== want && this.sources[id]?.isBurning) {
      this.sources[id].stop("switch");
      this.sources[id].replaced = Boolean(want);
    }
    if (!want || this.source(want).isBurning) return;
    if (free && ids.every((id) => id === want || !this.sources[id]?.active || this.sources[id].level < 0.12)) this.source(want).start(Infinity);
  }

  /** 屋里还剩多少天光（day）、窗口来的还有多少（key），各乘什么颜色。desk：台灯多亮。 */
  room(desk: number, dark: boolean): { day: number; key: number; tint: [number, number, number]; night: number } {
    let day = 1;
    let sun = 0;
    let left = lerp(1, dark ? 0.07 : 0.3, desk);
    let night = desk;
    const tint: [number, number, number] = [1, 1, 1];
    for (const source of this.active) if (source.day) {
      sun = Math.max(sun, source.dim);
      day *= lerp(1, source.night, source.dim) * (1 + 0.7 * (source.flash || 0));
      source.tint.forEach((value: number, i: number) => { tint[i] *= lerp(1, value, source.dim); });
    }
    // 白天在窗边点一支蜡烛，屋里不会就黑了。
    for (const source of this.active) if (!source.day) {
      const k = source.dim * (1 - 0.8 * sun);
      left = Math.min(left, lerp(1, dark ? LEFT.dark : LEFT.light, k));
      night = Math.max(night, k);
    }
    day *= left;
    return { day, key: day * (1 - 0.8 * sun), tint, night };
  }

  /** 摆好位置，把强弱交给书。frame：书桌到屋里；at：灯在桌上哪里；size：桌上的东西画多大；up：桌面多高；desk：台灯（亮着才给）。 */
  place(frame: any, at: { x: number; y: number }, size: number, up: number, desk: { light: any; color: any; power: number } | null): void {
    const s = _a.setFromMatrixScale(frame).x;
    const { far, flame } = this;
    if (flame) {
      flame.side = at.x > 0 ? 1 : -1;
      flame.scale = s;
      flame.pos.set(at.x * 0.86, at.y * 0.8, FLAME_HIGH + up).applyMatrix4(frame);
      flame.placed = true;
      this.standAt(flame, frame, at, size, up);
    }
    if (far) {
      const { side, up: rise, out } = far.from;
      _d.set(FROM * side, rise + (far.sway || 0), out).normalize().transformDirection(frame);
      const center = _u.set(0, 0, 0).applyMatrix4(frame);
      far.pos.copy(center).addScaledVector(_d, far.far * s);
      far.scale = s;
      far.placed = true;
      if (far.beam) this.aimBeam(center.clone(), _d.clone(), _a.set(0, 1, 0).transformDirection(frame), 1 / (BEAM * s));
    }
    this.slots[0] = flame;
    this.slots[1] = desk?.light ?? far;
    roomLight.beamOn.value = this.slots[1]?.beam ? 1 : 0;
    roomUniforms.roomGlow.value.set(0, 0, 0);
    this.slots.forEach((slot, i) => {
      const light = roomLight.flameC.value[i];
      if (!slot) {
        light.set(0, 0, 0);
        return;
      }
      const mine = desk && slot === desk.light;
      const color = mine ? desk.color : slot.color;
      const power = mine ? desk.power * s * s : slot.power * (slot === flame ? FLAME_POWER : 1) * (s * (slot.far || 1)) ** 2;
      light.set(color.r, color.g, color.b).multiplyScalar(power);
      roomLight.flameP.value[i].set(slot.pos.x, slot.pos.y, slot.pos.z, mine ? slot.size : slot.size * s * (slot.far || 1));
      if (!slot.beam) roomUniforms.roomGlow.value.addScaledVector(light, 1 / 3000);
    });
  }

  /** 窗的图案怎么落下来：屋里的一点到图上的一点（太阳的光是平行的）。 */
  private aimBeam(center: any, dir: any, up: any, k: number): void {
    const v = _v.copy(up).addScaledVector(dir, -up.dot(dir)).normalize();
    const u = _u.crossVectors(v, dir);
    roomLight.beamM.value.set(u.x * k, u.y * k, u.z * k, 0.5 - u.dot(center) * k, v.x * k, v.y * k, v.z * k, 0.5 - v.dot(center) * k, 0, 0, 0, 0, 0, 0, 0, 1);
  }

  /** 画之前：窗的图案走到这一刻；蜡烛、油灯摆上桌。kind：桌上现在摆的是哪一样（没点着也摆着）；show：桌上摆得下。 */
  draw(renderer: any, kind: RoomLamp, show: boolean): void {
    if (this.slots[1]?.beam) this.beams.render(renderer, this.slots[1]);
    for (const [id, card] of Object.entries(this.cards)) card.group.visible = show && id === kind;
    if (!show || kind === "desk") return;
    const card = (this.cards[kind] ??= new Card(kind, "table"));
    if (card.map === undefined) {
      this.group.add(card.group);
      card.load(this.app);
    }
    card.group.visible = Boolean(card.map) && card.map !== "loading";
    if (card.group.visible) card.update(this.source(kind), this.source(kind).stands, 1);
  }

  /** 蜡烛、油灯没点着时也要知道摆在哪。 */
  stand(kind: RoomLamp, frame: any, at: { x: number; y: number }, size: number, up: number): void {
    if (kind === "desk") return;
    const source = this.source(kind);
    source.side = at.x > 0 ? 1 : -1;
    this.standAt(source, frame, at, size, up);
  }

  /**
   * 灯自己的坐标到屋里。灯是照片，拍的时候镜头在它的一个固定方向上；我们摆的地方看过去角度不一样，
   * 现画的火苗、蜡烛身子会和照片错开，所以越高的地方越往回斜一点，斜到和照片对上。
   */
  private standAt(source: any, frame: any, at: { x: number; y: number }, size: number, up: number): void {
    const m = (source.stands ??= new THREE.Matrix4());
    m.makeTranslation(at.x, at.y, up).scale(_a.set(source.side * size, size, size)).premultiply(frame);
    const eye = _v.copy(this.app.cameraBase).applyMatrix4(_m.copy(m).invert());
    const taken = TAKEN_FROM as any;
    _m.identity();
    _m.elements[8] = eye.x / eye.z - taken.x / taken.z;
    _m.elements[9] = eye.y / eye.z - taken.y / taken.z;
    m.multiply(_m);
  }

  dispose(): void {
    for (const card of Object.values(this.cards)) card.dispose();
    for (const layers of Object.values(this.beams.layers) as any[]) layers?.dispose?.();
    this.beams.target.dispose();
    roomLight.beamOn.value = 0;
  }
}
