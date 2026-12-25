// A book's colours, and the little that is painted here: a picture cover, a shut book's headband, the page that stands in
// while the real one is drawn. (Lettering and ornament: stamping.js. Paper: papermaps.js. Cloth and leather: binding.js.)

import * as THREE from 'three';
import { hash01, rng, clamp } from './anim.js';
import { defaultBinding } from './binding.js';

export const FONTS = {
  caps: '"Folio Caps", "Folio Serif", Georgia, serif',
  serif: '"Folio Serif", "Iowan Old Style", Georgia, serif',
};

// Binding cloths, sampled from the kinds of colours seen on the reference shelf.
export const CLOTH_NAMES = {
  '#7c1d25': 'Morocco red',
  '#b23a2e': 'Vermilion',
  '#571f30': 'Burgundy',
  '#4a3560': 'Aubergine',
  '#1d2f52': 'Navy',
  '#2d5a8a': 'Cobalt',
  '#567a8c': 'Slate blue',
  '#1f4a3d': 'Bottle green',
  '#5f6b3a': 'Moss',
  '#93a08c': 'Sage',
  '#c79b3b': 'Ochre',
  '#b68a5c': 'Tan',
  '#6a4530': 'Chestnut',
  '#d8cfbc': 'Linen',
  '#8b8780': 'Grey',
  '#29292c': 'Black',
};
export const CLOTHS = Object.keys(CLOTH_NAMES);

// ---------------------------------------------------------------- colour helpers
export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
}
export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function hexToHsl(hex) {
  let [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}
function hslToHex(h, s, l) {
  const f = (n) => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return rgbToHex([f(0) * 255, f(8) * 255, f(4) * 255]);
}

/** Turn an arbitrary colour into something that reads as bookcloth. */
export function clothify(hex) {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h, clamp(s * 0.85, 0.04, 0.62), clamp(l, 0.16, 0.74));
}

/** Choose the binding look for a book. */
export function chooseLook(id, title, analysis) {
  const r = rng(hash01(id + title));
  let cloth;
  if (analysis && analysis.designed && (analysis.edge || analysis.dominant)) {
    cloth = clothify(analysis.edge || analysis.dominant);
  } else {
    cloth = CLOTHS[Math.floor(hash01(title || id, 7) * CLOTHS.length)];
  }
  const dark = luminance(cloth) < 0.3;
  // stamped foils: gold, pale gold or ivory on dark cloth (the same family on every book), ink colours on light
  const foils = dark ? ['#d9ab5f', '#e2c48a', '#f0ece2'] : ['#1d1b19', '#7a1f2b', '#1f3b7a', '#1d1b19'];
  const accent = foils[Math.floor(r() * foils.length)];
  const ink = dark ? '#efebe2' : '#1f1d1a';
  const motifs = ['rings', 'grid', 'waves', 'stack', 'orbit'];
  return {
    cloth,
    ink,
    accent,
    spineStyle: 'serif', // every book in the same type (see makeSpineCanvas); Details offers mono and sans
    type: 2,
    motif: motifs[Math.floor(r() * motifs.length)],
    coverMode: analysis && analysis.designed ? 'image' : 'cloth',
    material: defaultBinding(),
  };
}

/** Palette for the "color" theme, derived from the selected book. */
export function themePalette(look) {
  // the wall: the cloth's colour, for every hue equally deep: dark enough for gilt letters, light enough that sun, lamplight
  // and the books' shadows show on it. A cloth with hardly any colour of its own gives a warm grey-brown.
  const [h, s] = hexToHsl(look.cloth);
  const depth = (h, s) => {
    let lo = 0.05, hi = 0.6;
    for (let i = 0; i < 12; i++) {
      const l = (lo + hi) / 2;
      if (luminance(hslToHex(h, s, l)) > 0.046) hi = l;
      else lo = l;
    }
    return new THREE.Color(hslToHex(h, s, lo));
  };
  const own = clamp((s - 0.08) / 0.2, 0, 1);
  const bg = '#' + depth(h, clamp(s, 0.08, 0.38)).lerp(depth(28 / 360, 0.17), 0.85 * (1 - own)).getHexString();
  const foil = look.accent && luminance(look.accent) > 0.3 ? look.accent : null;
  const fg = foil || hslToHex(h, clamp(s + 0.15, 0.25, 0.6), 0.78);
  return { bg, fg };
}

