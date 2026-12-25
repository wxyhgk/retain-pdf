// 书桌上的东西长什么样：笔筒、钢笔、铅笔、荧光笔、橡皮、便签、台灯。都是现做的三维模型（没有图片），单位厘米，z 朝上离开桌面。
// 笔的原点在笔尖，笔身沿 +z；笔筒、橡皮、便签、台灯的原点在脚下。摆在哪、怎么拿在 desk.ts。
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type PenKind = "pen" | "pencil" | "highlighter";

const INK = "#23252b";
const BRASS = "#c9a25b";
const GRAPHITE = "#2c2c30";

const plain = (color: string, roughness: number, more: object = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...more });
const lacquer = (color: string, more: object = {}) => plain(color, 0.42, { clearcoat: 0.9, clearcoatRoughness: 0.18, ...more });
const metal = (color: string, roughness = 0.24) => plain(color, roughness, { metalness: 1 });

/** 绕 z 转一圈车出来的：[半径, 高] 一串；拐角自动倒一点圆，边上才有亮线。 */
function turned(profile: [number, number][], material: any, bevel = 0.05, segments = 56): any {
  const points: any[] = [];
  profile.forEach(([r, z], i) => {
    const here = new THREE.Vector2(r, z);
    const before = profile[i - 1];
    const after = profile[i + 1];
    if (!before || !after || r === 0) {
      points.push(here);
      return;
    }
    for (const [x, y] of [before, after]) {
      const way = new THREE.Vector2(x, y).sub(here);
      const step = Math.min(bevel, way.length() * 0.45);
      points.push(here.clone().addScaledVector(way.normalize(), step));
    }
  });
  const geometry = new THREE.LatheGeometry(points, segments);
  geometry.rotateX(Math.PI / 2);
  return new THREE.Mesh(geometry, material);
}

/** 笔尖有多宽：从尖上直直张开，到肩上最宽，再收进笔握里。 */
const NIB_WIDE = (t: number) => (t < 0.66 ? (t / 0.66) ** 1.25 : 1 - 0.42 * Math.sin(((t - 0.66) / 0.34) * Math.PI * 0.5) ** 2);

/** 笔尖那片金属：两肩收成一个尖，微微拱起来，中间一道缝、一个小圆孔。 */
function nib(): any {
  const group = new THREE.Group();
  const rows = 22;
  const cols = 12;
  const at: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const half = 0.025 + 0.5 * NIB_WIDE(t);
    for (let j = 0; j <= cols; j++) {
      const a = (j / cols - 0.5) * 2;
      at.push(half * Math.sin(a * 1.2) / Math.sin(1.2), 0.1 + 0.42 * half * Math.cos(a * 1.35), t * 2.3);
      if (i < rows && j < cols) {
        const p = i * (cols + 1) + j;
        index.push(p, p + 1, p + cols + 1, p + cols + 1, p + 1, p + cols + 2);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const gold = metal("#e6c27a", 0.3);
  gold.side = THREE.DoubleSide;
  group.add(new THREE.Mesh(geometry, gold));
  const dark = plain("#1b1712", 0.7);
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.03, 1.15), dark);
  slit.position.set(0, 0.2, 0.72);
  slit.rotation.x = -0.085;
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16), dark);
  hole.position.set(0, 0.262, 1.32);
  // 笔舌
  const feed = turned([[0, 0.35], [0.09, 0.45], [0.3, 1.7], [0.34, 2.4]], plain("#121214", 0.5));
  feed.scale.y = 0.7;
  group.add(slit, hole, feed);
  return group;
}

function fountainPen(color: string): any {
  const pen = new THREE.Group();
  const body = lacquer(color);
  pen.add(
    nib(),
    // 握笔的那段和笔身一个颜色：插在笔筒里、画成小图时露出来的主要是这一段。
    turned([[0.33, 2.15], [0.4, 2.3], [0.44, 3.1], [0.5, 4.3]], body),
    turned([[0.5, 4.28], [0.565, 4.3], [0.565, 4.48], [0.5, 4.5]], metal(BRASS), 0.03),
    turned([[0.56, 4.5], [0.62, 5.1], [0.63, 8.2], [0.58, 11.2], [0.47, 12.9], [0.2, 13.4], [0, 13.45]], body, 0.12),
    turned([[0.6, 11.05], [0.61, 11.1], [0.6, 11.3], [0.57, 11.32]], metal(BRASS), 0.02),
  );
  pen.userData.tint = body;
  return pen;
}

