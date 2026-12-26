// Turning leaves: which of them lie on top of the two stacks, which are in the air, and how those move. A leaf swings
// over from the spine as one page (bend.js); a hand that takes it by its edge peels it up from where it holds it, a tap
// turns it, a touch catches it in the air, and landing, its free edge whips over. A jump over many leaves turns them as
// one block (jump.js). Mixed into Reader (reader.js).
import { clamp, easeInOutSine, lerp, smoothDamp, smoothstep } from './anim.js';
import { bendLeaf, uncurled } from './bend.js';
import { BlockShape, NARC, NLAY, layer, layerOf } from './block.js';
import { NN } from './airleaf.js';
import { Jump, jumpTime } from './jump.js';
import { Leaf } from './leaf.js';

const TURN = 0.82; // s: a page turned by a tap
const MOST = 4; // leaves in the air at once from quick taps or swipes
const APART = 0.055; // s: a leaf sets off this long after the one before, or the two would lie in one another

// Corner peel: where you take hold of a leaf decides how it lifts.
//  - The fold tilts with the grab's height: square to the page at mid-height, 31.5° at a corner, and further with
//    the drag's own direction (pulled down from a top corner it tilts more, pulled up it straightens).
//  - Tilted, the leaf rolls into a cone: a tight tube at the corner you hold, a broad bend where the fold leaves by
//    the fore-edge.
//  - Pressed (or hovered with a mouse) near its fore-edge, the leaf lifts just beyond your finger, so a corner
//    peels and the middle of the edge lifts square. Dragged, the fold glides back to where a turning leaf bends.
//  - The point you hold stays under your finger. Held near the spine, the bend is softer (span up to ×2.2).
const PEEL = {
  tilt: 0.55, // rad, the fold's tilt at a corner
  tiltMax: 0.65, // with the drag's direction added
  turn: 0.45, // how much of the drag's direction goes into the tilt
  depth: 2.2, // cm from the finger back to the fold, pressed
  lift: 0.42, // rad: the farthest point of a pressed leaf lifts this far
  hover: 0.55, // a hover lifts this much of a press
  cone: 0.9,
  spine: 2.2, // the span's stretch, held at the spine
};

// A leaf in the air: its free edge is a damped spring riding on the turning leaf. β is the edge's angle against the
// rigid leaf (+ toward the left stack). While a hand holds the leaf (a drag, or the first 42 % of a tapped turn, where a
// hand lifts the corner) the edge keeps the held shape; let go, it answers to the air (it trails a fast leaf), to
// inertia (it lags a leaf that speeds up and runs on when the leaf slows: as a leaf lands its trailing edge whips over
// and slaps down), and to its own weight (it flops). The stacks stop it, with a little bounce.
const TIP = {
  w0: 21, // rad/s, the edge's own spring
  zeta: 0.28, // its damping ratio
  inertia: 0.012, // how far the edge lags per rad/s² of the leaf's angular acceleration
  drag: 0.045, // … per rad/s of its angular speed, in the air
  grav: 0.13, // its droop when the leaf lies level
  rest: 0.25, // restitution when it meets a stack
  most: 0.6, // rad: the air and inertia bend the edge at most about this far (they saturate smoothly)
  release: 0.42, // where a tapped turn's hand lets go
};
// The lightest papers quiver at the edge when they move fast: rad per unit of lightness above 0.8, at full speed.
const FLUTTER = 0.045;

// Catch: a touch held on a leaf in the air brakes every leaf in the air to a stop (in about 0.2 s, starting 60 ms after
// the touch, so a quick tap or swipe doesn't stall them); hold still 0.2 s, or pull against its turn, and the touched
// leaf is in your hand. A swipe on with its turn queues the next page, as a swipe anywhere else does; a quick tap lets
// them fly on and does what a tap does.
const CATCH = { brake: 0.05, resume: 0.08, delay: 0.06, hold: 0.2, blend: 0.25 };

/** The fold's tilt for a grab at height gv (−½ bottom … ½ top). */
const grabTilt = (gv) => PEEL.tilt * Math.sign(gv) * smoothstep(0.12, 0.5, Math.abs(gv));

/** How much softer the bend, held at gu (0 at the gutter, 1 at the fore-edge). */
const spineSoft = (gu) => lerp(PEEL.spine, 1, smoothstep(0.2, 0.85, gu));

/**
 * The curl of a leaf pressed at (gu, gv), its fold tilted by `angle`: the fold sits PEEL.depth behind the finger,
 * and the leaf's farthest point beyond it lifts by `lift` (rad). Written into `out`.
 */
