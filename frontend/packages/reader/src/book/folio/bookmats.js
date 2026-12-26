// What the open book is made of: paper, page edges, cloth, silk, table. Every shader takes its light from
// lightfield.js (a light map on the pages, per vertex elsewhere) instead of the scene's lamps.

import * as THREE from 'three';
import { folioAsset } from './assets.js';
import { NARC } from './block.js';
import { ROWS } from './lightfield.js';
import { LEAF_GLSL, SHADE_GLSL } from './airleaf.js';
import { roomUniforms, ROOM_GLSL } from './room.js';
import { FAR_CM, NEAR_CM } from './papermaps.js';
import { CLEAN, LEAF_YEARS_GLSL, NOISE_GLSL, RUB_GLSL, scuffs, SCUFF_CM, YEARS_GLSL } from './years.js';
import { LAMP_GLSL, PAST_RIMS_GLSL, roomLight } from './roomlight.js';

// Day on a flat open page gives the paper exactly the tone it has always had in Folio.
const EXPO = 'vec3(1.081, 1.061, 1.056)';

/** Shared by every book shader. */
export const COMMON = /* glsl */ `
${NOISE_GLSL}// bright paper eases into white instead of clipping; in a coloured light it keeps its hue, all three going by the brightest
vec3 folioEase(vec3 c) {
  vec3 a = min(c, vec3(0.84)) + 0.16 * (1.0 - exp(-max(vec3(0.0), c - 0.84) / 0.16));
  float m = max(c.r, max(c.g, c.b));
  if (m <= 0.84) return a;
  float t = 0.84 + 0.16 * (1.0 - exp(-(m - 0.84) / 0.16));
  vec3 b = c * (t / m);
  b += (t - b) * 0.35 * (1.0 - t / m);
  return mix(a, b, smoothstep(0.12, 0.35, 1.0 - min(c.r, min(c.g, c.b)) / m));
}
// the eye gets used to a strong light: past full day a page grows only a little brighter, so that beside a lamp the
// finest strokes stay as dark against the paper as they are by day
vec3 folioAdapt(vec3 E) {
  float m = max(E.r, max(E.g, E.b));
  if (m <= 1.0) return E;
  float t = 1.0 + 0.1 * (1.0 - exp(-(m - 1.0) / 0.1));
  vec3 b = E * (t / m);
  return b + (t - b) * 0.35 * (1.0 - t / m);
}
// light to screen
vec3 folioOut(vec3 c) {
  c = folioEase(c * ${EXPO});
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  return c + (folioHash(gl_FragCoord.xy) - 0.5) / 255.0; // half a step of dither, so dim gradients don't band
}
`;

const dark = (() => {
  const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
  t.needsUpdate = true;
  return t;
})();
const blankWhite = (() => {
  const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  t.needsUpdate = true;
  return t;
})();

/**
 * Light and camera, shared by every material of the open book (set by openbook.js, booklight.js and the reader).
 * Light comes in four parts, each worked out once for how the book lies and scaled here: the room by day, the window
 * by day, and up to two lamps or flames (called flames throughout).
 */
export const lightUniforms = {
  domeK: { value: new THREE.Vector3(1, 1, 1) }, // how much of the room's day is left, and its tint
  keyK: { value: new THREE.Vector3(1, 1, 1) }, // … and of the window's
  flame0: { value: new THREE.Vector3() }, // the two flames' colour, flicker included
  flame1: { value: new THREE.Vector3() },
  flameP0: { value: new THREE.Vector4(0, 0, 50, 0) }, // where they stand, and their strength
  flameP1: { value: new THREE.Vector4(0, 0, 50, 0) },
  lampDir: { value: new THREE.Vector3(0, 0, -1) }, // flame 1 may have a shade: which way it points …
  lampCone: { value: new THREE.Vector2(-3, -2) }, // … and the cosines where its light ends and where it is full
  tBeam: { value: blankWhite }, // … or come through a window whose pattern it throws
  beamM: { value: new THREE.Matrix4() },
  beamOn: { value: 0 },
  dusk: { value: 0 }, // 1: dark pages with light print
  tE: { value: null }, // the pages' own light: the room (rgb) and flame 0
  tK: { value: null }, // the window (rgb) and flame 1
  tV: { value: null }, // where it mostly comes from
  keyDir: { value: new THREE.Vector3(-0.6, 0.42, 0.72).normalize() },
  keyE: { value: new THREE.Vector3(0.7, 0.7, 0.7) }, // what the window gives a sheet facing it, by day
  keyTone: { value: new THREE.Vector3(1, 1, 1) }, // the window's colour, green 1
  keyNear: { value: 0.013 }, // … and how near it is: so much more of its light a centimetre closer to it
  openDay: { value: new THREE.Vector2(0.5, 0.5) }, // the room and the window on a flat table, by day
  tD: { value: dark }, // the leaves in the air: light in the pockets between them (airleaf.js)
  tShade: { value: dark }, // … and their shadow
  shadeAt: { value: new THREE.Vector4(24, 17, 0, 0) },
  shadeLevel: { value: 0 },
  shadeK: { value: new THREE.Vector3(0.85, 0.62, 0.62) },
  alone: { value: 1 },
  shadeP0: { value: null }, // (flameP0 and flameP1)
  shadeP1: { value: null },
  eye: { value: new THREE.Vector3(0, 0, 100) }, // the camera, in the book's frame
  toWorld: { value: new THREE.Matrix3() }, // the book's frame to the room's, for what glossy paper mirrors
};

lightUniforms.shadeP0.value = lightUniforms.flameP0.value;
lightUniforms.shadeP1.value = lightUniforms.flameP1.value;

/** GLSL: how much of flame 1 comes a place's way: past its shade, through its window's pattern. */
const BEAM_GLSL = /* glsl */ `
uniform vec4 flameP1;
uniform vec3 lampDir;
uniform vec2 lampCone;
uniform sampler2D tBeam;
uniform mat4 beamM;
uniform float beamOn;
float beamAt(vec3 p) {
  vec4 q = beamM * vec4(p, 1.0);
  vec2 uv = q.xy / q.w;
  vec2 e = smoothstep(vec2(0.0), vec2(0.02), uv) * smoothstep(vec2(0.0), vec2(0.02), 1.0 - uv);
  return mix(1.0, texture2D(tBeam, uv).r * e.x * e.y, beamOn);
}
float shadeAtLamp(vec3 p) {
  return smoothstep(lampCone.x, lampCone.y, dot(normalize(p - flameP1.xyz), lampDir));
}
${LAMP_GLSL}
uniform vec3 keyDir;
uniform float keyNear;
// the window is not far off: nearer to it there is a little more of its light
float nearer(vec3 p) { return clamp(1.0 + keyNear * dot(p, keyDir), 0.6, 1.3); }
// what the two flames give together, as the eye takes it (a window's light it takes as it is)
vec3 bothLamps(vec3 a, vec3 b) { return beamOn > 0.5 ? folioLamp(a) + b : folioLamp(a + b); }
`;

const VERT_LIT = /* glsl */ `
attribute vec3 aE; // the room by day, and what boards, table and leaves give back
attribute vec3 aF; // the two flames, and the window by day
varying vec3 vE;
varying vec3 vF;
varying vec3 vN;
varying vec3 vP;
`;
/** GLSL: an edge's, board's or band's light at this spot, with what the leaves in the air take away. */
const LIT_GLSL = /* glsl */ `
uniform vec3 domeK;
uniform vec3 keyK;
uniform vec3 keyTone;
uniform vec3 flame0;
uniform vec3 flame1;
${BEAM_GLSL}
vec3 litBy(vec3 s) {
  return vE * domeK + vF.z * s.x * nearer(vP) * keyTone * keyK + bothLamps(vF.x * s.y * flame0, vF.y * s.z * beamAt(vP) * flame1);
}
vec3 litE() {
  return litBy(leafShade(vP));
}
`;

