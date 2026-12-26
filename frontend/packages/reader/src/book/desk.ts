// 书桌：书旁边摆着笔筒（几支笔）、橡皮、一叠便签、台灯（2026-12-25 用户：「然后工具放到书桌上，和平时看书一样」「还能自己改变位置」「还有开灯，关灯的按钮」）。
// 坐标和书一样（厘米，书沟是 0，y 朝书的上方，z 离开桌面），但另有一台不动的相机，画在书的上面一层：放大、移动的是书，书桌不动
// （用户：「放大移动书籍旁边的工具怎么办」）。书铺到东西底下了，东西往屏幕边上让一半，指到它再出来。
// 拿起来的那支跟着鼠标走，笔尖正好在鼠标那一点；放回去就飞回原处。摆的位置、灯开没开记在这台电脑上。
// 灯照在书上的光是 Folio 的（booklight.js 的第二盏灯），照在笔筒这些东西上的是 three.js 自己的灯，两边位置、颜色一样。
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { NOTE } from "./book-notes.js";
import { CUP, ERASER, LAMP, PAD, PEN_LONG, makeCup, makeEraser, makeLamp, makePad, makePen, makeSheet, penShadow, softSpot, type PenKind } from "./desk-things.js";
import { CANDLE } from "./folio/lights.js";
import { DAY, roomLight } from "./folio/roomlight.js";
import { RoomLights } from "./room-lights.js";
import { normalizeRoomLamp, normalizeRoomWindow, type RoomLamp, type RoomWindow } from "../shared/state/reader-book-light.js";

export type DeskThing = "cup" | "eraser" | "lamp" | "pad";
/** 笔筒里的一支；每种颜色的钢笔各是一支。 */
export type DeskPen = "pencil" | "danger" | "accent" | "ok" | "highlighter";
export type DeskHeld = DeskPen | "eraser" | "pad" | null;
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
/** 书两边至少留这么宽（像素）才摆得下。 */
const SIDE_ROOM = 66;
/** 拿在手里的比插着的小：真有那么大会挡住字。 */
const IN_HAND = 0.62;
/** 橡皮随手一放，歪着。 */
const ERASER_TURN = -1.2;
/** 灯光的颜色（2700K 上下），和它离桌面多高。 */
const LAMP_COLOR = new THREE.Color(1, 0.74, 0.48);
const LAMP_HIGH = 31;
const LAMP_POWER = 2500;
/** 蜡烛、油灯画多大（和台灯的底座差不多宽），多高（没缩小时，厘米）。 */
const FLAME_SIZE = 0.52;
const FLAME_TALL = { oil: 15, candle: CANDLE.socket + CANDLE.full + 3 };

const THINGS = ["cup", "eraser", "lamp", "pad"] as const;
/** 各有多大（半宽，厘米）：foot 是不能压着书的那一圈，box 是和别的东西叠没叠，near 是指没指着，aside 是往边上让的时候往里留多少。 */
const BULK: Record<DeskThing, { foot: number; box: number; near: number; aside: number }> = {
  cup: { foot: CUP.radius, box: CUP.radius, near: CUP.radius, aside: -0.5 * CUP.radius },
  eraser: { foot: ERASER.long * 0.36, box: ERASER.long * 0.46, near: ERASER.long * 0.5, aside: -0.3 },
  lamp: { foot: LAMP.foot, box: LAMP.foot, near: LAMP.foot, aside: LAMP.foot },
  pad: { foot: PAD.wide * 0.52, box: PAD.wide * 0.54, near: PAD.wide * 0.54, aside: -0.2 * PAD.wide },
};
/** 便签随手一放，歪一点。 */
const PAD_TURN = 0.09;

/** 手里拿着的东西单独画一遍时用的那一层；灯两层都照。 */
const HELD_LAYER = 1;

