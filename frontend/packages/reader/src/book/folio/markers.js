// RetainPDF 改：书签做成插在书里的一条红纸，比原来的小旗宽一点、长一点；书签存哪由阅读页管（flagsOf 换成 ../book-flag.ts 的 flagOf）；
// 书架上那一套没搬。其余照原样。
import * as THREE from 'three';
import { makeSkin } from './binding.js';

// a strip of coloured paper: how wide, how far it sticks out and is stuck down, how far pointing at it raises it (cm)
export const FLAG = { W: 1.15, H: 1.75, STUCK: 0.5, LIFT: 0.35 };

// ------------------------------------------------------------------ flag meshes
/** The strip, in centimetres: flat where it is stuck, then curling a little toward whoever reads; its corners rounded. */
const FLAG_GEO = (() => {
  const { W, H, STUCK } = FLAG;
  const R = 0.15;
  const COLS = 4;
  const ys = [-STUCK, 0, 0.3, 0.6, 0.9, 1.15];
  for (let i = 0; i <= 5; i++) ys.push(H - R + R * Math.sin((i / 5) * (Math.PI / 2)));
  const curl = (y) => 0.13 * Math.pow(Math.max(0, y) / H, 2.2);
  const pos = [];
  const nor = [];
  const idx = [];
  ys.forEach((y, j) => {
    const over = Math.max(0, y - (H - R));
    const half = W / 2 - R + Math.sqrt(Math.max(0, R * R - over * over));
    const slope = (curl(y + 0.01) - curl(y - 0.01)) / 0.02;
    const l = Math.hypot(1, slope);
    for (let i = 0; i <= COLS; i++) {
      const u = (i / COLS) * 2 - 1;
      pos.push(u * half, y, curl(y) + 0.02 * u * u * Math.min(1, Math.max(0, y)));
      nor.push(-0.05 * u, -slope / l, 1 / l);
      if (i && j) {
        const a = j * (COLS + 1) + i;
        idx.push(a - COLS - 2, a - COLS - 1, a, a - COLS - 2, a, a - 1);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
})();
const matCache = new Map();
function flagMaterial(tone) {
  if (!matCache.has(tone)) {
    const m = makeSkin({ color: tone, rough: 0.6, byThePage: true });
    m.side = THREE.DoubleSide;
    matCache.set(tone, m);
  }
  return matCache.get(tone);
}

export function makeFlagMesh(flag) {
  const m = new THREE.Mesh(FLAG_GEO, flagMaterial(flag.tone));
  m.matrixAutoUpdate = false;
  m.renderOrder = 3;
  m.userData.flag = flag;
  m.userData.lift = 0;
  return m;
}

/**
 * Place a flag: P on the page's head edge; T across the page (away from the gutter), U out of the head, N = T×U
 * (all unit vectors in the parent's frame); `side` +1 when it is stuck on the page N faces, −1 on the other.
 */
export function flagMatrix(out, P, T, U, N, lift = 0, side = 1) {
  const off = 0.014 * side;
  out.set(
    T.x, U.x, N.x * side, P.x + U.x * lift + N.x * off,
    T.y, U.y, N.y * side, P.y + U.y * lift + N.y * off,
    T.z, U.z, N.z * side, P.z + U.z * lift + N.z * off,
    0, 0, 0, 1,
  );
  return out;
}

const _c = new THREE.Vector3();
/**
 * The part of a flag that sticks out, on screen: { l, r, t, b, z } (z: depth, for the front-most). `above`: how
 * far above the page's edge it starts counting (a shut book's boards stand a little higher than its pages).
 */
export function flagScreenBox(matrixWorld, camera, W, H, above = 0) {
  let l = Infinity;
  let r = -Infinity;
  let t = Infinity;
  let b = -Infinity;
  let z = 0;
  for (const [x, y] of [[-FLAG.W / 2, above], [FLAG.W / 2, above], [-FLAG.W / 2, FLAG.H], [FLAG.W / 2, FLAG.H]]) {
    _c.set(x, y, 0).applyMatrix4(matrixWorld).project(camera);
    const sx = (_c.x * 0.5 + 0.5) * W;
    const sy = (-_c.y * 0.5 + 0.5) * H;
    l = Math.min(l, sx);
    r = Math.max(r, sx);
    t = Math.min(t, sy);
    b = Math.max(b, sy);
    z += _c.z / 4;
  }
  return { l, r, t, b, z };
}
