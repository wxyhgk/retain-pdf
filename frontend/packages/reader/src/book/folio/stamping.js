// RetainPDF 改：只留封面（书脊正面看不到，没搬）；中文能换行、有宋体；化学式、缩写不变成大写；书名先收拾过（../cover-title.ts）。
// What a binder's brass dies stamp into a book: the spine's lettering and lines, and the typeset cover, a title and an
// ornament in gold (or in ink on a light cloth) inside a border pressed blind into the cloth.
//
// Everything is drawn in centimetres of the real book, as three coats in one picture: red where foil or ink goes, green
// where the bare die presses the cloth flat, blue where a leather label is laid on. `stamped` turns that into the
// artwork the binding's material reads (binding.js), whose alpha says how deep it was pressed.

import * as THREE from 'three';
import { hexToRgb, FONTS } from './textures.js';
import { isPlainTitle, piecesOf, titleParts } from '../cover-title.js';

const HAN_FACES = '"Songti SC", STSong, "Noto Serif CJK SC", "Source Han Serif SC", SimSun, serif';
const SERIF = FONTS.serif.replace(/serif$/, HAN_FACES);
const CAPS = FONTS.caps.replace(/serif$/, HAN_FACES);

const TAU = Math.PI * 2;
const FOIL = '#f00';
const BLIND = '#0f0';
const LABEL = '#00f';

// ------------------------------------------------------------------ the picture
function sheet(w, h, res) {
  const c = document.createElement('canvas');
  c.width = Math.max(48, Math.round(w * res));
  c.height = Math.max(48, Math.round(h * res));
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'lighter';
  x.scale(c.width / w, c.height / h);
  x.lineJoin = 'round';
  return x;
}
const coat = (x, c) => {
  x.fillStyle = c;
  x.strokeStyle = c;
};

