// What glossy things mirror: gold lettering, leather, brass, varnished wood, coated paper. A room worked out from the
// same light that falls on everything (roomlight.js), so the two always agree: a pale ceiling and walls, a dark floor,
// a window with its bars up to the left where the daylight comes from, and what a lamp lights up round its foot. (The
// flames themselves are added where they stand, as highlights.) A rough surface sees all of it blurred.

import * as THREE from 'three';
import { roomLight } from './roomlight.js';

export const roomUniforms = {
  roomDome: roomLight.dome,
  roomKeyDir: roomLight.keyDir,
  roomKey: roomLight.key,
  roomGlow: { value: new THREE.Vector3() }, // what the lamps' own light makes of the ground round them
};

/** GLSL: `folioRoomEnv(r, rough)`: the light from direction r (in the room's space), as a surface of that roughness mirrors it. */
export const ROOM_GLSL = /* glsl */ `
uniform vec3 roomDome;
uniform vec3 roomKeyDir;
uniform vec3 roomKey;
uniform vec3 roomGlow;
vec2 folioPast(vec2 q, vec2 h, float b) { // a strip 2h wide, blurred by b
  return smoothstep(-b, b, q + h) - smoothstep(-b, b, q - h);
}
vec3 folioRoomEnv(vec3 r, float rough) {
  vec3 d = normalize(r);
  float b = 0.04 + 1.1 * rough * rough;
  float up = smoothstep(-0.1 - b, 0.1 + b, d.y + 0.04);
  vec3 c = roomDome * mix(0.4, 1.12 + 0.3 * d.y, up) * (1.0 - 0.3 * d.x) + roomGlow * (1.0 - up);
  float w = dot(d, roomKeyDir);
  if (w > 0.05) {
    vec3 across = normalize(vec3(roomKeyDir.z, 0.0, -roomKeyDir.x));
    vec2 q = vec2(dot(d, across), dot(d, cross(roomKeyDir, across))) / w;
    vec2 pane = folioPast(q, vec2(0.33, 0.42), b);
    vec2 bar = 1.0 - folioPast(vec2(q.x, q.y - 0.12), vec2(0.016), b);
    c += roomKey * (5.7 * pane.x * pane.y * bar.x * bar.y);
  }
  return c;
}
`;