type Layout = "sides" | "ends";
/** 从书边算：在左边还是右边、离书边多远、多高（书高的一半是 1）。 */
type Spot = { side: 1 | -1; out: number; up: number };
type Saved = { lit?: boolean; lamp?: RoomLamp; window?: RoomWindow } & { [key in Layout]?: { [key in DeskThing]?: Spot } };
type XY = { x: number; y: number };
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
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera();
  /** 书没放大时的位置（stage.lightFrame），东西都按它摆。 */
  private frame = new THREE.Group();
  private group = new THREE.Group();
  private raycaster = new THREE.Raycaster();
  /** 东西摆在哪；画出来的还要加上往边上让的那一段。 */
  private at: Record<DeskThing, XY> = { cup: { x: 0, y: 0 }, eraser: { x: 0, y: 0 }, lamp: { x: 0, y: 0 }, pad: { x: 0, y: 0 } };
  private tuck: Record<DeskThing, number> = { cup: 0, eraser: 0, lamp: 0, pad: 0 };
  private things: Record<DeskThing, any>;
  private pens: { key: DeskPen; mesh: any; home: { pos: any; quat: any }; long: number; hand: Hand }[];
  private eraserHand: Hand = { b: 0, raise: 0, hover: 0 };
  /** 从那叠便签上揭起来的一张，和它在书页上的影子。 */
  private sheet = makeSheet();
  private sheetShade: any;
  private sheetHand: Hand = { b: 0, raise: 0, hover: 0 };
  private lights: { key: any; sky: any; lamp: any; far: any };
  /** 窗光、炉火、蜡烛、油灯。 */
  private room: RoomLights;
  /** 火苗、雨、树影自己在动：一秒要画几次。 */
  fps = 0;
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
    this.scene.environment = maker.fromScene(room, 0.04).texture;
    room.dispose();
    maker.dispose();

    this.room = new RoomLights(stage.app, Boolean(stage.options.still));
    stage.app.lighting = this.room;
    this.scene.add(this.room.group);
    this.level = this.saved.lit && this.lamp === "desk" ? 1 : 0;
    const cup = new THREE.Group();
    const tilted = new THREE.Group();
    tilted.rotation.x = CUP_TILT;
    tilted.add(makeCup());
    cup.add(tilted);
    this.things = { cup, eraser: new THREE.Group(), lamp: makeLamp(), pad: new THREE.Group() };
    this.things.pad.add(makePad());
    this.things.pad.children[0].rotation.z = PAD_TURN;
    this.things.pad.visible = false;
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
    // 窗、炉火照在桌上的东西上：只添颜色和明暗，影子还是天光的那一份。
    const far = new THREE.DirectionalLight("#fff", 0);
    this.group.add(far, far.target);
    this.lights = { key, sky, lamp, far };

    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.ShadowMaterial({ opacity: 0.26 }));
    this.ground.receiveShadow = true;
    this.ground.renderOrder = -1;
    this.group.add(this.ground);
    this.underPen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.streak, color: "#000", transparent: true, depthWrite: false, opacity: 0 }));
    this.underPen.geometry.translate(0.46, 0, 0);
    this.underPen.renderOrder = 6;
    this.group.add(this.underPen);
    this.sheetShade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.spot, color: "#000", transparent: true, depthWrite: false, opacity: 0 }));
    this.sheetShade.renderOrder = 6;
    this.group.add(this.sheet, this.sheetShade);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.spot, color: LAMP_COLOR, transparent: true, depthWrite: false, depthTest: false, opacity: 0, blending: THREE.AdditiveBlending }));
    this.halo.renderOrder = 8;
    this.group.add(this.halo);
    this.group.traverse((mesh: any) => {
      if (mesh.isLight) mesh.layers.enable(HELD_LAYER);
      if (mesh.isMesh && mesh !== this.ground && mesh !== this.underPen && mesh !== this.sheet && mesh !== this.sheetShade) mesh.castShadow = true;
    });
    // 灯罩、灯杆伸得高，影子会甩到书页上挡字，只留底座的。
    this.things.lamp.traverse((mesh: any) => { mesh.castShadow = Boolean(mesh.userData.base); });
    // 书没放大时，桌上的影子也不画到书上来（书有自己的厚度，影子该落在书后面）。
    renderer.localClippingEnabled = true;
    this.ground.material.clipIntersection = true;
    this.frame.matrixAutoUpdate = false;
    this.frame.add(this.group);
    this.scene.add(this.frame);
    this.group.position.z = -stage.d.bt;
  }

  /** 桌上摆得下：笔就在桌上拿，底栏不用再摆一排。 */
  get on(): boolean {
    return this.layout !== null;
  }

  get lit(): boolean {
    return Boolean(this.saved.lit);
  }

  get lamp(): RoomLamp {
    return normalizeRoomLamp(this.saved.lamp);
  }

  get window(): RoomWindow {
    return normalizeRoomWindow(this.saved.window);
  }

  // ------------------------------------------------------------------ 摆在哪
  /** 屏幕变了：看书的两边（或者上下）还有没有地方，有就摆上。 */
  arrange(): void {
    const { stage } = this;
    this.sync();
    const { width: W, height: H } = stage.app;
    const { room } = stage.app;
    // 两边留一条给东西；留了书会小太多就不留。
    room.side = 12;
    const full = stage.readFit();
    let box = stage.projectBook(full);
    let fit = full;
    if (!stage.solo && Math.min(box.left, W - box.right) < SIDE_ROOM) {
      room.side = SIDE_ROOM;
      const narrower = stage.readFit();
      if (narrower.dist / narrower.scale > (full.dist / full.scale) * 1.1) room.side = 12;
      else {
        fit = narrower;
        box = stage.projectBook(fit);
      }
    }
    stage.placeLightFrame();
    this.sync();
    const cm = (fit.scale * H) / (2 * Math.tan((stage.app.camera.fov * Math.PI) / 360) * fit.dist);
    const beside = Math.min(box.left, W - box.right);
    const above = box.top - room.top;
    this.layout = stage.solo ? null : beside >= SIDE_ROOM - 8 ? "sides" : above / cm >= 6.5 ? "ends" : null;
    this.group.visible = this.layout !== null;
    if (!this.layout) {
      // 桌上摆不下（平板、手机）：灯在屏幕外面，从底栏开（BookTray）。
      this.at.lamp = { x: -stage.span - 3, y: stage.d.Hc * 0.2 };
      this.aimLights();
      return;
    }
    this.size = this.layout === "sides" ? clamp((beside * 1.3) / cm / (2 * CUP.radius + 0.6), 0.44, 0.56) : clamp(above / cm / 14, 0.42, 0.56);
    for (const thing of Object.values(this.things)) thing.scale.setScalar(this.size);
    for (const thing of THINGS) {
      const { side, out, up } = this.saved[this.layout]?.[thing] ?? this.usual(thing);
      this.put(thing, side * (stage.span + out), (up * stage.d.Hc) / 2);
    }
    this.clearPad();
    this.aimLights();
    this.touch();
  }

  /** 有地方存便签才摆那一叠。 */
  lay(pad: boolean): void {
    if (this.things.pad.visible === pad) return;
    this.things.pad.visible = pad;
    this.clearPad();
    this.touch();
  }

  /** 便签是后来添的：以前挪过别的东西的，它平常的地方可能已经占了，让开。 */
  private clearPad(): void {
    if (this.layout && this.things.pad.visible && !this.saved[this.layout]?.pad) this.clear("pad");
  }

  private usual(thing: DeskThing): Spot {
    const k = this.size;
    const { span: w } = this.stage;
    const h = this.stage.d.Hc / 2;
    if (this.layout === "sides") {
      if (thing === "cup") return { side: 1, out: CUP.radius * k + 0.35, up: 0.36 };
      if (thing === "eraser") return { side: 1, out: 1.7 * k + 0.2, up: -0.6 };
      if (thing === "pad") return { side: -1, out: BULK.pad.foot * k + 0.15, up: -0.42 };
      // 单页时两边空得多，灯往外让，灯罩不压着书页。
      return { side: -1, out: LAMP.foot * k + (this.stage.single ? LAMP.head.x * k : 0.7), up: 0.3 };
    }
    if (thing === "cup") return { side: 1, out: -w * 0.24, up: 1 + (CUP.radius * k + 0.8) / h };
    if (thing === "eraser") return { side: 1, out: -w * 0.72, up: 1 + (2 * k + 0.9) / h };
    if (thing === "pad") return { side: -1, out: -w * 0.62, up: 1 + (BULK.pad.foot * k + 0.8) / h };
    return { side: -1, out: -w * 0.22, up: 1 + (LAMP.foot * k + 0.8) / h };
  }

  private put(thing: DeskThing, x: number, y: number): void {
    const { stage } = this;
    const r = BULK[thing].foot * this.size;
    const w = stage.span + r + 0.1;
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
    this.at[thing] = { x, y };
    // 灯摆到哪边，灯头都朝着书。
    if (thing === "lamp") this.things.lamp.scale.x = x > 0 ? -this.size : this.size;
  }

  /** 摆在那儿的话，最高的地方（笔尖、灯罩）在屏幕多高。 */
  private topOf(thing: DeskThing, x: number, y: number): number {
    const k = this.size;
    if (thing === "eraser") return this.screenOf(x, y, 0)[1];
    if (thing === "pad") return this.screenOf(x, y + BULK.pad.foot * k, PAD.high * k)[1];
    if (thing === "lamp") return this.screenOf(x, y + (LAMP.head.y + LAMP.shade) * k, (LAMP.head.z + 1) * k)[1];
    return Math.min(...this.pens.map(({ home }) => this.screenOf(x, y + home.pos.y * k, home.pos.z * k)[1]));
  }

  /** 灯罩在底座的哪一侧（朝着书）。 */
  private get headX(): number {
    return this.at.lamp.x > 0 ? -LAMP.head.x : LAMP.head.x;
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
    const { x, y } = this.at[thing];
    return this.screenOf(x, y, 0);
  }

  /** 摆在那儿占着屏幕上哪一块：左、上、右、下。 */
  private boxOf(thing: DeskThing): [number, number, number, number] {
    const { x, y } = this.at[thing];
    const [fx, fy] = this.screenOf(x, y, 0);
    const r = BULK[thing].box * this.size * this.pxPerCm(x, y);
    return [fx - r, thing === "eraser" ? fy - r : this.topOf(thing, x, y), fx + r, fy + r];
  }

  /** 松手：和别的东西叠在一起就往上或往下让开一点（叠着就拿不到底下那样了），再记住。 */
  settle(moved: DeskThing): void {
    if (!this.layout) return;
    this.clear(moved);
    const { span } = this.stage;
    const spots: { [key in DeskThing]?: Spot } = {};
    for (const thing of THINGS) {
      if (thing === "pad" && !this.things.pad.visible) continue;
      const { x, y } = this.at[thing];
      spots[thing] = { side: x < 0 ? -1 : 1, out: +(Math.abs(x) - span).toFixed(3), up: +((2 * y) / this.stage.d.Hc).toFixed(4) };
    }
    this.saved = { ...this.saved, [this.layout]: spots };
    this.save();
  }

  private clear(moved: DeskThing): void {
    const from = this.at[moved];
    const over = () => THINGS.find((thing) => {
      if (thing === moved || !this.things[thing].visible) return false;
      const [a, b] = [this.boxOf(moved), this.boxOf(thing)];
      return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    });
    const first = over();
    if (first) {
      const way = from.y < this.at[first].y ? -1 : 1;
      for (const [dir, step] of [[way, 0.7], [-way, 0.7]]) {
        for (let i = 1; i <= 36 && over(); i++) this.put(moved, from.x, from.y + dir * step * i);
        if (!over()) break;
      }
      if (moved === "lamp") this.aimLights();
      this.touch();
    }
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
    const was = THINGS.map((thing) => this.near(thing)).join();
    this.pointer = at;
    if (this.held || was !== THINGS.map((thing) => this.near(thing)).join()) this.touch(false);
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

  /** 换一样灯就点着它；换窗外的天，台灯先关上（它亮着是夜里，看不见窗外）。 */
  setLight(next: { lamp?: RoomLamp; window?: RoomWindow }): void {
    const lit = next.lamp ? true : this.lamp === "desk" ? false : this.lit;
    this.saved = { ...this.saved, ...next, lit };
    this.save();
    this.touch();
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
    move(this.sheetHand, "pad");
    for (const thing of THINGS) this.tuck[thing] = ease(this.tuck[thing], this.crowded(thing) ? 1 : 0, 11);
    // 灯丝：亮得快，灭得慢一点。
    const bulb = this.lit && this.lamp === "desk" && this.room.deskFree;
    this.level = ease(this.level, bulb ? 1 : 0, bulb ? 9 : 6);
    this.fps = this.room.update(this.window, this.lamp, this.lit, this.level);
    this.press = ease(this.press, 0, 9);
    this.pose();
    if (busy) this.stale = true;
    return busy;
  }

  /** 书铺到它底下了，又没指着它：往边上让。 */
  private crowded(thing: DeskThing): boolean {
    // 合着的书只占正中一块，碰不到它们。
    if (!this.layout || this.stage.openness < 1) return false;
    if (this.near(thing)) return false;
    const { stage } = this;
    const { app, model } = stage;
    if (this.layout === "ends") return stage.zoomTarget > 1.12;
    const { x, y } = this.at[thing];
    const side = Math.sign(x) || 1;
    // 书的那条边现在在屏幕哪里（书自己的相机）。
    const edge = _a.set(stage.mid + side * stage.span, clamp(y, -stage.d.Hc / 2, stage.d.Hc / 2), 0).applyMatrix4(model.group.matrixWorld).project(app.camera).x;
    const mine = ((this.screenOf(x, y, 0)[0] / app.width) * 2 - 1) * side;
    return edge * side > mine;
  }

  /** 鼠标就在它那儿：按它现在画在哪算，从身子一直到屏幕边（只认身子的话，它一挪开就不算指着了，会来回晃）。 */
  private near(thing: DeskThing): boolean {
    if (!this.pointer || !this.layout) return false;
    const [px, py] = this.pointer;
    const { x, y } = this.at[thing];
    const r = BULK[thing].near * this.size * this.pxPerCm(x, y);
    const foot = this.screenOf(this.things[thing].position.x, y, 0);
    const inward = (foot[0] - px) * (Math.sign(x) || 1);
    return inward < r * (thing === "lamp" ? 2.2 : 1.3) && py > this.topOf(thing, x, y) - 6 && py < foot[1] + r * 1.2;
  }

  /** 让开的时候挪多远（厘米）：中间差不多在屏幕边上，露一多半；灯多让一点，灯罩本来就往里伸。 */
  private aside(thing: DeskThing): number {
    const t = this.tuck[thing];
    if (!t) return 0;
    const { x, y } = this.at[thing];
    const side = Math.sign(x) || 1;
    const edge = side > 0 ? this.stage.app.width : 0;
    const far = (edge - this.screenOf(x, y, 0)[0]) / this.pxPerCm(x, y);
    return t * (far + side * this.size * BULK[thing].aside);
  }

  private pose(): void {
    for (const thing of THINGS) this.things[thing].position.set(this.at[thing].x + this.aside(thing), this.at[thing].y, 0);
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
        scale *= 1 - (1 - IN_HAND) * t;
        shade = Math.max(shade, t);
      }
      mesh.scale.setScalar(scale);
      this.castOf(mesh, t < 0.5);
    }
    const eraser = this.things.eraser.children[0];
    const hand = this.eraserHand;
    const t = smooth(hand.b);
    let small = 1;
    eraser.position.set(0, 0, 0.5 * hand.hover + 1.2 * hand.raise);
    eraser.quaternion.setFromAxisAngle(_b.set(0, 0, 1), ERASER_TURN);
    if (t > 0 && tip) {
      // 橡皮拿在手里：一个角朝下抵着鼠标那一点。
      const target = _c.copy(tip).sub(this.things.eraser.position).divideScalar(k).addScaledVector(HELD_ERASER, ERASER.long * 0.46 * IN_HAND);
      eraser.position.lerp(target, t);
      eraser.quaternion.slerp(HELD_ERASER_TURN, t);
      small = 1 - (1 - IN_HAND) * t;
      shade = Math.max(shade, t);
    }
    eraser.scale.setScalar(small);
    this.castOf(eraser, t < 0.5);
    this.shadeUnder(tip, shade);
    this.poseSheet(tip);
    const { knob } = this.things.lamp.userData;
    knob.position.z = LAMP.knob.z - 0.2 * this.press - (this.lit ? 0.08 : 0);
  }

  /** 揭起来的那张便签：捏着上边的正中，和贴下去以后一样大（书放大了它也大）。 */
  private poseSheet(tip: any): void {
    const { sheet, sheetShade, sheetHand: hand, stage } = this;
    const t = tip ? smooth(hand.b) : 0;
    const up = Math.max(hand.raise, 0.6 * hand.hover);
    sheet.visible = this.things.pad.visible && (t > 0 || up > 0.01);
    sheetShade.visible = sheet.visible && t > 0.01;
    if (!sheet.visible) return;
    const k = this.size;
    const pad = this.things.pad.position;
    const half = (PAD.wide / 2) * k;
    sheet.position.set(pad.x - half * Math.sin(PAD_TURN), pad.y + half * Math.cos(PAD_TURN), (PAD.high + 0.1 + 0.8 * up) * k);
    sheet.rotation.set(-0.12 * up, 0, PAD_TURN * (1 - t));
    let wide = PAD.wide * k;
    if (t > 0) {
      sheet.position.lerp(tip, t);
      sheet.position.z += Math.sin(Math.PI * t) * 2 * (hand.b < 1 ? 1 : 0);
      wide += (NOTE.wide * stage.d.Wp * stage.zoom - wide) * t;
    }
    sheet.scale.setScalar(wide);
    sheetShade.position.set(sheet.position.x + 0.03 * wide, sheet.position.y - 0.56 * wide, sheet.position.z - 0.1);
    sheetShade.scale.set(1.45 * wide, 1.4 * wide, 1);
    sheetShade.material.opacity = 0.36 * t;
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
    const long = 6.5 * IN_HAND * this.size * Math.hypot(x, y);
    underPen.position.set(tip.x, tip.y, tip.z - 0.12);
    underPen.rotation.z = Math.atan2(y, x);
    underPen.scale.set(long, (this.held === "eraser" ? 4 : 2.2) * IN_HAND * this.size, 1);
    underPen.material.opacity = 0.5 * amount;
  }

  // ------------------------------------------------------------------ 光
  private aimLights(): void {
    const { stage } = this;
    const { x, y } = this.at.lamp;
    const w = stage.span;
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
    const { day, key, tint, night } = this.room.room(on, this.dark);
    roomLight.dome.value.set(DAY.dome[0] * day * tint[0], DAY.dome[1] * day * tint[1], DAY.dome[2] * (day * tint[2] + 0.03 * on));
    roomLight.key.value.set(DAY.key[0], DAY.key[1], DAY.key[2]).multiplyScalar(Math.max(0, key - 0.08 * on));
    this.sync();
    const frame = this.frame.matrix;
    const s = _a.setFromMatrixScale(frame).x;
    const { lamp, far } = lights;
    const up = this.group.position.z;
    light.pos.copy(lamp.position).setZ(lamp.position.z + up).applyMatrix4(frame);
    light.size = 5 * s;
    light.cone.dir.copy(lamp.target.position).sub(lamp.position).normalize().transformDirection(frame);
    const size = this.size * FLAME_SIZE;
    this.room.stand(this.lamp, frame, this.at.lamp, size, up);
    this.room.place(frame, this.at.lamp, size, up, on > 0.01 || !this.room.far ? { light, color: LAMP_COLOR, power: LAMP_POWER * on * on } : null);

    const { flame, far: window } = this.room;
    lights.key.intensity = 2.3 * key;
    lights.sky.intensity = 1.1 * day + 0.12 * night;
    this.scene.environmentIntensity = 0.55 * day + 0.1 * night;
    // 火苗和台灯不会一起亮：桌上的东西用同一盏来照。
    const burn = flame ? flame.level * flame.flame.glow : 0;
    lamp.color.copy(flame && burn > on ? flame.color : LAMP_COLOR);
    lamp.intensity = 3.4 * LAMP_HIGH * LAMP_HIGH * s * s * Math.max(on * on, 0.7 * burn);
    lights.key.shadow.intensity = 1 - night;
    lamp.shadow.intensity = night;
    far.intensity = window && on < 0.01 ? 1.5 * window.power * window.from.out : 0;
    if (window) {
      far.color.copy(window.color);
      far.position.set(-window.from.side, window.from.up, window.from.out).multiplyScalar(60);
    }
    // 深色皮肤的桌面太黑，灯照上去也得看得出一圈亮。
    stage.model.mats.table.uniforms.black.value = this.dark ? 0.6 * night : 0;
    this.ground.material.opacity = 0.26 + (this.dark ? 0.3 : 0.16) * night;
    this.things.lamp.visible = this.lamp === "desk";
    const { glass } = this.things.lamp.userData;
    glass.emissiveIntensity = 0.72 * on;
    this.halo.position.copy(LAMP.head).setX(this.headX).multiplyScalar(this.size).add(this.things.lamp.position);
    this.halo.scale.setScalar(15 * this.size);
    this.halo.material.opacity = (this.dark ? 0.3 : 0.2) * on;
    this.halo.visible = on > 0.01;
    this.room.draw(app.renderer, this.lamp, this.layout !== null);
    if (this.stale) {
      this.stale = false;
      app.renderer.shadowMap.needsUpdate = true;
    }
  }

  /** 正拿在手里的（和它的影子）。 */
  private inHand(): any[] {
    const mine = ({ b }: Hand) => smooth(b) >= 0.5;
    const held = this.pens.filter(({ hand }) => mine(hand)).map(({ mesh }) => mesh);
    if (mine(this.eraserHand)) held.push(this.things.eraser.children[0]);
    if (held.length) held.push(this.underPen);
    if (mine(this.sheetHand)) held.push(this.sheet, this.sheetShade);
    return held;
  }

  /** 画在书的上面一层。between：翻着的纸，画在桌上的东西上面、手里拿着的下面。 */
  draw(between?: () => void): void {
    if (!this.layout) return;
    const { renderer } = this.stage.app;
    this.sync();
    const { span, d, zoomed, openness } = this.stage;
    const w = d.closedW / 2 + (span - d.closedW / 2) * openness;
    const sides: [number, number, number][] = [[1, 0, w], [-1, 0, w], [0, 1, d.Hc / 2], [0, -1, d.Hc / 2]];
    this.ground.material.clippingPlanes = zoomed ? [] : sides.map(([x, y, far]) => new THREE.Plane(new THREE.Vector3(x, y, 0), -far).applyMatrix4(this.frame.matrixWorld));
    renderer.autoClear = false;
    renderer.clearDepth();
    if (between) {
      const { layers } = this.camera;
      const held = this.inHand();
      const lift = (layer: number) => held.forEach((thing) => thing.traverse((part: any) => part.layers.set(layer)));
      lift(HELD_LAYER);
      renderer.render(this.scene, this.camera);
      between();
      if (held.length) {
        renderer.clearDepth();
        layers.set(HELD_LAYER);
        renderer.render(this.scene, this.camera);
        layers.set(0);
      }
      lift(0);
    } else renderer.render(this.scene, this.camera);
    renderer.autoClear = true;
  }

  // ------------------------------------------------------------------ 屏幕 ↔ 桌面
  /** 自己的相机：和书没放大、没移动时的那台一样。 */
  private sync(): void {
    const { app, lightFrame } = this.stage;
    const { camera } = this;
    camera.fov = app.camera.fov;
    camera.aspect = app.width / app.height;
    camera.near = 1;
    camera.far = 1200;
    camera.position.copy(app.cameraBase);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // 桌上的东西按眼前书的正中摆（一次一页时正中在那一页上）。
    this.frame.matrix.copy(lightFrame.matrix).multiply(_m.makeTranslation(this.stage.mid, 0, 0));
    this.frame.updateMatrixWorld(true);
  }

  private screenOf(x: number, y: number, z: number): [number, number] {
    const { app } = this.stage;
    const at = _a.set(x, y, z).applyMatrix4(this.group.matrixWorld).project(this.camera);
    return [((at.x + 1) / 2) * app.width, ((1 - at.y) / 2) * app.height];
  }

  private pxPerCm(x: number, y: number): number {
    const p = this.screenOf(x - 0.5, y, 0);
    const q = this.screenOf(x + 0.5, y, 0);
    return q[0] - p[0];
  }

  /** 屏幕上这一点压着离桌面 z 那么高的哪里。 */
  private tableAt(x: number, y: number, z = 0): any {
    const { app } = this.stage;
    this.raycaster.setFromCamera(new THREE.Vector2((x / app.width) * 2 - 1, 1 - (y / app.height) * 2), this.camera);
    const back = _m.copy(this.group.matrixWorld).invert();
    const from = this.raycaster.ray.origin.clone().applyMatrix4(back);
    const way = this.raycaster.ray.direction.clone().transformDirection(back);
    return Math.abs(way.z) < 1e-6 ? null : from.addScaledVector(way, (z - from.z) / way.z);
  }

  /** 笔尖：在鼠标那一点的视线上，差不多是书页那么高。 */
  private tipAt([x, y]: [number, number]): any {
    return this.tableAt(x, y, this.stage.d.tp + 0.5);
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
      spots.push({ key, x: (from[0] + to[0]) / 2, y: (from[1] + to[1]) / 2, w: Math.max(20, 1.7 * k * cm), h: Math.hypot(dx, dy) + 8, turn: Math.atan2(dy, dx) - Math.PI / 2 });
    }
    if (this.things.pad.visible) block("pad", at(this.things.pad, 0, 0, PAD.high), PAD.wide * 1.08, PAD.wide * 1.08);
    block("eraser", at(eraser, 0, 0, 0.6), ERASER.long * 0.85, ERASER.long * 1.1);
    block("lamp", at(lamp, 0, 0, 0.5), 2 * LAMP.foot + 0.4, 2 * LAMP.foot + 0.4);
    if (this.lamp === "desk") block("shade", at(lamp, this.headX, LAMP.head.y, LAMP.head.z + 1), 2 * LAMP.shade + 0.3, 2 * LAMP.shade + 0.3);
    else {
      const tall = FLAME_TALL[this.lamp] * FLAME_SIZE;
      const low = at(lamp, 0, 0, 0);
      const high = at(lamp, 0, 0, tall);
      spots.push({ key: "shade", x: (low[0] + high[0]) / 2, y: (low[1] + high[1]) / 2, w: 3.4 * k * cm, h: Math.hypot(low[0] - high[0], low[1] - high[1]) + 1.5 * k * cm, turn: Math.atan2(high[1] - low[1], high[0] - low[0]) + Math.PI / 2 });
    }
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
      const away = Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) / (key === "highlighter" ? 15 : 12);
      if (away < near) [near, best] = [away, key];
    }
    return best;
  }

  dispose(): void {
    this.room.dispose();
    this.scene.environment?.dispose();
    this.group.traverse((part: any) => {
      for (const material of [part.material].flat()) {
        part.geometry?.dispose();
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