/** The coats as the binding's artwork: its colours, and in the alpha how far the grain is pressed out. */
function stamped(x, { cloth, foil, label }, aniso) {
  const { width: W, height: H } = x.canvas;
  const from = x.getImageData(0, 0, W, H).data;
  const out = new Uint8Array(W * H * 4);
  const all = new Uint32Array(out.buffer);
  const [cr, cg, cb] = hexToRgb(cloth);
  const [fr, fg, fb] = hexToRgb(foil);
  const [lr, lg, lb] = hexToRgb(label || '#000000');
  all.fill((cb << 16) | (cg << 8) | cr);
  for (let y = 0; y < H; y++) {
    let i = y * W * 4;
    let o = (H - 1 - y) * W * 4; // (rows from the bottom up)
    for (let k = 0; k < W; k++, i += 4, o += 4) {
      const r = from[i];
      const g = from[i + 1];
      const b = from[i + 2];
      if (!(r | g | b)) continue;
      const f = r / 255;
      const p = b / 255;
      const d = 1 - (0.2 * g) / 255;
      out[o] = (cr * d * (1 - p) + lr * p) * (1 - f) + fr * f;
      out[o + 1] = (cg * d * (1 - p) + lg * p) * (1 - f) + fg * f;
      out[o + 2] = (cb * d * (1 - p) + lb * p) * (1 - f) + fb * f;
      out[o + 3] = Math.max(r, 0.8 * g, 0.72 * b);
    }
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

// ------------------------------------------------------------------ the engraver's strokes
/** A line whose width changes along it: pts [[x, y] …], width(t) at t 0 … 1. */
export function ribbon(x, pts, width) {
  const n = pts.length - 1;
  const L = [];
  const R = [];
  for (let i = 0; i <= n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const w = width(i / n) / 2;
    const nx = (-(b[1] - a[1]) / l) * w;
    const ny = ((b[0] - a[0]) / l) * w;
    L.push([pts[i][0] + nx, pts[i][1] + ny]);
    R.push([pts[i][0] - nx, pts[i][1] - ny]);
  }
  x.beginPath();
  L.concat(R.reverse()).forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
  x.fill();
}
export const circle = (x, r, w) => {
  x.lineWidth = w;
  x.beginPath();
  x.arc(0, 0, r, 0, TAU);
  x.stroke();
};
export const dot = (x, cx, cy, r) => {
  x.beginPath();
  x.arc(cx, cy, r, 0, TAU);
  x.fill();
};
export const beads = (x, n, r, s, a0 = 0) => {
  for (let i = 0; i < n; i++) dot(x, r * Math.cos(a0 + (i / n) * TAU), r * Math.sin(a0 + (i / n) * TAU), s);
};
/** A petal's outline from r0 to r1 at the angle a, w wide at its widest. */
export function petal(x, a, r0, r1, w) {
  const L = r1 - r0;
  x.save();
  x.rotate(a);
  x.beginPath();
  x.moveTo(r0, 0);
  for (const s of [1, -1]) {
    const to = s > 0 ? r1 : r0;
    const y = (s * w) / 2;
    if (s > 0) {
      x.bezierCurveTo(r0 + L * 0.22, y * 0.5, r0 + L * 0.42, y, r0 + L * 0.62, y);
      x.bezierCurveTo(r0 + L * 0.82, y, r1 - L * 0.05, y * 0.36, to, 0);
    } else {
      x.bezierCurveTo(r1 - L * 0.05, y * 0.36, r0 + L * 0.82, y, r0 + L * 0.62, y);
      x.bezierCurveTo(r0 + L * 0.42, y, r0 + L * 0.22, y * 0.5, to, 0);
    }
  }
  x.closePath();
  x.restore();
}

// a pattern that runs: (u, v) along it and up it, both in its own height, laid out straight or round a circle
export const straight = (len, h) => (u, v) => [u * len, -v * h];
export const round = (r, h) => (u, v) => [(r + v * h) * Math.sin(u * TAU), -(r + v * h) * Math.cos(u * TAU)];

/** Greek key: n times along `at` (u 0 … 1). */
export function meander(x, at, n, w) {
  const step = (pts) => {
    x.beginPath();
    pts.forEach(([a, b], i) => {
      const from = pts[i - 1] || [a, b];
      for (let k = i ? 1 : 0; k <= (i ? 8 : 0); k++) {
        const t = i ? k / 8 : 0;
        const p = at(from[0] + (a - from[0]) * t, from[1] + (b - from[1]) * t);
        if (i || k) x.lineTo(...p);
        else x.moveTo(...p);
      }
    });
    x.stroke();
  };
  x.save();
  x.lineJoin = 'miter';
  x.lineCap = 'square';
  x.lineWidth = w;
  for (let i = 0; i < n; i++) step([[4, 0], [0, 0], [0, 3], [3, 3], [3, 1], [1, 1], [1, 2], [2, 2]].map(([a, b]) => [(i + a / 4) / n, b / 3]));
  x.restore();
}

/** The running wave: n crests, each curling over. */
export function waves(x, at, n, w) {
  for (let i = 0; i < n; i++) {
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      // from the last crest's foot up the back of this one …
      const t = k / 14;
      pts.push([-0.52 + 0.6 * t + 0.02 * Math.sin(t * Math.PI), 0.04 + 0.5 * Math.pow(t, 2.1)]);
    }
    for (let k = 1; k <= 40; k++) {
      // … and round into its curl
      const t = k / 40;
      const a = Math.PI * (1 - t * 2.9);
      const r = 0.42 * (1 - 0.82 * Math.pow(t, 0.8));
      pts.push([0.08 + 0.42 * 0.86 + r * Math.cos(a) * 0.86, 0.54 + r * Math.sin(a)]);
    }
    ribbon(x, pts.map(([u, v]) => at((i + 0.5 + u) / n, v)), (t) => w * (0.45 + 1.15 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.12))));
  }
  x.lineWidth = w * 0.6;
  x.beginPath();
  for (let k = 0; k <= 200; k++) x.lineTo(...at(k / 200, 0));
  x.stroke();
}

/** Leaves in a row, a bead between each and the next. */
export function leaves(x, at, n, w) {
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const half = 0.36 / n;
    x.lineWidth = w * 0.7;
    x.beginPath();
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      const side = Math.sin(t * TAU);
      x.lineTo(...at(u + half * side * (0.75 + 0.25 * Math.cos(t * TAU)), 0.5 - 0.46 * Math.cos(t * TAU)));
    }
    x.closePath();
    x.stroke();
    const a = at(u, 0.16);
    const b = at(u, 0.78);
    ribbon(x, [a, b], (t) => w * (1.5 - 1.3 * t));
    const c = at(i / n, 0.3);
    dot(x, c[0], c[1], w * 1.05);
  }
}

