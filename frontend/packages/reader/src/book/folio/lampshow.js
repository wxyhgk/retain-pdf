// RetainPDF 改：只要从书桌上方看的那一面；图从打包器来；屋里的天光由外面给（../room-lights.ts）。
// The lamps themselves: the candle in its chamberstick, the oil lamp, the banker's lamp. They were modelled to size and
// path-traced in Blender (tools/blender/lamps.py), seen from before the shelf and from over the open book, each once in the
// room's light by day and once in nothing but its own; here the two are added, each as strong as it is this moment.
//
// The flame is drawn live: a small body of glowing gas that your look passes through, leaning and shivering with the air
// (lights.js), blue at its foot, with a soft glow round it; when it goes out the wick glows on a moment and smokes.

import * as THREE from 'three';
import { COMMON } from './bookmats.js';
import { DAY, roomLight } from './roomlight.js';
import { CANDLE, kelvinColor } from './lights.js';
import { folioAsset } from './assets.js';

const TAKEN_AT = { candle: 1900, oil: 2050 }; // the warmth they were taken in

// ------------------------------------------------------------------ how the pictures were taken (lamps.py)
// In the lamp's own space: x to the right, y away from you (or up the page), z up; centimetres, its foot at 0.
const TILT = (22 * Math.PI) / 180;
const VIEWS = {
  front: { look: new THREE.Vector3(0, 1, 0), up: new THREE.Vector3(0, 0, 1), eye: new THREE.Vector3(-16.5, -102, 12.3) },
  table: { look: new THREE.Vector3(0, Math.sin(TILT), -Math.cos(TILT)), up: new THREE.Vector3(0, Math.cos(TILT), Math.sin(TILT)) },
};
/** From where the pictures were taken from over the table, in the lamp's space. */
export const TAKEN_FROM = VIEWS.table.eye = new THREE.Vector3(-11, 0, 0).addScaledVector(VIEWS.table.up, -19).addScaledVector(VIEWS.table.look, -150);
// each picture's frame in the plane through the foot, square to the look: x0 x1 y0 y1
const FRAMES = {
  'holder-front': [-9.0, 6.4, -1.3, 3.5],
  'candle-front': [-2.0, 2.0, 1.6, 14.8],
  'holder-table': [-9.2, 6.6, -6.6, 6.8],
  'candle-table': [-1.9, 2.9, -1.0, 9.0],
  'oil-front': [-6.0, 6.0, -1.4, 24.2],
  'oil-table': [-6.2, 7.0, -6.4, 15.27], // RetainPDF: the rim of its chimney was cut off; drawn on
  'desk-front': [-10.0, 10.0, -1.4, 23.6],
};
// what each file holds, one under the other; side by side: by day, by its flame, how much it hides (lamps_pack.py)
const FILES = {
  'candle-front': ['holder-front', 'candle-front'],
  'candle-table': ['holder-table', 'candle-table'],
  'oil-front': ['oil-front'],
  'oil-table': ['oil-table'],
  'desk-front': ['desk-front'],
};
const TOP = CANDLE.socket + CANDLE.full; // the candle's rim, as it was taken

// the flames: where they begin (over the candle's rim; over the oil lamp's foot), how tall, half as wide and deep, how
// their outline fills (toward the foot, toward the tip)
const FLAMES = {
  candle: { from: 0.2, H: 3.25, W: [0.47, 0.47], fill: [0.46, 0.92], halo: 1, gain: 2.5 },
  oil: { from: 11.2, H: 3.1, W: [0.94, 0.3], fill: [0.13, 0.74], halo: 0.8, gain: 4.6 }, // off a flat wick: broad at its foot
};

/** Where a point of the lamp's space falls in a view's picture plane. */
function project(view, x, y, z) {
  const { look, up, eye } = view;
  const dx = x - eye.x;
  const dy = y - eye.y;
  const dz = z - eye.z;
  const t = -eye.dot(look) / (dx * look.x + dy * look.y + dz * look.z);
  const qx = eye.x + dx * t;
  const qy = eye.y + dy * t;
  const qz = eye.z + dz * t;
  return [qx, qy * up.y + qz * up.z];
}