/** 六棱铅笔：削出来的木头和漆的交界是一圈小弧，自然是圆锥和六棱柱相交出来的。 */
function pencil(): any {
  const flat = 0.36;
  const slope = 0.17;
  const long = 15;
  const wood: number[] = [];
  const paint: number[] = [];
  const quad = (into: number[], a: number[], b: number[], c: number[], d: number[]) => into.push(...a, ...b, ...c, ...c, ...b, ...d);
  for (let face = 0; face < 6; face++) {
    for (let k = 0; k < 8; k++) {
      const [p, q] = [k, k + 1].map((n) => {
        const off = (n / 8 - 0.5) * (Math.PI / 3);
        const angle = face * (Math.PI / 3) + off;
        const r = flat / Math.cos(off);
        return { x: Math.cos(angle), y: Math.sin(angle), r, z: r / slope };
      });
      const on = (s: typeof p, r: number, z: number) => [s.x * r, s.y * r, z];
      quad(wood, on(p, 0.1, 0.1 / slope), on(q, 0.1, 0.1 / slope), on(p, p.r, p.z), on(q, q.r, q.z));
      quad(paint, on(p, p.r, p.z), on(q, q.r, q.z), on(p, p.r, long), on(q, q.r, long));
    }
  }
  const made = (at: number[], material: any) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
    geometry.computeVertexNormals();
    return new THREE.Mesh(geometry, material);
  };
  const group = new THREE.Group();
  const lead = turned([[0, 0.02], [0.03, 0.08], [0.101, 0.1 / slope]], plain(GRAPHITE, 0.45), 0.01, 20);
  const end = new THREE.Mesh(new THREE.CircleGeometry(flat, 6), plain("#d8b98c", 0.8));
  end.position.z = long;
  group.add(
    made(wood, plain("#dcb988", 0.82)), made(paint, lacquer("#3a3d45")), lead, end,
    turned([[0.38, long - 1.1], [0.415, long - 1.08], [0.415, long - 0.9], [0.38, long - 0.88]], metal(BRASS), 0.02),
  );
  return group;
}

function highlighter(): any {
  const pen = new THREE.Group();
  const yellow = plain("#ffe11a", 0.36, { clearcoat: 0.7, clearcoatRoughness: 0.25 });
  // 斜切的扁头
  const tip = new THREE.BufferGeometry();
  const w = 0.3;
  const d = 0.13;
  const corner = (x: number, y: number, z: number) => [x, y, z];
  const [a, b, c, e] = [corner(-w, -d, 0), corner(-w, d, 0), corner(w, -d, 0.34), corner(w, d, 0.34)];
  const [A, B, C, F] = [corner(-w, -d, 1.1), corner(-w, d, 1.1), corner(w, -d, 1.1), corner(w, d, 1.1)];
  const faces = [[a, c, b, e], [a, A, c, C], [b, e, B, F], [a, b, A, B], [c, C, e, F]];
  tip.setAttribute("position", new THREE.Float32BufferAttribute(faces.flatMap(([p, q, r, s]) => [...p, ...q, ...r, ...r, ...q, ...s]), 3));
  tip.computeVertexNormals();
  const felt = plain("#ffe11a", 0.9);
  felt.side = THREE.DoubleSide;
  const body = new THREE.Group();
  body.add(
    turned([[0.3, 0.75], [0.42, 0.8], [0.62, 2.3], [0.72, 2.5]], plain(INK, 0.5), 0.06),
    turned([[0.72, 2.45], [0.82, 2.55], [0.84, 11.2], [0.76, 11.6], [0, 11.62]], yellow, 0.1),
    turned([[0.835, 5.2], [0.85, 5.22], [0.85, 5.75], [0.835, 5.77]], plain(INK, 0.5), 0.02),
  );
  body.scale.y = 0.74;
  pen.add(new THREE.Mesh(tip, felt), body);
  return pen;
}

export const PEN_LONG: Record<PenKind, number> = { pen: 13.45, pencil: 15, highlighter: 11.62 };

export function makePen(kind: PenKind, color: string): any {
  return kind === "pen" ? fountainPen(color) : kind === "pencil" ? pencil() : highlighter();
}

export const CUP = { radius: 3.05, high: 8.4 };