/** Lozenges and beads. */
export function lozenges(x, at, n, w) {
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const h = 0.33 / n;
    x.beginPath();
    for (const [a, b] of [[-h, 0.5], [0, 0.92], [h, 0.5], [0, 0.08]]) x.lineTo(...at(u + a, b));
    x.closePath();
    x.lineWidth = w * 0.7;
    x.stroke();
    const m = at(u, 0.5);
    dot(x, m[0], m[1], w * 1.1);
    const c = at(i / n, 0.5);
    dot(x, c[0], c[1], w * 0.95);
  }
}

/** Bead and reel. */
export function reels(x, at, n, w) {
  for (let i = 0; i < n; i++) {
    const h = 0.27 / n;
    x.beginPath();
    for (let k = 0; k < 28; k++) x.lineTo(...at((i + 0.4) / n + h * Math.cos((k / 28) * TAU), 0.5 + 0.34 * Math.sin((k / 28) * TAU)));
    x.closePath();
    x.lineWidth = w * 0.8;
    x.stroke();
    for (const d of [0.82, 0.98]) ribbon(x, [at((i + d) / n, 0.2), at((i + d) / n, 0.8)], () => w * 0.85);
  }
}

// ------------------------------------------------------------------ the ornaments
// (the five kinds a book can have; their names are from when they were other pictures)
export const swirl = (cx, cy, r, from, turns, dir, end = 0.12, n = 46) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = from + dir * t * turns * TAU;
    const k = r * (1 - (1 - end) * Math.pow(t, 0.75));
    pts.push([cx + k * Math.cos(a), cy + k * Math.sin(a)]);
  }
  return pts;
};

export function rosette(x, r, fine) {
  if (!fine) {
    for (let i = 0; i < 8; i++) {
      petal(x, (i / 8) * TAU + TAU / 16, r * 0.24, r, r * 0.5);
      x.fill();
    }
    dot(x, 0, 0, r * 0.15);
    return;
  }
  const w = r * 0.014;
  circle(x, r, w * 1.6);
  circle(x, r * 0.955, w * 0.7);
  beads(x, 72, r * 0.905, r * 0.0135);
  circle(x, r * 0.855, w * 0.7);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    petal(x, a, r * 0.27, r * 0.82, r * 0.205);
    x.lineWidth = w * 1.1;
    x.stroke();
    petal(x, a, r * 0.4, r * 0.7, r * 0.066);
    x.fill();
    petal(x, a + TAU / n / 2, r * 0.6, r * 0.835, r * 0.075);
    x.fill();
  }
  circle(x, r * 0.255, w * 1.5);
  circle(x, r * 0.2, w * 0.7);
  for (let i = 0; i < 8; i++) {
    petal(x, (i / 8) * TAU + TAU / 16, r * 0.045, r * 0.18, r * 0.07);
    x.fill();
  }
  dot(x, 0, 0, r * 0.03);
}

export function key(x, r, fine) {
  if (!fine) {
    // two square keys, back to back
    const s = r * 0.9;
    x.save();
    x.lineJoin = 'miter';
    x.lineWidth = r * 0.17;
    for (const m of [-1, 1]) {
      x.beginPath();
      for (const [a, b] of [[0, -0.8], [1.08, -0.8], [1.08, 0.8], [0.3, 0.8], [0.3, -0.22], [0.72, -0.22], [0.72, 0.3]]) x.lineTo(m * a * s, b * s);
      x.stroke();
    }
    x.restore();
    return;
  }
  const w = r * 0.014;
  circle(x, r, w * 1.6);
  meander(x, round(r * 0.745, r * 0.185), 20, r * 0.026);
  circle(x, r * 0.965, w * 0.7);
  circle(x, r * 0.69, w * 0.7);
  circle(x, r * 0.655, w * 1.4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + TAU / 24;
    petal(x, a, r * 0.17, r * 0.6, r * 0.2);
    x.lineWidth = w * 1.1;
    x.stroke();
    petal(x, a, r * 0.28, r * 0.5, r * 0.05);
    x.fill();
    dot(x, r * 0.575 * Math.cos(a + TAU / 24), r * 0.575 * Math.sin(a + TAU / 24), r * 0.016);
  }
  circle(x, r * 0.15, w * 1.4);
  dot(x, 0, 0, r * 0.07);
}