function peelCurl(out, d, gu, gv, angle, lift, spanMul) {
  const span = 32.4 * spanMul;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const px = Math.min(gu, 0.97) * d.Wp - PEEL.depth * dx;
  const py = clamp(gv, -0.5, 0.5) * d.Hp - PEEL.depth * dy;
  let far = 0.5;
  for (const cy of [-0.5, 0.5]) far = Math.max(far, (d.Wp - px) * dx + (cy * d.Hp - py) * dy);
  out.power = 0.86;
  out.span = span;
  out.angle = angle;
  out.pivotU = px / d.Wp;
  out.pivotV = py / d.Hp + 0.5;
  out.amount = lift * Math.pow(span / far, 0.86);
  out.cone = PEEL.cone * Math.min(1, Math.abs(angle) / PEEL.tilt);
  return out;
}
const _peel = {};

export class Turning {
  // =============================================================== the leaves you can see
  acquireLeaf() {
    const leaf = this.pool.pop() || new Leaf(this.app.shared.paper);
    this.leafGroup.add(leaf.mesh);
    leaf.mesh.visible = true;
    return leaf;
  }

  releaseLeaf(leaf) {
    if (leaf.mesh.parent) leaf.mesh.parent.remove(leaf.mesh);
    leaf.k = null;
    leaf.setPages(null, null, null, null);
    this.ageLeaf(leaf);
    this.pool.push(leaf);
  }

  /** The leaf drawn for leaf k of the book, its pages on it. */
  leafFor(k) {
    let leaf = this.leafOf.get(k);
    if (!leaf) {
      leaf = this.acquireLeaf();
      leaf.become(k);
      this.leafOf.set(k, leaf);
      this.assignLeafTextures(leaf);
    }
    return leaf;
  }

  /** The leaves off their stacks, from the right-hand side to the left. */
  get air() {
    const list = this.flights.slice();
    if (this.lifted) list.push(this.lifted);
    return list.sort((a, b) => b.k - a.k);
  }

  /** Lay out every leaf that can be seen: the top one on either stack, and those in the air. */
  syncLeaves() {
    const N = this.d.leaves;
    const { Hp, Wp } = this.d;
    const book = this.model;
    const keep = new Set();
    const air = this.air;
    const up = new Set(air.map((f) => f.k));
    let right = this.s;
    let left = this.s - 1;
    const f = this.fan;
    if (f) {
      right = f.dir > 0 ? f.s1 : f.s0;
      left = f.dir > 0 ? f.s0 - 1 : f.s1 - 1;
    }
    while (up.has(right)) right++;
    while (up.has(left)) left--;
    if (right < N) {
      this.leafFor(right).rest(book.rest, 0, Hp);
      keep.add(right);
    }
    if (left >= 0 && !this.single) {
      this.leafFor(left).rest(book.rest, 1, Hp);
      keep.add(left);
    }
    // where no leaves lie on a board, you see the endpaper (inside the front board of a scan, that is the PDF's page 2)
    const own = this.d.from > 2;
    if (left < 0 && own) {
      this.stickDown(this.leafFor(-1), 1);
      keep.add(-1);
    }
    this.ends[0].mesh.visible = right >= N;
    this.ends[1].mesh.visible = this.single ? this.openness <= 0.5 : left < 0 && !own;
    this.ends.forEach((leaf, sd) => leaf.mesh.visible && this.stickDown(leaf, sd));
    this.sheets.length = 0;
    air.forEach((fl, i) => {
      const leaf = this.leafFor(fl.k);
      leaf.fly(i, i);
      this.fadeLeaf(leaf, fl.t);
      bendLeaf(leaf, fl, book, i, air.length - 1 - i);
      // (as the light and the shadow see it)
      const sheet = (this.airSheets[i] ||= { p: new Float64Array(NN * 3), n: new Float64Array(NN * 3), H: 0, W: 0 });
      sheet.H = Hp;
      sheet.W = Wp;
      sheet.shade = leaf.u.fade.value;
      this.sheets.push(leaf.sample(sheet));
      keep.add(fl.k);
    });
    if (f) {
      // the block's two faces (the one nearer the right-hand side first)
      const faces = f.dir > 0 ? [[1, f.kMax], [0, f.kMin]] : [[0, f.kMax], [1, f.kMin]];
      faces.forEach(([which, k], i) => {
        const leaf = this.leafFor(f.count > 1 ? k : f.kMin);
        leaf.fly(i, i);
        this.fadeLeaf(leaf, f.dir > 0 ? f.jump.e : 1 - f.jump.e);
        const face = f.jump.face(which, leaf, Hp);
        face.shade *= leaf.u.fade.value;
        this.sheets.push(face);
        keep.add(leaf.k);
      });
    }
    for (const [k, leaf] of this.leafOf)
      if (!keep.has(k)) {
        this.releaseLeaf(leaf);
        this.leafOf.delete(k);
      }
  }