// ------------------------------------------------------------------ shaders
const CARD_VERT = /* glsl */ `
attribute vec2 glow; // where its own light is read: as far below the flame as it lies now, however far it has burned down
varying vec2 vUv;
varying vec2 vGlow;
void main() {
  vUv = uv;
  vGlow = glow;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const CARD_FRAG = /* glsl */ `
varying vec2 vUv;
varying vec2 vGlow;
uniform sampler2D map;
uniform float across; // to the next picture of the three
uniform vec3 day;
uniform vec3 own;
uniform float show;
${COMMON}
void main() {
  float a = texture2D(map, vUv + vec2(2.0 * across, 0.0)).g;
  vec3 c = texture2D(map, vUv).rgb * day + texture2D(map, vGlow + vec2(across, 0.0)).rgb * own;
  // glass hides little, but what shines on it covers what is behind
  a = max(a, min(1.0, max(c.r, max(c.g, c.b))));
  if (a < 0.004) discard;
  gl_FragColor = vec4(folioOut(c / a) * a, a) * show;
}`;

const FLAME_VERT = /* glsl */ `
uniform mat4 lamp; // the lamp's space to the room
uniform vec3 at;
uniform float reach;
varying vec3 vP; // in the lamp's space, from the flame's foot
varying vec3 vEye;
uniform mat4 toLamp;
uniform float H;
void main() {
  vec3 c = (lamp * vec4(at + vec3(0.0, 0.0, 0.42 * H), 1.0)).xyz;
  float s = length(lamp[2].xyz);
  vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 w = c + (r * position.x + u * position.y) * reach * s;
  vP = (toLamp * vec4(w, 1.0)).xyz - at;
  vEye = (toLamp * vec4(cameraPosition, 1.0)).xyz - at;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

const FLAME_FRAG = /* glsl */ `
varying vec3 vP;
varying vec3 vEye;
uniform float H;
uniform vec2 W;
uniform vec2 fill;
uniform float lean;
uniform float fire;
uniform float glow;
uniform float ember;
uniform float halo;
uniform float gain; // how thick with soot it is
uniform float show;
uniform vec3 color;
${COMMON}
void main() {
  vec3 d = normalize(vP - vEye);
  float h = H * max(0.05, fire);
  float w = 0.55 + 0.45 * fire;
  // how near the look comes to its middle
  vec3 m = vec3(lean * 0.3 * h, 0.0, 0.42 * h) - vP;
  float off = length(m - d * dot(m, d));
  vec3 c = vec3(0.0);
  float a = 0.0;
  // the look's way through the round it lies in
  float drift = lean * 0.31 * h;
  vec3 size = vec3(W.x * w * 1.04 + abs(drift), W.y * w * 1.04, 0.52 * h);
  vec3 o = (vP - vec3(drift, 0.0, 0.5 * h)) / size;
  vec3 e = d / size;
  float A = dot(e, e);
  float B = dot(o, e);
  float D = B * B - A * (dot(o, o) - 1.0);
  if (D > 0.0 && fire > 0.02) {
    float peak = fill.x / (fill.x + fill.y);
    float norm = 1.0 / (pow(peak, fill.x) * pow(1.0 - peak, fill.y));
    const float N = 16.0;
    float dt = 2.0 * sqrt(D) / A / N;
    float t0 = -B / A - 0.5 * N * dt;
    float hot = 0.0;
    float blue = 0.0;
    for (float i = 0.5; i < N; i++) {
      vec3 p = vP + d * (t0 + i * dt);
      float t = p.z / h;
      if (t <= 0.0 || t >= 1.0) continue;
      float r = norm * pow(t, fill.x) * pow(1.0 - t, fill.y);
      vec2 q = (p.xy - vec2(lean * t * t * 0.62 * h, 0.0)) / (W * w * r + 1e-3);
      float k = 1.0 - dot(q, q);
      if (k <= 0.0) continue;
      // dark round the wick, brightest past the middle, thinning to the tip
      float lit = smoothstep(0.02, 0.34, t) * (1.0 - 0.45 * smoothstep(0.7, 1.0, t));
      hot += sqrt(k) * lit * dt;
      blue += (1.0 - k) * exp(-t * 11.0) * dt;
    }
    float tau = hot * glow * gain;
    c = (1.0 - exp(-tau * color * vec3(4.2, 1.8, 0.72))) * vec3(1.0, 0.94, 0.76);
    a = 1.0 - exp(-4.4 * tau);
    c = c / max(a, 1e-3);
    vec3 bl = vec3(0.16, 0.26, 0.9) * min(1.0, blue * 0.9 * gain) * 0.4;
    float ab = min(0.4, blue * 0.5 * gain);
    c = folioOut(min(vec3(1.0), c)) * a + bl * (1.0 - a);
    a = a + ab * (1.0 - a);
  }
  // its glow in the air (and in your eye)
  float far = max(0.0, off - 0.2);
  float g = halo * fire * glow * (0.20 * exp(-far * 1.1) + 0.075 * exp(-far * 0.33)) * smoothstep(9.0, 5.0, off);
  c += color * vec3(1.0, 0.78, 0.45) * g * (1.0 - 0.8 * a);
  // the wick glows on when it has gone out
  if (ember > 0.0) c += vec3(1.0, 0.24, 0.05) * ember * exp(-dot(vP - d * dot(vP, d), vP - d * dot(vP, d)) * 60.0);
  c += step(0.002, c.r) * (folioHash(gl_FragCoord.xy + 7.0) - 0.5) / 255.0;
  gl_FragColor = vec4(c, a) * show;
}`;

const SMOKE_VERT = /* glsl */ `
varying vec2 vS; // cm: across, up
void main() {
  vS = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const SMOKE_FRAG = /* glsl */ `
varying vec2 vS;
uniform float since;
uniform vec3 day;
uniform float show;
${COMMON}
// a thread of smoke: straight at first, then it wavers, folds and spreads
float thread(float seed) {
  float y = vS.y;
  float up = min(1.0, y / 15.0);
  float t = since * 6.5;
  float x = up * (0.85 * sin(y * 0.55 - t * 0.5 + seed * 5.0) + 0.5 * sin(y * 1.15 - t * 0.9 + seed * 11.0) * up) + (folioNoise(vec2(y * 0.4 - t * 0.35, seed * 9.0)) - 0.5) * 2.4 * up * up;
  float w = 0.06 + 0.42 * up * up + 0.1 * up * sin(y * 0.8 - t + seed * 3.0);
  float q = (vS.x - x) / max(0.05, w);
  return exp(-q * q) * 0.075 / max(0.075, w);
}
void main() {
  float s = thread(0.2) + 0.8 * thread(0.55) + 0.6 * thread(0.9);
  float front = 1.0 - smoothstep(since * 7.0 - 3.0, since * 7.0, vS.y); // it has risen this far
  s *= front * smoothstep(0.0, 0.3, since) * (1.0 - smoothstep(1.4, 4.4, since)) * (1.0 - smoothstep(9.0, 15.0, vS.y));
  float a = min(0.5, s * 0.55);
  if (a < 0.003) discard;
  gl_FragColor = vec4(folioOut(day * 0.75 + vec3(0.05)) * a, a) * show;
}`;

// (its picture reaches below the table's plane: RetainPDF's table would hide that)
const clear = { transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide };
const _v = new THREE.Vector3();
const _c = new THREE.Color();
const _day = new THREE.Vector3();
const _k = new THREE.Vector3();

// ------------------------------------------------------------------ one lamp, seen one way
export class Card {
  constructor(id, view) {
    this.id = id;
    this.view = VIEWS[view];
    this.name = `${id}-${view}`;
    this.group = new THREE.Group();
    this.group.matrixAutoUpdate = false;
    this.group.visible = false;
    this.u = { map: { value: null }, across: { value: 0 }, day: { value: new THREE.Vector3() }, own: { value: new THREE.Vector3() }, show: { value: 1 } };
    // where its parts lie in the file
    const parts = FILES[this.name].map((p) => FRAMES[p]);
    const wide = 3 * Math.max(...parts.map((f) => f[1] - f[0]));
    const high = parts.reduce((s, f) => s + f[3] - f[2], 0);
    let y = 0;
    this.parts = parts.map((f) => {
      const part = { f, wide, high, y };
      y += f[3] - f[2];
      return part;
    });
    const f = parts[0];
    const { up } = this.view;
    const pos = [];
    for (const [i, j] of [[0, 2], [1, 2], [0, 3], [1, 3]]) pos.push(f[i], f[j] * up.y, f[j] * up.z);
    this.base = this.add(this.parts[0], pos, [0, 1, 2, 2, 1, 3], 20);
    if (id === 'candle') this.base.material.uniforms.own = { value: new THREE.Vector3() };
    if (id === 'candle') this.addCandle();
    if (FLAMES[id]) this.addFlame();
  }

  /** Where a point of the lamp lies in its file. */
  inFile({ f, wide, high, y }, px, py, pz) {
    const [a, b] = project(this.view, px, py, pz);
    return [(a - f[0]) / wide, 1 - (y + f[3] - b) / high];
  }

  add(part, pos, idx, order) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const uv = [];
    const { f, wide } = part;
    for (let i = 0; i < pos.length; i += 3) uv.push(...this.inFile(part, pos[i], pos[i + 1], pos[i + 2]));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('glow', new THREE.Float32BufferAttribute(uv.slice(), 2));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...this.u, across: { value: (f[1] - f[0]) / wide } }, vertexShader: CARD_VERT, fragmentShader: CARD_FRAG, ...clear }));
    m.frustumCulled = false;
    m.renderOrder = order;
    this.group.add(m);
    return m;
  }

  // The candle in slices: its foot and its top as they were taken, the shaft between them shortening as it burns down.
  addCandle() {
    const d = this.view === VIEWS.table ? 1.5 : 0;
    const w = this.view === VIEWS.table ? 1.6 : 1.7;
    this.rows = (tall) => {
      const top = CANDLE.socket + tall;
      const under = Math.max(0, tall - 0.8); // what's left below the rim
      const head = Math.min(2.2, under * 0.7);
      const foot = Math.min(0.8, under * 0.3);
      return [
        [-d, CANDLE.socket - 0.6],
        [-d, CANDLE.socket],
        [-d, CANDLE.socket + foot],
        [-d, top - 0.8 - head],
        [-d, top - 0.8],
        [d, top + 0.2],
        [d, top + 1.9],
      ];
    };
    const rows = this.rows(CANDLE.full);
    // (its axis leans away from the middle of the screen, seen from above)
    const x = (z) => 0;
    const pos = rows.flatMap(([y, z]) => [x(z) - w, y, z, x(z) + w, y, z]);
    const idx = rows.slice(1).flatMap((_, i) => [2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3]);
    this.shaft = this.add(this.parts[1], pos, idx, 21);
  }

  addFlame() {
    const F = FLAMES[this.id];
    this.fu = {
      lamp: { value: this.group.matrix },
      toLamp: { value: new THREE.Matrix4() },
      at: { value: new THREE.Vector3() },
      reach: { value: 9 },
      H: { value: F.H },
      W: { value: new THREE.Vector2(...F.W) },
      fill: { value: new THREE.Vector2(...F.fill) },
      lean: { value: 0 },
      fire: { value: 0 },
      glow: { value: 1 },
      ember: { value: 0 },
      halo: { value: F.halo },
      gain: { value: F.gain },
      color: { value: new THREE.Vector3() },
      show: this.u.show,
    };
    const quad = new THREE.PlaneGeometry(2, 2);
    this.flame = new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: this.fu, vertexShader: FLAME_VERT, fragmentShader: FLAME_FRAG, ...clear }));
    this.flame.frustumCulled = false;
    // (inside the chimney; from above it stands before the burner, which is in the same picture)
    this.flame.renderOrder = this.name === 'oil-front' ? 19 : 22;
    this.group.add(this.flame);
    this.su = { since: { value: 0 }, day: this.u.day, show: this.u.show };
    const g = new THREE.PlaneGeometry(6, 16);
    g.translate(0, 8, 0);
    g.rotateX(Math.PI / 2); // (standing: x across, z up)
    this.smoke = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.su, vertexShader: SMOKE_VERT, fragmentShader: SMOKE_FRAG, ...clear }));
    this.smoke.frustumCulled = false;
    this.smoke.renderOrder = 23;
    this.group.add(this.smoke);
  }

  load(app) {
    this.map = 'loading';
    folioAsset(`assets/light/${this.name}.webp`)
      .then((url) => new THREE.TextureLoader().loadAsync(url))
      .then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        this.map = this.u.map.value = t;
        app.invalidate();
      })
      .catch(() => {
        this.map = null;
      });
  }

  /** As it is this moment. l: the light (lights.js); m: the lamp's space to the room; show: how much of it is there. */
  update(l, m, show) {
    const { dome, key } = roomLight;
    _day.copy(dome.value).divide(_v.fromArray(DAY.dome)).multiplyScalar(0.5);
    _day.add(_v.copy(key.value).divide(_k.fromArray(DAY.key)).multiplyScalar(0.5));
    const { u } = this;
    this.group.matrix.copy(m);
    this.group.matrixWorldNeedsUpdate = true;
    u.show.value = show;
    u.day.value.copy(_day);
    // its own light against how it was taken: its strength, and how much warmer or cooler
    kelvinColor(TAKEN_AT[this.id], _c);
    const k = Math.pow(l.shine, 0.85);
    u.own.value.set((l.color.r / _c.r) * k, (l.color.g / _c.g) * k, (l.color.b / _c.b) * k);
    if (this.shaft) this.base.material.uniforms.own.value.copy(u.own.value).multiplyScalar(Math.min(4, ((CANDLE.full + 1) / (l.tall + 1)) ** 1.5));
    if (this.shaft && Math.abs((this.tall ?? 99) - l.tall) > 0.004) {
      this.tall = l.tall;
      const { position: p, glow } = this.shaft.geometry.attributes;
      const gone = CANDLE.full - l.tall;
      const slim = 1 - 0.05 * Math.min(1, gone); // (a run of wax at its edge isn't there in what lies higher up)
      this.rows(l.tall).forEach(([y, z], i) => {
        for (const j of [2 * i, 2 * i + 1]) {
          p.setY(j, y);
          p.setZ(j, z);
          glow.setXY(j, ...this.inFile(this.parts[1], p.getX(j) * slim, y, z + gone));
        }
      });
      p.needsUpdate = glow.needsUpdate = true;
    }
    if (!this.flame) return;
    const F = FLAMES[this.id];
    const f = this.fu;
    const z = this.id === 'candle' ? CANDLE.socket + l.tall + F.from : F.from;
    f.at.value.set(this.id === 'candle' ? 0.05 : 0, 0, z);
    f.toLamp.value.copy(m).invert();
    f.fire.value = Math.max(0, l.fire) * l.flame.tall;
    f.glow.value = l.flame.glow * Math.pow(l.s.brightness, 0.6);
    f.lean.value = l.flame.lean * l.side;
    f.ember.value = l.smoke >= 0 ? Math.exp(-l.smoke * 1.4) * 0.9 : 0;
    f.color.value.set(1, 0.75 + 0.5 * (l.color.g - 0.5), 0.62 * l.color.b + 0.32);
    this.flame.visible = l.fire > 0.004 || f.ember.value > 0.01;
    this.smoke.visible = l.smoke >= 0 && l.smoke < 4.5;
    this.su.since.value = Math.max(0, l.smoke);
    this.smoke.position.set(0.1, 0, z + 0.4);
  }

  dispose() {
    if (this.map && this.map.dispose) this.map.dispose();
    this.group.traverse((o) => o.geometry && o.geometry.dispose());
  }
}
