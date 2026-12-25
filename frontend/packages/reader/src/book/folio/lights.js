// The six reading lights as light: where each stands or shines from, its colour and strength, how large it is, how it
// lives (a flame leaning in a draught, a wick starving, a fire's slow swell, sun through moving leaves), and how dark it
// leaves the room. The manager (lighting.js) places them and hands them on (roomlight.js); lampshow.js draws the
// candle and the lamps themselves, beams.js the windows' patterns.
//
// Strengths are measured as the book sees them: 1 is a white page lying open by day. A lamp's `power` is what it gives
// a page facing it from one centimetre away, so it falls off as real light does.

import * as THREE from 'three';
import { clamp, lerp, smoothstep } from './anim.js';

// ------------------------------------------------------------------ colour of light
// Colours for paper (black-body hues, held back the way your eye settles into a warm light).
const KELVIN = [
  [1500, [1.0, 0.42, 0.1]],
  [1900, [1.0, 0.55, 0.22]],
  [2200, [1.0, 0.62, 0.31]],
  [2700, [1.0, 0.72, 0.45]],
  [3200, [1.0, 0.8, 0.6]],
  [4000, [1.0, 0.89, 0.78]],
  [5000, [1.0, 0.95, 0.9]],
  [5600, [1.0, 0.98, 0.96]],
  [6500, [0.94, 0.97, 1.0]],
  [7500, [0.86, 0.92, 1.0]],
];
export function kelvinColor(k, out = new THREE.Color()) {
  if (k <= KELVIN[0][0]) return out.setRGB(...KELVIN[0][1]);
  for (let i = 1; i < KELVIN.length; i++) {
    const [k1, c1] = KELVIN[i];
    if (k <= k1) {
      const [k0, c0] = KELVIN[i - 1];
      const t = (k - k0) / (k1 - k0);
      return out.setRGB(lerp(c0[0], c1[0], t), lerp(c0[1], c1[1], t), lerp(c0[2], c1[2], t));
    }
  }
  return out.setRGB(...KELVIN[KELVIN.length - 1][1]);
}

// ------------------------------------------------------------------ noise
function hash1(n) {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}
/** Smooth noise, −1 … 1. */
function wander(x) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  return 2 * (hash1(i) * (1 - u) + hash1(i + 1) * u) - 1;
}

// ------------------------------------------------------------------ what they share
/**
 * off → starting → on → ending → out → off. `level` is the light's own envelope (0 … 1), `dim` how far the room has gone
 * over to its mood. Subclasses: step(dt) and, for one that stands somewhere, `foot` (its radius, cm) and `rise` (how
 * high its light is over that); far ones give `from`, the direction they shine from, and `far`, how far off (cm).
 */
export class Light {
  constructor(app, id) {
    this.app = app;
    this.id = id;
    this.state = 'off';
    this.stateT = 0;
    this.duration = 0;
    this.elapsed = 0;
    this.level = 0;
    this.dim = 0;
    this.time = Math.random() * 100;
    this.startTime = 1.2;
    this.endTime = 3;
    this.outTime = 3;
    this.onDone = null;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.s = {};
    this.power = 0;
    this.size = 1; // cm
    this.shelfK = 1; // on the shelf it is turned down by this: there it stands nearer to what it lights
    this.color = new THREE.Color(1, 1, 1);
    this.pos = new THREE.Vector3(); // in the room, set by the manager
    this.fps = 30;
  }
  get isBurning() {
    return this.state === 'starting' || this.state === 'on';
  }
  get active() {
    return this.state !== 'off' || this.dim > 0;
  }
  get remaining() {
    return this.duration === Infinity ? Infinity : Math.max(0, this.duration - this.elapsed);
  }
  get progress() {
    return this.duration === Infinity || !this.duration ? 0 : clamp(this.elapsed / this.duration, 0, 1);
  }
  /** Liveliness after the system's "reduce motion". */
  get lively() {
    const l = this.s.liveliness ?? 1;
    return this.reduced ? Math.min(l, 0.3) : l;
  }