export function wave(x, r, fine) {
  if (!fine) {
    // a scroll curling over at both ends
    const half = swirl(r * 0.5, -r * 0.02, r * 0.46, Math.PI * 0.86, 1.45, 1, 0.14, 40).reverse();
    const all = [...half, [0, 0], ...half.map(([a, b]) => [-a, -b]).reverse()];
    ribbon(x, all, (t) => r * (0.09 + 0.17 * Math.pow(Math.sin(Math.PI * t), 1.5)));
    for (const m of [-1, 1]) dot(x, m * r * 0.5, -m * r * 0.02, r * 0.1);
    return;
  }
  const w = r * 0.014;
  circle(x, r, w * 1.6);
  circle(x, r * 0.965, w * 0.7);
  waves(x, round(r * 0.725, r * 0.225), 16, r * 0.026);
  circle(x, r * 0.69, w * 0.7);
  circle(x, r * 0.655, w * 1.4);
  // a second ring running the other way, and a boss
  x.save();
  x.scale(-1, 1);
  waves(x, round(r * 0.355, r * 0.21), 9, r * 0.024);
  x.restore();
  circle(x, r * 0.325, w * 0.7);
  for (let i = 0; i < 10; i++) {
    petal(x, (i / 10) * TAU, r * 0.075, r * 0.29, r * 0.1);
    x.fill();
  }
  dot(x, 0, 0, r * 0.045);
}

export function palmette(x, r, fine) {
  const half = (scale, n, w, spread) => {
    for (let i = -n; i <= n; i++) {
      const k = Math.abs(i) / n;
      const L = scale * (1 - 0.46 * Math.pow(k, 1.7));
      const pts = [];
      for (let j = 0; j <= 22; j++) {
        const t = j / 22;
        const a = (i / n) * spread * (0.5 + 0.62 * t);
        const d = L * (0.16 + 0.84 * t);
        pts.push([d * Math.sin(a), -d * Math.cos(a)]);
      }
      // narrow at the foot, a round club at the end
      ribbon(x, pts, (t) => w * scale * (0.28 + 0.72 * Math.pow(t, 0.9)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.86) / 0.14), 2))));
    }
  };
  if (!fine) {
    x.save();
    x.translate(0, r * 0.62);
    half(r * 1.55, 3, 0.2, 1.2);
    for (const s of [-1, 1]) ribbon(x, swirl(s * r * 0.4, r * 0.12, r * 0.3, s > 0 ? Math.PI : 0, 1.1, s, 0.2, 30), (t) => r * (0.15 - 0.07 * t));
    x.restore();
    return;
  }
  x.save();
  x.translate(0, r * 0.24);
  half(r * 1.02, 5, 0.088, 1.36);
  for (const s of [-1, 1]) {
    // the volutes it springs from, and the tendril that closes round it
    ribbon(x, swirl(s * r * 0.2, r * 0.07, r * 0.17, s > 0 ? Math.PI * 1.02 : -Math.PI * 0.02, 1.6, s, 0.1), (t) => r * (0.04 - 0.02 * t));
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const a = Math.PI * (0.93 - 0.93 * t);
      const k = r * (0.99 + 0.2 * Math.pow(t, 3)) * (1 - 0.3 * Math.pow(1 - t, 2));
      pts.push([s * k * Math.sin(a) * 0.93, -k * Math.cos(a)]);
    }
    ribbon(x, pts, (t) => r * (0.03 - 0.014 * t));
    ribbon(x, swirl(s * r * 0.31, r * 0.555, r * 0.14, s > 0 ? -Math.PI * 0.2 : -Math.PI * 0.8, 1.35, s, 0.12), (t) => r * (0.03 - 0.012 * t));
    dot(x, s * r * 0.31, r * 0.55, r * 0.022);
  }
  dot(x, 0, r * 0.02, r * 0.05);
  x.save();
  x.translate(0, r * 0.2);
  x.scale(1, -1);
  half(r * 0.4, 3, 0.13, 1.0);
  x.restore();
  x.restore();
}

