// How a turning leaf is bent: Folio's own page turn.
//
// The leaf's cross-section is a chain hinged in the gutter. All along it, its angle goes over from the one it has lying
// on the right-hand stack (t 0) to the one it has on the left (t 1): the whole page swings from the spine. `bend` lets
// its free edge lead the turn or trail it. On top of that sits the curl of a leaf held by its edge: a roll about a fold
// line across the outer part of the page, tilted when it's held at a corner, always up, away from the stack beneath. With
// `cone` the roll is tight at the corner you hold and broad where the fold leaves by the fore-edge.

import { NARC, NLAY, STATIONS } from './block.js';
import { LV, NR } from './airleaf.js';
import { clamp, lerp } from './anim.js';

const NC = NARC + 1;
const SWAP = 0.16; // (of the turn) over which the curl unrolls before upright and rolls up again past it
const CONE_MIN = 0.6; // how far the cone may tighten / loosen the roll's span
const CONE_MAX = 1.8;
const FREE = STATIONS.findIndex((t) => t > 0.1); // from this station on a leaf can lie on a stack (before, it's in the gutter)

/** No curl. `span`: how far round the roll reaches at its full amount (cm); pivot: where the fold line runs. */
export const uncurled = (angle = 0, pivotU = 0.74) => ({ amount: 0, power: 0.86, span: 32.4, angle, pivotU, pivotV: 0.5, cone: 0 });

// the way along a leaf (0…1) to the station it's at
const TAB = 1024;
const AT = new Float32Array(TAB + 2);
for (let m = 0, i = 0; m <= TAB + 1; m++) {
  const s = Math.min(1, m / TAB);
  while (i < NARC - 1 && STATIONS[i + 1] < s) i++;
  AT[m] = i + clamp((s - STATIONS[i]) / (STATIONS[i + 1] - STATIONS[i]), 0, 1);
}
const TIP = STATIONS.map((s) => Math.pow(s, 1.6)); // `bend` grows toward the free edge like this

/** How a leaf lies on either stack: its angle at every station, and what adding those up in steps misses of its curve. */
const lying = { key: '', side: [0, 1].map(() => ({ x: 0, z: 0, A: new Float32Array(NC), dx: new Float32Array(NC), dz: new Float32Array(NC) })) };
function lie(shape) {
  const { Wp } = shape.d;
  const key = `${shape.key}|${Wp}`;
  if (lying.key === key) return lying.side;
  lying.key = key;
  const o = NLAY * NC;
  lying.side.forEach((C, sd) => {
    const S = shape.side[sd];
    let x = (C.x = S.X[o]);
    let z = (C.z = S.Z[o]);
    C.A[0] = S.A[o];
    for (let i = 1; i < NC; i++) {
      C.A[i] = S.A[o + i];
      const ds = (STATIONS[i] - STATIONS[i - 1]) * Wp;
      const a = (C.A[i - 1] + C.A[i]) / 2;
      x += Math.cos(a) * ds;
      z += Math.sin(a) * ds;
      C.dx[i] = S.X[o + i] - x;
      C.dz[i] = S.Z[o + i] - z;
    }
  });
  return lying.side;
}

const BX = new Float32Array(NC); // the chain, and its direction
const BZ = new Float32Array(NC);
const TX = new Float32Array(NC);
const TZ = new Float32Array(NC);
let along = new Float32Array(512);
let out = new Float32Array(512);

/**
 * Bend a leaf (airleaf.LeafMesh) to `st`: { t, bend, curl }. `book`: the open book it belongs to (openbook.js); overR,
 * overL: how many leaves lie between it and the stack on either side.
 */