  applySettings(s) {
    this.s = { ...s };
    if (s.warmth) kelvinColor(s.warmth, this.color);
  }

  start(seconds) {
    this.duration = seconds;
    this.elapsed = 0;
    this.replaced = false;
    this.state = 'starting';
    this.stateT = 0;
  }
  addTime(seconds) {
    if (this.isBurning && this.duration !== Infinity) this.duration += seconds;
  }
  /** reason: 'snuffed' | 'switch' (another light takes over; no report). */
  stop(reason = 'snuffed') {
    if (this.isBurning || this.state === 'ending') this.goOut(reason);
  }
  goOut(reason) {
    this.state = 'out';
    this.stateT = 0;
    if (reason !== 'switch' && this.onDone) this.onDone({ reason, minutes: Math.round(this.elapsed / 60) });
  }

  update(dt) {
    if (!this.active) return false;
    this.time += dt;
    this.stateT += dt;
    if (this.isBurning) this.elapsed += dt;
    const next = (s) => {
      this.state = s;
      this.stateT = 0;
    };
    if (this.state === 'starting' && this.stateT >= this.startTime) next('on');
    else if (this.state === 'on' && this.elapsed >= this.duration) next('ending');
    else if (this.state === 'ending' && this.stateT >= this.endTime) this.goOut('done');
    else if (this.state === 'out' && this.stateT >= this.outTime) next('off');
    const on = this.state === 'starting' || this.state === 'on' || this.state === 'ending';
    this.dim += ((on ? 1 : 0) - this.dim) * (1 - Math.exp(-dt * (on ? 1.5 : 1.1)));
    if (!on && this.dim < 0.004) this.dim = 0;
    if (on && this.dim > 0.998) this.dim = 1;
    this.step(dt);
    if (this.state === 'off') this.level = 0;
    return true;
  }
  /** How strong it is now, against its usual (lampshow.js). */
  get shine() {
    return this.usual ? this.power / this.usual : 0;
  }
  /** How much of it you see standing there: put out, it stays till its smoke has gone (unless another takes its place). */
  get there() {
    const d = smoothstep(0, 0.55, this.dim);
    return this.state === 'out' && this.smoke >= 0 && !this.replaced ? Math.max(d, 1 - smoothstep(2.2, 4, this.stateT)) : d;
  }
  /** Something about it changes from frame to frame (its room is still darkening, it catches, it goes out). */
  get settling() {
    return (this.state !== 'on' && this.state !== 'off') || (this.dim > 0 && this.dim < 1);
  }
}

// ------------------------------------------------------------------ flames
/** A flame on a wick: it leans with the air, draws itself up, and shivers for a moment after a draught. */
class Flame {
  constructor(shelter) {
    this.shelter = shelter; // how much of a draught reaches it
    this.lean = 0;
    this.v = 0;
    this.push = 0; // a draught, dying away
    this.stir = 0; // the shiver it leaves
    this.tall = 1;
    this.glow = 1;
  }
  gust(dir, k) {
    k *= this.shelter;
    this.push = clamp(this.push + dir * k * 0.9, -1.1, 1.1);
    this.stir = Math.min(1, this.stir + k * 0.7);
  }
  step(dt, t, lively) {
    this.push *= Math.exp(-dt / 0.28);
    this.stir *= Math.exp(-dt / 0.9);
    const air = lively * this.shelter * (0.1 * wander(t * 0.37) + 0.06 * wander(t * 1.1 + 40)) + this.push;
    for (let left = dt; left > 1e-6; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      this.v += ((air - this.lean) * 210 - this.v * 9) * h; // it swings back at about 2 Hz
      this.lean += this.v * h;
    }
    const shiver = this.stir * Math.sin(2 * Math.PI * 10.3 * t);
    this.tall = 1 + lively * (0.05 * wander(t * 0.6 + 20) + 0.025 * wander(t * 1.9 + 60)) + 0.09 * shiver - 0.2 * Math.abs(this.lean);
    this.glow = 1 + lively * (0.045 * wander(t * 0.6 + 20) + 0.02 * wander(t * 2.3 + 80)) + 0.07 * shiver - 0.22 * Math.min(1, Math.abs(this.lean));
  }
  /** It moves by itself just now. */
  get busy() {
    return this.stir > 0.04 || Math.abs(this.v) > 0.25;
  }
}

