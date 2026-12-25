// What years and hands leave on a book: its age and its wear, as one history that every part of it shares.
//
//  - Air and light brown paper from its edges inward, unevenly, the leaves next to the boards most. Rust and mould make
//    spots (foxing) where it was damp: each has its place in the book, and goes through a few leaves, growing and fading.
//    Some books once got wet at a corner; the water left a line where it stopped.
//  - Hands leave grease and dust where they hold the leaves, bend their corners soft, fray their edges, and do it more in
//    the parts that were read more. The same parts are grey on the outside, along the fore-edge.
//  - A binding is rubbed where it touches the shelf and the hand: corners, edges, the ends of the spine. The threads that
//    stand up lose their colour first, then all of them; at last the board shows. Light bleaches the spine.
//
// The marks on a leaf are worked out on the graphics chip once, when it is first wanted, and kept as two pictures
// (`Years`): so every leaf has its own, and a page costs no more to draw than a new one. Nothing is stored: a book's
// history follows from its id (`seedOf`), and is the same every time.

import * as THREE from 'three';

/** A book's own number, 0 … 1: which spots it has, and where it was read. */
export function seedOf(meta) {
  let h = 2166136261;
  for (const c of String((meta && meta.id) || '')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

// ------------------------------------------------------------------ what every shader shares
// (whole numbers, so that every chip gets the same)
const HASH = /* glsl */ `
uvec3 mixed(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 rnd(vec3 p) { return vec3(mixed(uvec3(ivec3(floor(p)) + 65536)) >> 8u) / 16777216.0; }
`;
export const NOISE_GLSL = /* glsl */ `
// white noise without sin(): the sin-based hash turns into visible patterns on some mobile GPUs
float folioHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float folioNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(folioHash(i), folioHash(i + vec2(1.0, 0.0)), f.x), mix(folioHash(i + vec2(0.0, 1.0)), folioHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;
/** GLSL. Needs NOISE_GLSL. */
export const YEARS_GLSL = /* glsl */ `
// Stains take light out as dyes do: twice as much of one squares what is left. So a faint one is yellow, a strong one
// brown, without anyone choosing the colours. How much of each part of the light one measure of it takes:
vec3 folioStain(float tone, float fox, float grime) {
  return exp(-(tone * vec3(0.1, 0.275, 0.63) + fox * vec3(0.19, 0.5, 0.98) + grime * vec3(0.31, 0.37, 0.47)));
}
// How much leaf k of n was handled, 0 … 1: more at the front, and wherever the book was read again.
float folioUsed(float k, float n, float seed) {
  float slow = folioNoise(vec2(k * 0.019 + seed * 91.7, 3.3));
  float near = folioNoise(vec2(k * 0.17 + seed * 37.1, 8.1));
  float front = exp(-max(0.0, k) / (4.0 + 0.05 * n));
  return clamp(0.22 + 0.85 * smoothstep(0.3, 0.8, slow) + 0.3 * front + 0.5 * (near - 0.5), 0.05, 1.0);
}
// The cut edges of the leaves. x: cm along (from the spine, or from the foot), k: which leaf, face: 0 head, 1 tail, 2
// fore-edge; size: a page; years: toning, foxing, wear, how many leaves; l: the stack's own light and dark.
vec3 folioEdges(float x, float k, float face, vec2 size, vec4 years, float seed, inout float l) {
  float n = years.w;
  // single leaves and whole sections took the air differently
  float leaf = folioNoise(vec2(k * 0.83, x * 0.16 + 5.0 * face));
  float part = folioNoise(vec2(k * 0.07 + seed * 50.0, 1.7 + face));
  float cloud = folioNoise(vec2(x * 0.55 + seed * 20.0, k * 0.035 + 9.0 * face));
  float tone = years.x * (0.75 + 0.5 * leaf + 0.55 * (part - 0.5) + 0.45 * (cloud - 0.5));
  // dust settles on the head
  float dust = years.x * (face < 0.5 ? 0.75 + 0.5 * cloud : 0.12);
  // spots go over several leaves at once
  float f = 0.6 * folioNoise(vec2(x * 7.0 + seed * 70.0, k * 0.3)) + 0.4 * folioNoise(vec2(x * 17.0, k * 0.8));
  f *= folioNoise(vec2(x * 0.9 + 4.0, k * 0.03 + seed * 30.0));
  float fox = years.y * 0.42 * smoothstep(0.36, 0.62, f);
  // hands: along the fore-edge, below the middle most, on the leaves that were read
  float used = folioUsed(k, n, seed);
  float held = face > 1.5 ? 0.3 + 1.25 * exp(-pow((x / size.y - 0.37) / 0.19, 2.0)) : 0.22 + 0.5 * smoothstep(0.45, 1.0, x / size.x);
  float grime = years.z * held * used * (0.65 + 0.7 * cloud) * (0.8 + 0.4 * leaf);
  l = pow(max(l, 0.05), 1.0 + 0.9 * years.z * used + 0.3 * years.x); // (frayed leaves lie less close)
  return folioStain(tone, fox, 1.3 * grime + 0.6 * dust);
}
`;

// ------------------------------------------------------------------ the binding
export const SCUFF_CM = 12;
/** GLSL: cloth and leather rubbed, bleached and knocked about. tScuff: clouds (R), scratches (G), specks (B), fray (A). */
export const RUB_GLSL = /* glsl */ `
uniform sampler2D tScuff;
// How far a spot is rubbed: x, the threads that have lost their colour; y, worn through to the board. W: the book's wear;
// d, c: how far it is from an edge and from a corner (cm); extra: rubbed there besides; h: how high the thread or grain
// stands there. What stands up goes first.
vec2 folioRub(float W, float d, float c, float extra, float h, vec4 z) {
  // (nothing is rubbed along a neat line: both distances waver)
  d *= 0.45 + 1.1 * z.r;
  c = max(0.0, c * (0.55 + 0.9 * z.r) + 0.3 * (z.a - 0.5));
  float m = W * ((0.85 * exp(-d / 0.09) + 0.55 * exp(-d / 0.4)) * (0.35 + 1.3 * z.r) + (0.75 + 0.85 * W) * exp(-pow(c / (0.22 + 0.42 * W), 1.35)) + extra) + 0.5 * W * z.g;
  return vec2(smoothstep(-0.28, 0.28, m - 1.32 + h), smoothstep(1.62, 1.86, m + 0.7 * (z.a - 0.5) - 0.25 * h));
}
// what is under the colour: the undyed middle of the yarn, or raw hide. (A pale cloth gets dirty rather than paler)
vec3 folioUnder(vec3 dye, float leather) {
  float l = dot(dye, vec3(0.2126, 0.7152, 0.0722));
  vec3 cloth = mix(mix(dye * 1.15, vec3(0.42, 0.365, 0.285), 0.42), dye * vec3(0.66, 0.62, 0.55), smoothstep(0.22, 0.5, l));
  vec3 hide = mix(mix(dye, vec3(0.4, 0.24, 0.125), 0.62), dye * vec3(0.7, 0.6, 0.48), smoothstep(0.22, 0.5, l));
  return mix(cloth, hide, leather);
}
const vec3 FOLIO_BOARD = vec3(0.34, 0.285, 0.21); // grey pasteboard
// years of daylight on it
vec3 folioSunned(vec3 c, float sun) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(c, mix(c, vec3(l), 0.4) * vec3(1.32, 1.22, 1.02) + vec3(0.035, 0.03, 0.02), sun);
}
`;
const SCUFF = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tCloud;
${HASH}
// scratches: one to a cell, thin, a little bent, fading at either end
float scratches(float n, float often, float salt) {
  vec2 p = vUv * n, i0 = floor(p);
  float v = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = i0 + vec2(x, y);
    vec3 a = rnd(vec3(mod(c, n), salt)), b = rnd(vec3(mod(c, n), salt + 9.0));
    if (a.z > often) continue;
    vec2 d = p - c - a.xy;
    float dir = 6.2831853 * b.x;
    vec2 t = vec2(cos(dir), sin(dir));
    float s = dot(d, t), u = dot(d, vec2(-t.y, t.x)) - 0.35 * (b.y - 0.5) * s * s;
    float wide = (0.006 + 0.016 * b.z * b.z) * n / 8.0;
    v = max(v, (0.4 + 0.6 * b.y) * smoothstep(0.95, 0.2, abs(s)) * smoothstep(wide * 1.7, wide * 0.4, abs(u)));
  }
  return v;
}
float specks(float n, float salt) {
  vec2 p = vUv * n, i0 = floor(p);
  float v = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = i0 + vec2(x, y);
    vec3 a = rnd(vec3(mod(c, n), salt)), b = rnd(vec3(mod(c, n), salt + 9.0));
    if (a.z > 0.4) continue;
    vec2 q = (p - c - a.xy) * vec2(0.6 + a.z, 0.6 + 0.9 * b.z) + 0.22 * (texture2D(tCloud, vUv * 3.0 + b.xy).ba - 0.5);
    v = max(v, (0.15 + 0.85 * b.y * b.y) * smoothstep(1.0, 0.1, length(q) / (0.05 + 0.24 * b.x * b.x * b.x)));
  }
  return v;
}
void main() {
  float g = max(scratches(8.0, 0.5, 5.0), 0.8 * scratches(20.0, 0.35, 25.0));
  gl_FragColor = vec4(texture2D(tCloud, vUv).r, g, max(specks(30.0, 45.0), specks(64.0, 65.0)), texture2D(tCloud, vUv * 6.0).a);
}`;

/**
 * A board's corners, knocked: x, y from its middle, fore: on which side its fore-edge is (±1); moves by [dx, dy, dz].
 * hurt: { wear, seed }.
 */
export function knocked(hurt, x, y, W, H, fore, which = 0) {
  const a = Math.max(0, W / 2 - fore * x);
  const b = Math.max(0, H / 2 - Math.abs(y));
  const r = (m) => Math.abs(Math.sin((hurt.seed * 97 + which * 5.3 + (y > 0 ? 2.1 : 0)) * m)); // (each corner its own knocks)
  const k = hurt.wear * (0.25 + r(41.7)) * 0.17 * Math.exp(-(a * a + b * b) / 0.22);
  const lean = 0.35 + 0.65 * r(17.9);
  return [-fore * k * lean, -Math.sign(y) * k * (1.35 - lean), k * 0.9 * (r(63.1) - 0.5)];
}

// ------------------------------------------------------------------ worked out per leaf
const VERT = 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
// Clouds of four sizes that repeat (4, 8, 16 and 32 across), each with its finer parts.
const CLOUDS = /* glsl */ `
varying vec2 vUv;
${HASH}
float wave(vec2 u, float n, float salt) {
  vec2 p = u * n, i = floor(p), f = p - i;
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define at(d) rnd(vec3(mod(i + d, n), salt)).x
  return mix(mix(at(vec2(0.0)), at(vec2(1.0, 0.0)), f.x), mix(at(vec2(0.0, 1.0)), at(vec2(1.0)), f.x), f.y);
}
float cloud(float n, float salt) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * wave(vUv, n, salt + float(i)); n *= 2.0; a *= 0.5; }
  return clamp((v / 0.96875 - 0.5) * 1.7 + 0.5, 0.0, 1.0);
}
void main() { gl_FragColor = vec4(cloud(4.0, 3.0), cloud(8.0, 23.0), cloud(16.0, 43.0), cloud(32.0, 63.0)); }`;

const LEAF = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tCloud;
uniform vec2 size; // the page (cm)
uniform vec4 leaf; // which, of how many, the book's number, toning
uniform vec4 book; // … and four more made from it
uniform vec2 K; // foxing, wear
${HASH}
${NOISE_GLSL}
${YEARS_GLSL}
// how much this leaf was handled
float worn() { return K.y * (0.6 + 0.4 * folioUsed(leaf.x, leaf.y, leaf.z)); }
#define cloudAt(p) texture2D(tCloud, p)
`;

// tone (R), foxing (G), what hands left on the front (B) and on the back (A); a full channel is FULL measures
const FULL = 2;
const STAIN = /* glsl */ `${LEAF}
// Spots of one size: one to a cell (cm), each through so many leaves of the book.
float spots(vec2 p, float cell, float deep, float often, vec2 wide, float strong, float salt) {
  float k = leaf.x;
  vec2 i0 = floor(p / cell);
  float v = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = i0 + vec2(x, y);
    float z = k / deep + rnd(vec3(c, salt + floor(book.x * 4096.0))).x;
    float zi = floor(z);
    z -= zi;
    vec3 a = rnd(vec3(c, salt + floor(book.y * 4096.0) + 131.0 * zi));
    vec2 at = (c + 0.1 + 0.8 * a.xy) * cell;
    // they come where it was damp: here a crowd of them, there none
    float damp = cloudAt(at * 0.041 + book.zw + k * 0.0004).r;
    float edge = min(min(at.y, size.y - at.y), size.x - at.x);
    damp += 0.16 * exp(-max(0.0, edge) / 2.0) - 0.05;
    if (a.z > often * smoothstep(0.36, 0.78, damp)) continue;
    vec3 b = rnd(vec3(c + 0.5, salt + 7.0 + floor(book.z * 4096.0) + 57.0 * zi));
    float grown = smoothstep(0.0, 0.35, z) * smoothstep(1.0, 0.55, z);
    float R = mix(wide.x, wide.y, b.x * b.x) * (0.45 + 0.55 * sqrt(K.x)) * (0.55 + 0.45 * grown);
    vec2 d = p - at;
    if (dot(d, d) > 9.0 * R * R) continue;
    // the outline creeps along the fibres
    vec4 w = cloudAt(d * 0.05 / R + b.yz);
    vec4 w1 = cloudAt(d * 0.21 / R + b.zy);
    float r = length(d * (0.8 + 0.4 * b.yz) + R * (1.0 * (w.ba - 0.5) + 0.4 * (w1.ba - 0.5))) / R;
    // some are soft all through, some an even stain that stopped at a line, some have the rust in the middle
    float soft = exp(-1.9 * r * r);
    float even = smoothstep(1.35, 0.62, r) * (0.55 + 0.35 * smoothstep(0.25, 0.9, r)) * (0.6 + 0.8 * w1.r);
    float s = mix(soft, even, 0.75 * smoothstep(0.4, 0.8, b.y)) * (0.35 + 0.65 * b.z);
    s += step(0.62, b.z) * 0.75 * exp(-26.0 * r * r);
    s *= strong * grown;
    v += s * (1.0 - 0.35 * v);
  }
  return v;
}
// What hands leave: a grey that has built up where the thumb lies, and a few touches one can still make out.
float hands(vec2 p, float face, vec4 c, vec4 f) {
  vec2 q = vec2(size.x - p.x, p.y);
  float lo = exp(-pow(length(q * vec2(0.85, 0.6)) / 1.9, 1.5));
  float hi = exp(-pow(length(vec2(q.x, size.y - p.y) * vec2(0.9, 0.7)) / 1.3, 1.5));
  float side = exp(-q.x / 0.55) * exp(-pow((p.y / size.y - 0.38) / 0.2, 2.0));
  float v = (0.62 * lo + 0.3 * hi + 0.36 * side) * (0.3 + 1.0 * c.b + 0.5 * f.g) + 0.05 * c.g;
  for (float i = 0.0; i < 5.0; i++) {
    vec3 a = rnd(vec3(leaf.x * 2.0 + face, i, 300.0 + floor(book.w * 4096.0)));
    vec3 b = rnd(vec3(leaf.x * 2.0 + face, i, 700.0 + floor(book.x * 4096.0)));
    vec2 at = vec2(0.35 + 2.0 * a.x * a.x, i < 4.0 ? 0.7 + 0.42 * size.y * a.y * a.y : size.y - 0.8 - 2.0 * a.y);
    float turn = 0.5 + 0.9 * (b.x - 0.5);
    vec2 d = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * (q - at);
    float r = length(d / vec2(0.85 + 0.3 * b.y, 0.6)) + 0.55 * (f.r - 0.5) + 0.3 * (c.a - 0.5);
    v += 0.42 * a.z * a.z * smoothstep(1.05, 0.35, r) * (0.5 + f.b);
  }
  // the edges themselves, where every finger goes
  float e = min(min(p.y, size.y - p.y), q.x);
  v += (0.42 * exp(-e / 0.07) + 0.18 * exp(-e / 0.35)) * (0.3 + 1.2 * c.b);
  return v;
}
void main() {
  vec2 p = vUv * size;
  float k = leaf.x, n = leaf.y, tone = leaf.w;
  // (from one leaf to the next the clouds move on a third of a millimetre)
  vec2 go = book.xy * 3.0 + k * vec2(0.0011, 0.0007);
  vec4 c = cloudAt(p * 0.031 + go);
  vec4 f = cloudAt(p * 0.17 + go.yx * 1.7);
  float dh = size.y - p.y, dt = p.y, df = size.x - p.x;
  float outer = exp(-min(k + 0.5, n - 0.5 - k) / (2.5 + 0.012 * n));
  outer = min(outer, 1.0);

  // air and light come in from the edges, further here than there, and further with the years
  float T = 0.0;
  if (tone > 0.0) {
    float reach = (0.5 + 1.9 * tone) * (1.0 + 0.7 * outer);
    vec4 far = reach * vec4(1.15, 0.7, 1.0, 0.5) * (0.35 + 1.3 * vec4(cloudAt(vec2(p.x * 0.05, 0.1) + go).g, cloudAt(vec2(p.x * 0.05, 0.6) + go).g, cloudAt(vec2(0.3, p.y * 0.05) + go).g, 0.5));
    vec4 d = max(vec4(0.0), vec4(dh, dt, df, p.x) + (0.9 * (c.b - 0.5) + 0.35 * (f.g - 0.5)) * min(1.0, reach));
    vec4 in4 = exp(-pow(d / far, vec4(1.1))) * vec4(0.85, 0.6, 0.75, 0.25 * outer);
    T = 1.0 - (1.0 - in4.x) * (1.0 - in4.y) * (1.0 - in4.z) * (1.0 - in4.w);
    // the very edge, burnt brown
    float e = min(min(dh, dt), df);
    T += (0.3 * exp(-e / 0.09) + 0.12 * exp(-e / 0.4)) * (0.5 + c.a) * tone;
    T *= 0.72 + 0.56 * f.r;
    // and over the whole sheet, in clouds; the boards' acid goes into the leaves next to them
    T += 0.3 * (c.r - 0.3) + 0.12 * (f.g - 0.5) + outer * (0.3 + 0.35 * c.g);
    T = max(0.0, T) * tone;
  }

  // foxing: specks, spots, and wide stains made of many
  float F = 0.0;
  if (K.x > 0.0) {
    float x = K.x;
    F = 0.75 * spots(p, 0.36, 2.0, 0.55 * x, vec2(0.02, 0.075), 0.8, 11.0);
    F += spots(p, 0.95, 5.0, 0.5 * x, vec2(0.05, 0.24), 0.85, 211.0);
    F += spots(p, 2.3, 9.0, 0.5 * x * x, vec2(0.2, 0.62), 0.55, 411.0);
    float wide = spots(p, 5.0, 16.0, 0.75 * smoothstep(0.35, 1.0, x), vec2(0.7, 1.9), 0.5, 611.0);
    F += wide * (0.35 + 1.1 * f.b) + 0.35 * wide * smoothstep(0.58, 0.8, f.a);
    F *= 0.35 + 0.65 * sqrt(x);
    F *= 1.0 + 0.5 * outer;
  }

  // once it got wet: the water brought the brown along and left it where it stopped
  if (book.w < 0.42 && tone > 0.25) {
    vec3 a = rnd(vec3(floor(book.xyz * 4096.0)));
    vec2 from = vec2(a.x < 0.6 ? size.x : 0.25 * size.x, a.y < 0.5 ? 0.0 : size.y);
    float deep = 1.0 - abs(k / n - a.z) / 0.3;
    float R = (3.0 + 4.5 * fract(a.x * 7.0)) * sqrt(max(0.0, deep));
    float d = length((p - from) * vec2(1.0, 0.75)) + 3.4 * (c.r - 0.5) + 1.1 * (c.b - 0.5) + 0.35 * (f.g - 0.5);
    for (float i = 0.0; i < 2.0; i++) {
      float in1 = R * (1.0 - 0.27 * i) - d;
      float line = smoothstep(-0.03, 0.02, in1) * (0.75 * exp(-max(0.0, in1) / 0.045) + 0.3 * exp(-max(0.0, in1) / 0.5));
      T += (0.75 - 0.35 * i) * line * smoothstep(0.25, 0.8, tone) * smoothstep(0.0, 0.15, deep) * (0.4 + 0.9 * f.r);
    }
  }

  float W = worn();
  vec2 G = vec2(0.0);
  if (W > 0.0) G = W * (1.0 + 1.1 * W) * vec2(hands(p, 0.0, c, f), hands(p, 1.0, c.garb, f.gbra));
  gl_FragColor = vec4(T, F, G) / ${FULL.toFixed(1)};
}`;

// which way the sheet tilts (RG: a full channel is BEND), how far inside its ragged edge a spot lies (B: RIM cm each
// way), broken fibres along the creases (A)
const BEND = 0.4;
const RIM = 0.3;
const SHAPE = /* glsl */ `${LEAF}
uniform sampler2D tCockle;
uniform float cockle;
uniform float deckle;
// Paper crushed a little: flat pieces that lean every way, and a crease wherever two meet.
vec3 crushed(vec2 p, float cell, float salt) {
  vec2 q = p / cell, i0 = floor(q);
  float d1 = 9.0, d2 = 9.0;
  vec2 lean = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = i0 + vec2(x, y);
    vec3 a = rnd(vec3(c, salt + leaf.x * 17.0));
    float d = length(q - c - 0.1 - 0.8 * a.xy);
    if (d < d1) { d2 = d1; d1 = d; lean = rnd(vec3(c, salt + 5.0 + leaf.x * 17.0)).xy - 0.5; }
    else d2 = min(d2, d);
  }
  float rim = d2 - d1;
  return vec3(lean * smoothstep(0.0, 0.12, rim), exp(-rim * cell / 0.018));
}
// One crease: along a curve through \`at\`, so long, bent; a sharp ridge, the paper falling away on either side.
vec3 crease(vec2 p, vec2 at, float dir, float len, float curve, float tall, float wide) {
  vec2 t = vec2(cos(dir), sin(dir));
  vec2 d = p - at;
  float s = dot(d, t);
  float u = dot(d, vec2(-t.y, t.x)) - curve * s * s;
  float on = smoothstep(1.0, 0.55, abs(s) / len);
  float m = exp(-abs(u) / wide);
  return vec3(vec2(-t.y, t.x) * (tall / wide * m * on * u / sqrt(u * u + 0.0004)), 0.8 * on * exp(-abs(u) / 0.014));
}
float line(float y) { // a deckled edge: slow bays, and between them single fibres that stand out
  vec2 e = vec2(0.5, y * 0.12 + leaf.x * 0.618);
  return 0.5 + 0.9 * (cloudAt(e * 0.7).g - 0.5) + 0.5 * (cloudAt(e * 2.9 + 0.3).b - 0.5) + 0.35 * (cloudAt(e * 9.0).a - 0.5);
}
void main() {
  vec2 p = vUv * size;
  float k = leaf.x;
  float W = worn();
  vec2 q = vec2(size.x - p.x, min(p.y, size.y - p.y));
  float low = step(p.y, size.y * 0.5);
  float e = min(q.x, q.y);

  // the slow waves it dried into; an old or handled sheet's edges, drier and damper by turns, wave more
  vec2 g = (2.0 * texture2D(tCockle, p / 19.0 + rnd(vec3(k, 1.0, 2.0)).xy).xy - 1.0) * cockle * 0.72;
  float ripple = 0.05 * leaf.w + 0.1 * W;
  if (ripple > 0.0) g += (2.0 * texture2D(tCockle, p / 11.0 + rnd(vec3(k, 3.0, 4.0)).xy).xy - 1.0) * ripple * exp(-e / 1.7);

  float broken = 0.0;
  if (W > 0.0) {
    // the corners, taken hold of a thousand times, have gone soft and wrinkled
    float r = length(q * vec2(1.0, 0.8));
    float soft = W * (low > 0.5 ? 1.0 : 0.6) * exp(-pow(r / (1.7 + 2.0 * W), 1.6)) + 0.22 * W * exp(-e / 0.7) + 0.05 * W * W;
    vec3 a = crushed(p + 0.25 * cloudAt(p * 0.09).ba, 1.05, 31.0);
    vec3 b = crushed(p + 0.12 * cloudAt(p * 0.2).ba, 0.42, 67.0);
    g += soft * (0.42 * a.xy + 0.3 * b.xy);
    broken += soft * (0.55 * a.z + 0.35 * b.z);
    // and single creases: bent corners pressed flat again, the half moons a thumb leaves
    for (float i = 0.0; i < 9.0; i++) {
      vec3 a = rnd(vec3(k, i, 900.0 + floor(book.y * 4096.0)));
      if (a.z > 0.25 + 0.6 * W) continue;
      vec3 b = rnd(vec3(k, i, 1300.0 + floor(book.z * 4096.0)));
      vec3 c;
      if (i < 4.0) c = crease(vec2(q.x, p.y), vec2(0.35 + 1.5 * a.x, 0.35 + 1.7 * a.y), 2.36 + 1.1 * (b.x - 0.5), 0.5 + 1.1 * b.y, 0.12 * (b.z - 0.5), 0.018, 0.12);
      else if (i < 5.0) c = crease(vec2(q.x, size.y - p.y), vec2(0.35 + 1.1 * a.x, 0.35 + 1.1 * a.y), 2.36 + 1.1 * (b.x - 0.5), 0.4 + 0.8 * b.y, 0.12 * (b.z - 0.5), 0.016, 0.12);
      else c = crease(vec2(q.x, p.y), vec2(0.5 + 2.2 * a.x, 1.5 + 0.5 * size.y * a.y), 1.57 + 1.6 * (b.x - 0.5), 0.35 + 0.35 * b.y, (b.z < 0.5 ? -1.0 : 1.0) * (0.5 + 0.5 * b.y), 0.012, 0.1);
      if (i < 4.0 || i >= 5.0) c.x = -c.x;
      else c.xy = -c.xy;
      g += c.xy * (0.7 + 0.9 * W);
      broken += 0.7 * c.z * W;
    }
  }

  // its edge: cut straight once
  float in1 = e;
  if (W > 0.0) {
    vec4 w = cloudAt(vec2(p.x + 3.1, p.y) * 0.45 + k * 0.137);
    in1 -= W * (0.015 + 0.09 * max(0.0, w.g - 0.45) + 0.08 * max(0.0, w.a - 0.6));
    // the corner itself is blunt, and here and there a nick or a short tear
    float blunt = W * (0.07 + 0.09 * rnd(vec3(k, 5.0, low)).x);
    in1 = min(in1, (q.x + q.y) * 0.7071 - blunt * (0.8 + 0.8 * (w.b - 0.3)));
    float along = q.x < q.y ? p.y : p.x + 40.0;
    float c0 = floor(along / 2.7);
    vec3 a = rnd(vec3(c0, k, 77.0 + floor(book.x * 4096.0)));
    if (a.z < 0.32 * W) {
      float s = along - (c0 + 0.2 + 0.6 * a.x) * 2.7 + 0.25 * (w.b - 0.5);
      float deep = 0.05 + 0.2 * a.y * a.y;
      in1 -= deep * max(0.0, 1.0 - abs(s) / (0.03 + 0.35 * deep));
    }
  }
  if (deckle > 0.0) in1 = min(in1, q.x - deckle * (0.04 + 0.2 * line(p.y)));
  gl_FragColor = vec4(0.5 + 0.5 * g / ${BEND.toFixed(2)}, 0.5 + 0.5 * in1 / ${RIM.toFixed(2)}, min(1.0, broken));
}`;

/** GLSL for the page: its two pictures, read back. */
export const LEAF_YEARS_GLSL = /* glsl */ `
uniform sampler2D tStain;
uniform sampler2D tBend;
uniform vec4 bendAt; // from cm to its picture (scale, offset)
uniform float bendK;
const float STAIN_FULL = ${FULL.toFixed(1)};
const float RIM_CM = ${RIM.toFixed(2)};
`;

const plain = (rgba) => {
  const t = new THREE.DataTexture(new Uint8Array(rgba), 1, 1);
  t.needsUpdate = true;
  return t;
};
export const CLEAN = plain([0, 0, 0, 0]);
/** The scuffs' picture, shared by all bindings (a uniform); made when the first worn or old one wants it. */
export const scuffs = { value: CLEAN };

const TALL = 1024; // texels up a page
const KEEP = 12;

/** The leaves' pictures: made when wanted, kept for a few. */
export class Years {
  constructor(paper) {
    this.paper = paper; // (PaperMaps: its renderer, its cockle)
    this.sheets = []; // { key, stain, bend, refs, used }
    this.clock = 0;
    this.drawn = 0;
    this.clouds = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    this.fresh = false;
    const u = {
      tCloud: { value: this.clouds.texture },
      tCockle: { value: paper.cockle.texture },
      size: { value: new THREE.Vector2() },
      leaf: { value: new THREE.Vector4() },
      book: { value: new THREE.Vector4() },
      K: { value: new THREE.Vector2() },
      cockle: { value: 0 },
      deckle: { value: 0 },
    };
    const mat = (fragmentShader) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.u = u;
    this.stain = mat(STAIN);
    this.shape = mat(SHAPE);
  }

  /** The clouds everything here is made from. */
  prepare() {
    if (this.fresh) return;
    const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: CLOUDS, depthTest: false, depthWrite: false });
    this.paper.draw(m, this.clouds);
    m.dispose();
    this.fresh = true;
  }

  /** A binding is worn or old: have the scuffs ready. */
  scuff() {
    if (scuffs.value !== CLEAN) return;
    this.prepare();
    this.scuffed ||= new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4 });
    const m = new THREE.ShaderMaterial({ uniforms: { tCloud: { value: this.clouds.texture } }, vertexShader: VERT, fragmentShader: SCUFF, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.paper.draw(m, this.scuffed);
    m.dispose();
    scuffs.value = this.scuffed.texture;
  }

  /** The graphics were reset: what was drawn is gone. */
  restore() {
    this.fresh = false;
    if (scuffs.value !== CLEAN) {
      scuffs.value = CLEAN;
      this.scuff();
    }
    for (const s of this.sheets) if (s.key) this.draw(s);
  }

  /**
   * Leaf k of a book. book: { seed, leaves, W, H (cm) }; r: its paper (paper.resolvePaper); wear: how much this leaf
   * was handled; quick: smaller, while a slider is being drawn. Give it back with `release`. null: as good as new.
   */
  take(k, book, r, wear, quick = false) {
    if (!(r.ageTone > 0.002 || r.foxK > 0.002 || wear > 0.002 || r.deckle > 0)) return null;
    const v = [k, book.seed, book.leaves, book.W, book.H, r.ageTone, r.foxK, wear, r.cockleK, r.deckle, quick ? TALL / 2 : TALL];
    const key = v.map((x) => +x.toFixed(4)).join();
    let s = this.sheets.find((x) => x.key === key);
    if (!s) {
      s = this.sheets.filter((x) => !x.refs).sort((a, b) => a.used - b.used)[0];
      if (!s || this.sheets.length < KEEP) {
        const map = () => new THREE.WebGLRenderTarget(16, 16, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 });
        s = { stain: map(), bend: map(), refs: 0 };
        this.sheets.push(s);
      }
      s.key = key;
      s.v = v;
      s.W = book.W;
      s.H = book.H;
      this.draw(s);
    }
    s.used = ++this.clock;
    s.refs++;
    return s;
  }

  release(s) {
    if (s) s.refs--;
  }

  /** Draw a leaf's before it is wanted. Whether there was anything to do. */
  ready(k, book, r, wear) {
    const n = this.drawn;
    this.release(this.take(k, book, r, wear));
    return this.drawn !== n;
  }

  draw(s) {
    const { u, paper } = this;
    this.prepare();
    const [k, seed, n, W, H, tone, fox, wear, cockle, deckle, tall] = s.v;
    this.drawn++;
    const w = Math.round((tall * W) / H / 8) * 8;
    for (const t of [s.stain, s.bend]) if (t.width !== w || t.height !== tall) t.setSize(w, tall);
    u.size.value.set(W, H);
    u.leaf.value.set(k, n, seed, tone);
    const part = (m) => (seed * m) % 1;
    u.book.value.set(part(7919), part(104729), part(1299709), part(15485863));
    u.K.value.set(fox, wear);
    u.cockle.value = cockle;
    u.deckle.value = deckle;
    paper.draw(this.stain, s.stain);
    paper.draw(this.shape, s.bend);
  }
}
export const BEND_FULL = BEND;