export function sun(x, r, fine) {
  const ray = (a, r0, r1, w) => {
    x.save();
    x.rotate(a);
    x.beginPath();
    x.moveTo(r0, -w / 2);
    x.lineTo(r1, 0);
    x.lineTo(r0, w / 2);
    x.closePath();
    x.restore();
  };
  if (!fine) {
    for (let i = 0; i < 12; i++) {
      ray((i / 12) * TAU, r * 0.46, i % 2 ? r * 0.8 : r, r * 0.17);
      x.fill();
    }
    dot(x, 0, 0, r * 0.33);
    return;
  }
  const w = r * 0.014;
  const n = 24;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    if (i % 2 === 0) {
      ray(a, r * 0.375, r, r * 0.09);
      x.lineWidth = w;
      x.stroke();
      ray(a, r * 0.42, r * 0.86, r * 0.036);
      x.fill();
    } else {
      // a flame between two straight rays
      const pts = [];
      for (let j = 0; j <= 40; j++) {
        const t = j / 40;
        const d = r * (0.375 + 0.5 * t);
        const b = a + ((0.05 * Math.sin(t * TAU * 1.35)) / (0.6 + t)) * Math.min(1, t * 3);
        pts.push([d * Math.cos(b), d * Math.sin(b)]);
      }
      ribbon(x, pts, (t) => r * 0.062 * Math.pow(1 - t, 0.8) + 0.001);
    }
  }
  circle(x, r * 0.35, w * 1.7);
  circle(x, r * 0.31, w * 0.7);
  beads(x, 30, r * 0.268, r * 0.0125);
  circle(x, r * 0.226, w * 0.7);
  for (let i = 0; i < 8; i++) {
    petal(x, (i / 8) * TAU, r * 0.05, r * 0.2, r * 0.082);
    x.fill();
  }
  dot(x, 0, 0, r * 0.034);
}

// ------------------------------------------------------------------ lettering
const GREEK = /[\u0370-\u03ff\u1f00-\u1fff]/;
/** In capitals (Greek without its breathings and accents, as capitals are set). */
export function capitals(text) {
  return Array.from(String(text))
    .map((ch) => (GREEK.test(ch) ? ch.normalize('NFD').replace(/\u0345/g, 'ι').replace(/[\u0300-\u036f]/g, '') : ch))
    .join('')
    .toUpperCase();
}

/** A run of type: { font, size, track (between letters, em), up: how far below the middle its baseline goes (em) }. */
const FACE = {
  caps: { font: (s) => `400 ${s}px ${SERIF}`, track: 0.105, up: 0.345 },
  roman: { font: (s) => `400 ${s}px ${SERIF}`, track: 0.006, up: 0.26 },
  italic: { font: (s) => `italic 400 ${s}px ${SERIF}`, track: 0.006, up: 0.26 },
  small: { font: (s) => `400 ${s}px ${CAPS}`, track: 0.085, up: 0.235 },
};
// (type is measured and drawn at a hundred times its size in cm: a canvas rounds small sizes)
const BIG = 100;
function width(x, text, face, size) {
  x.font = FACE[face].font(BIG);
  return ((x.measureText(text).width / BIG) + FACE[face].track * (Array.from(text).length - 1)) * size;
}
/** Write at (px, py): the middle of the letters' height at py; align 0 left … 0.5 middle … 1 right. */
function write(x, text, face, size, px, py, align = 0) {
  const F = FACE[face];
  const all = width(x, text, face, size);
  x.save();
  x.translate(px - all * align, py + F.up * size);
  x.scale(size / BIG, size / BIG);
  x.font = F.font(BIG);
  x.textAlign = 'left';
  x.textBaseline = 'alphabetic';
  // letter by letter where it is spaced (with the kerning of each pair)
  let at = 0;
  const cs = Array.from(text);
  if (F.track < 0.03) x.fillText(text, 0, 0);
  else
    cs.forEach((c, i) => {
      x.fillText(c, at, 0);
      const pair = i < cs.length - 1 ? x.measureText(c + cs[i + 1]).width - x.measureText(cs[i + 1]).width : 0;
      at += pair + F.track * BIG;
    });
  x.restore();
  return all;
}
function cut(x, text, face, size, room) {
  if (width(x, text, face, size) <= room) return text;
  let t = Array.from(text);
  while (t.length > 1 && width(x, t.join('') + '…', face, size) > room) t = t.slice(0, -1);
  return t.join('').replace(/[\s,.:;·–—-]+$/, '') + '…';
}
/** Break a text into at most n lines as even as they can be: the narrowest column that n lines of it fit into. */
function evenly(x, text, face, n) {
  const pieces = piecesOf(text);
  const join = (a, b) => pieces.slice(a, b).map((p, i) => (i && p.space ? ' ' : '') + p.text).join('');
  if (n <= 1 || pieces.length < 2) return [text];
  const known = new Map();
  const w = (a, b) => {
    const key = a * 1000 + b;
    if (!known.has(key)) known.set(key, width(x, join(a, b), face, 1));
    return known.get(key);
  };
  const fill = (room) => {
    const lines = [];
    for (let from = 0; from < pieces.length; ) {
      let to = from + 1;
      while (to < pieces.length && w(from, to + 1) <= room) to++;
      lines.push(join(from, to));
      from = to;
    }
    return lines;
  };
  let lo = Math.max(...pieces.map((_, i) => w(i, i + 1)));
  let hi = w(0, pieces.length);
  if (fill(lo).length <= n) return fill(lo);
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (fill(mid).length <= n) hi = mid;
    else lo = mid;
  }
  return fill(hi);
}