// how tall the candle is, fresh and at the end (cm), over its socket
export const CANDLE = { full: 10.5, end: 1.6, socket: 2.3, wick: 1.0 };

/** The candle: for a sitting. It burns down as the time runs, drowns in its last wax, and smokes. */
export class Candle extends Light {
  constructor(app) {
    super(app, 'candle');
    Object.assign(this, { startTime: 1.2, endTime: 1.8, outTime: 4.6, foot: 5.6, size: 1.1, night: 0.1, tint: [1.0, 0.95, 1.03], usual: 1000, shelfK: 0.58 });
    this.flame = new Flame(1);
    this.tall = CANDLE.full; // cm of candle left
    this.fire = 0; // the flame's size, 0 … about 1
    this.smoke = -1; // seconds since it went out
  }
  gust(dir, k) {
    this.flame.gust(dir, k);
  }
  get rise() {
    return CANDLE.socket + this.tall + CANDLE.wick + 1.1 * this.fire;
  }
  sole = [5.5, 0.6, 1.2, 3.6];
  /** Its pan and its own rim keep its light from the ground round it (roomlight.js PAST_RIMS_GLSL). */
  shade(rims, reach) {
    const z = CANDLE.socket + this.tall;
    rims.set(this.foot, 1.2, 1.0, z);
    reach.set(z + 0.5, z + 1 + 2.4 * Math.max(0.2, this.fire), 0.55, 0.45);
  }
  step(dt) {
    const { state, stateT: k, time: t } = this;
    let want = 0;
    if (state === 'starting') want = k < 0.3 ? (0.45 * k) / 0.3 : 1 - 0.55 * Math.exp(-(k - 0.3) * 3.2); // the wick catches small, then draws wax
    else if (state === 'on') want = 1;
    else if (state === 'ending') want = (1 - k / this.endTime) * (0.75 + 0.3 * wander(t * 8)) + 0.05; // the pool drowns the wick
    this.fire += (want - this.fire) * (1 - Math.exp(-dt * 13));
    if (state === 'off') this.fire = 0;
    this.smoke = state === 'out' ? k : -1;
    this.flame.step(dt, t, this.lively);
    this.tall = lerp(CANDLE.full, CANDLE.end, this.progress);
    this.level = this.fire;
    this.power = this.usual * Math.max(0, this.fire) * this.flame.glow * this.s.brightness;
    this.fps = this.settling || this.flame.busy ? 30 : this.lively > 0.02 ? this.app.lightRate : 2;
  }
}

/** The oil lamp: a flat wick in a chimney, steadier and brighter, on for as long as you like. */
export class OilLamp extends Light {
  constructor(app) {
    super(app, 'oil');
    Object.assign(this, { startTime: 1.6, endTime: 2, outTime: 3.4, foot: 5.2, rise: 13, size: 1.4, night: 0.11, tint: [0.98, 0.95, 1.06], usual: 1300, shelfK: 0.6 });
    this.flame = new Flame(0.22);
    this.fire = 0;
    this.smoke = -1;
  }
  gust(dir, k) {
    this.flame.gust(dir, k);
  }
  sole = [5.2, 0, 0.8, 5.2];
  shade(rims, reach) {
    rims.set(2.66, 10.4, 4.3, 5.4); // the burner; the font, which lets some through
    reach.set(11.5, 14.4, 0.45, 0.8);
  }
  step(dt) {
    const { state, stateT: k, time: t } = this;
    let want = 0;
    if (state === 'starting') want = smoothstep(0, this.startTime, k) * 0.85 + 0.15 * Math.min(1, k * 3);
    else if (state === 'on') want = 1;
    this.fire += (want - this.fire) * (1 - Math.exp(-dt * (state === 'out' ? 5 : 7)));
    if (state === 'off') this.fire = 0;
    this.smoke = state === 'out' ? k : -1;
    this.flame.step(dt, t, this.lively * 0.8);
    this.level = this.fire;
    this.power = this.usual * Math.max(0, this.fire) * this.flame.glow * this.s.brightness;
    this.fps = this.settling || this.flame.busy ? 30 : this.lively > 0.02 ? this.app.lightRate : 2;
  }
}

