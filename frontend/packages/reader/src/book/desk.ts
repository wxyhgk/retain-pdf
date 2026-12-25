// 书桌：书旁边摆着笔筒（几支笔）、橡皮、台灯（2026-12-25 用户：「然后工具放到书桌上，和平时看书一样」「还能自己改变位置」「还有开灯，关灯的按钮」）。
// 东西站在 Folio 的桌面上，和书用同一个坐标（厘米，书沟是 0，y 朝书的上方，z 离开桌面），所以跟着书一起放大、移动。
// 拿起来的那支跟着鼠标走，笔尖正好在鼠标那一点；放回去就飞回原处。摆的位置、灯开没开记在这台电脑上。
// 灯照在书上的光是 Folio 的（booklight.js 的第二盏灯），照在笔筒这些东西上的是 three.js 自己的灯，两边位置、颜色一样。
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { CUP, ERASER, LAMP, PEN_LONG, makeCup, makeEraser, makeLamp, makePen, penShadow, softSpot, type PenKind } from "./desk-things.js";
import { roomUniforms } from "./folio/room.js";
import { DAY, roomLight } from "./folio/roomlight.js";

export type DeskThing = "cup" | "eraser" | "lamp";
/** 笔筒里的一支；每种颜色的钢笔各是一支。 */
export type DeskPen = "pencil" | "danger" | "accent" | "ok" | "highlighter";
export type DeskHeld = DeskPen | "eraser" | null;
/** 一样东西现在占着屏幕上哪一块（中心、宽高、转了多少）。 */
export type DeskSpot = { key: string; x: number; y: number; w: number; h: number; turn: number };

const PENS: readonly { key: DeskPen; kind: PenKind; at: [number, number, number]; lean: [number, number] }[] = [
  // 摆在右边时远处的东西会往外歪，所以整把往书这边偏一点。
  { key: "pencil", kind: "pencil", at: [-0.5, 0.9, 0.6], lean: [-0.31, 0.12] },
  { key: "danger", kind: "pen", at: [-0.6, -0.7, 1.6], lean: [-0.27, 0.06] },
  { key: "accent", kind: "pen", at: [0.0, 1.3, 1.2], lean: [-0.2, 0.2] },
  { key: "ok", kind: "pen", at: [1.0, -0.9, 0.8], lean: [-0.1, 0.02] },
  { key: "highlighter", kind: "highlighter", at: [1.0, 1.0, 3.2], lean: [-0.13, 0.13] },
];

const STORE = "retainpdf.reader.desk.v1";
/** 笔筒往书的上方倾一点：几乎是从正上方看的，不倾就只剩一个圆。 */
const CUP_TILT = -0.2;
/** 橡皮随手一放，歪着。 */
const ERASER_TURN = -1.2;
/** 灯光的颜色（2700K 上下），和它离桌面多高。 */
const LAMP_COLOR = new THREE.Color(1, 0.74, 0.48);
const LAMP_HIGH = 31;
const LAMP_POWER = 2500;

type Layout = "sides" | "ends";
/** 从书边算：在左边还是右边、离书边多远、多高（书高的一半是 1）。 */
type Spot = { side: 1 | -1; out: number; up: number };
type Saved = { lit?: boolean } & { [key in Layout]?: { [key in DeskThing]?: Spot } };
type Hand = { b: number; raise: number; hover: number };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
/** 大约朝着眼睛。 */
const FACING = new THREE.Vector3(0, -0.37, 0.93);

function load(): Saved {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(STORE) ?? "null") ?? {};
  } catch {
    return {};
  }
}

/** z 轴顺着 axis、y 轴尽量朝着 face。 */
function along(axis: any, face: any, out: any): any {
  const z = _a.copy(axis).normalize();
  const y = _b.copy(face).addScaledVector(z, -face.dot(z)).normalize();
  return out.setFromRotationMatrix(_m.makeBasis(_c.crossVectors(y, z), y, z));
}