const lit = (extra, uniforms, vary = '', body = '') => ({
  uniforms: { ...lightUniforms, ...uniforms },
  vertexShader: `${VERT_LIT}
${vary}
void main() {
  vE = aE;
  vF = aF;
  vN = normal;
  vP = position;
  ${body}
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
  fragmentShader: `varying vec3 vE;
varying vec3 vF;
varying vec3 vN;
varying vec3 vP;
${vary.replace(/attribute[^;]*;/g, '')}
${COMMON}
${SHADE_GLSL}
${LIT_GLSL}
${extra}`,
});

// ------------------------------------------------------------------ paper
export const clearInk = (() => {
  const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1);
  t.needsUpdate = true;
  return t;
})();

/** The paper's look, shared by every leaf (paper.js sets it for the book). */
export function paperUniforms(paper) {
  if (!paper.u)
    paper.u = {
      paperNear: { value: paper.near.texture }, // the fibres' relief (papermaps.js)
      paperFar: { value: paper.far.texture }, // the broader relief, how thick the pulp lies, flecks
      paperTint: { value: new THREE.Color(0xe9e8e4) },
      paperRough: { value: 0.86 },
      pagePaper: { value: new THREE.Color(1, 1, 1) }, // a scan's own paper colour: what shows through is its ink, not that
      pageSize: { value: new THREE.Vector2(15, 22.6) }, // cm, so marks keep their physical size
      showThrough: { value: 0.055 }, // how much the far side's print darkens this side at rest
      transmit: { value: 0.34 }, // diffuse transmittance of the sheet
      reliefK: { value: new THREE.Vector2(0.13, 0.03) }, // full tilt of the fibres' relief, and of the broader one
      cloudK: { value: 0.4 }, // how much thicker the pulp lies at the most than at the least
      grainK: { value: 0.05 }, // fibres on top catch more light than the pits between them
      inkK: { value: 0.3 }, // the pits take less ink
      // the print (paper.js, `ink`): how far light runs sideways in the paper (cm), how much of it does, how raggedly
      // the ink runs along the fibres (cm), how deep the letters are pressed in (cm)
      printK: { value: new THREE.Vector4(0.014, 0.6, 0.004, 0) },
      // the other side's print (paper.js, `through`), all in cm: how far light spreads on its way through the sheet, how
      // far letters pressed in over there stand out here, how far off the two sides may lie
      throughK: { value: new THREE.Vector3(0.012, 0, 0.055) },
      // … what its black gives back, how much of the pits it misses, how unevenly it lies, how much it shines
      inkBlack: { value: new THREE.Vector4(0.045, 0.2, 0.3, 0.3) },
      shineK: { value: 0 }, // RetainPDF: how much its pictures shine (coated paper only)
      glossMottle: { value: 0 }, // coated paper: glossier on the coating's peaks, duller in its hollows
      laidK: { value: 0 }, // laid and chain lines (laid paper)
      // papyrus, parchment and the like (paper.js, SKINS): their own colour, a picture, and its mean; is there one, is the
      // back turned by a quarter, how plain the flesh side is, is what's on it gold
      paperSkin: paper.skin,
      skinK: { value: new THREE.Vector4() },
      skinMean: { value: new THREE.Color(1, 1, 1) },
    };
  return paper.u;
}

/** RetainPDF: how many notes stuck on a page hide the print under them. */
export const LIDS = 12;

/** One leaf's own uniforms: its two printed sides, the ink on them, its place on the paper roll. */
export function leafUniforms() {
  return {
    mapFront: { value: blankWhite },
    mapBack: { value: blankWhite },
    inkFront: { value: clearInk },
    inkBack: { value: clearInk },
    lidFront: { value: Array.from({ length: LIDS }, () => new THREE.Vector4()) }, // RetainPDF: notes stuck on, over the print
    lidBack: { value: Array.from({ length: LIDS }, () => new THREE.Vector4()) },
    groundFront: { value: new THREE.Color(1, 1, 1) }, // RetainPDF: the page's own ground (a scan's is yellow or grey), so that it isn't taken for a picture
    groundBack: { value: new THREE.Color(1, 1, 1) },
    paperSeed: { value: new THREE.Vector2() }, // every sheet is cut from a different part of the roll
    laid2: { value: new THREE.Vector3() }, // … and was laid on a little off for its second side: right, up, turned (−1 … 1)
    tStain: { value: CLEAN }, // what years and hands left on it (years.js) …
    tBend: { value: CLEAN }, // … how it is waved, creased and frayed: a new one, only waved
    bendAt: { value: new THREE.Vector4(1, 1, 0, 0) },
    bendK: { value: 0 },
    side: { value: 0 }, // lying on the right (0, its front up) or on the left (1, its back up)
    chart: { value: 2 }, // in the air: where its light is kept (airleaf.js)
    leafTint: { value: new THREE.Color(1, 1, 1) }, // endpapers are another stock
    fade: { value: 1 }, // RetainPDF: one page at a time, a leaf goes out past the spine (one-page.ts)
    hairSide: { value: 0 }, // a skin: is the side the hair grew on its front (1) or its back (0)
  };
}
export { blankWhite };

/**
 * A page. `air`: the leaf is off the stack, both its faces show, each in its own light and lit through from behind;
 * otherwise it lies on the block, in the light worked out for the open book (lightfield.js). What makes it read as
 * paper rather than a screen:
 *  - the print is ink on it, not black light: see `printed`;
 *  - show-through: the other side's print, mirrored, softened by the sheet, as nearly in register as that printing was;
 *  - its relief: type presses letters in, and they stand out on the back; offset leaves the sheet flat;
 *  - light through the sheet, filtered by both prints and the pulp's cloudiness;
 *  - the surface: fibres and tooth, simulated (tools/textures/paper.py) and a slow cockle, picked out by
 *    wherever the light really comes from;
 *  - what years and hands left on it, and its ragged or deckled edge (years.js); laid lines.
 * Everything lives on the paper and moves with it.
 */
export function makePageMaterial(paper, u, air = false) {
  return new THREE.ShaderMaterial({
    defines: air ? { AIR: 1 } : {},
    uniforms: { ...lightUniforms, ...roomUniforms, ...paperUniforms(paper), ...u },
    vertexShader: /* glsl */ `
attribute vec2 aLm;
attribute vec2 aLc;
attribute float aRest;
varying vec2 vUv;
varying vec2 vLm;
varying vec2 vLc;
varying float vRest;
varying vec3 vN;
varying vec3 vP;
void main() {
  vUv = uv;
  vLm = aLm;
  vLc = aLc;
  vRest = aRest;
  vN = normal;
  vP = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: /* glsl */ `
varying vec2 vUv;
varying vec2 vLm;
varying vec2 vLc;
varying float vRest;
varying vec3 vN;
varying vec3 vP;
uniform sampler2D mapFront;
uniform sampler2D mapBack;
uniform sampler2D inkFront;
uniform sampler2D inkBack;
uniform vec4 lidFront[${LIDS}];
uniform vec4 lidBack[${LIDS}];
uniform vec3 groundFront;
uniform vec3 groundBack;
uniform sampler2D paperNear;
uniform sampler2D paperFar;
${LEAF_YEARS_GLSL}
uniform sampler2D paperSkin;
uniform vec4 skinK;
uniform vec3 skinMean;
uniform float hairSide;
uniform float fade;
uniform vec2 paperSeed;
uniform vec3 laid2;
uniform vec3 paperTint;
uniform vec3 pagePaper;
uniform vec2 pageSize;
uniform float paperRough;
uniform float showThrough;
uniform float transmit;
uniform vec2 reliefK;
uniform float cloudK;
uniform float grainK;
uniform float inkK;
uniform vec4 printK;
uniform vec3 throughK;
uniform vec4 inkBlack;
uniform float glossMottle;
uniform float shineK;
uniform float laidK;
uniform float side;
uniform vec3 leafTint;
uniform float dusk;
uniform float chart;
uniform sampler2D tE;
uniform sampler2D tK;
uniform sampler2D tV;
uniform vec3 domeK;
uniform vec3 keyK;
uniform vec3 flame0;
uniform vec3 flame1;
uniform vec4 flameP0;
uniform vec3 keyE;
uniform vec3 eye;
uniform mat3 toWorld;
${COMMON}
${YEARS_GLSL}
${SHADE_GLSL}
${LEAF_GLSL}
${ROOM_GLSL}
${BEAM_GLSL}
// the light on a page lying on side sd: E, and which way it mostly comes from
vec2 restAt(float sd) {
  float i = sd < 0.5 ? ${(NARC + 1).toFixed(1)} + vLm.x * ${NARC.toFixed(1)} : ${NARC.toFixed(1)} - vLm.x * ${NARC.toFixed(1)};
  return vec2((i + 0.5) / ${(2 * (NARC + 1)).toFixed(1)}, (vLm.y * ${(ROWS.length - 1).toFixed(1)} + 0.5) / ${ROWS.length.toFixed(1)});
}
vec3 restLight(float sd, out vec3 V, out float open) {
  vec2 at = restAt(sd);
  vec4 e = texture2D(tE, at);
  vec4 k = texture2D(tK, at);
  vec2 off = vec2(0.0);
#ifdef AIR
  vec4 d = pocketRest(chart + (gl_FrontFacing ? 0.0 : 1.0), vLc); // (its own light, not that of the page it covers)
#else
  vec4 d = pocketLight(sd, pageCoarse(vLm.x, vUv.y), off);
#endif
#ifdef AIR
  // (a leaf lies in the shade of others, not in its own)
  vec3 s = alone > 0.5 ? vec3(1.0) : 1.0 - (1.0 - pocketSees(chart + (gl_FrontFacing ? 0.0 : 1.0), vLc)) * shadeK;
#else
  vec3 s = leafShade(vP);
#endif
  V = texture2D(tV, at).xyz;
  open = min(d.a, 0.4 + 0.6 * s.x);
  return e.rgb * domeK * d.a + d.rgb + k.rgb * keyK * (s.x * nearer(vP)) + bothLamps((e.a * s.y + off.x) * flame0, (k.a * s.z * beamAt(vP) + off.y) * flame1);
}
// a broad light: no hard edge where a surface turns away from it
float broad(float c) {
  const float w = 0.3;
  return c > w ? c : c < -w ? 0.0 : (c + w) * (c + w) / (4.0 * w);
}
vec3 flameOn(vec4 P, vec3 col, vec3 n, float sees) {
  vec3 d = P.xyz - vP;
  float r2 = dot(d, d);
  return col * (P.w * sees * broad(dot(n, d) / sqrt(r2)) / r2);
}
// what a leaf in the air gets on the face with normal n (n0 without the paper's relief)
vec3 airLight(float ch, vec3 n, vec3 n0) {
  vec2 off;
  vec4 d = pocketLight(ch, vLc, off);
  vec3 w = pocketSees(ch, vLc);
  vec3 e = d.rgb * (1.0 + 0.45 * dot(n - n0, keyDir));
  return e + keyE * keyK * (broad(dot(n, keyDir)) * w.x * nearer(vP)) + bothLamps(flameOn(flameP0, flame0, n, w.y) + off.x * flame0, flameOn(flameP1, flame1, n, w.z) * shadeAtLamp(vP) * beamAt(vP) + off.y * flame1);
}
// RetainPDF: how much of this spot is picture (0 … 1): what lies on the 3½ mm around it. Lines of type never cover
// more than a fifth or so of that, a photograph or a chart's filled shapes most of it.
float pictureAt(sampler2D map, vec2 uv, vec3 ground) {
  float lod = log2(max(1.0, 0.35 * float(textureSize(map, 0).y) / pageSize.y));
  vec3 t = textureLod(map, uv, lod).rgb / ground;
  return smoothstep(0.24, 0.46, 1.0 - min(t.r, min(t.g, t.b)));
}
// RetainPDF: the reading lamp mirrored in the page: a broad warm patch, as large as its shade is. sees: how much of it gets here.
vec3 lampGlint(vec3 n, vec3 w, float rough, float sees) {
  vec3 l = normalize(flameP1.xyz - vP);
  vec3 h = normalize(l + w);
  float a = rough * rough;
  float nh = max(0.0, dot(n, h));
  float lh = max(0.1, dot(l, h));
  float d = nh * nh * (a * a - 1.0) + 1.0;
  float fresnel = 0.04 + 0.96 * pow(1.0 - lh, 5.0);
  return flameOn(flameP1, flame1, n, sees) * (shadeAtLamp(vP) * beamAt(vP) * fresnel * a * a / (4.0 * d * d * lh * lh * (rough + 0.5)));
}
// RetainPDF: light it may add at most, so that what is printed there can still be read. All its colours are held back alike.
vec3 heldTo(vec3 g, float most) { return g * most / (most + max(g.r, max(g.g, g.b))); }
// Where there's ink, for the relief: a scan's grain and stains press nothing in.
vec4 inkAt(vec4 lum) {
  return smoothstep(vec4(0.2), vec4(0.75), 1.0 - lum);
}
float lump(vec2 p) {
  vec2 i = floor(p), f = p - i;
  f *= f * (3.0 - 2.0 * f);
  vec4 h = fract((vec4(i.x, i.x + 1.0, i.x, i.x + 1.0) * 0.1031 + 0.7) * (vec4(i.y, i.y, i.y + 1.0, i.y + 1.0) * 0.1137 + 1.3) * 43.17);
  h = fract(h * (h + 33.33) * 7.13);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}
// How hard the type bore on this spot of the sheet (0 … 1): never evenly. The packing under it was thicker here and
// there, some types stood a hair higher, some sheets took more: whole lines show on the back, the next are gone, words break off.
float bore(vec2 pcm) {
  float n = 0.55 * lump(pcm / vec2(3.4, 1.9) + 19.0 * paperSeed) + 0.45 * lump(pcm / vec2(0.9, 0.55) + 41.0 * paperSeed.yx);
  return smoothstep(0.42, 0.74, n + 0.16 * (fract(paperSeed.x * 17.0) - 0.5));
}
// Gold on blue paper (its pages come as they'd be on white, but blue: js/type/columns.js): how much of it there is, as black on white.
vec3 goldAt(vec3 t) {
  return vec3(1.0 - clamp((t.g - 0.0245) * 2.36, 0.0, 1.0) * smoothstep(0.72, 0.55, t.g));
}
// The print at uv, as ink on this paper: how much of the paper's light it lets back (0 … 1). press: which way the paper
// slopes where the letters are pressed into it.
//  - Light goes into paper beside a letter and comes out up to a fifth of a millimetre further on, and some of it
//    ends under the ink: round every letter the paper is a little darker (Yule and Nielsen's optical dot gain). An
//    even grey stays as it is.
//  - Ink runs along the fibres, lies thicker here and thinner there, and misses the deepest pits.
vec3 printed(sampler2D map, vec2 uv, vec3 fibres, float pulp, out vec2 press) {
  vec2 px = vec2(textureSize(map, 0));
  vec2 gx = dFdx(uv), gy = dFdy(uv);
  vec2 dx = gx * px, dy = gy * px;
  float tex = pageSize.y / px.y; // cm
  float wide = max(dot(dx, dx), dot(dy, dy));
  float fine = 0.5 * log2(wide);
  float dot1 = tex * exp2(fine); // a pixel of the screen, in cm
  float lod = max(log2(printK.x / tex), fine);
  // four looks within the pixel, each half as wide: a single one would blur small print
  vec3 m = textureGrad(map, uv + 0.125 * gx + 0.375 * gy, 0.5 * gx, 0.5 * gy).rgb;
  m += textureGrad(map, uv - 0.125 * gx - 0.375 * gy, 0.5 * gx, 0.5 * gy).rgb;
  m += textureGrad(map, uv + 0.375 * gx - 0.125 * gy, 0.5 * gx, 0.5 * gy).rgb;
  m += textureGrad(map, uv - 0.375 * gx + 0.125 * gy, 0.5 * gx, 0.5 * gy).rgb;
  m = max(0.25 * m, vec3(0.0)) / pagePaper;
  float r = max(max(printK.x, 0.65 * dot1), 1e-4); // cm
  vec2 e = r / pageSize;
  vec3 a = textureLod(map, uv + vec2(e.x, 0.0), lod).rgb / pagePaper;
  vec3 b = textureLod(map, uv - vec2(e.x, 0.0), lod).rgb / pagePaper;
  vec3 c = textureLod(map, uv + vec2(0.0, e.y), lod).rgb / pagePaper;
  vec3 d = textureLod(map, uv - vec2(0.0, e.y), lod).rgb / pagePaper;
  if (skinK.w > 0.0) {
    m = goldAt(m);
    a = goldAt(a);
    b = goldAt(b);
    c = goldAt(c);
    d = goldAt(d);
  }
  press = vec2(0.0);
  if (printK.w > 0.0) {
    vec4 k = inkAt(vec4(a.g, b.g, c.g, d.g));
    press = printK.w / (2.0 * r) * vec2(k.x - k.y, k.z - k.w);
  }
  vec3 round4 = 0.25 * (a + b + c + d);
  vec3 clear = max(max(max(a, b), max(c, d)), max(m, vec3(0.001)));
  // small print, its strokes no wider than a pixel or two: drawn as crisply as the screen can, and as dark as the eye
  // makes it (light and dark averaged over a pixel come out too pale)
  // (not on a leaf seen nearly edge-on, whose print runs together along one way only)
  float small = smoothstep(0.008, 0.024, dot1);
  float square = clamp(1.6 * abs(dx.x * dy.y - dx.y * dy.x) / max(wide, 1e-9), 0.0, 1.0);
  m = clamp(m + small * square * (m - round4), vec3(0.0), clear);
  m = clear * pow(m / clear, vec3(1.0 + 0.4 * small));
  // (of the light coming out here, a share went in a little way off: as much of it as isn't under ink there, against
  // the clearest spot around. Where that way is less than a pixel it can't be seen, and would only blur)
  m *= 1.0 - printK.y * (1.0 - small) * (1.0 - round4 / clear);
  float lay = 4.0 * (pulp + fibres.b - 1.0); // how thick the ink is here (about −1 … 1)
  m = pow(m, vec3(1.0 + inkK * (fibres.b - 0.5) + 0.25 * inkBlack.z * lay));
  float least = inkBlack.x * exp(-inkBlack.z * lay) + inkBlack.y * smoothstep(0.34, 0.2, fibres.b);
  return least + (1.0 - least) * m;
}
// What was written at uv, as this paper takes it: its colour, and how much of it there is.
//  - A pencil's lead stays on the fibres that stand up and misses the pits: the layer says how much of the paper it
//    touches, the fibres which.
//  - Ink from a pen fills the pits, lies thicker here than there and creeps a little along the fibres at its edge.
//  - A highlighter's dye soaks in, a little unevenly, and dries darker at its edge.
vec4 written(sampler2D map, vec2 uv, vec3 fibres, float pulp, float seen) {
  vec4 a = texture2D(map, uv + (fibres.xy - 0.5) * (0.0015 + 0.009 * inkK) / pageSize);
  vec2 up1 = dFdx(uv) * dFdx(a.a) + dFdy(uv) * dFdy(a.a); // toward the middle of the stroke
  if (a.a < 0.004) return a;
  vec2 px = vec2(textureSize(map, 0));
  float core = max(a.a, textureLod(map, uv + up1 * 2.4 / (px * max(1e-9, length(up1))), 0.0).a);
  float lay = 2.0 * (pulp + fibres.b - 1.0);
  float edge = a.a - textureLod(map, uv, log2(max(1.0, 0.045 * px.y / pageSize.y))).a;
  float dye = smoothstep(0.2, 0.38, dot(a.rgb, vec3(0.2126, 0.7152, 0.0722)));
  float up = clamp(0.5 + 2.7 * (fibres.b - 0.5) + 0.5 * (pulp - 0.5), 0.0, 1.0);
  float soft = mix(0.66, 0.16, a.a);
  float dry = seen * (1.0 - smoothstep(0.88, 0.94, core)); // (lead never lies as thick as ink)
  float lead = mix(a.a * (1.0 + 0.035 * lay), smoothstep(1.0 - a.a - soft, 1.0 - a.a + soft, up), 0.8 * dry);
  float soaked = a.a * (1.0 + 0.3 * edge + 0.15 * lay);
  return vec4(a.rgb, clamp(mix(lead, soaked, dye), 0.0, 1.0));
}
// Is uv under a note stuck on this page (left, top, right, bottom; from the top)?
float lidAt(vec4 lids[${LIDS}], vec2 uv) {
  vec2 p = vec2(uv.x, 1.0 - uv.y);
  for (int i = 0; i < ${LIDS}; i++) {
    vec4 r = lids[i];
    if (r.z <= r.x) break;
    if (p.x > r.x && p.y > r.y && p.x < r.z && p.y < r.w) return 1.0;
  }
  return 0.0;
}
// The same page on dark paper: what was light is dark, what was dark light, each colour staying the colour it was.
vec3 turned(vec3 c) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float up = pow(clamp((0.87 - l) / 0.8, 0.0, 1.0), 1.2);
  vec3 hue = c - l;
  hue *= 0.75 * smoothstep(0.05, 0.22, max(max(abs(hue.r), abs(hue.g)), abs(hue.b))); // (a colour, not a tone of the paper)
  return vec3(0.0235, 0.0225, 0.021) + max(vec3(0.0), hue + up * vec3(0.63, 0.605, 0.55));
}
// The paper round uv, between the lines: a scan's is stained, yellowed and dark toward the spine, and none of that is print.
// solid: how much this is a dark strip along the page's edge, as a scanner leaves it: that is no print either.
vec3 ground(sampler2D map, vec2 uv, float gutter, out float solid) {
  float lod = log2(max(1.0, 0.075 * float(textureSize(map, 0).y) / pageSize.y));
  vec3 g = vec3(0.0);
  for (float k = 0.0; k < 9.0; k++) {
    float a = 2.4 * k;
    vec3 t = textureLod(map, uv + 0.17 * sqrt(k) * vec2(cos(a), sin(a)) / pageSize, lod).rgb;
    if (k < 0.5) solid = t.g / pagePaper.g;
    g = max(g, t);
  }
  solid = smoothstep(0.5, 0.25, solid) * smoothstep(0.045, 0.02, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
  return max(g / pagePaper, vec3(mix(0.06, 0.34, smoothstep(0.03, 0.16, gutter))));
}
void main() {
#ifdef AIR
  bool front = gl_FrontFacing;
#else
  bool front = side < 0.5;
#endif
  vec2 puv = front ? vUv : vec2(1.0 - vUv.x, vUv.y);
  vec2 ouv = vec2(1.0 - puv.x, puv.y); // this spot, seen from the other side
  vec2 pcm = vUv * pageSize; // this spot on the sheet, in cm from the gutter's foot (the same on both faces)
  // the sheet: its fibres (the other face is another part of the roll), and its pulp, thicker here and thinner there,
  // so that less or more gets through
  bool across = skinK.y > 0.5 && !front;
  vec2 roll = across ? pcm.yx : pcm;
  vec2 rollAt = paperSeed + (across ? vec2(0.37, 0.11) : vec2(0.0));
  vec3 fibres = texture2D(paperNear, roll / ${NEAR_CM.toFixed(1)} + rollAt * 3.1 + (front ? vec2(0.0) : vec2(0.53, 0.29))).rgb;
  vec4 pulp = texture2D(paperFar, roll / ${FAR_CM.toFixed(1)} + rollAt);
  vec3 skin = vec3(1.0);
  if (skinK.x > 0.5) {
    if (across) {
      fibres.xy = fibres.yx;
      pulp.xy = pulp.yx;
    }
    skin = texture2D(paperSkin, roll / ${FAR_CM.toFixed(1)} + rollAt).rgb / skinMean;
    // (the inner side of a skin is whiter and smoother, and shows no hair)
    float flesh = front == (hairSide > 0.5) ? 0.0 : skinK.z;
    skin = mix(skin, vec3(1.05, 1.07, 1.12), flesh);
    pulp.xy = mix(pulp.xy, vec2(0.5), 0.5 * flesh);
  }
  // where it ends: a deckled edge, or one frayed by hands, is a fringe of fibres. On the stack the leaf under it shows there
  vec4 bend = texture2D(tBend, pcm * bendAt.xy + bendAt.zw);
  float inside = (2.0 * bend.b - 1.0) * RIM_CM + 0.03 * (fibres.b - 0.5) * step(bend.b, 0.95);
  float below = 1.0;
#ifdef AIR
  if (inside < 0.0) discard;
#else
  float px = 0.7 * fwidth(pcm.x) + 1e-4;
  if (inside < px) {
    float under = 0.94 - 0.2 * exp(min(0.0, inside) / 0.035) - 0.1 * smoothstep(0.075, 0.095, -inside + 0.05 * (pulp.b - 0.5));
    below = mix(1.0, under, smoothstep(px, -px, inside));
  }
#endif
  float thin = 1.0 - cloudK * (pulp.b - 0.5);
  // the print, and where the other side's lies behind it: every sheet was laid on a little differently for its second
  // side, up or down, left or right, a hair turned
  vec2 slip = throughK.z * (laid2.xy + 0.03 * laid2.z * vec2(0.5 * pageSize.y - pcm.y, pcm.x - 0.5 * pageSize.x));
  vec2 sUv = ouv + vec2(slip.x, front ? -slip.y : slip.y) / pageSize;
  vec2 along = (fibres.xy - 0.5) * 2.0 * printK.z / pageSize;
  vec2 press;
  vec3 pg;
  if (front) pg = printed(mapFront, puv + along, fibres, pulp.b, press);
  else {
    pg = printed(mapBack, puv + vec2(-along.x, along.y), fibres, pulp.b, press);
    press.x = -press.x;
  }
  float lid = front ? lidAt(lidFront, puv) : lidAt(lidBack, puv);
  pg = mix(pg, vec3(1.0), lid);
  press *= 1.0 - lid;
  float inked = 1.0 - dot(pg, vec3(0.2126, 0.7152, 0.0722));
  pg *= pagePaper;
  float seen = smoothstep(0.032, 0.016, length(fwidth(pcm))); // (from far off the fibres can't be told apart)
  vec4 ink = front ? written(inkFront, puv, fibres, pulp.b, seen) : written(inkBack, puv, vec3(1.0 - fibres.x, fibres.yz), pulp.b, seen);
  // (four looks around the spot: what light makes of the print on its way through)
  float dot2 = max(length(dFdx(pcm)), length(dFdy(pcm)));
  float ro = max(throughK.x, 0.5 * dot2);
  vec2 ox = vec2(ro / pageSize.x, 0.0), oy = vec2(0.0, ro / pageSize.y);
  vec3 f0, f1, f2, f3;
  if (front) {
    float lod = log2(0.8 * ro * float(textureSize(mapBack, 0).y) / pageSize.y);
    f0 = textureLod(mapBack, sUv + ox, lod).rgb;
    f1 = textureLod(mapBack, sUv - ox, lod).rgb;
    f2 = textureLod(mapBack, sUv + oy, lod).rgb;
    f3 = textureLod(mapBack, sUv - oy, lod).rgb;
  } else {
    float lod = log2(0.8 * ro * float(textureSize(mapFront, 0).y) / pageSize.y);
    f0 = textureLod(mapFront, sUv + ox, lod).rgb;
    f1 = textureLod(mapFront, sUv - ox, lod).rgb;
    f2 = textureLod(mapFront, sUv + oy, lod).rgb;
    f3 = textureLod(mapFront, sUv - oy, lod).rgb;
  }
  vec3 far = 0.25 * (f0 + f1 + f2 + f3);
  if (throughK.y > 0.0) {
    float hard = bore(pcm);
    press *= mix(0.4, 1.0, hard);
    if (hard > 0.004) {
      // (through the sheet a letter comes out as a soft swelling, without its edges: looks further apart, and wider)
      float rs = max(0.017, 0.65 * dot2);
      vec2 sx = vec2(rs / pageSize.x, 0.0), sy = vec2(0.0, rs / pageSize.y);
      vec4 k;
      if (front) {
        float lod = log2(rs * float(textureSize(mapBack, 0).y) / pageSize.y);
        k = vec4(textureLod(mapBack, sUv + sx, lod).g, textureLod(mapBack, sUv - sx, lod).g, textureLod(mapBack, sUv + sy, lod).g, textureLod(mapBack, sUv - sy, lod).g);
      } else {
        float lod = log2(rs * float(textureSize(mapFront, 0).y) / pageSize.y);
        k = vec4(textureLod(mapFront, sUv + sx, lod).g, textureLod(mapFront, sUv - sx, lod).g, textureLod(mapFront, sUv + sy, lod).g, textureLod(mapFront, sUv - sy, lod).g);
      }
      k = smoothstep(vec4(0.08), vec4(0.6), 1.0 - k / pagePaper.g);
      // (looking that far apart halves its slopes, which is given back here. Mirrored: what rises to its right falls to
      // ours; and what is pressed in there stands out here)
      vec2 out2 = hard * throughK.y / rs * vec2(k.x - k.y, k.z - k.w);
      press += front ? vec2(out2.x, -out2.y) : -out2;
    }
  }
  vec4 oInk = front ? texture2D(inkBack, sUv) : texture2D(inkFront, sUv);
  far = min(vec3(1.0), far / pagePaper) * mix(vec3(1.0), oInk.rgb, oInk.a); // (a scan's yellowed paper isn't ink)
  vec3 ghost = mix(far, vec3(dot(far, vec3(0.2126, 0.7152, 0.0722))), 0.35); // colour is muted by the fibres
  float ghostK = showThrough * thin * (1.0 - lid);
#ifdef AIR
  // (off the stack more of it shows, with light on the far face)
  ghostK *= 1.0 + 0.35 * pocketTile(chart + (front ? 1.0 : 0.0), vLc, 0.0).a * (1.0 - abs(vRest));
#endif
  vec3 col = pg * mix(vec3(1.0), ghost, ghostK);
  if (dusk > 0.0 && skinK.w < 0.5) {
    // (dark paper lets next to nothing through; a highlighter glows on it, under the print; a pen's ink turns light too)
    float solid;
    vec3 paper1 = front ? ground(mapFront, puv, vUv.x, solid) : ground(mapBack, puv, vUv.x, solid);
    float behind = smoothstep(0.1, 0.7, dot(far, vec3(0.2126, 0.7152, 0.0722)));
    vec3 night = turned(mix(min(vec3(1.0), pg / pagePaper / paper1), vec3(1.0), solid) * mix(1.0, behind, 0.2 * ghostK));
    float dye = smoothstep(0.2, 0.38, dot(ink.rgb, vec3(0.2126, 0.7152, 0.0722)));
    vec3 glow = night + 0.17 * ink.rgb * ink.rgb;
    vec3 pen = turned(min(ink.rgb, vec3(1.0)));
    night = mix(night, mix(pen, glow, dye), ink.a);
    col = mix(col * mix(vec3(1.0), ink.rgb, ink.a), night, dusk);
  } else col *= mix(vec3(1.0), ink.rgb, ink.a);
  vec3 sheet = paperTint * leafTint * skin * pulp.a * (1.0 + (fibres.b - 0.5) * grainK);
  // a touch toned at the edges, as paper ages from the outside in
  float eD = min(1.0 - vUv.x, min(vUv.y, 1.0 - vUv.y));
  sheet *= mix(vec3(0.965, 0.95, 0.915), vec3(1.0), smoothstep(0.0, 0.03, eD));
  // years and hands: stains lie thicker where the pulp does, dirt goes into the pits and the creases
  vec4 st = texture2D(tStain, vUv) * STAIN_FULL;
  if (st.r + st.g + st.b + st.a > 0.001) {
    float lie = 1.0 + 0.8 * (pulp.b - 0.5) + 0.3 * (fibres.b - 0.5);
    float dirt = (front ? st.b : st.a) * (1.0 + 1.1 * (0.5 - fibres.b)) + 0.3 * bend.a;
    sheet *= folioStain(st.r * lie, st.g * lie, dirt);
  }
  // laid paper: laid lines ≈ 1 mm apart across the sheet, chain lines ≈ 2.5 cm apart along it: the pulp is thinner
  // over the wires. Lines finer than the screen can draw fade out rather than shimmer.
  float laidT = 0.0;
  float chainT = 0.0;
  vec2 g = (1.0 - 2.0 * fibres.xy) * reliefK.x + (1.0 - 2.0 * pulp.xy) * reliefK.y; // (a slope up to the right faces left)
  if (laidK > 0.0) {
    float lf = pcm.y * 9.0;
    float fine = 1.0 - smoothstep(0.15, 0.35, fwidth(lf));
    laidT = (abs(fract(lf) - 0.5) * 2.0 - 0.5) * fine;
    float cf = pcm.x / 2.5 + 0.31;
    chainT = 1.0 - smoothstep(0.012, 0.012 + max(0.012, fwidth(cf)), abs(fract(cf) - 0.5));
    sheet *= 1.0 - laidK * (0.012 * laidT + 0.02 * chainT);
    g += laidK * vec2(0.07 * chainT * sign(fract(cf) - 0.5), 0.1 * sin(6.2831853 * lf) * fine);
  }
  sheet *= below;
  vec2 cg = 1.0 - 2.0 * bend.xy;
  g += (front ? cg : -cg) * bendK + press;
  col *= sheet;
  float gold = 0.0;
  if (skinK.w > 0.5) {
    // (powdered gold in glue, rubbed with a tooth: partly a dull yellow, partly a mirror. A pen writes light on blue)
    gold = smoothstep(0.1, 0.8, inked);
    col = mix(sheet, vec3(0.40, 0.235, 0.06), gold);
    col = mix(col, max(turned(min(ink.rgb, vec3(1.0))), 0.6 * ink.rgb), ink.a);
    gold *= 1.0 - ink.a;
  }

  vec3 N = normalize(vN);
  vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N));
  vec3 B = cross(N, T);
  vec3 V;
  float open = 1.0;
  vec3 n0 = front ? N : -N; // (normals are the front's, whichever way up the leaf lies)
  vec3 n = normalize(n0 + T * g.x + B * g.y);
#ifdef AIR
  float ch = chart + (front ? 0.0 : 1.0);
  vec3 E = airLight(ch, n, n0);
  open = pocketTile(ch, vLc, 0.0).a;
  // where it still lies on the stack (or lies down on the other one), it is in the page's own light
  float wr = abs(vRest);
  float sd = vRest > 0.0 ? 0.0 : 1.0;
  if (wr > 0.002 && front == (sd < 0.5)) {
    float op;
    vec3 er = restLight(sd, V, op);
    float rel = clamp(dot(n, V) / max(0.08, dot(n0, V)), 0.4, 1.7);
    E = mix(E, er * rel, wr);
    open = mix(open, op, wr);
  }
  vec3 c = col * folioAdapt(E);
  // light on the far face comes through the sheet, past the print on both sides
  vec3 Eo = airLight(chart + (front ? 1.0 : 0.0), -n0, -n0) * (1.0 - wr);
  vec3 thru = sheet * pg * far * mix(vec3(1.0), ink.rgb, ink.a) * mix(1.0, thin, 0.3);
  c += Eo * thru * transmit * (1.0 - 0.96 * dusk) * (1.0 + laidK * (0.1 * laidT + 0.3 * chainT));
#else
  vec3 E = restLight(side, V, open);
  float rel = clamp(dot(n, V) / max(0.08, dot(n0, V)), 0.4, 1.7);
  vec3 c = col * folioAdapt(E * rel);
#endif
  // a glossy (coated) paper mirrors the room a little, a matte one (book wove) not at all; dried ink does, on any
  float roomGloss = smoothstep(0.7, 0.3, paperRough);
  roomGloss = mix(roomGloss, max(roomGloss, inkBlack.w), smoothstep(0.25, 0.85, inked));
  // RetainPDF: on coated paper the pictures shine and the type next to them doesn't. Lying flat they keep a trace of it; while
  // the leaf turns, the window and the lamp sweep across them.
  if (shineK > 0.0) {
    vec3 w = normalize(eye - vP);
    float pic = shineK * (1.0 - lid) * (front ? pictureAt(mapFront, puv, groundFront) : pictureAt(mapBack, puv, groundBack));
#ifdef AIR
    float lampSees = mix(pocketSees(chart + (front ? 0.0 : 1.0), vLc).z, 1.0, abs(vRest));
#else
    float lampSees = leafShade(vP).z;
#endif
    // (by how steeply the paper stands, not by whether it is in the air: so nothing jumps as a leaf comes to rest, and
    // the bend beside the gutter keeps its line of light)
    float lift = smoothstep(0.04, 0.24, length(n0.xy));
    float rough = mix(paperRough, 0.32, pic);
    vec3 m = normalize(n0 + mix(1.0, 0.4, pic) * (n - n0)); // (four inks fill the coating's peel)
    float nv = clamp(dot(m, w), 0.02, 1.0);
    vec4 r = rough * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
    vec2 fab = vec2(-1.04, 1.04) * (min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y) + r.zw;
    vec3 shine = open * folioRoomEnv(toWorld * reflect(-w, m), rough) * (0.04 * fab.x + fab.y);
    shine *= mix(0.3, mix(0.4, 1.0, lift), pic);
    shine += lampGlint(m, w, mix(0.6, 0.32, pic), lampSees) * mix(0.02, 0.24, lift) * mix(0.2, 1.0, pic); // (it stands right over the page: flat, it would lie on the same picture all evening)
    c += heldTo(shine, mix(0.05, 0.6, pic));
  } else
  if (roomGloss > 0.01) {
    vec3 w = normalize(eye - vP);
    float rough = mix(paperRough * (1.0 - glossMottle * (fibres.b - 0.5) * 1.4), min(0.74 * paperRough, 0.5), smoothstep(0.4, 0.88, inked));
    float nv = clamp(dot(n, w), 0.02, 1.0);
    vec4 r = rough * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
    vec2 fab = vec2(-1.04, 1.04) * (min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y) + r.zw;
    c += roomGloss * open * folioRoomEnv(toWorld * reflect(-w, n), rough) * (0.04 * fab.x + fab.y);
  }
  if (gold > 0.01) {
    vec3 w = normalize(eye - vP);
    vec3 m = normalize(n0 + 1.6 * (n - n0)); // (it lies on the fibres, and so do its glints)
    c += gold * open * folioRoomEnv(toWorld * reflect(-w, m), 0.36 - 0.12 * fibres.b) * vec3(1.0, 0.70, 0.29) * 0.85;
  }
  gl_FragColor = vec4(folioOut(c), fade);
}`,
    side: THREE.DoubleSide,
    // (a leaf just lifted is all but touching the page under it: it's the one you see)
    polygonOffset: air,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -4,
  });
}