/** The banker's lamp: a steady bulb under a green glass shade. */
export class DeskLamp extends Light {
  constructor(app) {
    super(app, 'desk');
    Object.assign(this, { startTime: 0.5, outTime: 0.6, foot: 6, rise: 19.7, size: 5, night: 0.1, tint: [0.94, 0.97, 1.08], usual: 2600, shelfK: 0.42 });
    this.cone = { dir: new THREE.Vector3(0, -1, 0), out: 0.2, in: 0.62, shelf: [0.2, 0.62], table: [0.7, 0.93] }; // (beside the book it hangs higher: its pool ends on the table)
  }
  sole = [6, 0, 0.9, 6];
  shade(rims, reach) {
    rims.set(this.foot, 0.9, 0, 0);
    reach.set(15, 25, 0, 3);
  }
  step(dt) {
    // a filament: it comes up fast, goes down a little slower
    const on = this.isBurning ? 1 : 0;
    this.level += (on - this.level) * (1 - Math.exp(-dt * (on ? 11 : 8)));
    if (!on && this.level < 0.002) this.level = 0;
    this.power = this.usual * this.level * this.level * this.s.brightness;
    this.fps = this.settling || Math.abs(on - this.level) > 0.002 ? 30 : 0;
  }
}

/** A fire just out of view to one side: large, low, slow, now and then a log settling. */
export class Fireside extends Light {
  constructor(app) {
    super(app, 'fire');
    Object.assign(this, { startTime: 3.5, endTime: 7, outTime: 5, far: 58, size: 0.34, night: 0.095, tint: [1.0, 0.94, 1.04], shelfK: 0.9 });
    this.from = { side: 0.8, up: -0.42, out: 0.44 }; // low, from below on the left
    this.shelf = { side: 0.8, up: 0.16, out: 0.62 };
    this.flare = 0;
    this.nextFlare = 8;
  }
  step(dt) {
    const { state, stateT: k, time: t, lively } = this;
    let body = 0;
    if (state === 'starting') body = 0.1 * Math.min(1, k) + 0.9 * smoothstep(0, this.startTime, k);
    else if (state === 'on') body = 1;
    else if (state === 'out') body = 0.3 * (1 - smoothstep(0, this.outTime, k));
    this.level += (body - this.level) * (1 - Math.exp(-dt * 4));
    this.nextFlare -= dt * Math.max(0.2, lively);
    if (this.nextFlare <= 0 && state === 'on') {
      this.flare = 0.3 + Math.random() * 0.22;
      this.nextFlare = 14 + Math.random() * 28;
    }
    this.flare *= Math.exp(-dt / 1.6);
    const flick = 1 + lively * (0.12 * wander(t * 0.33) + 0.085 * wander(t * 1.05 + 11) + 0.045 * wander(t * 2.6 + 23) + 0.02 * wander(t * 5.4 + 37) + this.flare);
    // the lower it burns, the redder
    kelvinColor(lerp(1500, this.s.warmth ?? 1950, clamp(this.level, 0, 1)), this.color);
    this.power = 1.5 * this.level * flick * (this.s.brightness ?? 1);
    // the tongues shift about, and the shadows with them
    this.sway = lively * 0.035 * wander(t * 1.3 + 90);
    this.fps = this.settling ? 30 : lively > 0.02 ? this.app.lightRate : 0;
  }
}