  /** Paste a leaf down on the board on side sd (as far out as the cloth turned in over the board). */
  stickDown(leaf, sd) {
    const { rest, shape } = this.model;
    const { Hp, Wp, ov } = this.d;
    const turned = 0.28; // (the cloth's own edge shows this far in: bookmats.makeClothMaterial)
    leaf.stick(rest, sd, Hp + 2 * (ov - turned), shape.foot[sd] + Wp + ov - turned - this.model.flatEnd(sd));
  }

  // =============================================================== the stacks under them
  /** Leaves lying on the left: whole ones, or in a book of few leaves, thick ones, as far as they are over. */
  leftCount() {
    let c = this.s;
    if (this.d.tp / this.d.leaves > 0.045) for (const fl of this.flights) c += fl.dir > 0 ? fl.t : fl.t - 1;
    return clamp(c, 0, this.d.leaves);
  }

  /** Lay the stacks out for the leaves on them now. Returns true if that changed. */
  layStacks() {
    const { tp, leaves } = this.d;
    if (this.fan) return false;
    const hL = (tp * this.leftCount()) / leaves;
    if (!this.model.set(hL, tp - hL, this.openness)) return false;
    this.lightStale = true;
    return true;
  }

  // =============================================================== turning
  canTurn() {
    return this.active && this.phase === 'reading' && !this.fan;
  }

  /** Is it on its way to the other side by itself? */
  flightCompletes(f) {
    return f.mode === 'auto' || f.mode === 'fan' || (f.mode === 'settle' && f.goal === (f.dir > 0 ? 1 : 0));
  }

  /** On by a page (reader-view.js: with one page in view, that may be the other of the two). */
  next() {
    return this.step(+1);
  }
  prev() {
    return this.step(-1);
  }

  turnOne(dir) {
    if (!this.canTurn()) return false;
    if (this.flights.some((f) => f.dir !== dir || !this.flightCompletes(f))) return false;
    const n = this.flights.length;
    const k = dir > 0 ? this.s + n : this.s - 1 - n;
    const end = k < 0 || k >= this.turns;
    if (end || n >= MOST) {
      if (end) this.app.ui.nudge(dir > 0 ? 'end' : 'start');
      return false;
    }
    this.dropPicked();
    const before = this.flights[n - 1];
    const age = before && before.mode === 'auto' ? Math.min(0, before.age - APART) : 0;
    // a light leaf floats down a little longer, a heavy one falls sooner
    this.flights.push(this.flight(k, dir, 'auto', { age, dur: TURN * clamp(1 + 0.12 * (this.phys.airy - 1), 0.88, 1.2), curl: uncurled(-0.3, 0.6) }));
    this.turning(this.flights[n]);
    this.app.ui.restChrome(); // reading on: the bars step aside
    this.app.lighting.gust(dir, 0.8);
    this.prefetchSpread(dir > 0 ? k + 1 : k, 1);
    this.app.invalidate();
    return true;
  }

  /**
   * A leaf on its way from one side (t 0 right, 1 left) to the other. mode: 'auto' it turns by itself, 'fan' it is one of
   * a few that flick over quickly, 'drag' it's in a hand, 'settle' it has been let go and falls to `goal`.
   */
  flight(k, dir, mode, more) {
    return { k, dir, mode, t: dir > 0 ? 0 : 1, tv: { v: 0 }, goal: dir > 0 ? 1 : 0, bend: 0, age: 0, speed: 1, brake: false, done: false, ...more };
  }

  /** The suppleness of the open book's paper (paper.js; 1: book wove), and how it moves. */
  get flex() {
    return this.paperRes.flex;
  }
  get phys() {
    return this.paperRes.phys;
  }