// ---------------------------------------------------------------- texture helpers
export function canvasTexture(canvas, { srgb = true, repeat = null, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.needsUpdate = true;
  return t;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

// The words of no page in particular, so far out of focus that only their grey is left.
const WORDS = 'sed haec omnia quae ante oculos sunt fugiunt atque inter se mutantur neque quisquam eorum manet ut fuit nam et is qui spectat alius est quam qui modo spectabat et quod spectatur iam praeteriit itaque nihil tenemus nisi quod transit'.split(' ');

/**
 * A page that stands in for one still being drawn: its own paper with its text not yet in focus, so the real one comes up
 * out of it rather than over it. lines: false, a blank leaf. tone: a scan's own paper.
 */
export function standInPage(aspect = 0.7, { lines = true, tone = null } = {}) {
  const w = lines ? 384 : 8;
  const h = Math.round(w / aspect);
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.fillStyle = tone || '#ffffff';
  ctx.fillRect(0, 0, w, h);
  if (!lines) return c;
  const page = makeCanvas(w, h);
  const p = page.getContext('2d');
  const r = rng(0.3);
  const size = w * 0.031;
  const [left, right, top, foot] = [w * 0.135, w * 0.865, h * 0.115, h * 0.875];
  p.font = `${size}px ${FONTS.serif}`;
  p.fillStyle = '#000';
  let k = 0;
  let indent = 0;
  for (let y = top; y < foot; y += size * 1.42) {
    // a line, filled out to its measure; now and then a paragraph ends
    const end = r() < 0.13 ? left + (right - left) * (0.25 + 0.5 * r()) : 0;
    const line = [];
    let x = left + indent;
    const room = end || right;
    for (;;) {
      const word = WORDS[k++ % WORDS.length];
      const l = p.measureText(word).width;
      if (x + l > room) break;
      line.push([word, x]);
      x += l + size * 0.26;
    }
    const slack = end || line.length < 2 ? 0 : (right - (x - size * 0.26)) / (line.length - 1);
    line.forEach(([word, at], i) => p.fillText(word, at + slack * i, y));
    indent = end ? size * 1.4 : 0;
  }
  // out of focus: small, and large again
  const small = makeCanvas(w / 6, h / 6);
  const sc = small.getContext('2d');
  sc.imageSmoothingQuality = 'high';
  sc.drawImage(page, 0, 0, small.width, small.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha = 0.5;
  ctx.drawImage(small, 0, 0, w, h);
  page.width = page.height = 1;
  return c;
}

/** A PDF's own first page as a cover: as large as the board, cut off where it is too long or too wide. */
export function coverPicture(image, aspect) {
  const { width: iw, height: ih } = image;
  const W = Math.round(Math.min(1024, Math.max(512, Math.min(iw, ih * aspect))));
  const H = Math.round(W / aspect);
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  const s = Math.max(W / iw, H / ih);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(image, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s);
  return c;
}

/** A picture as a binding's artwork: printed on it, nothing pressed in (alpha 0; a canvas would lose the colours under it). */
export function printedTexture(canvas, aniso = 8) {
  const { width: W, height: H } = canvas;
  const from = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const out = new Uint8Array(from.length);
  for (let y = 0; y < H; y++) out.set(from.subarray(y * W * 4, (y + 1) * W * 4), (H - 1 - y) * W * 4); // (rows from the bottom up)
  for (let i = 3; i < out.length; i += 4) out[i] = 0;
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

/**
 * A shut book's headband: silk in two colours wound over a core, as in the open one (bookmats.makeBandMaterial). u: one
 * turn of each colour, leaning; v: round the core. Kept by colour.
 */
const bands = new Map();
export function bandPicture(light, deep) {
  const key = light + deep;
  if (bands.has(key)) return bands.get(key);
  const [W, H] = [64, 32];
  const two = [light, deep].map(hexToRgb);
  const px = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const turn = 2 * ((x + 0.5) / W) + (y + 0.5) / H + 0.12 * Math.sin((y / H) * 2 * Math.PI);
      const across = (turn % 1) * 2 - 1; // −1 … 1 over one turn of silk
      const k = Math.sqrt(1 - 0.75 * across ** 4) * (0.94 + 0.06 * Math.cos(across * 14)); // round, and of single threads
      const c = two[Math.floor(turn) % 2];
      for (let i = 0; i < 3; i++) px[(y * W + x) * 4 + i] = c[i] * k;
      px[(y * W + x) * 4 + 3] = 255;
    }
  const t = new THREE.DataTexture(px, W, H, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  bands.set(key, t);
  return t;
}