/** Sun through a window with leaves in front of it; by the clock if you like. */
export class SunWindow extends Light {
  constructor(app) {
    super(app, 'sun');
    Object.assign(this, { startTime: 2.5, outTime: 3, far: 600, size: 0.02, day: true, beam: 'sun' });
    this.from = { side: 0.8, up: 0.3, out: 0.5 };
  }
  get hour() {
    if (this.s.clock) {
      const d = new Date();
      const h = d.getHours() + d.getMinutes() / 60;
      return h < 7 || h > 20 ? 19.5 : h;
    }
    return this.s.time ?? 16.5;
  }
  step(dt) {
    this.level += ((this.isBurning ? 1 : 0) - this.level) * (1 - Math.exp(-dt * 2.4));
    const el = Math.max(0.46, 1.08 * Math.sin((Math.PI * (this.hour - 6)) / 14)); // how high the sun stands
    const high = clamp((el - 0.46) / 0.62, 0, 1);
    this.color.setRGB(1, lerp(0.74, 0.96, Math.pow(high, 0.8)), lerp(0.42, 0.87, Math.pow(high, 0.9)));
    this.from.out = Math.sin(el);
    this.from.side = Math.cos(el) * 0.92;
    this.from.up = Math.cos(el) * 0.38;
    // what a page lying there gets of it; what it leaves in the shade is the sky's, cooler and dimmer
    this.power = (lerp(0.6, 0.66, high) / this.from.out) * this.level * this.s.brightness;
    this.night = lerp(0.55, 0.76, high);
    this.tint = [lerp(1.0, 0.96, high), lerp(0.98, 0.995, high), lerp(1.05, 1.08, high)];
    this.fps = this.settling ? 30 : this.lively > 0.02 ? this.app.lightRate : 0;
  }
}

/** Soft grey daylight through a wet window, now and then lightning. */
export class RainWindow extends Light {
  constructor(app) {
    super(app, 'rain');
    Object.assign(this, { startTime: 2.5, outTime: 3, far: 600, size: 0.3, day: true, beam: 'rain', night: 0.64, tint: [0.93, 0.985, 1.08] });
    this.from = { side: 0.72, up: 0.32, out: 0.62 };
    this.nextBolt = 40 + Math.random() * 50;
    this.bolt = -1;
    this.flash = 0;
  }
  step(dt) {
    const { lively } = this;
    this.level += ((this.isBurning ? 1 : 0) - this.level) * (1 - Math.exp(-dt * 2.4));
    if (this.state === 'on' && lively > 0.25 && !this.reduced) {
      this.nextBolt -= dt * lively;
      if (this.nextBolt <= 0) {
        this.bolt = 0;
        this.nextBolt = 50 + Math.random() * 90;
      }
    }
    this.flash = 0;
    if (this.bolt >= 0) {
      const b = (this.bolt += dt);
      // a double flicker, then it's gone
      this.flash = b < 0.07 ? 1 : b < 0.16 ? 0.15 : b < 0.24 ? 0.7 : Math.max(0, 0.7 - (b - 0.24) * 3);
      if (b > 0.6) this.bolt = -1;
    }
    this.power = 0.78 * this.level * this.s.brightness * (1 + 1.6 * this.flash);
    this.fps = this.settling || this.bolt >= 0 ? 30 : lively > 0.02 ? this.app.lightRate : 0;
  }
}

export const makeLight = { candle: (a) => new Candle(a), oil: (a) => new OilLamp(a), desk: (a) => new DeskLamp(a), fire: (a) => new Fireside(a), sun: (a) => new SunWindow(a), rain: (a) => new RainWindow(a) };