  /** To spread s1: two or three leaves flick over one after another, more go over together as a block. */
  jump(s1) {
    const s0 = this.s;
    const count = Math.abs(s1 - s0);
    const dir = Math.sign(s1 - s0);
    if (!count) return;
    this.dropPicked();
    this.lifted = null;
    this.prefetchSpread(s1, 0);
    this.app.lighting.gust(dir, 1.15);
    if (count <= 3) {
      const gap = count > 1 ? 0.055 + 0.06 / (count - 1) : 0;
      for (let i = 0; i < count; i++) {
        const k = dir > 0 ? s0 + i : s0 - 1 - i;
        this.flights.push(this.flight(k, dir, count > 1 ? 'fan' : 'auto', { age: -i * gap, dur: count > 1 ? 0.52 : TURN, curl: uncurled(count > 1 ? -0.25 : -0.3, 0.6) }));
      }
      this.app.invalidate();
      return;
    }
    const { tp, leaves } = this.d;
    const T = (count * tp) / leaves;
    const shapeAt = (s) => {
      const b = new BlockShape(this.d);
      b.solve(this.single ? 0 : (tp * s) / leaves, tp - (tp * s) / leaves, 1);
      // (one page at a time: nothing else lies on the left than the block itself)
      if (this.single && s === Math.max(s0, s1)) b.hL = T;
      return b;
    };
    const a = shapeAt(s0);
    const b = shapeAt(s1);
    if (!this.jumpBlock) {
      this.jumpBlock = new Jump(this.blockEdge(this.model.mats.edge));
      this.model.group.add(this.jumpBlock.edges.mesh);
    }
    this.jumpBlock.start(a, b, dir, T, count, this.flex, dir > 0 ? s0 : s0 - 1);
    this.fan = {
      s0,
      s1,
      dir,
      count,
      T,
      kMin: Math.min(s0, s1),
      kMax: Math.max(s0, s1) - 1,
      time: 0,
      total: jumpTime(count),
      jump: this.jumpBlock,
      lit: { d: this.d, side: [0, 1].map(() => ({ X: new Float32Array((NLAY + 1) * (NARC + 1)), Z: new Float32Array((NLAY + 1) * (NARC + 1)), A: new Float32Array((NLAY + 1) * (NARC + 1)) })) },
    };
    this.moveBlock(0);
    this.app.invalidate();
  }

  /** The block, dt further on its way. */
  moveBlock(dt) {
    const f = this.fan;
    f.time += dt;
    const tau = clamp(f.time / f.total, 0, 1);
    const J = f.jump;
    J.pose(tau);
    this.model.cross(J.a, J.b, f.dir, f.T, J.e);
    J.sides(this.model.rig, this.model.glow, (f.T / this.d.tp) * this.d.leaves);
    this.fadeBlock(J);
    this.lightBlock(f, J);
    if (tau < 1) return;
    J.stop();
    this.fan = null;
    this.s = f.s1;
    this.app.lighting.pagesRead += 2 * f.count;
    this.onSpreadChanged();
  }

  /**
   * The pages' light while a block crosses is worked out for the pages that can be seen: until it has lifted, its first
   * leaf is the page you were reading; once it's down, its last is the page you've come to.
   */
  lightBlock(f, J) {
    const o = NLAY * (NARC + 1);
    const la = (this._la ||= layer());
    const from = f.dir > 0 ? 0 : 1;
    for (let sd = 0; sd < 2; sd++) {
      const still = this.model.shape.side[sd];
      const w = sd === from ? 1 - smoothstep(0, 0.12, J.e) : smoothstep(0.88, 1, J.e);
      layerOf((sd === from ? J.a : J.b).side[sd], 1, la);
      const L = f.lit.side[sd];
      for (let i = 0; i <= NARC; i++) for (const c of ['X', 'Z', 'A']) L[c][o + i] = lerp(still[c][o + i], la[c][i], w);
    }
    this.model.lightPages(f.lit);
  }