export class Desk {
  private group = new THREE.Group();
  private things: Record<DeskThing, any>;
  private pens: { key: DeskPen; mesh: any; home: { pos: any; quat: any }; long: number; hand: Hand }[];
  private eraserHand: Hand = { b: 0, raise: 0, hover: 0 };
  private lights: { key: any; sky: any; lamp: any };
  private ground: any;
  private underPen: any;
  private halo: any;
  private spot = softSpot();
  private streak = penShadow();
  private saved = load();
  private layout: Layout | null = null;
  private size = 1;
  private pointer: [number, number] | null = null;
  private held: DeskHeld = null;
  private hovered: string | null = null;
  private dark = false;
  private level: number;
  private press = 0;
  private stale = true;
  /** 给 Folio 的那盏灯（booklight.js 认的样子）。 */
  private light: any = { id: "desk", size: 5, placed: true, pos: new THREE.Vector3(), cone: { dir: new THREE.Vector3(), table: [0.55, 0.82] } };

  constructor(private stage: any) {
    const { renderer } = stage.app;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    renderer.shadowMap.autoUpdate = false;
    const maker = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    // 只有这里的东西认环境反光，书的材质是 Folio 自己算的。
    stage.app.scene.environment = maker.fromScene(room, 0.04).texture;
    room.dispose();
    maker.dispose();

    this.level = this.saved.lit ? 1 : 0;
    const cup = new THREE.Group();
    const tilted = new THREE.Group();
    tilted.rotation.x = CUP_TILT;
    tilted.add(makeCup());
    cup.add(tilted);
    this.things = { cup, eraser: new THREE.Group(), lamp: makeLamp() };
    this.things.eraser.add(makeEraser());
    this.things.eraser.children[0].rotation.z = ERASER_TURN;
    for (const thing of Object.values(this.things)) this.group.add(thing);

    this.pens = PENS.map(({ key, kind, at, lean }) => {
      const mesh = makePen(kind, "#23252b");
      const long = PEN_LONG[kind];
      const up = new THREE.Vector3(lean[0], lean[1], 1).normalize();
      const pos = new THREE.Vector3(...at).addScaledVector(up, long);
      // 笔尖朝上插着
      const quat = along(up.clone().negate(), FACING, new THREE.Quaternion());
      const turn = tilted.quaternion.clone().setFromEuler(new THREE.Euler(CUP_TILT, 0, 0));
      this.group.add(mesh);
      return { key, mesh, long, home: { pos: pos.applyQuaternion(turn), quat: quat.premultiply(turn) }, hand: { b: 0, raise: 0, hover: 0 } };
    });

    const key = new THREE.DirectionalLight("#fffaf2", 2.3);
    const sky = new THREE.HemisphereLight("#f4f6fa", "#cfc8bd", 1.1);
    const lamp = new THREE.SpotLight(LAMP_COLOR, 0, 0, 1.25, 0.6, 2);
    sky.position.set(0, 0, 1);
    for (const light of [key, lamp]) {
      light.castShadow = true;
      light.shadow.mapSize.set(2048, 2048);
      light.shadow.blurSamples = 16;
      light.shadow.bias = -0.0005;
      this.group.add(light, light.target);
    }
    key.shadow.radius = 9;
    lamp.shadow.radius = 7;
    this.group.add(sky);
    this.lights = { key, sky, lamp };

    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.ShadowMaterial({ opacity: 0.26 }));
    this.ground.receiveShadow = true;
    this.ground.renderOrder = -1;
    this.group.add(this.ground);
    this.underPen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.streak, color: "#000", transparent: true, depthWrite: false, opacity: 0 }));
    this.underPen.geometry.translate(0.46, 0, 0);
    this.underPen.renderOrder = 6;
    this.group.add(this.underPen);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.spot, color: LAMP_COLOR, transparent: true, depthWrite: false, depthTest: false, opacity: 0, blending: THREE.AdditiveBlending }));
    this.halo.renderOrder = 8;
    this.group.add(this.halo);
    this.group.traverse((mesh: any) => {
      if (mesh.isMesh && mesh !== this.ground && mesh !== this.underPen) mesh.castShadow = true;
    });
    // 玻璃罩自己发光，不挡自己的光。
    this.things.lamp.userData.glass.shadowSide = THREE.FrontSide;
    stage.model.group.add(this.group);
    this.group.position.z = -stage.d.bt;
  }

  /** 看得见、够得着：笔就在桌上拿，底栏不用再摆一排。 */
  get on(): boolean {
    return this.layout !== null && this.stage.zoomTarget < 1.12;
  }

  get lit(): boolean {
    return Boolean(this.saved.lit);
  }

  // ------------------------------------------------------------------ 摆在哪
  /** 屏幕变了：看书的两边（或者上下）还有没有地方，有就摆上。 */
  arrange(): void {
    const { stage } = this;
    const { width: W, height: H } = stage.app;
    const { room } = stage.app;
    // 两边留一条给东西；留了书会小太多就不留。
    room.side = 12;
    const full = stage.readFit();
    let box = stage.projectBook(full);
    let fit = full;
    if (!stage.solo && Math.min(box.left, W - box.right) < 92) {
      room.side = 92;
      const narrower = stage.readFit();
      if (narrower.dist / narrower.scale > (full.dist / full.scale) * 1.1) room.side = 12;
      else {
        fit = narrower;
        box = stage.projectBook(fit);
      }
    }
    const cm = (fit.scale * H) / (2 * Math.tan((stage.app.camera.fov * Math.PI) / 360) * fit.dist);
    const beside = Math.min(box.left, W - box.right);
    const above = box.top - room.top;
    this.layout = stage.solo ? null : beside >= 84 ? "sides" : above / cm >= 6.5 ? "ends" : null;
    this.group.visible = this.layout !== null;
    if (!this.layout) {
      // 桌上摆不下（平板、手机）：灯在屏幕外面，从底栏开（BookTray）。
      this.things.lamp.position.set(-stage.halfWidth - 3, stage.d.Hc * 0.2, 0);
      this.aimLights();
      return;
    }
    this.size = this.layout === "sides" ? clamp((beside * 1.42) / cm / (2 * CUP.radius + 0.6), 0.6, 0.78) : clamp(above / cm / 12, 0.55, 0.8);
    for (const thing of Object.values(this.things)) thing.scale.setScalar(this.size);
    for (const thing of ["cup", "eraser", "lamp"] as const) {
      const { side, out, up } = this.saved[this.layout]?.[thing] ?? this.usual(thing);
      this.put(thing, side * (stage.halfWidth + out), (up * stage.d.Hc) / 2);
    }
    this.aimLights();
    this.touch();
  }

  private usual(thing: DeskThing): Spot {
    const k = this.size;
    const { halfWidth: w } = this.stage;
    const h = this.stage.d.Hc / 2;
    if (this.layout === "sides") {
      if (thing === "cup") return { side: 1, out: CUP.radius * k + 0.35, up: 0.36 };
      if (thing === "eraser") return { side: 1, out: 1.7 * k + 0.2, up: -0.6 };
      return { side: -1, out: LAMP.foot * k + 0.7, up: 0.3 };
    }
    if (thing === "cup") return { side: 1, out: -w * 0.24, up: 1 + (CUP.radius * k + 0.8) / h };
    if (thing === "eraser") return { side: 1, out: -w * 0.72, up: 1 + (2 * k + 0.9) / h };
    return { side: -1, out: -w * 0.22, up: 1 + (LAMP.foot * k + 0.8) / h };
  }

  private put(thing: DeskThing, x: number, y: number): void {
    const { stage } = this;
    const r = (thing === "cup" ? CUP.radius : thing === "lamp" ? LAMP.foot : ERASER.long * 0.36) * this.size;
    const w = stage.halfWidth + r + 0.1;
    const h = stage.d.Hc / 2 + r + 0.1;
    const onBook = (px: number, py: number) => Math.abs(px) < w - 0.4 && Math.abs(py) < h - 0.4;
    // 不压在书上：滑到有地方的那条边外面（东西摆在两边就往两边让，摆在上下就往上下让）。
    if (onBook(x, y)) {
      if (this.layout === "sides") x = x < 0 ? -w : w;
      else y = y < 0 ? -h : h;
    }
    // 不出屏幕，也不钻到两条栏底下。书近的那头宽，下面两角外头地方窄，放不下就沿着书边往上挪。
    const { width: W, height: H, room } = stage.app;
    for (let i = 0; i < 40; i++) {
      const at = this.screenOf(x, y, 0);
      const pad = r * this.pxPerCm(x, y) * 0.9;
      const back = this.tableAt(clamp(at[0], pad, W - pad), clamp(at[1], Math.max(room.top * 0.6 + pad, at[1] - this.topOf(thing, x, y) + 6), H - Math.min(room.bottom, 64) - pad * 0.7));
      if (!back) break;
      if (!onBook(back.x, back.y) || this.layout !== "sides") {
        ({ x, y } = back);
        break;
      }
      y = back.y + 0.6;
    }
    this.things[thing].position.set(x, y, 0);
    // 灯摆到哪边，灯头都朝着书。
    if (thing === "lamp") this.things.lamp.scale.x = x > 0 ? -this.size : this.size;
  }

  /** 摆在那儿的话，最高的地方（笔尖、灯罩）在屏幕多高。 */
  private topOf(thing: DeskThing, x: number, y: number): number {
    const k = this.size;
    if (thing === "eraser") return this.screenOf(x, y, 0)[1];
    if (thing === "lamp") return this.screenOf(x, y + (LAMP.head.y + LAMP.shade) * k, (LAMP.head.z + 1) * k)[1];
    return Math.min(...this.pens.map(({ home }) => this.screenOf(x, y + home.pos.y * k, home.pos.z * k)[1]));
  }

  /** 灯罩在底座的哪一侧（朝着书）。 */
  private get headX(): number {
    return this.things.lamp.position.x > 0 ? -LAMP.head.x : LAMP.head.x;
  }

  /** 按着拖：东西跟着走。grab 是按下那一下离它脚下多远。 */
  drag(thing: DeskThing, x: number, y: number): void {
    const at = this.tableAt(x, y);
    if (!at) return;
    this.put(thing, at.x, at.y);
    if (thing === "lamp") this.aimLights();
    this.touch();
  }

  /** 东西的脚下现在在屏幕哪一点。 */
  footOf(thing: DeskThing): [number, number] {
    const { x, y } = this.things[thing].position;
    return this.screenOf(x, y, 0);
  }

  /** 松手：记住。 */
  settle(): void {
    if (!this.layout) return;
    const { halfWidth } = this.stage;
    const spots: { [key in DeskThing]?: Spot } = {};
    for (const thing of ["cup", "eraser", "lamp"] as const) {
      const { x, y } = this.things[thing].position;
      spots[thing] = { side: x < 0 ? -1 : 1, out: +(Math.abs(x) - halfWidth).toFixed(3), up: +((2 * y) / this.stage.d.Hc).toFixed(4) };
    }
    this.saved = { ...this.saved, [this.layout]: spots };
    this.save();
  }

  private save(): void {
    try {
      globalThis.localStorage?.setItem(STORE, JSON.stringify(this.saved));
    } catch {
      // 存不下就只在这次打开里有效。
    }
  }

  // ------------------------------------------------------------------ 拿着什么、指着哪里
  hold(held: DeskHeld): void {
    if (held === this.held) return;
    this.held = held;
    this.touch();
  }

  /** 鼠标在画布的哪一点（手指离开、不在书桌上是 null）。 */
  point(at: [number, number] | null): void {
    this.pointer = at;
    if (this.held) this.touch(false);
  }

  hover(key: string | null): void {
    if (key === this.hovered) return;
    this.hovered = key;
    this.touch();
  }

  /** 手里的东西正跟着鼠标画出来：光标不用再画一个。 */
  get follows(): boolean {
    return Boolean(this.on && this.held && this.pointer);
  }

  toggleLamp(): void {
    this.saved = { ...this.saved, lit: !this.saved.lit };
    this.press = 1;
    this.save();
    this.touch();
  }

  /** 笔的颜色跟皮肤走；dark：深色皮肤（关了灯屋里更暗）。 */
  dress(colors: Record<string, [number, number, number]>, dark: boolean): void {
    for (const { key, mesh } of this.pens) {
      const rgb = colors[key];
      if (rgb && mesh.userData.tint) mesh.userData.tint.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
    }
    this.dark = dark;
    this.touch();
  }

  private touch(shadows = true): void {
    if (shadows) this.stale = true;
    this.stage.invalidate();
  }

  // ------------------------------------------------------------------ 每一帧
  update(dt: number): boolean {
    const { still } = this.stage.options;
    const follow = this.on && this.pointer;
    let busy = false;
    const ease = (now: number, goal: number, speed: number) => {
      if (Math.abs(goal - now) < 0.002 || still) return goal;
      busy = true;
      return now + (goal - now) * (1 - Math.exp(-dt * speed));
    };
    const move = (hand: Hand, key: string) => {
      const mine = this.held === key;
      const rate = still ? 1e3 : 1 / 0.26;
      const goal = mine && follow ? 1 : 0;
      if (hand.b !== goal) {
        hand.b = clamp(hand.b + Math.sign(goal - hand.b) * dt * rate, 0, 1);
        busy = true;
      }
      hand.raise = ease(hand.raise, mine && !follow ? 1 : 0, 12);
      hand.hover = ease(hand.hover, this.hovered === key && !this.held ? 1 : 0, 16);
    };
    for (const pen of this.pens) move(pen.hand, pen.key);
    move(this.eraserHand, "eraser");
    // 灯丝：亮得快，灭得慢一点。
    this.level = ease(this.level, this.lit ? 1 : 0, this.lit ? 9 : 6);
    this.press = ease(this.press, 0, 9);
    this.pose();
    if (busy) this.stale = true;
    return busy;
  }

  private pose(): void {
    const tip = this.pointer && this.tipAt(this.pointer);
    const k = this.size;
    const cup = this.things.cup.position;
    let shade = 0;
    for (const { mesh, home, hand } of this.pens) {
      const t = smooth(hand.b);
      const out = _a.set(0, 0, -1).applyQuaternion(home.quat).multiplyScalar(2.6 * hand.raise + 0.7 * hand.hover);
      mesh.position.copy(home.pos).add(out).multiplyScalar(k).add(cup);
      mesh.quaternion.copy(home.quat);
      let scale = k;
      if (t > 0 && tip) {
        mesh.position.lerp(tip, t);
        mesh.position.z += Math.sin(Math.PI * t) * 3 * (hand.b < 1 ? 1 : 0);
        mesh.quaternion.slerp(along(HELD, FACING, _q), t);
        scale *= 1 - 0.16 * t;
        shade = Math.max(shade, t);
      }
      mesh.scale.setScalar(scale);
      this.castOf(mesh, t < 0.5);
    }
    const eraser = this.things.eraser.children[0];
    const hand = this.eraserHand;
    const t = smooth(hand.b);
    eraser.position.set(0, 0, 0.5 * hand.hover + 1.2 * hand.raise);
    eraser.quaternion.setFromAxisAngle(_b.set(0, 0, 1), ERASER_TURN);
    if (t > 0 && tip) {
      // 橡皮拿在手里：一个角朝下抵着鼠标那一点。
      const target = _c.copy(tip).sub(this.things.eraser.position).divideScalar(k).addScaledVector(HELD_ERASER, ERASER.long * 0.46);
      eraser.position.lerp(target, t);
      eraser.quaternion.slerp(HELD_ERASER_TURN, t);
      shade = Math.max(shade, t);
    }
    this.castOf(eraser, t < 0.5);
    this.shadeUnder(tip, shade);
    const { knob } = this.things.lamp.userData;
    knob.position.z = LAMP.knob.z - 0.2 * this.press - (this.lit ? 0.08 : 0);
  }

  private castOf(mesh: any, casts: boolean): void {
    if (mesh.userData.casts === casts) return;
    mesh.userData.casts = casts;
    mesh.traverse((part: any) => { if (part.isMesh) part.castShadow = casts; });
    this.stale = true;
  }

  /** 笔在纸上的影子：从笔尖起，背着光斜出去。 */
  private shadeUnder(tip: any, amount: number): void {
    const { underPen } = this;
    underPen.visible = Boolean(tip && amount > 0.01);
    if (!underPen.visible) return;
    const lamp = this.lights.lamp.position;
    const day = [0.83, -0.58];
    const night = [(tip.x - lamp.x) / lamp.z, (tip.y - lamp.y) / lamp.z];
    const l = this.level;
    const x = HELD.x + HELD.z * (day[0] * (1 - l) + night[0] * l);
    const y = HELD.y + HELD.z * (day[1] * (1 - l) + night[1] * l);
    const long = 6.5 * this.size * Math.hypot(x, y);
    underPen.position.set(tip.x, tip.y, tip.z - 0.12);
    underPen.rotation.z = Math.atan2(y, x);
    underPen.scale.set(long, (this.held === "eraser" ? 4 : 2.2) * this.size, 1);
    underPen.material.opacity = 0.5 * amount;
  }

  // ------------------------------------------------------------------ 光
  private aimLights(): void {
    const { stage } = this;
    const { x, y } = this.things.lamp.position;
    const w = stage.halfWidth;
    const h = stage.d.Hc / 2;
    const { key, lamp } = this.lights;
    // 灯摆在左上角，光也从那边来；真按灯罩那点高度算，远的那一页就看不清了，所以抬高、往书中间让一些。
    lamp.position.set((x + this.headX * this.size) * 0.62, clamp(y + LAMP.head.y * this.size, -h * 1.5, h * 1.5) * 0.8, LAMP_HIGH);
    lamp.target.position.set(-lamp.position.x * 0.12, 0, 0);
    key.position.set(-36, 25.2, 43.2);
    const { camera } = key.shadow;
    const reach = Math.max(w, h) + 14;
    Object.assign(camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 140 });
    camera.updateProjectionMatrix();
  }

  /** 画之前：屋里的天光还剩多少、灯多亮，交给书（booklight.js）和桌上的东西。 */
  shine(): void {
    const { stage, light, lights, level } = this;
    const { app } = stage;
    const on = level;
    // 开了灯屋里就暗下来；深色皮肤里是夜里。
    const day = 1 - on * (this.dark ? 0.93 : 0.7);
    roomLight.dome.value.set(DAY.dome[0] * day, DAY.dome[1] * day, DAY.dome[2] * (day + 0.03 * on));
    roomLight.key.value.set(DAY.key[0], DAY.key[1], DAY.key[2]).multiplyScalar(Math.max(0, day - 0.08 * on));
    const frame = stage.lightFrame.matrix;
    const s = _a.setFromMatrixScale(frame).x;
    app.lighting.slots[1] = light;
    const { lamp } = lights;
    const up = this.group.position.z;
    light.pos.copy(lamp.position).setZ(lamp.position.z + up).applyMatrix4(frame);
    light.size = 5 * s;
    light.cone.dir.copy(lamp.target.position).sub(lamp.position).normalize().transformDirection(frame);
    const power = LAMP_POWER * on * on * s * s;
    roomLight.flameC.value[1].set(LAMP_COLOR.r, LAMP_COLOR.g, LAMP_COLOR.b).multiplyScalar(power);
    roomUniforms.roomGlow.value.copy(roomLight.flameC.value[1]).multiplyScalar(1 / 3000);

    lights.key.intensity = 2.3 * day;
    lights.sky.intensity = 1.1 * day + 0.12 * on;
    app.scene.environmentIntensity = 0.55 * day + 0.1 * on;
    lamp.intensity = 3.4 * LAMP_HIGH * LAMP_HIGH * s * s * on * on;
    lights.key.shadow.intensity = 1 - on;
    lamp.shadow.intensity = on;
    // 深色皮肤的桌面太黑，灯照上去也得看得出一圈亮。
    stage.model.mats.table.uniforms.black.value = this.dark ? 0.6 * on : 0;
    this.ground.material.opacity = 0.26 + (this.dark ? 0.3 : 0.16) * on;
    const { glass } = this.things.lamp.userData;
    glass.emissiveIntensity = 0.72 * on;
    this.halo.position.copy(LAMP.head).setX(this.headX).multiplyScalar(this.size).add(this.things.lamp.position);
    this.halo.scale.setScalar(15 * this.size);
    this.halo.material.opacity = (this.dark ? 0.3 : 0.2) * on;
    this.halo.visible = on > 0.01;
    if (this.stale) {
      this.stale = false;
      app.renderer.shadowMap.needsUpdate = true;
    }
  }

  // ------------------------------------------------------------------ 屏幕 ↔ 桌面
  private screenOf(x: number, y: number, z: number): [number, number] {
    const { app, model } = this.stage;
    model.group.updateWorldMatrix(true, false);
    app.camera.updateMatrixWorld();
    const at = _a.set(x, y, z + this.group.position.z).applyMatrix4(model.group.matrixWorld).project(app.camera);
    return [((at.x + 1) / 2) * app.width, ((1 - at.y) / 2) * app.height];
  }

  private pxPerCm(x: number, y: number): number {
    const p = this.screenOf(x - 0.5, y, 0);
    const q = this.screenOf(x + 0.5, y, 0);
    return q[0] - p[0];
  }

  private tableAt(x: number, y: number): { x: number; y: number } | null {
    const at = this.stage.bookPoint(x, y, this.group.position.z);
    return at ? { x: at.x, y: at.y } : null;
  }

  /** 笔尖：在鼠标那一点的视线上，刚好高过书页。 */
  private tipAt([x, y]: [number, number]): any {
    const z = this.stage.d.tp + 0.25;
    const at = this.stage.bookPoint(x, y, z);
    return at ? new THREE.Vector3(at.x, at.y, z - this.group.position.z) : null;
  }

  /** 每样东西现在占着哪一块：上面盖着看不见的按钮（ReaderBookDesk），点、拖、提示、键盘都走它。 */
  spots(): DeskSpot[] {
    if (!this.on) return [];
    const k = this.size;
    const { cup, eraser, lamp } = this.things;
    const cm = this.pxPerCm(cup.position.x, cup.position.y);
    const spots: DeskSpot[] = [];
    const at = (thing: any, x: number, y: number, z: number) => this.screenOf(thing.position.x + x * k, thing.position.y + y * k, z * k);
    const block = (key: string, [x, y]: [number, number], w: number, h: number) => spots.push({ key, x, y, w: w * k * cm, h: h * k * cm, turn: 0 });
    const lean = Math.sin(-CUP_TILT);
    const foot = at(cup, 0, 0, 0);
    const mouth = at(cup, 0, CUP.high * lean, CUP.high * 0.98);
    spots.push({ key: "cup", x: (foot[0] + mouth[0]) / 2, y: (foot[1] + mouth[1]) / 2, w: 2.2 * CUP.radius * k * cm, h: Math.abs(foot[1] - mouth[1]) + 2 * CUP.radius * k * cm, turn: 0 });
    for (const { key, home, long } of this.pens) {
      const down = _b.set(0, 0, 1).applyQuaternion(home.quat).multiplyScalar(long - 7);
      const from = at(cup, home.pos.x, home.pos.y, home.pos.z);
      const to = at(cup, home.pos.x + down.x, home.pos.y + down.y, home.pos.z + down.z);
      const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
      spots.push({ key, x: (from[0] + to[0]) / 2, y: (from[1] + to[1]) / 2, w: Math.max(22, 1.7 * k * cm), h: Math.hypot(dx, dy) + 8, turn: Math.atan2(dy, dx) - Math.PI / 2 });
    }
    block("eraser", at(eraser, 0, 0, 0.6), ERASER.long * 0.85, ERASER.long * 1.1);
    block("lamp", at(lamp, 0, 0, 0.5), 2 * LAMP.foot + 0.4, 2 * LAMP.foot + 0.4);
    block("shade", at(lamp, this.headX, LAMP.head.y, LAMP.head.z + 1), 2 * LAMP.shade + 0.3, 2 * LAMP.shade + 0.3);
    return spots;
  }

  /** 屏幕上这一点指着哪支笔：插在一起的几支互相叠着，按离笔身中线最近的算；都不挨着就是笔筒。 */
  penAt(x: number, y: number): DeskPen | "cup" {
    const cup = this.things.cup.position;
    let best: DeskPen | "cup" = "cup";
    let near = 1;
    for (const { key, home, long, hand } of this.pens) {
      // 拿走了的不算，它的位置空着。
      if (hand.b > 0.5) continue;
      const down = _b.set(0, 0, 1).applyQuaternion(home.quat).multiplyScalar(long - 7);
      const at = (t: number) => this.screenOf(cup.x + (home.pos.x + down.x * t) * this.size, cup.y + (home.pos.y + down.y * t) * this.size, (home.pos.z + down.z * t) * this.size);
      const [ax, ay] = at(0);
      const [bx, by] = at(1);
      const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1);
      const away = Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) / (key === "highlighter" ? 20 : 16);
      if (away < near) [near, best] = [away, key];
    }
    return best;
  }

  dispose(): void {
    this.stage.app.scene.environment?.dispose();
    this.group.traverse((part: any) => {
      for (const material of [part.material].flat()) {
        material?.map?.dispose();
        material?.emissiveMap?.dispose();
        material?.dispose?.();
      }
      part.shadow?.dispose?.();
    });
  }
}

/** 手里的笔往哪边斜：笔尖在左下，笔身朝右上，不挡着接下来要看的字。 */
const HELD = new THREE.Vector3(0.5, 0.12, 0.86).normalize();
/** 橡皮拿得平一些，看得见上面那一面。 */
const HELD_ERASER = new THREE.Vector3(0.8, 0.42, 0.42).normalize();
const HELD_ERASER_TURN = (() => {
  const x = HELD_ERASER;
  const z = FACING.clone().addScaledVector(x, -FACING.dot(x)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new THREE.Vector3().crossVectors(z, x), z));
})();