export function bendLeaf(leaf, st, book, overR = 0, overL = 0) {
  const { shape, tops, rest } = book;
  const { Wp, Hp } = shape.d;
  const [R, L] = lie(shape);
  const { t, bend, curl: c } = st;
  const eps = 0.01 + 0.004 * (t < 0.5 ? overR : overL);
  let x = lerp(R.x, L.x, t);
  let z = lerp(R.z, L.z, t);
  let a0 = lerp(R.A[0], L.A[0], t);
  BX[0] = x;
  BZ[0] = z;
  for (let i = 1; i < NC; i++) {
    const a1 = lerp(R.A[i], L.A[i], t) + bend * TIP[i];
    const ds = (STATIONS[i] - STATIONS[i - 1]) * Wp;
    const a = (a0 + a1) / 2;
    x += Math.cos(a) * ds;
    z += Math.sin(a) * ds;
    a0 = a1;
    BX[i] = x + lerp(R.dx[i], L.dx[i], t);
    BZ[i] = z + lerp(R.dz[i], L.dz[i], t);
    if (i < FREE) continue;
    // the stacks hold it up
    const T = tops[BX[i] < 0 ? 1 : 0];
    const f = (Math.abs(BX[i]) / T.x1) * T.M;
    if (f >= T.M) continue;
    const m = f | 0;
    const least = T.tab[m] + (T.tab[m + 1] - T.tab[m]) * (f - m) + eps;
    if (BZ[i] < least) {
      z += least - BZ[i];
      BZ[i] = least;
    }
  }
  for (let i = 0; i < NC; i++) {
    const a = Math.max(0, i - 1);
    const b = Math.min(NARC, i + 1);
    const l = Math.hypot(BX[b] - BX[a], BZ[b] - BZ[a]) || 1;
    TX[i] = (BX[b] - BX[a]) / l;
    TZ[i] = (BZ[b] - BZ[a]) / l;
  }

  // The curl takes the edge up, away from the stack the leaf comes from or goes to, so it changes sides as the leaf passes
  // upright: it unrolls on the way there and rolls up again past it.
  const up = t < 0.5 ? 1 : -1;
  const swap = Math.min(1, Math.abs(t - 0.5) / SWAP);
  const amount = c.amount * swap * swap * (3 - 2 * swap);
  const curls = amount > 0.002;
  const cone = c.cone || 0;
  let step = 1;
  let dx = 1;
  let dy = 0;
  let px = 0;
  let py = 0;
  let ex = 0;
  let ey = 0;
  if (curls) {
    step = c.span / 64;
    const n = Math.ceil((Math.hypot(Wp, Hp) + step * 2) / (step * (cone ? CONE_MIN : 1))) + 2;
    if (along.length < n + 1) {
      along = new Float32Array(n + 1);
      out = new Float32Array(n + 1);
    }
    along[0] = out[0] = 0;
    for (let k = 1; k <= n; k++) {
      const a = Math.min(amount * Math.pow(((k - 0.5) * step) / c.span, c.power), Math.PI);
      along[k] = along[k - 1] + Math.cos(a) * step;
      out[k] = out[k - 1] + Math.sin(a) * step;
    }
    dx = Math.cos(c.angle);
    dy = Math.sin(c.angle);
    px = c.pivotU * Wp;
    py = (c.pivotV - 0.5) * Hp;
    // the cone: the roll's span at a point goes as exp(−cone · η / Hp), η along the fold line toward its inner end
    ex = (Math.abs(dy) * cone) / Hp;
    ey = (-dx * Math.sign(dy) * cone) / Hp;
  }
  const { P } = leaf;
  for (let j = 0; j < NR; j++) {
    const y0 = (LV[j] - 0.5) * Hp;
    for (let i = 0; i < NC; i++) {
      const q = (j * NC + i) * 3;
      const x0 = STATIONS[i] * Wp;
      const xi = curls ? (x0 - px) * dx + (y0 - py) * dy : 0;
      if (xi <= 0) {
        P[q] = BX[i];
        P[q + 1] = y0;
        P[q + 2] = BZ[i];
        continue;
      }
      // (a span g times as long: along(ξ) = g · along₁(ξ / g), and the same for out)
      const g = cone ? clamp(Math.exp((x0 - px) * ex + (y0 - py) * ey), CONE_MIN, CONE_MAX) : 1;
      const f = xi / (step * g);
      const k = Math.floor(f);
      const way = g * lerp(along[k], along[k + 1], f - k) - xi;
      const o = g * lerp(out[k], out[k + 1], f - k) * up;
      const s = clamp((x0 + dx * way) / Wp, 0, 1) * TAB;
      const m = s | 0;
      const w = Math.min(lerp(AT[m], AT[m + 1], s - m), NARC - 1e-4);
      const b = w | 0;
      const h = w - b;
      P[q] = lerp(BX[b], BX[b + 1], h) - lerp(TZ[b], TZ[b + 1], h) * o;
      P[q + 1] = y0 + dy * way;
      P[q + 2] = lerp(BZ[b], BZ[b + 1], h) + lerp(TX[b], TX[b + 1], h) * o;
    }
  }
  leaf.bent(rest, Hp, overR, overL, tops);
}