  /** Everything in the air, dt further on. Returns true while something moves. */
  updateFlights(dt) {
    if (this.fan) {
      this.moveBlock(dt);
      return true;
    }
    const g = this.gesture;
    if (g && g.mode === 'catch') {
      const held = this.app.clock - g.clock0;
      if (!g.braked && held >= CATCH.delay) {
        this.brakeAll(true);
        g.braked = true;
      }
      if (held >= CATCH.hold) this.grabCaught(g);
    }
    if (!this.flights.length) return false;
    const { flex, phys } = this;
    for (const fl of this.flights) {
      // a caught leaf's brake: its own time slows
      fl.speed += ((fl.brake ? 0 : 1) - fl.speed) * (1 - Math.exp(-dt / (fl.brake ? CATCH.brake : CATCH.resume)));
      if (fl.speed > 0.999 && !fl.brake) fl.speed = 1;
      const d = dt * fl.speed;
      let held = null; // the edge's held shape (null: free)
      if (fl.mode === 'fan') {
        fl.age += d;
        const tau = clamp(fl.age / fl.dur, 0, 1);
        const e = easeInOutSine(tau);
        fl.t = fl.dir > 0 ? e : 1 - e;
        fl.bend = fl.dir * 0.5 * Math.pow(flex, 0.8) * Math.sin(2 * Math.PI * tau) * (1 - tau * 0.3);
        fl.curl.amount = 2.0 * flex * Math.pow(Math.sin(Math.PI * Math.min(1, tau * 1.4)), 0.8) * (1 - tau);
        fl.done = tau >= 1;
        continue;
      }
      if (fl.mode === 'auto') {
        fl.age += d;
        const tau = clamp(fl.age / fl.dur, 0, 1);
        const e = easeInOutSine(tau);
        fl.t = fl.dir > 0 ? e : 1 - e;
        // the hand lifts the corner first (the edge leads), then the leaf falls and the edge trails
        fl.bend = fl.dir * 0.6 * Math.pow(flex, 0.8) * Math.sin(2 * Math.PI * tau) * (1 - 0.4 * tau);
        fl.curl.amount = 2.4 * flex * Math.pow(Math.sin(Math.PI * Math.min(1, tau * 1.5)), 0.85) * Math.pow(1 - tau, 0.7);
        fl.done = tau >= 1;
        if (fl.from) this.peelHandoff(fl, tau);
        if (tau < TIP.release) held = fl.bend;
      } else if (fl.mode === 'drag') {
        fl.t = smoothDamp(fl.t, fl.target, fl.tv, 0.07, dt);
        if (fl.peel) this.peelFlight(fl, dt);
        else {
          const reach = Math.max(fl.reachMin || 0, smoothstep(0, this.d.Wp * 0.3, fl.dragDist));
          fl.curl.amount = 6.2 * Math.pow(flex, 0.7) * reach * (0.35 + 0.65 * (1 - Math.abs(2 * fl.t - 1)));
        }
        fl.bend = fl.dir * 0.35 * Math.sin(Math.PI * fl.t);
        if (fl.caught) {
          // caught in the air: from its flying shape into the hand's over a quarter second
          const c = fl.caught;
          c.w = Math.min(1, c.w + dt / CATCH.blend);
          const w = smoothstep(0, 1, c.w);
          fl.curl.amount = lerp(c.amount, fl.curl.amount, w);
          fl.bend = lerp(c.bend, fl.bend, w);
        }
        held = fl.bend;
        fl.done = false;
      } else {
        fl.t = smoothDamp(fl.t, fl.goal, fl.tv, 0.14 * clamp(Math.pow(phys.airy, 0.25), 0.8, 1.25), d);
        fl.curl.amount *= Math.exp(-d * 7);
        fl.bend = clamp(-fl.tv.v * 0.25, -0.9, 0.9) * Math.sin(Math.PI * fl.t);
        fl.done = Math.abs(fl.t - fl.goal) < 0.0015 && fl.curl.amount < 0.02;
        if (fl.done) fl.t = fl.goal;
      }
      this.tipStep(fl, dt, held);
      const T = fl.tip;
      fl.bend = T.b + T.fl;
      if (fl.done) {
        // landed: wait (briefly) for the edge to come to rest on the stack
        T.over += dt;
        fl.done = (Math.abs(T.b) < 0.01 && Math.abs(T.bv) < 0.3) || T.over > 0.35 || (this.single && fl.t > 0.5);
      }
    }
    // (a leaf held still is still: nothing is drawn again until the hand moves)
    const still = this.flights.every((fl) => {
      const now = [fl.t, fl.bend, fl.curl.amount, fl.curl.angle, fl.curl.pivotU, fl.curl.cone];
      const was = fl.was;
      fl.was = now;
      return fl.mode === 'drag' && was && now.every((v, i) => Math.abs(v - was[i]) < 1e-5);
    });
    this.finishFlights(false);
    return !still;
  }