// ------------------------------------------------------------------ the title, in the place a cover leaves for it
const HAN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const GOLD = '#d9ab5f';

/** The title set into a box w × h: { rows: [{ text, face, size, y }], high }, as large as it goes. */
function setTitle(x, main, rest, w, h, most) {
  const upper = isPlainTitle(main); // (Co, pH, TiO₂ mean something else in capitals)
  const text = upper ? capitals(main) : main;
  const face = upper ? 'caps' : 'roman';
  const under = HAN.test(rest) ? 'roman' : 'italic'; // (Chinese has no italic: a browser only slants it)
  const lay = (t, f, size, lead) => {
    for (let n = 1; n <= 9; n++) {
      const lines = evenly(x, t, f, n);
      if (lines.every((l) => width(x, l, f, size) <= w)) return { lines, high: lines.length * size * lead };
      if (lines.length < n) return null;
    }
    return null;
  };
  const least = most * 0.36;
  for (let size = most; size >= least; size *= 0.92) {
    const small = Math.max(size * 0.5, least * 0.92);
    const head = lay(text, face, size, 1.22);
    if (!head) continue;
    const foot = rest && small < size ? lay(rest, under, small, 1.24) : null;
    const gap = foot ? size * 0.34 : 0;
    const high = head.high + gap + (foot ? foot.high : 0);
    if ((rest && !foot) || high > h || head.lines.length > (size > most * 0.6 ? 4 : 8)) continue;
    const rows = head.lines.map((l, i) => ({ text: l, face, size, y: (i + 0.5) * size * 1.22 }));
    if (foot) foot.lines.forEach((l, i) => rows.push({ text: l, face: under, size: small, y: head.high + gap + (i + 0.5) * small * 1.24 }));
    return { rows, high };
  }
  // far too long: what fits of it, without what follows it
  const n = Math.max(1, Math.floor(h / (least * 1.22)));
  const lines = evenly(x, main, 'roman', Math.max(n, 9)).slice(0, n).map((l, i, all) => cut(x, i === n - 1 && all.length === n ? l + '…' : l, 'roman', least, w));
  return { rows: lines.map((l, i) => ({ text: l, face: 'roman', size: least, y: (i + 0.5) * least * 1.22 })), high: lines.length * least * 1.22 };
}