/** 墨色釉的笔筒：口沿一圈没上釉的浅边，里面是哑的。 */
export function makeCup(): any {
  const { radius: r, high: h } = CUP;
  const cup = new THREE.Group();
  const inside = plain("#17181b", 0.85);
  inside.side = THREE.DoubleSide;
  cup.add(
    turned([[0, 0.02], [r - 0.28, 0.02], [r - 0.12, 0.28], [r, h * 0.55], [r + 0.04, h - 0.1], [r - 0.02, h]], plain(INK, 0.36, { clearcoat: 1, clearcoatRoughness: 0.1 }), 0.12, 80),
    turned([[r + 0.02, h - 0.12], [r + 0.03, h], [r - 0.13, h + 0.05], [r - 0.22, h - 0.05]], plain("#cfc6b4", 0.75), 0.04, 80),
    turned([[r - 0.22, h], [r - 0.26, 0.5], [0, 0.45]], inside, 0.1, 80),
  );
  return cup;
}

export const ERASER = { long: 4.6, wide: 2.1, high: 1.15 };

/** 白橡皮，外面套着墨色纸套；露出来的一头用圆了。 */
export function makeEraser(): any {
  const { long, wide, high } = ERASER;
  const eraser = new THREE.Group();
  const rubber = new THREE.Mesh(new RoundedBoxGeometry(long, wide, high, 6, 0.24), plain("#f4f1ea", 0.88));
  const sleeve = new THREE.Mesh(new RoundedBoxGeometry(long * 0.6, wide + 0.05, high + 0.05, 3, 0.09), plain(INK, 0.62));
  sleeve.position.x = long * 0.14;
  const line = new THREE.Mesh(new RoundedBoxGeometry(0.16, wide + 0.065, high + 0.065, 3, 0.09), plain("#e7dfcf", 0.62));
  line.position.x = long * 0.14 - long * 0.3 + 0.42;
  eraser.add(rubber, sleeve, line);
  for (const mesh of eraser.children) mesh.position.z = high / 2;
  return eraser;
}

export const PAD = { wide: 5, high: 0.95 };
/** 在灯下面看着和书页上的便签（book-paint.ts）一样黄：光会把它照亮一截，这里先调暗。 */
const STICKY = "#ae9b5a";

/** 一张便签纸：上边是粘的，下边微微翘起来。边长 1，上边的正中在原点。 */
export function makeSheet(): any {
  const geometry = new THREE.PlaneGeometry(1, 1, 1, 14);
  geometry.translate(0, -0.5, 0);
  const at = geometry.attributes.position;
  for (let i = 0; i < at.count; i++) at.setZ(i, 0.1 * at.getY(i) ** 2);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, plain(STICKY, 0.85, { side: THREE.DoubleSide }));
}

/** 一叠便签：几沓叠得不太齐，最上面一张下边翘着。 */
export function makePad(): any {
  const { wide, high } = PAD;
  const pad = new THREE.Group();
  const step = high / 5;
  for (const [i, [turn, tone]] of ([[0.02, "#a18d49"], [-0.012, "#a99651"], [0.008, "#9d8945"], [-0.02, "#a99651"], [0, "#a5914c"]] as const).entries()) {
    const slab = new THREE.Mesh(new RoundedBoxGeometry(wide, wide, step * 0.96, 2, 0.03), plain(tone, 0.88));
    slab.position.z = step * (i + 0.5);
    slab.rotation.z = turn;
    pad.add(slab);
  }
  const top = makeSheet();
  top.scale.set(wide, wide, wide * 0.8);
  top.position.set(0, wide / 2, high + 0.02);
  pad.add(top);
  return pad;
}

export const LAMP = {
  /** 底座多大。 */
  foot: 2.75,
  /** 灯罩的中心，从底座算。 */
  head: new THREE.Vector3(3.1, 3.4, 11.4),
  shade: 3.1,
  knob: new THREE.Vector3(0, -1.15, 0.95),
};