// ------------------------------------------------------------------ page edges
/**
 * The cut edges of the leaves. `map`: a real stack of 128 leaves seen edge-on with the light that gets in between them
 * (tools/blender/edges.py); 12 cm along by 128 leaves. aEdge: distance along the leaf (cm), which leaf of the
 * book, which face (0 head, 1 tail, 2 fore-edge), how far the leaves stand apart there
 * (1: lying close).
 */
export function makeEdgeMaterial({ map, color = '#dcd9d0' }) {
  return new THREE.ShaderMaterial({
    ...lit(
      /* glsl */ `
uniform sampler2D map;
uniform vec3 color;
uniform float dusk;
uniform float fade; // RetainPDF: as a page's
uniform float gilt;
uniform vec4 years; // toning, foxing, wear, how many leaves
uniform float bookSeed;
uniform vec2 pageSize;
${YEARS_GLSL}
uniform vec3 eye;
uniform mat3 toWorld;
uniform vec4 flameP0;
${ROOM_GLSL}
// a flame in the gold: a mark drawn out across the leaves, for along them it is burnished smooth
vec3 glint(vec3 at, vec3 light, vec3 n, vec3 w, vec3 along) {
  vec3 L = normalize(at - vP);
  vec3 h = normalize(L + w);
  vec3 a = vec3(dot(h, along) / 0.17, dot(h, cross(n, along)) / 0.34, dot(h, n));
  float d = dot(a, a);
  return light / (4.0 * max(0.12, dot(L, h) * dot(L, h)) * 0.058 * d * d);
}
void main() {
  // the stack's lines wander a little, and no stretch of it looks like the last
  float v = vEdge.y + 41.0 * floor(mod(vEdge.z, 4.0)) + 1.6 * (folioNoise(vec2(vEdge.x * 0.21, vEdge.y * 0.05)) - 0.5);
  vec2 uv = vec2(vEdge.x / 12.0 + floor(v / 128.0) * 0.37, v / 128.0);
  float l = texture2D(map, uv).r / 0.74;
  // sections, and leaves handled more or less
  l *= 0.94 + 0.12 * folioNoise(vec2(vEdge.x * 0.09, vEdge.y * 0.13 + 7.0));
  // where the leaves part a little, near the spine, dark shows between them
  float open = clamp(vEdge.w - 1.0, 0.0, 1.6);
  l *= 1.0 - open * 0.45 * smoothstep(0.35, 0.75, folioNoise(vec2(vEdge.y * 0.55 + 3.0, vEdge.x * 0.4)));
  vec3 past = vec3(1.0);
  if (years.x + years.y + years.z > 0.0) {
    past = folioEdges(vEdge.x, vEdge.y, mod(vEdge.z, 4.0), pageSize, years, bookSeed, l);
  }
  // (a block of leaves in the air doesn't stand in its own shadow: jump.js)
  vec3 s = vEdge.z > 3.5 ? vec3(1.0) : leafShade(vP);
  vec3 e = litBy(s);
  // (light goes in between the leaves and less comes out again: even turned full to the window an edge is darker than a page)
  float full = dot(e, vec3(0.33, 0.5, 0.17));
  if (full > 0.76) e *= (0.76 + 0.4 * (full - 0.76)) / full;
  vec3 c = color * past * l * e * mix(1.0, 0.085, dusk);
  if (gilt > 0.0) {
    // gold leaf over the cut edges, burnished: a mirror in which every section and every leaf lies a little
    // differently, so that the room and a flame show in it as streaks
    float lie = 0.75 * (folioNoise(vec2(vEdge.x * 0.045, v * 0.08 + 3.0)) - 0.5) + 0.8 * (folioNoise(vec2(vEdge.x * 0.11, v * 0.55)) - 0.5) + 0.6 * (l - 1.0);
    vec3 n = normalize(normalize(vN) + vec3(0.0, 0.0, lie));
    vec3 w = normalize(eye - vP);
    vec3 along = vEdge.z > 1.5 && vEdge.z < 2.5 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 m = folioRoomEnv(toWorld * reflect(-w, n), 0.28) * 0.68 + 0.08 * e;
    m += glint(flameP0.xyz, vF.x * s.y * flame0, n, w, along) + glint(flameP1.xyz, vF.y * s.z * beamAt(vP) * flame1, n, w, along);
    m *= vec3(0.93, 0.66, 0.28) * (0.6 + 0.4 * l);
    // (rubbed thin where it was held, the paper shows through)
    float bare = smoothstep(0.35, 1.0, years.z * (0.35 + folioNoise(vec2(vEdge.x * 0.9, v * 0.11))) * (0.5 + folioNoise(vec2(vEdge.x * 7.0, v * 0.9))));
    c = mix(c, m * mix(vec3(1.0), past, 0.6), gilt * (1.0 - 0.8 * bare));
  }
  gl_FragColor = vec4(folioOut(c), fade);
}`,
      { ...roomUniforms, fade: { value: 1 }, map: { value: map }, color: { value: new THREE.Color(color) }, gilt: { value: 0 }, years: { value: new THREE.Vector4() }, bookSeed: { value: 0 }, pageSize: { value: new THREE.Vector2(15, 22.6) } },
      'attribute vec4 aEdge;\nvarying vec4 vEdge;',
      'vEdge = aEdge;',
    ),
    side: THREE.DoubleSide,
  });
}