/** Chinese set upright, from the top down, its columns from the right to the left. */
const TURNED = { '，': '︐', '。': '︒', '、': '︑', '：': '︓', '；': '︔', '！': '︕', '？': '︖', '（': '︵', '）': '︶', '《': '︽', '》': '︾', '〈': '︿', '〉': '﹀', '「': '﹁', '」': '﹂', '『': '﹃', '』': '﹄', '“': '﹁', '”': '﹂' };
function upright(x, main, rest, w, h, most) {
  // one cell to a character; a run of Latin lies on its side
  const cells = (t) => t.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\p{P}](?<![\x00-\x7f–—-])|(?:(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])(?:[^\p{P}]|[\x00-\x7f–—-]))+/gu) || [];
  const long = (c, size) => (Array.from(c).length === 1 ? size * 1.08 : width(x, c.trim(), 'roman', size * 0.86) + size * 0.3);
  const fold = (t, size, room) => {
    const cols = [[]];
    let at = 0;
    for (const c of cells(t)) {
      const l = long(c, size);
      if (l > room) return null;
      if (at + l > room && !/^\p{P}$/u.test(c)) {
        cols.push([]);
        at = 0;
      }
      cols.at(-1).push(c);
      at += l;
    }
    return cols;
  };
  for (let size = most; size > most * 0.3; size *= 0.92) {
    const small = size * 0.55;
    const head = fold(main, size, h);
    const foot = rest ? fold(rest, small, h) : [];
    if (!head || !foot) continue;
    const wide = head.length * size * 1.16 + (foot.length ? size * 0.2 + foot.length * small * 1.2 : 0);
    if (wide <= w) return { cols: [...head.map((c) => ({ c, size, step: size * 1.16 })), ...foot.map((c, i) => ({ c, size: small, step: small * 1.2, gap: i ? 0 : size * 0.2 }))], wide, long };
  }
  return null;
}
function writeUpright(x, set, px, py, h, w) {
  let cx = px + w / 2 + set.wide / 2;
  const first = set.cols[0].c.reduce((n, c) => n + set.long(c, set.cols[0].size), 0);
  const top = py + Math.max(0, h - Math.min(h, first)) / 2;
  for (const { c, size, step, gap = 0 } of set.cols) {
    cx -= gap + step / 2;
    let y = top;
    for (const cell of c) {
      const l = set.long(cell, size);
      if (Array.from(cell).length === 1) write(x, TURNED[cell] || cell, 'roman', size, cx, y + l / 2, 0.5);
      else {
        x.save();
        x.translate(cx, y + l / 2);
        x.rotate(Math.PI / 2);
        write(x, cell.trim(), 'roman', size * 0.86, 0, 0, 0.5);
        x.restore();
      }
      y += l;
    }
    cx -= step / 2;
  }
}

/** Letters a title into the place its cover leaves for it (../covers/types.ts). */
export function letter(x, title, place, k) {
  const [main, rest] = titleParts(title);
  if (!main) return;
  const { x: px, y: py, w, h, top, left, upright: up } = place;
  const most = place.most || 1.4 * k;
  if (up && HAN.test(main)) {
    const set = upright(x, main, rest, w, h, most) || upright(x, main, '', w, h, most);
    if (set) return writeUpright(x, set, px, py, h, w);
  }
  // (Latin on a tall slip: whole lines, turned to read from the top down)
  const [W, H] = up ? [h, w] : [w, h];
  const set = setTitle(x, main, rest, W, H, most);
  x.save();
  if (up) {
    x.translate(px + w, py);
    x.rotate(Math.PI / 2);
  } else x.translate(px, py);
  const from = top && !up ? 0 : (H - set.high) / 2;
  for (const r of set.rows) write(x, r.text, r.face, r.size, left && !up ? 0 : W / 2, from + r.y, left && !up ? 0 : 0.5);
  x.restore();
}

/** A cover (../covers) of a book W × H cm, with its title. */
export function coverArt(title, cover, W, H, aniso, res = 72) {
  const x = sheet(W, H, Math.min(res, 1024 / W));
  const k = Math.min(W / 15.5, H / 22);
  const pen = {
    x, W, H, k,
    foil: () => coat(x, FOIL),
    blind: () => coat(x, BLIND),
    label: () => coat(x, LABEL),
    clear: (draw) => {
      x.save();
      x.globalCompositeOperation = 'source-over';
      coat(x, '#000');
      draw();
      x.restore();
    },
  };
  x.save();
  pen.blind();
  cover.draw(pen);
  x.restore();
  x.globalCompositeOperation = 'lighter';
  pen.foil();
  letter(x, title, cover.title({ W, H, k }), k);
  return stamped(x, { cloth: cover.cloth, foil: cover.foil || GOLD, label: cover.label }, aniso);
}