/** 台灯：墨色底座、黄铜细杆、奶白玻璃罩。底座上那颗黄铜按钮是开关。 */
export function makeLamp(): any {
  const lamp = new THREE.Group();
  const ink = plain(INK, 0.4, { clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const brass = metal(BRASS, 0.22);
  const { foot, head, shade } = LAMP;
  const base = turned([[0, 0.01], [foot - 0.1, 0.01], [foot, 0.18], [foot - 0.06, 0.62], [foot - 0.45, 0.86], [0, 0.95]], ink, 0.12, 80);
  base.userData.base = true;
  const ring = turned([[foot - 0.02, 0.2], [foot + 0.05, 0.22], [foot + 0.05, 0.36], [foot - 0.02, 0.38]], brass, 0.02, 80);
  const seat = turned([[0, 0.8], [0.72, 0.86], [0.72, 1.0], [0.56, 1.04]], brass, 0.03);
  seat.position.set(LAMP.knob.x, LAMP.knob.y, 0);
  const knob = turned([[0.5, 0], [0.5, 0.3], [0.3, 0.42], [0, 0.45]], metal("#e2c27f", 0.16), 0.08);
  knob.position.copy(LAMP.knob);
  // 杆子从底座后面立起来，拐一下，伸到灯罩上
  const from = new THREE.Vector3(0, 1.3, 0.8);
  const bend = new THREE.Vector3(-0.2, 2.5, 11.2);
  const top = head.clone().add(new THREE.Vector3(0, 0, 2.6));
  const curve = new THREE.CatmullRomCurve3([from, new THREE.Vector3(-0.35, 1.6, 6), bend, new THREE.Vector3(0.9, 3.0, 14.4), top.clone().add(new THREE.Vector3(-0.75, -0.1, 0.7)), top]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.17, 14), brass);
  const collar = turned([[0.3, 0.7], [0.46, 0.8], [0.4, 1.25], [0, 1.3]], brass);
  collar.position.set(0, 1.3, 0);
  // 灯罩：吹出来的玻璃，上面收口，下面开口；亮的时候从里面透出来，离灯泡近的地方最亮
  const glow = document.createElement("canvas");
  glow.width = 4;
  glow.height = 128;
  const context = glow.getContext("2d");
  if (context) {
    const fill = context.createLinearGradient(0, 128, 0, 0);
    fill.addColorStop(0, "#6f6f6f");
    fill.addColorStop(0.3, "#c4c4c4");
    fill.addColorStop(0.62, "#ffffff");
    fill.addColorStop(1, "#7c7c7c");
    context.fillStyle = fill;
    context.fillRect(0, 0, 4, 128);
  }
  const glass = plain("#f3efe6", 0.3, { clearcoat: 1, clearcoatRoughness: 0.08, emissive: "#ffc27d", emissiveIntensity: 0, emissiveMap: new THREE.CanvasTexture(glow), side: THREE.DoubleSide });
  const dome: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI * 0.5;
    dome.push([0.55 + (shade - 0.55) * Math.sin(a), 2.05 * Math.cos(a) - 0.15 * Math.sin(a)]);
  }
  const cover = turned(dome.reverse(), glass, 0, 80);
  const rim = turned([[shade - 0.05, -0.22], [shade + 0.05, -0.2], [shade + 0.05, -0.05], [shade - 0.03, -0.03]], brass, 0.02, 80);
  const cap = turned([[0.62, 1.95], [0.66, 2.05], [0.5, 2.35], [0.24, 2.6], [0, 2.62]], brass, 0.05);
  const top3 = new THREE.Group();
  top3.add(cover, rim, cap);
  top3.position.copy(head);
  lamp.add(base, ring, seat, knob, collar, stem, top3);
  Object.assign(lamp.userData, { glass, knob });
  return lamp;
}

/** 软边的一团：接触阴影、灯的光晕都用它。 */
export function softSpot(): any {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const fill = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 8; i++) fill.addColorStop(i / 8, `rgba(255,255,255,${(0.5 + 0.5 * Math.cos((i / 8) * Math.PI)) ** 1.5})`);
    context.fillStyle = fill;
    context.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

/** 手里的笔落在纸上的影子：笔尖那头又窄又深，越往外越宽越淡。 */
export function penShadow(): any {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const image = context.createImageData(256, 64);
    for (let x = 0; x < 256; x++) {
      const t = x / 255;
      const wide = 0.07 + 0.34 * t;
      const deep = Math.min(1, t / 0.05) * (1 - t) ** 1.3;
      for (let y = 0; y < 64; y++) {
        const off = (y / 63 - 0.5) * 2;
        image.data[4 * (y * 256 + x) + 3] = 255 * deep * Math.exp(-((off / wide) ** 2)) * Math.max(0, 1 - off * off);
      }
    }
    context.putImageData(image, 0, 0);
  }
  return new THREE.CanvasTexture(canvas);
}