// ------------------------------------------------------------------ cloth, endpaper, silk
export function makeClothMaterial({ color, end = '#d9d2c1' }) {
  return new THREE.ShaderMaterial({
    ...lit(
      /* glsl */ `
uniform vec3 color;
uniform vec3 endColor;
uniform float dusk;
uniform sampler2D skin;
uniform float tile;
uniform vec4 years; // wear, age, the book's number, leather
uniform vec2 paperPast; // toning, foxing
${YEARS_GLSL}
${RUB_GLSL}
void main() {
  vec4 s = texture2D(skin, vCloth.xy / tile);
  vec3 N = normalize(vN);
  vec2 g = (s.rg * 2.0 - 1.0) * 1.2;
  vec3 n = normalize(N - vec3(g, 0.0));
  float rel = clamp((0.45 + dot(n, keyDir)) / (0.45 + max(0.0, dot(N, keyDir))), 0.3, 1.6);
  vec3 c = color;
  vec3 ends = endColor;
  if (years.x + years.y > 0.0) {
    vec4 z = texture2D(tScuff, vCloth.xy / ${SCUFF_CM.toFixed(1)} + years.z * vec2(3.7, 8.1));
    // the outer rim is what the book stands and slides on
    vec2 rub = vCloth.z < -0.5 ? vec2(0.0) : folioRub(years.x, max(0.0, min(vCloth.z, vCloth.w)), length(max(vec2(0.0), vCloth.zw)), 0.0, s.a, z);
    c = folioSunned(c, 0.3 * years.y);
    c = mix(c, folioUnder(color, years.w) * (0.72 + 0.4 * z.a + 0.3 * (s.a - 0.5)), rub.x * (0.62 + 0.3 * z.a));
    c = mix(c, FOLIO_BOARD * (0.75 + 0.5 * z.a), rub.y);
    ends *= folioStain(paperPast.x * (0.8 + 0.5 * z.r), 0.0, 0.5 * years.x * z.r);
  }
  c *= (1.0 + (s.b - 0.5) * 3.0) * rel;
  // the cloth is turned in over the board; the endpaper is pasted down on it, a little in from the edge
  float inn = min(vCloth.z, vCloth.w) + 0.02 * (folioNoise(vCloth.xy * 0.9) - 0.5);
  float e = smoothstep(0.29, 0.29 + max(0.008, fwidth(inn)), inn);
  float lip = 1.0 - 0.3 * smoothstep(0.24, 0.29, inn) * (1.0 - e);
  c = mix(c * lip, ends * mix(1.0, 0.1, dusk) * (0.96 + 0.08 * folioNoise(vCloth.xy * 9.0)), e);
  gl_FragColor = vec4(folioOut(c * litE()), 1.0);
}`,
      { color: { value: new THREE.Color(color) }, endColor: { value: new THREE.Color(end) }, skin: { value: dark }, tile: { value: 1 }, years: { value: new THREE.Vector4() }, paperPast: { value: new THREE.Vector2() }, tScuff: scuffs },
      'attribute vec4 aCloth;\nvarying vec4 vCloth;',
      'vCloth = aCloth;',
    ),
    side: THREE.DoubleSide,
  });
}