  /**
   * The free edge (TIP): follow the hand's shape while held (`held` not null), else integrate the spring driven by the
   * leaf's own swing, measured from its angle over the last frames.
   */
  tipStep(fl, dt, held) {
    const a = Math.PI * fl.t;
    const T = (fl.tip ||= { b: fl.bend, bv: 0, a, w: 0, al: 0, over: 0, fl: 0, ph: Math.random() * 6.283 });
    if (dt <= 0) return;
    const w = (a - T.a) / dt;
    T.al += ((w - T.w) / dt - T.al) * 0.6;
    T.a = a;
    T.w = w;
    if (held != null) {
      // a hand holds it: the edge goes where the hand puts it (eased a touch, so a catch doesn't jump)
      const b = fl.mode === 'drag' ? T.b + (held - T.b) * (1 - Math.exp(-dt / 0.05)) : held;
      T.bv = (b - T.b) / dt;
      T.b = b;
      T.fl = 0;
      return;
    }
    // the paper's own: its stiffness against its weight springs it back; its weight against its stiffness droops and
    // lags it; its lightness gives the air a hold on it, and moving fast it flutters
    const { sag, airy, ring } = this.phys;
    const w0 = TIP.w0 * ring;
    const most = TIP.most * clamp(Math.pow(sag, 0.5), 0.6, 1.7);
    const push = most * Math.tanh((TIP.inertia * Math.pow(sag, 0.5) * T.al + TIP.drag * Math.pow(airy, 0.6) * w) / most);
    const droop = TIP.grav * sag;
    const tt = this.app.clock;
    // (a quiver far above the edge's own spring: it goes straight onto the edge, not through the spring)
    T.fl = FLUTTER * Math.max(0, airy - 0.8) * Math.min(1, Math.abs(w) / 6) * (Math.sin(58.4 * tt + T.ph) + 0.6 * Math.sin(88.6 * tt + 1.7 * T.ph));
    const K = w0 * w0;
    const C = 2 * TIP.zeta * w0;
    const n = Math.max(1, Math.ceil(dt / (1 / 240)));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      T.bv += (-K * T.b - C * T.bv - K * push - K * droop * Math.cos(a)) * h;
      T.b += T.bv * h;
      // the stacks stop it
      if (a + T.b < 0) {
        T.b = -a;
        if (T.bv < 0) T.bv = -TIP.rest * T.bv;
      } else if (a + T.b > Math.PI) {
        T.b = Math.PI - a;
        if (T.bv > 0) T.bv = -TIP.rest * T.bv;
      }
    }
  }

  /** Count the leaves that have landed, in order (so stacking stays consistent). */
  finishFlights(force) {
    let changed = false;
    for (let again = true; again; ) {
      again = false;
      for (const fl of this.flights) {
        if (!(fl.done || force)) continue;
        const back = fl.goal !== (fl.dir > 0 ? 1 : 0);
        const next = fl.dir > 0 ? fl.k === this.s : fl.k === this.s - 1;
        if (!back && !next && !force) continue;
        if (!back) {
          this.s = fl.dir > 0 ? Math.max(this.s, fl.k + 1) : Math.min(this.s, fl.k);
          this.app.lighting.pagesRead += 2; // a page turned by hand (for the candle's report)
          this.noteTurn(fl.k);
          changed = true;
        }
        this.flights.splice(this.flights.indexOf(fl), 1);
        again = true;
        break;
      }
    }
    if (changed) this.onSpreadChanged();
  }

  // =============================================================== a leaf in your hand
  startDrag(dir, x, y, fromSwipe = false) {
    if (!this.canTurn()) return false;
    this.app.clearPeek();
    if (this.flights.length) return false;
    const k = dir > 0 ? this.s : this.s - 1;
    if (k < 0 || k >= this.turns) {
      this.app.ui.nudge(dir > 0 ? 'end' : 'start');
      return false;
    }
    const bp = this.bookPoint(x, y);
    if (!bp) return false;
    const { Wp, Hp } = this.d;
    // where it was taken: gu from the gutter out, gv up from the middle; pressed at the edge, it lifts at once (a
    // mouse's hover had already lifted it a little)
    const gu = clamp((bp.x * dir) / Wp, 0, 1);
    const h = this.hover;
    const press = h.side === dir && !fromSwipe ? PEEL.hover * h.amount : 0;
    const fl = this.flight(k, dir, 'drag', {
      target: dir > 0 ? 0 : 1,
      x0: bp.x,
      offset: fromSwipe ? dir * Wp * 0.95 - bp.x : 0, // (swipes start anywhere: as if the edge had been taken)
      dragDist: 0,
      curl: uncurled(),
      peel: { gu, gv: clamp(bp.y / Hp, -0.5, 0.5), gx: bp.x, gy: bp.y, dx: 0, dy: 0, ang: 0, press, pv: { v: 0 }, hold: !fromSwipe },
      // the point you hold stays under your finger
      reachR: (fromSwipe ? 1 : Math.max(0.6, gu)) * Wp * 0.98,
    });
    this.peelFlight(fl, 0);
    this.dropPicked();
    this.flights.push(fl);
    if (this.solo) this.riding = fl; // (the view goes with it)
    this.lifted = null;
    h.target = h.amount = 0;
    this.prefetchSpread(dir > 0 ? this.s + 1 : this.s - 1, 1);
    this.app.invalidate();
    return true;
  }

  updateDrag(x, y) {
    const fl = this.flights.find((f) => f.mode === 'drag');
    const bp = fl && this.bookPoint(x, y);
    if (!bp) return;
    fl.target = Math.acos(clamp((bp.x + fl.offset) / fl.reachR, -1, 1)) / Math.PI;
    fl.dragDist = Math.abs(bp.x - fl.x0);
    fl.pulled = (fl.x0 - bp.x) * fl.dir;
    if (fl.peel) {
      fl.peel.dx = bp.x - fl.peel.gx;
      fl.peel.dy = bp.y - fl.peel.gy;
    }
    this.app.invalidate();
  }

  /** vx: how fast the finger leaves (px/s). */
  releaseDrag(cancel, vx = 0) {
    const fl = this.flights.find((f) => f.mode === 'drag');
    if (!fl) return;
    const flick = -vx * fl.dir; // the way it's turning
    const over = fl.dir > 0 ? fl.t : 1 - fl.t; // (with one page in view, a finger has less than half the way to go)
    // (close up there may not be room to draw it that far: a third of the screen will do)
    const wide = this.zoomed && fl.pulled > (0.33 * this.app.width * this.worldPerPx()) / this.root.scale.x;
    const complete = !cancel && (wide || over > (this.solo || this.single ? 0.3 : 0.42) || flick > 450) && flick > -450;
    fl.mode = 'settle';
    fl.goal = complete === fl.dir > 0 ? 1 : 0;
    if (complete) this.turning(fl);
    if (complete) this.app.lighting.gust(fl.dir, 0.55 + Math.min(0.6, Math.abs(flick) / 2500));
    // carry some of the hand's speed into the fall
    fl.tv.v += clamp(-vx / 2500, -1.5, 1.5);
    this.app.invalidate();
  }

  /** A leaf that has only just begun to turn by itself lies down again. */
  layBack(fl) {
    fl.mode = 'settle';
    fl.goal = fl.dir > 0 ? 0 : 1;
    fl.from = null;
    fl.brake = false;
    this.returning(fl);
    this.app.invalidate();
  }

  /** A tap on a pressed edge: the page turns the ordinary way, from where your finger had lifted it. */
  tapDrag(fl) {
    this.flights.splice(this.flights.indexOf(fl), 1);
    if (this.turnOne(fl.dir) && fl.peel) this.flights[this.flights.length - 1].from = { ...fl.curl };
  }

  /** A held leaf's curl: pressed, it lifts beyond your finger; dragged, it bends as a turning leaf. */
  peelFlight(fl, dt) {
    const P = fl.peel;
    if (dt) P.press = smoothDamp(P.press, P.hold ? 1 : 0, P.pv, 0.07, dt);
    // the drag's own direction, in the leaf's frame (x out from the gutter): the fold turns toward it
    const L = Math.hypot(P.dx, P.dy);
    if (L > 0.3) {
      const goal = Math.atan2(-P.dy, Math.max(0.5 * L, -fl.dir * P.dx));
      P.ang += (goal - P.ang) * (1 - Math.exp(-dt * 9));
    }
    const angle = clamp(grabTilt(P.gv) + PEEL.turn * P.ang * smoothstep(0.5, 3, L), -PEEL.tiltMax, PEEL.tiltMax);
    const reach = smoothstep(0, this.d.Wp * 0.3, fl.dragDist);
    const c = peelCurl(_peel, this.d, P.gu, P.gv, angle, PEEL.lift * P.press, spineSoft(P.gu));
    const drag = 6.2 * Math.pow(this.flex, 0.7) * reach * (0.35 + 0.65 * (1 - Math.abs(2 * fl.t - 1)));
    Object.assign(fl.curl, c);
    fl.curl.amount = lerp(c.amount, drag, reach);
    fl.curl.pivotU = lerp(c.pivotU, 0.74, reach);
    fl.curl.pivotV = lerp(c.pivotV, 0.5, reach);
    // (a pressed corner just lifts; the cone comes with the turn, and eases as the leaf passes upright)
    const way = fl.dir > 0 ? fl.t : 1 - fl.t;
    fl.curl.cone = c.cone * reach * (1 - 0.6 * smoothstep(0.35, 0.7, way));
  }

  /** A tap on a pressed leaf turns it: the turn starts from the peel and keeps a corner's tilt. */
  peelHandoff(fl, tau) {
    const f = fl.from;
    const w = smoothstep(0, 0.35, tau);
    const angle = Math.abs(f.angle) > 0.2 ? f.angle : -0.3;
    const c = fl.curl;
    c.amount = lerp(f.amount, c.amount, w);
    c.angle = lerp(f.angle, angle, w);
    c.pivotU = lerp(f.pivotU, 0.6, w);
    c.pivotV = lerp(f.pivotV, 0.5, w);
    c.span = lerp(f.span, 32.4, w);
    c.cone = w * PEEL.cone * Math.min(1, Math.abs(c.angle) / PEEL.tilt);
  }

  // =============================================================== a page's edge under the mouse
  /** Raise the edge under the mouse a little, let it follow, let it down. Returns true while it moves. */
  updateHover(dt) {
    const h = this.hover;
    const was = h.amount;
    h.amount = smoothDamp(h.amount, h.target, h.v, 0.12, dt);
    // (the peel follows the pointer a little behind it)
    const f = 1 - Math.exp(-dt * 14);
    const du = (h.gu - h.su) * f;
    const dv = (h.gv - h.sv) * f;
    h.su += du;
    h.sv += dv;
    if (h.amount < 0.002 && h.target === 0) {
      h.amount = 0;
      h.side = 0;
    }
    const k = h.side > 0 ? this.s : this.s - 1;
    if (h.amount > 0 && this.canTurn() && !this.flights.length && k >= 0 && k < this.turns) {
      const l = this.lifted && this.lifted.k === k ? this.lifted : (this.lifted = { k, dir: h.side, t: h.side > 0 ? 0 : 1, bend: 0, curl: uncurled() });
      peelCurl(l.curl, this.d, h.su, h.sv, grabTilt(h.sv), PEEL.lift * PEEL.hover * h.amount, spineSoft(h.su));
      l.curl.cone = 0;
    } else this.lifted = null;
    return Math.abs(h.amount - was) > 1e-4 || (h.amount > 0 && Math.abs(du) + Math.abs(dv) > 1e-4);
  }

  // =============================================================== a leaf caught in the air
  /** Pointer → the leaf in the air under it (not one about to land), or null. */
  hitFlight(x, y) {
    const meshes = [];
    for (const fl of this.flights) {
      if (fl.mode === 'drag' || Math.abs(fl.t - fl.goal) < 0.03) continue;
      const leaf = this.leafOf.get(fl.k);
      if (leaf) meshes.push(leaf.mesh);
    }
    if (!meshes.length) return null;
    this.raycaster.setFromCamera(this.ndc(x, y), this.app.camera);
    const hit = this.raycaster.intersectObjects(meshes, false)[0];
    return hit ? this.flights.find((f) => f.k === hit.object.userData.leaf.k) || null : null;
  }

  brakeAll(on) {
    for (const fl of this.flights) fl.brake = on;
  }

  /** The caught leaf is in your hand: it becomes a drag from where it hangs, the others fly on. */
  grabCaught(g) {
    this.brakeAll(false);
    const { fl } = g;
    const p = this.pointers.get(g.id);
    const bp = p && this.flights.includes(fl) && !this.flights.some((f) => f.mode === 'drag') ? this.bookPoint(p.x, p.y) : null;
    if (!bp) {
      g.mode = 'none';
      return;
    }
    const R = this.d.Wp * 0.98;
    Object.assign(fl, {
      mode: 'drag',
      speed: 1,
      reachR: R,
      offset: R * Math.cos(Math.PI * fl.t) - bp.x, // the finger holds it where it is
      x0: bp.x,
      target: fl.t,
      tv: { v: 0 },
      dragDist: 0,
      reachMin: 1, // it was already turning: the hand's full curl, not a fresh lift
      caught: { amount: fl.curl.amount, bend: fl.bend, w: 0 },
      done: false,
      peel: null,
      from: null,
    });
    g.mode = 'turn';
    if (this.solo) this.riding = fl;
    this.app.invalidate();
  }
}
