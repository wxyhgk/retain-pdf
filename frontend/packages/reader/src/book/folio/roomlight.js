// The light in the room, one state for everything that's drawn, in the room's own space (x right, y up, z toward
// you): what's left of the day in the room, the window up to the left, and up to two lamps or flames. The lighting
// manager sets it every frame. The books on the shelf (binding.js) and what they stand on (stage.js) read it as it
// is; the open book reads it into its own frame (booklight.js). Nothing here needs a shadow map: a closed book is an
// upright box, and what an upright box hides can be written down.

import * as THREE from 'three';
import { READ_PITCH } from './reader-common.js';

const vec = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) });

/** Folio's daylight on a white sheet lying where you read adds up to 1: half from the room, half from the window. */
// (the window's light a little warm, what's left in the shade a little cool)
export const DAY = { dome: [0.485, 0.506, 0.533], key: [0.741, 0.7035, 0.643] };
const KEY = new THREE.Vector3(-0.6, 0.42, 0.72).normalize().applyAxisAngle(new THREE.Vector3(1, 0, 0), READ_PITCH);

/** GLSL: how the eye takes a lamp's light: close to it things go creamy, further off they keep the flame's own colour. */
export const LAMP_GLSL = /* glsl */ `
#ifndef FOLIO_LAMP
#define FOLIO_LAMP
vec3 folioLamp(vec3 x) { return 1.5 * x / (x + 1.4); }
#endif
`;

export const roomLight = {
  dome: vec(...DAY.dome),
  keyDir: { value: KEY },
  key: vec(...DAY.key), // on a surface square to the window
  flameP: { value: [new THREE.Vector4(0, 0, 50, 1), new THREE.Vector4(0, 0, 50, 1)] }, // where, and how large
  flameC: { value: [new THREE.Vector3(), new THREE.Vector3()] }, // colour × what it gives one unit away
  shadeDir: vec(0, -1, 0), // lamp 1 may have a shade: which way it opens …
  shadeCone: { value: new THREE.Vector2(-3, -2) }, // … the cosines where its light ends and where it is full
  beamT: { value: null }, // … or be a window, throwing its pattern
  beamM: { value: new THREE.Matrix4() },
  beamOn: { value: 0 },
  // a lamp stands in the shade of its own foot: its rims (how wide, how high, twice; cm), and its flame (from, to over its
  // foot; how much the second rim keeps back; half its width)
  rims: { value: [new THREE.Vector4(), new THREE.Vector4()] },
  reach: { value: [new THREE.Vector4(0, 1, 0, 0), new THREE.Vector4(0, 1, 0, 0)] },
  soles: { value: [new THREE.Vector4(), new THREE.Vector4()] }, // the widest thing at its foot: how wide, from, to (cm); and how wide it touches the ground
  there: { value: new THREE.Vector2() }, // how much of either lamp stands there
  feet: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }, // on the shelf's ground: where, and how large a centimetre is (0: not there)
};

/** How many neighbours may stand in a book's light. */
export const GATES = 4;
/** What stands beside a thing on the shelf: its neighbours' corners (x, z) and tops. One set per book. */
export const makeGates = () => ({
  gateC: { value: Array.from({ length: GATES * 2 }, () => new THREE.Vector4()) },
  gateT: { value: Array.from({ length: GATES }, () => new THREE.Vector2()) }, // −1 it stands to the left, 1 to the right, 0 none; its top
  foot: { value: -1e4 }, // the height of what it stands on
});
/** Nothing beside it. */
export const OPEN = makeGates();

/** GLSL: `pastRims(i, q)`: how much of lamp i's own flame reaches the ground q cm from its middle, past its own rims. */
export const PAST_RIMS_GLSL = /* glsl */ `
uniform vec4 rims[2];
uniform vec4 reach[2];
float pastRims(int i, float q) {
  vec4 z = reach[i];
  float fw = fwidth(q);
  float k = 1.0;
  for (int j = 0; j < 2; j++) {
    vec2 r = j == 0 ? rims[i].xy : rims[i].zw;
    if (r.x <= 0.0) continue;
    float o = max(q - r.x, 1e-3);
    float e = r.y * q / o; // from here you see it down to this height
    float m = 0.5 * (z.x + z.y);
    float soft = (fw + 2.4 * z.w * r.y / (m - r.y)) * r.x * r.y / (o * o);
    float seen = smoothstep(0.0, 1.0, 0.5 + (m - e) / max(z.y - z.x, min(soft, 1.2 * e)));
    k = min(k, j == 0 ? seen : 1.0 - z.z * (1.0 - seen));
  }
  return mix(0.38, 1.0, k); // (what is lit round about sends some of it back)
}
`;