/** Silk wound over a core: two colours by turns, each bead round and glossy. */
export function makeBandMaterial({ light = '#ebe3cd', deep = '#4a1d18' }) {
  return new THREE.ShaderMaterial({
    ...lit(
      /* glsl */ `
uniform vec3 silkA;
uniform vec3 silkB;
void main() {
  float t = vEdge.x / 0.052 + sin(vEdge.y * 6.2831853) * 0.3; // the turns lean a little round the core
  float bead = fract(t);
  float w = fwidth(t);
  float two = mod(floor(t), 2.0);
  vec3 c = mix(silkA, silkB, two);
  c = mix(c, 0.5 * (silkA + silkB), smoothstep(0.5, 1.4, w));
  float round = 1.0 - (1.0 - smoothstep(0.4, 1.2, w)) * 0.55 * pow(abs(bead * 2.0 - 1.0), 3.0);
  vec3 N = normalize(vN);
  float gl = pow(max(0.0, dot(N, normalize(keyDir + vec3(0.0, -0.3, 0.8)))), 18.0) * 0.25;
  gl_FragColor = vec4(folioOut((c * round + gl) * litE()), 1.0);
}`,
      { silkA: { value: new THREE.Color(light) }, silkB: { value: new THREE.Color(deep) } },
      'attribute vec4 aEdge;\nvarying vec4 vEdge;',
      'vEdge = aEdge;',
    ),
    side: THREE.DoubleSide,
  });
}

export function makeHollowMaterial(color = '#8d8372') {
  return new THREE.ShaderMaterial({
    ...lit('uniform vec3 color;\nvoid main() { gl_FragColor = vec4(folioOut(color * litE()), 1.0); }', { color: { value: new THREE.Color(color) } }),
    side: THREE.DoubleSide,
  });
}

/**
 * The table, in the page's own colour (palette.js), in all the light there is: the day the book leaves it, and a lamp's
 * pool. Like the shelf's floor (stage.js) it is laid over the page as a veil: what it darkens, and what it adds.
 */
export function makeTableMaterial() {
  return new THREE.ShaderMaterial({
    ...lit(
      /* glsl */ `
uniform float strength;
uniform vec4 flameP0;
uniform vec3 paint;
uniform vec3 under;
uniform float black;
uniform vec4 dish[2]; // the lamps' feet: where, how wide, how much of them is there
uniform vec4 lies; // the book on it: from x, to x, half its height, how thick it is
uniform vec4 swing; // the left half on its way down: where its edge is (out from the gutter, up), half its height, how far from lying
${PAST_RIMS_GLSL}
// What of the light above gets past a cover standing up at a slant from the gutter: a soft shade that draws in and
// sharpens as the cover comes down.
float pastCover(vec3 p) {
  float x = -p.x;
  float c = (x - swing.x) / length(vec2(x - swing.x, swing.y));
  float hides = 0.5 * (x > 0.0 ? 1.0 - c : 1.0 + c);
  float over = 0.05 + clamp(x, 0.0, swing.x) * swing.y / swing.x; // how high it is above this spot
  float d = abs(p.y) - swing.z;
  return 1.0 - hides * 0.5 * (1.0 - d / length(vec2(d, over)));
}
// The book's broad soft shade, over and above what is worked out close to it: s, how far it is thrown; b, how soft
float shadeOf(vec2 p, vec2 s, float b) {
  vec2 h = vec2(0.5 * (lies.y - lies.x), lies.z);
  vec2 q = smoothstep(vec2(-b), vec2(b), h - abs(p - s - vec2(0.5 * (lies.x + lies.y), 0.0)));
  return q.x * q.y;
}
void main() {
  // each light's part here is the share of what it would give the bare table (vE.x the room, vF the flames and the window)
  vec4 gets = vec4(vE.x, vF);
  if (swing.w > 0.0) gets = mix(gets, mix(gets, vec4(1.0), smoothstep(2.0, -2.0, vP.x)) * pastCover(vP), swing.w);
  vec3 s = leafShade(vP);
  vec3 d0 = flameP0.xyz - vP;
  vec3 d1 = flameP1.xyz - vP;
  float r0 = dot(d0, d0);
  float r1 = dot(d1, d1);
  float g0 = flameP0.w * max(0.0, d0.z) / (r0 * sqrt(r0)) * gets.y * s.y;
  float g1 = flameP1.w * max(0.0, d1.z) / (r1 * sqrt(r1)) * gets.z * s.z;
  if (g1 > 0.0) g1 *= shadeAtLamp(vP) * beamAt(vP);
  // a lamp stands in a ring of its own shade
  float ring = 1.0;
  for (int i = 0; i < 2; i++) {
    if (dish[i].w <= 0.0) continue;
    float q = length(vP.xy - dish[i].xy);
    ring *= 1.0 - 0.6 * dish[i].w * exp(-max(0.0, q / dish[i].z - 0.94) * 4.5);
    float own = mix(1.0, pastRims(i, q), dish[i].w);
    if (i == 0) g0 *= own;
    else g1 *= own;
  }
  float up = 1.6 + 1.4 * lies.w; // (it looks better for lying a little higher than it does)
  if (flameP0.w > 0.0) g0 *= 1.0 - 0.5 * shadeOf(vP.xy, normalize(vP.xy - flameP0.xy + 1e-4) * up * min(1.6, length(vP.xy - flameP0.xy) / flameP0.z), 3.4);
  if (flameP1.w > 0.0) g1 *= 1.0 - (beamOn > 0.5 ? 0.0 : 0.5) * shadeOf(vP.xy, normalize(vP.xy - flameP1.xy + 1e-4) * up * min(1.6, length(vP.xy - flameP1.xy) / flameP1.z), 3.4);
  // the table round a lamp's pool goes dark sooner than the pages do: they are what you look at
  vec3 lamps = bothLamps(g0 * flame0 * (g0 / (g0 + 0.5)), g1 * flame1 * mix(g1 / (g1 + 0.5), 0.74, beamOn));
  float soft = shadeOf(vP.xy, -keyDir.xy / keyDir.z * up, 5.5);
  // (the window's light is a little warm, the room's a little cool: together the wall's own colour)
  vec3 day = (vec3(0.48, 0.5, 0.526) * gets.x * domeK * (1.0 - 0.16 * soft) + vec3(0.52, 0.5, 0.474) * gets.w * s.x * nearer(vP * 1.5) * keyK * (1.0 - 0.42 * soft)) * ring;
  vec3 want = folioEase(mix(paint * (day + lamps), vec3(0.03, 0.027, 0.023) * lamps, black));
  want = mix(want * 12.92, 1.055 * pow(max(want, vec3(1e-5)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, want));
  vec3 r = mix(vec3(1.0), want / max(under, vec3(1e-3)), step(1e-3, under));
  float m = min(1.0, min(r.r, min(r.g, r.b)));
  vec3 add = max(vec3(0.0), want - under * m);
  float dither = (folioHash(gl_FragCoord.xy) - 0.5) / 255.0;
  float veil = 1.0 - m;
  gl_FragColor = vec4(add + step(0.002, dot(add, vec3(1.0))) * dither, veil + step(0.002, veil) * dither) * strength;
}`,
      {
        strength: { value: 1 },
        paint: { value: new THREE.Vector3(1, 1, 1) },
        under: { value: new THREE.Vector3(1, 1, 1) },
        black: { value: 0 },
        dish: { value: [new THREE.Vector4(), new THREE.Vector4()] },
        lies: { value: new THREE.Vector4(-16, 16, 11.5, 2) },
        swing: { value: new THREE.Vector4() },
        rims: roomLight.rims,
        reach: roomLight.reach,
      },
    ),
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

// ------------------------------------------------------------------ the open book's own set
export const PAGE_EDGE = new THREE.Color('#c9c5b9'); // book wove, cut edges
const SILK = ['#ebe3cd', '#4a1d18'];
/** Endpapers against the pages: a heavier stock, a little creamier. */
export const END_TINT = new THREE.Color(0.95, 0.9, 0.79);
export const END_OF_SKIN = new THREE.Color(0.97, 0.95, 0.92); // (what is brown already isn't lined with browner)

/** A picture as a texture, one plain colour (its own average) until it has loaded. */
export function pictureFrom(url, plain, onLoad) {
  const dot = document.createElement('canvas');
  dot.width = dot.height = 1;
  const g = dot.getContext('2d');
  g.fillStyle = plain;
  g.fillRect(0, 0, 1, 1);
  const map = new THREE.CanvasTexture(dot);
  new THREE.ImageLoader().load(url, (img) => {
    map.dispose(); // (another size: the texture on the graphics chip is made anew)
    map.image = img;
    map.needsUpdate = true;
    onLoad && onLoad();
  });
  return map;
}

/** Page edges as they are when cut: 12 cm of them wide, 128 leaves high (tools/blender/edges.py). */
export function edgesPicture(aniso, onLoad) {
  const map = pictureFrom(folioAsset('assets/book/edges.webp'), 'rgb(189, 189, 189)', onLoad);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = aniso;
  return map;
}

/** Materials for the one open book there is (openbook.js); `dressOpenBook` gives them a book's colours. */
export function openBookMaterials(map) {
  return {
    edge: makeEdgeMaterial({ map, color: PAGE_EDGE }),
    cloth: makeClothMaterial({ color: '#5c1f22' }),
    band: makeBandMaterial({ light: SILK[0], deep: SILK[1] }),
    hollow: makeHollowMaterial(),
    table: makeTableMaterial(),
  };
}

/** cloth: the binding's colour; maps: its weave (binding.bindingMaps); paper: paper.resolvePaper()'s answer. */
export function dressOpenBook(mats, { cloth, maps, paper, book }) {
  const c = new THREE.Color(cloth);
  const u = mats.cloth.uniforms;
  u.color.value.copy(c);
  u.skin = maps.map; // (shared: it fills in when the picture has arrived)
  u.tile.value = maps.tile;
  mats.band.uniforms.silkB.value.copy(c).multiplyScalar(0.3);
  if (!paper) return;
  mats.edge.uniforms.color.value.copy(PAGE_EDGE).multiply(paper.edgeColor);
  const e = mats.edge.uniforms;
  e.gilt.value = paper.edge === 'gilt' ? 1 : 0;
  e.years.value.set(paper.ageTone, paper.foxK, paper.wear, book.leaves);
  e.bookSeed.value = book.seed;
  e.pageSize.value.set(book.W, book.H);
  u.endColor.value.copy(paper.tint).multiply(paper.skin ? END_OF_SKIN : END_TINT);
  u.years.value.set(paper.worn, paper.settings.age, book.seed, book.leather ? 1 : 0);
  u.paperPast.value.set(paper.ageTone, paper.foxK);
  mats.band.uniforms.silkA.value.set(SILK[0]).multiplyScalar(1 - 0.3 * paper.settings.age - 0.15 * paper.wear);
}