/** GLSL: `underSole(so, q)`: how much of the day's light a lamp's foot (soles) keeps from the ground q cm from its middle. */
export const SOLE_GLSL = /* glsl */ `
uniform vec4 soles[2];
uniform vec2 there;
float underSole(vec4 so, float q) {
  float a = so.y * so.y;
  if (q > so.x) {
    float g = q - so.x;
    float far = so.x + q;
    return asin(so.x / q) / 3.14159265 * (so.z * so.z / (so.z * so.z + g * g) - a / (a + far * far));
  }
  float n = so.x - q;
  float m = so.x + q;
  return max(1.0 - 0.5 * a / (a + n * n + 1e-6) - 0.5 * a / (a + m * m), 1.0 - smoothstep(-0.12, 0.25, q - so.w));
}
`;

/**
 * GLSL: `roomLightAt(p, n, ng, v, rough, gate, glint)`: the light a place gets; n its normal, ng without fine relief, v the
 * way to the eye. gate: between which angles it sees the room; glint: the lamps' highlights on it, were it a mirror.
 */
export const ROOM_LIGHT_GLSL = /* glsl */ `
#define HALF_PI 1.57079633
${LAMP_GLSL}
uniform vec3 dome;
uniform vec3 keyDir;
uniform vec3 key;
uniform vec4 flameP[2];
uniform vec3 flameC[2];
uniform vec3 shadeDir;
uniform vec2 shadeCone;
uniform sampler2D beamT;
uniform mat4 beamM;
uniform float beamOn;
uniform vec4 gateC[${GATES * 2}];
uniform vec2 gateT[${GATES}];
uniform float foot;

/** How much of lamp 1 goes this way: past its shade, through its window's pattern. */
float lampWay(vec3 p) {
  float k = smoothstep(shadeCone.x, shadeCone.y, dot(normalize(p - flameP[1].xyz), shadeDir));
  if (beamOn < 0.5) return k;
  vec4 q = beamM * vec4(p, 1.0);
  vec2 uv = q.xy / q.w;
  vec2 e = smoothstep(vec2(0.0), vec2(0.02), uv) * smoothstep(vec2(0.0), vec2(0.02), 1.0 - uv);
  return k * texture2D(beamT, uv).r * e.x * e.y;
}
// grows as the angle round the upright does: 0 toward you, 1 a quarter turn to the right, −1 to the left
float turnOf(vec2 v) {
  float s = v.x / (abs(v.x) + abs(v.y) + 1e-6);
  return v.y >= 0.0 ? s : (v.x >= 0.0 ? 2.0 - s : -2.0 - s);
}
// a light a little larger than a point, setting behind the surface
float softCos(float c, float s) {
  return c > s ? c : (c < -s ? 0.0 : (c + s) * (c + s) / (4.0 * s));
}
// a lamp's highlight on a satin surface, against its light on a white one
float glintOf(vec3 n, vec3 l, vec3 v, float rough) {
  vec3 h = normalize(l + v);
  float a = rough * rough;
  float nh = max(0.0, dot(n, h));
  float lh = max(0.1, dot(l, h));
  float d = nh * nh * (a * a - 1.0) + 1.0;
  return a * a / (4.0 * d * d * lh * lh * (rough + 0.5));
}
vec3 roomLightAt(vec3 p, vec3 n, vec3 ng, vec3 eyeward, float rough, out vec2 gate, out vec3 glint) {
  float an = atan(ng.x, ng.z + 1e-5);
  float ak = atan(keyDir.x, keyDir.z);
  float ek = asin(keyDir.y);
  vec3 d0 = flameP[0].xyz - p;
  vec3 d1 = flameP[1].xyz - p;
  vec2 rf = vec2(length(d0.xz), length(d1.xz));
  vec2 af = vec2(atan(d0.x, d0.z), atan(d1.x, d1.z));
  // each light comes in between two angles, narrowed by whatever stands to the left and to the right
  gate = vec2(an - HALF_PI, an + HALF_PI);
  vec2 gk = vec2(-9.0, 9.0);
  vec2 g0 = gk;
  vec2 g1 = gk;
  for (int i = 0; i < ${GATES}; i++) {
    float side = gateT[i].x;
    float h = gateT[i].y - p.y;
    if (side == 0.0 || h <= 0.0) continue;
    vec4 a = gateC[2 * i] - p.xzxz;
    vec4 b = gateC[2 * i + 1] - p.xzxz;
    // the corner that reaches furthest into the light
    vec4 t = -side * vec4(turnOf(a.xy), turnOf(a.zw), turnOf(b.xy), turnOf(b.zw));
    t = mix(t, vec4(-2.0), step(vec4(1.0), t));
    vec2 c = a.xy;
    float m = t.x;
    if (t.y > m) { m = t.y; c = a.zw; }
    if (t.z > m) { m = t.z; c = b.xy; }
    if (t.w > m) { m = t.w; c = b.zw; }
    float r = max(length(c), 1e-3);
    float ac = atan(c.x, c.y);
    float T = h / r;
    float e = atan(T);
    float fd = 0.63662 * (e + T / (1.0 + T * T)); // the share of a wall's light from below its top
    float fk = smoothstep(ek - 0.35, ek + 0.35, e);
    vec2 ff = smoothstep(vec2(-0.4), vec2(0.4), h - vec2(d0.y, d1.y) * r / max(rf, 1e-3)) * step(vec2(r), rf);
    if (side < 0.0) {
      gate.x = max(gate.x, mix(an - HALF_PI, ac, fd));
      gk.x = max(gk.x, mix(ak - 0.45, ac, fk));
      g0.x = max(g0.x, mix(af.x - 0.8, ac, ff.x));
      g1.x = max(g1.x, mix(af.y - 0.8, ac, ff.y));
    } else {
      gate.y = min(gate.y, mix(an + HALF_PI, ac, fd));
      gk.y = min(gk.y, mix(ak + 0.45, ac, fk));
      g0.y = min(g0.y, mix(af.x + 0.8, ac, ff.x));
      g1.y = min(g1.y, mix(af.y + 0.8, ac, ff.y));
    }
  }
  float up = ng.y * ng.y;
  float open = 0.5 * max(0.0, sin(clamp(gate.y - an, -HALF_PI, HALF_PI)) - sin(clamp(gate.x - an, -HALF_PI, HALF_PI)));
  open = mix(open, 0.35 + 0.65 * open, up);
  open *= 1.0 - 0.32 * exp(-max(0.0, p.y - foot) * 1.3) * (1.0 - up); // the ground in front of its foot is in its shade
  vec3 E = dome * open * (1.0 + 0.667 * (0.27 * n.y - 0.22 * n.x));
  float s = 0.33;
  float vk = clamp((min(gk.y, ak + s) - max(gk.x, ak - s)) / (2.0 * s), 0.0, 1.0);
  E += key * softCos(dot(n, keyDir), 0.3) * vk * vk * (3.0 - 2.0 * vk);
  float l0 = length(d0);
  float l1 = length(d1);
  vec2 sz = clamp(vec2(flameP[0].w / l0, flameP[1].w / l1), 0.02, 0.6);
  vec2 v = smoothstep(vec2(g0.x, g1.x) - sz, vec2(g0.x, g1.x) + sz, af) * (1.0 - smoothstep(vec2(g0.y, g1.y) - sz, vec2(g0.y, g1.y) + sz, af));
  glint = vec3(0.0);
  vec3 lamps = vec3(0.0);
  if (flameC[0].x > 0.0) {
    vec3 e = flameC[0] * softCos(dot(n, d0) / l0, sz.x) / (l0 * l0) * v.x;
    lamps += e;
    glint += e * glintOf(n, d0 / l0, eyeward, min(1.0, rough + sz.x * 0.3));
  }
  if (flameC[1].x + flameC[1].z > 0.0) {
    vec3 e = flameC[1] * softCos(dot(n, d1) / l1, sz.y) / (l1 * l1) * v.y * lampWay(p);
    if (beamOn > 0.5) E += e;
    else lamps += e;
    glint += e * glintOf(n, d1 / l1, eyeward, min(1.0, rough + sz.y * 0.3));
  }
  return E + folioLamp(lamps);
}
`;
