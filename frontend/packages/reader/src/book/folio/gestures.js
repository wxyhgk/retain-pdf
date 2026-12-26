// Touch, Pencil, mouse and wheel on the open book: what each gesture does (turn, peel, catch, tap the bars,
// zoom and pan, draw), and finding the page under a finger. Mixed into Reader (reader.js).
import * as THREE from 'three';
import { clamp, lerp } from './anim.js';
import { DEG, _m } from './reader-common.js';

// A finger on the page block's own edge, or up to this far beyond the page (cm), takes the page's outer edge.
const EDGE_BEYOND = 2.5;

// With a tool in hand and the Pencil in use, a touch is most likely the hand that writes, coming down to rest or moving
// on: it turns nothing by a tap or by lying on the page's edge. What it can do is what a resting hand doesn't: a swipe.
const HAND = { palm: 90, far: 28, soon: 350, just: 600, farther: 56 }; // px across: a palm; px, ms: a swipe has gone this far this soon
// (zoomed in, nothing can be turned by mistake: there it moves the page at any speed; just after the Pencil, further on)
const STILL = { touch: 8, mouse: 3 }; // px: moved no further, it's a tap

function penPressure(e) {
  return e.pointerType === 'pen' ? Math.max(0.02, e.pressure || 0) : null;
}

/** How high the Pencil stands over the page (radians, π/2 upright), or null when the device doesn't say. */
function penTilt(e) {
  if (e.pointerType !== 'pen') return null;
  if (typeof e.altitudeAngle === 'number' && (e.tiltX || e.tiltY || e.altitudeAngle !== Math.PI / 2)) return e.altitudeAngle;
  if (!e.tiltX && !e.tiltY) return null; // no tilt reported (or truly upright: nothing to shade either way)
  const tx = Math.tan((e.tiltX * Math.PI) / 180);
  const ty = Math.tan((e.tiltY * Math.PI) / 180);
  return Math.atan(1 / Math.hypot(tx, ty));
}

const NOTCH = 0.12; // a notch of the mouse wheel zooms by an eighth

export class Gestures {
  // =============================================================== geometry queries
  ndc(x, y) {
    return new THREE.Vector2((x / this.app.width) * 2 - 1, -(y / this.app.height) * 2 + 1);
  }


  /** Pointer → the line of sight through it, in the book's frame: { o, d }. */
  bookRay(x, y) {
    this.raycaster.setFromCamera(this.ndc(x, y), this.app.camera);
    const g = this.model.group;
    g.updateWorldMatrix(true, false);
    _m.copy(g.matrixWorld).invert();
    const { origin, direction } = this.raycaster.ray;
    return { o: origin.clone().applyMatrix4(_m), d: direction.clone().transformDirection(_m) };
  }


  /** Pointer → the point under it at height z over the boards (book frame). */
  bookPoint(x, y, z = this.d.tp * 0.5) {
    const { o, d } = this.bookRay(x, y);
    if (Math.abs(d.z) < 1e-6) return null;
    return o.addScaledVector(d, (z - o.z) / d.z);
  }


  /** Pointer → page under it (only leaves at rest). u from the page's own left edge, v from its head; uvx out from the spine. */
  hitPage(x, y) {
    if (!this.active) return null;
    this.raycaster.setFromCamera(this.ndc(x, y), this.app.camera);
    const meshes = [];
    for (const leaf of this.leafOf.values()) if (leaf.resting) meshes.push(leaf.mesh);
    const hit = this.raycaster.intersectObjects(meshes, false)[0];
    if (!hit) return null;
    const leaf = hit.object.userData.leaf;
    const front = leaf.side === 0;
    const page = this.sidesOf(leaf.k)[front ? 0 : 1];
    if (!page) return null;
    return { leaf, page, front, u: front ? hit.uv.x : 1 - hit.uv.x, v: 1 - hit.uv.y, uvx: hit.uv.x, uvy: hit.uv.y };
  }


  /** On a page block's outer edge, or just beyond it: +1 the right one, −1 the left, else 0. slack: past head and tail (cm). */
  hitEdge(x, y, slack = 0) {
    const bp = this.bookPoint(x, y);
    if (!bp || Math.abs(bp.y) > this.d.Hp / 2 + slack) return 0;
    const ax = Math.abs(bp.x);
    return ax > this.d.Wp * 0.8 && ax < this.halfWidth + EDGE_BEYOND ? Math.sign(bp.x) : 0;
  }


  /** Is there a page to be taken hold of here? */
  hitBook(x, y) {
    return this.phase === 'reading' && !!(this.hitPage(x, y) || this.hitEdge(x, y));
  }


  // =============================================================== input
  pointerDown(e) {
    if (!this.active) return;
    const ts = e.timeStamp || performance.now();
    // palm rejection: while the Pencil writes (and a moment after), a resting hand is not a gesture
    const hand = e.pointerType === 'touch' && !!this.tool && this.app.penSeen;
    const just = hand && ts - this.penUpAt < HAND.just;
    if (hand && ((this.drawing && this.drawing.pen) || (just && !this.zoomed) || Math.max(e.width || 0, e.height || 0) > HAND.palm)) return;
    if (e.pointerType === 'pen' && this.tool && this.phase === 'reading') {
      // the hand came down first: forget it rather than read hand + pencil as a pinch
      for (const [id, q] of this.pointers) if (q.type === 'touch') this.pointers.delete(id);
      if (this.gesture && this.gesture.mode === 'turn') this.releaseDrag(true);
      this.gesture = null;
    }
    const p = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: ts, type: e.pointerType, lx: e.clientX, ly: e.clientY, lt: ts, vx: 0, vy: 0 };
    this.pointers.set(e.pointerId, p);
    if (e.pointerType === 'pen') this.app.penSeen = true;
    if (this.phase !== 'reading') return;

    clearTimeout(this.holdT);
    if (this.pointers.size === 2) {
      // pinch: abandon whatever the first finger started
      if (this.gesture && this.gesture.mode === 'pick') this.offerPicked();
      if (this.drawing && this.drawing.mode === 'follow') this.followEnd(false);
      if (this.gesture && this.gesture.mode === 'catch') this.brakeAll(false);
      if (this.drawing) {
        this.ink.cancel();
        this.drawing = null;
      }
      this.releaseDrag(true);
      const [a, b] = [...this.pointers.values()];
      this.app.clearPeek();
      if (!hand) this.holdView();
      this.gesture = {
        mode: 'pinch',
        hand,
        d0: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        z0: this.zoomTarget,
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
        pan0: this.panTarget.clone(),
      };
      return;
    }
    if (this.pointers.size > 2) return;

    // something is picked up: by one of its ends it's drawn further out or in; a touch anywhere else lets go of it
    let quiet = false;
    if (this.picked) {
      const grip = this.gripPicked(e.clientX, e.clientY);
      if (grip) {
        this.gesture = grip;
        this.app.ui.hidePicked();
        return;
      }
      quiet = true;
      if (this.zoomed) this.app.ui.hidePicked(); // (moving about, you keep it: a tap lets go)
      else this.dropPicked();
    }

    const drawing = this.tool && (e.pointerType !== 'touch' || !this.app.penSeen);
    if (drawing) {
      const hit = this.hitPage(e.clientX, e.clientY);
      if (hit) {
        const pen = e.pointerType === 'pen';
        if (this.tool === 'eraser') {
          this.ink.eraseAt(hit.page, hit.u, hit.v);
          this.drawing = { mode: 'erase', leaf: hit.leaf, front: hit.front, pen, id: e.pointerId };
        } else if (this.followFrom(hit)) {
          this.drawing = { mode: 'follow', leaf: hit.leaf, front: hit.front, page: hit.page, pen, id: e.pointerId };
        } else {
          this.ink.begin(hit.page, this.tool, hit.u, hit.v, penPressure(e), penTilt(e));
          this.drawing = { mode: 'ink', leaf: hit.leaf, front: hit.front, page: hit.page, pen, id: e.pointerId };
        }
        this.app.ui.writing();
        this.app.invalidate();
        return;
      }
    }

    const { zoomed } = this;
    const far = hand ? (just ? HAND.farther : HAND.far) : e.pointerType === 'mouse' && zoomed ? STILL.mouse : STILL.touch;
    if (hand) {
      this.gesture = { mode: 'pending', zoomed, hand, quiet, far };
      return;
    }
    if (this.flights.length && !zoomed && !this.fan) {
      const fl = this.hitFlight(e.clientX, e.clientY);
      if (fl) {
        // a leaf in the air under your finger: held, everything in the air brakes (updateFlights)
        this.gesture = { mode: 'catch', fl, id: e.pointerId, clock0: this.app.clock, braked: false };
        this.app.invalidate();
        return;
      }
    }
    const hit = this.hitPage(e.clientX, e.clientY);
    this.armHold(hit, p);
    if (hit && hit.uvx > 0.78 && !zoomed && !this.fan) {
      // grabbed near the fore-edge: lift the leaf right away
      const dir = hit.front ? +1 : -1;
      if (this.startDrag(dir, e.clientX, e.clientY)) {
        this.gesture = { mode: 'turn', quiet };
        return;
      }
    }
    if (!hit && !zoomed && !this.fan) {
      // on the page block's own edge, or just beyond the page: that is its outer edge too
      const dir = this.hitEdge(e.clientX, e.clientY, 1);
      if (dir && this.startDrag(dir, e.clientX, e.clientY)) {
        this.gesture = { mode: 'turn', quiet };
        return;
      }
    }
    const take = zoomed && !this.fan ? this.takeAt(e.clientX, e.clientY) : 0;
    this.gesture = { mode: 'pending', hit, zoomed, quiet, take, far: take ? STILL.touch : far };
  }


  pointerMove(e) {
    if (!this.active) return;
    const p = this.pointers.get(e.pointerId);
    if (!p) {
      // hover (mouse)
      if (e.pointerType === 'mouse' && this.phase === 'reading') this.mouseHover(e.clientX, e.clientY);
      return;
    }
    const now = e.timeStamp || performance.now();
    const dtm = Math.max(1, now - p.lt);
    p.vx = lerp(p.vx, ((e.clientX - p.lx) / dtm) * 1000, 0.5);
    p.vy = lerp(p.vy, ((e.clientY - p.ly) / dtm) * 1000, 0.5);
    p.lx = p.x = e.clientX;
    p.ly = p.y = e.clientY;
    p.lt = now;
    const g = this.gesture;

    if (g && g.mode === 'pinch' && this.pointers.size >= 2) {
      const [a, b] = [...this.pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const z1 = clamp((g.z0 * dist) / g.d0, 0.85, 4);
      if (z1 === 4) g.d0 = (g.z0 * dist) / 4; // (as close as it goes: back out from here, at once)
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      if (g.hand && Math.max(Math.abs(dist - g.d0), Math.hypot(mx - g.mx, my - g.my)) < HAND.far) return;
      if (g.hand) {
        // begun in earnest: from here
        g.hand = false;
        this.holdView();
        Object.assign(g, { d0: dist || 1, z0: this.zoomTarget, mx, my, pan0: this.panTarget.clone() });
      }
      this.zoomAround(g.mx, g.my, g.z0, z1, g.pan0);
      // two-finger drag pans too
      const wpp = this.worldPerPx(z1);
      this.panTarget.x -= (mx - g.mx) * wpp;
      this.panTarget.y += (my - g.my) * wpp;
      this.clampPan();
      this.app.invalidate();
      return;
    }
    if (this.drawing && this.drawing.mode === 'follow') {
      const at = e.pointerId === this.drawing.id && this.spotOn(this.drawing.page, e.clientX, e.clientY);
      if (at) this.followTo(at[0], at[1]);
      return;
    }
    if (this.drawing) {
      if (e.pointerId !== this.drawing.id) return;
      // the Pencil reports at 240 Hz; take every sample the browser coalesced into this event
      const evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
      for (const ev of evs.length ? evs : [e]) {
        const hit = this.hitPage(ev.clientX, ev.clientY);
        if (!hit || hit.leaf !== this.drawing.leaf || hit.front !== this.drawing.front) continue;
        if (this.drawing.mode === 'erase') this.ink.eraseAt(hit.page, hit.u, hit.v);
        else if (hit.page === this.drawing.page) this.ink.extend(hit.u, hit.v, penPressure(ev), penTilt(ev));
      }
      // draw a little ahead, to where the Pencil is predicted to be next (where the browser says)
      if (this.drawing.mode === 'ink' && e.getPredictedEvents) {
        const pred = [];
        for (const ev of e.getPredictedEvents().slice(0, 3)) {
          const hit = this.hitPage(ev.clientX, ev.clientY);
          if (hit && hit.leaf === this.drawing.leaf && hit.front === this.drawing.front && hit.page === this.drawing.page) pred.push(hit.u, hit.v);
        }
        this.ink.predict(pred);
      }
      this.app.invalidate();
      return;
    }
    if (!g) return;
    if (g.mode === 'pick') {
      this.dragPicked(g, e.clientX, e.clientY);
      return;
    }
    if (g.mode === 'catch' && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 8) {
      // a swipe on with the leaf's own turn queues the next one; pulled any other way, the leaf is caught
      const sx = e.clientX - p.x0;
      const sy = e.clientY - p.y0;
      const dir = sx < 0 ? +1 : -1;
      if (Math.abs(sx) > Math.abs(sy) * 0.8 && dir === g.fl.dir && this.flightCompletes(g.fl)) {
        this.brakeAll(false);
        g.mode = (dir > 0 ? this.next() : this.prev()) ? 'queued' : 'none';
        this.app.invalidate();
        return;
      }
      this.grabCaught(g);
    }
    if (g.mode === 'turn') {
      this.updateDrag(e.clientX, e.clientY);
      return;
    }
    const dx = e.clientX - p.x0;
    const dy = e.clientY - p.y0;
    const gone = Math.hypot(dx, dy);
    if (g.mode === 'pending' && g.hand && !g.zoomed && now - p.t0 > HAND.soon) g.mode = 'none';
    if (g.mode === 'pending' && gone > g.far) {
      // (beside the print, a drag toward the spine takes the page, as its edge does with the whole book in view)
      if (g.take && dx * g.take < 0 && Math.abs(dx) > Math.abs(dy) * 0.8 && this.startDrag(g.take, p.x0, p.y0, this.beyond(p.x0, p.y0))) {
        clearTimeout(this.holdT);
        g.mode = 'turn';
        this.updateDrag(e.clientX, e.clientY);
      } else if (g.zoomed) this.startPan(g, p.x0 + (dx / gone) * g.far, p.y0 + (dy / gone) * g.far);
      else if (Math.abs(dx) > Math.abs(dy) * 0.8 && !this.fan) {
        const dir = dx < 0 ? +1 : -1;
        if (this.across(dir)) this.startSlide(g);
        else if (this.startDrag(dir, p.x0, p.y0, true)) {
          g.mode = 'turn';
          this.updateDrag(e.clientX, e.clientY);
        } else if (this.flights.length) {
          g.mode = (dir > 0 ? this.next() : this.prev()) ? 'queued' : 'none';
        } else g.mode = 'none';
      } else g.mode = 'none';
    }
    if (g.mode === 'slide') this.slide(g, dx);
    if (g.mode === 'pan') {
      const wpp = this.worldPerPx(this.zoomTarget);
      this.panTarget.x = g.pan0.x - (e.clientX - g.x) * wpp;
      this.panTarget.y = g.pan0.y + (e.clientY - g.y) * wpp;
      this.clampPan();
      this.seen();
      this.app.invalidate();
    }
  }

  /** Outside the pages: a leaf taken from there comes along as if by its edge. */
  beyond(x, y) {
    const bp = this.bookPoint(x, y);
    return !bp || Math.abs(bp.x) > this.d.Wp;
  }

  /** Zoomed in, the page goes with the finger from (x, y) on. */
  startPan(g, x, y) {
    clearTimeout(this.holdT);
    if (!this.nearing) this.holdView();
    Object.assign(g, { mode: 'pan', x, y, pan0: this.panTarget.clone() });
    if (!this.tool) this.app.canvas.style.cursor = 'grabbing';
  }


  pointerUp(e) {
    if (!this.active) return;
    const p = this.pointers.get(e.pointerId);
    this.pointers.delete(e.pointerId);
    if (!p) return;
    clearTimeout(this.holdT);
    const g = this.gesture;
    if (g && g.mode === 'pick') {
      this.gesture = null;
      this.offerPicked();
      return;
    }
    if (g && g.mode === 'slide') {
      this.gesture = null;
      this.endSlide(e.type === 'pointercancel' ? 0 : p.vx);
      return;
    }
    if (this.drawing) {
      if (e.pointerId !== this.drawing.id) return;
      if (this.drawing.pen) this.penUpAt = e.timeStamp || performance.now();
      if (this.drawing.mode === 'ink') this.ink.end();
      if (this.drawing.mode === 'follow') this.followEnd(e.type !== 'pointercancel');
      this.drawing = null;
      this.updateBar();
      this.app.invalidate();
      if (!this.pointers.size) this.gesture = null;
      return;
    }
    if (g && g.mode === 'pinch') {
      if (this.pointers.size < 2) {
        this.gesture = null;
        this.settleView();
        if (this.picked) this.offerPicked();
        // the finger that stays goes on moving the page
        const [q] = this.pointers.values();
        if (q) {
          this.gesture = { mode: 'none' };
          if (this.zoomed && !g.hand) this.startPan(this.gesture, q.x, q.y);
        }
      }
      return;
    }
    if (g && g.mode === 'pan') {
      if (this.picked) this.offerPicked();
      if (p.type === 'mouse') this.mouseHover(p.x, p.y);
    }
    if (g && g.mode === 'catch') {
      // let go before it was taken: they fly on, and a quick tap still does what a tap does
      this.brakeAll(false);
      this.gesture = null;
      if (e.type !== 'pointercancel' && (e.timeStamp || performance.now()) - p.t0 < this.app.tapMs) this.tap(p.x0, p.y0, p.type, e.timeStamp);
      this.app.invalidate();
      return;
    }
    if (g && g.mode === 'turn') {
      const moved = Math.hypot(p.x - p.x0, p.y - p.y0);
      const fl = this.flights.find((f) => f.mode === 'drag');
      const quick = (e.timeStamp || performance.now()) - p.t0 < this.app.tapMs;
      // a tap on the fore-edge turns the page, from where your finger had lifted it
      if (fl && !fl.caught && moved < 10 && quick && !g.quiet && e.type !== 'pointercancel') this.tapDrag(fl);
      else this.releaseDrag(e.type === 'pointercancel', p.vx);
      this.gesture = null;
      return;
    }
    if (g && g.mode === 'pending' && e.type !== 'pointercancel') {
      const quick = (e.timeStamp || performance.now()) - p.t0 < this.app.tapMs;
      this.dropPicked();
      if (quick && !g.hand && !g.quiet) this.tap(p.x0, p.y0, p.type, e.timeStamp);
    }
    if (!this.pointers.size) this.gesture = null;
  }


  /** at: when it happened (a busy device may only get to it later). */
  tap(x, y, type, at) {
    // a flag first (its first tap only raises it, see App.flagTap)
    const fl = this.pickFlag(x, y);
    if (fl) {
      this.app.flagTap({ entry: this.entry, flag: fl }, 'reader');
      return;
    }
    this.app.clearPeek();
    const now = at || performance.now();
    // Twice on the text: closer, or back. The first tap has been answered already (nobody waits for a page to turn), so
    // the second takes that back. In the outer margins every tap turns, however fast they come; and so it does while
    // pages are flying over one after another.
    const last = this.lastTap;
    const near = now - last.t < this.app.tapMs * 0.75 && Math.hypot(x - last.x, y - last.y) < 40;
    const alone = this.flights.length === (last.turned ? 1 : 0) && (!last.turned || this.flights[0] === last.turned);
    if (near && alone && !this.inMargin(x, y)) {
      this.lastTap = { t: 0, x: 0, y: 0 };
      if (last.turned) this.layBack(last.turned);
      if (last.bars) this.app.ui.toggleChrome();
      this.toggleZoomAt(x, y);
      return;
    }
    const n = this.flights.length;
    this.lastTap = { t: now, x, y, turned: null, bars: false };
    let dir = 0;
    if (type === 'mouse' && !this.zoomed && !this.solo && !this.single) {
      // click a page, or beside the book: on the right → forward, on the left → back
      const hit = this.hitPage(x, y);
      const bp = !hit && this.bookPoint(x, y);
      if (hit) dir = hit.front ? 1 : -1;
      else if (bp && Math.abs(bp.x) > this.d.Wp) dir = Math.sign(bp.x);
    } else {
      dir = this.turnAt(x, y);
      if (!dir && type !== 'mouse') {
        this.app.ui.toggleChrome(); // the middle of the page: the bars, on or off
        this.lastTap.bars = true;
      }
    }
    if (dir > 0) this.next();
    else if (dir < 0) this.prev();
    if (this.flights.length > n) this.lastTap.turned = this.flights[n];
  }

  /** The outer fifth of a page and beyond, where a tap only ever turns (one page in view: of the screen). */
  inMargin(x, y) {
    if (this.zoomed) return this.turnAt(x, y) !== 0;
    if (this.solo) return Math.abs(x / this.app.width - 0.5) > 0.4;
    const bp = this.bookPoint(x, y);
    return !bp || Math.abs(bp.x) > this.d.Wp * 0.8;
  }


  /** The mouse over the open book: only the page edge under it answers, the book itself lies still. */
  mouseHover(x, y) {
    const h = this.hover;
    if (this.pickFlag(x, y)) {
      h.target = 0;
      this.app.canvas.style.cursor = 'pointer';
      return;
    }
    if (this.tool || this.flights.length || this.fan || this.zoomed) {
      h.target = 0;
    } else {
      // where it is over the page (the raised leaf itself is in the way: by its place over the book)
      const bp = this.bookPoint(x, y);
      const side = bp && bp.x < 0 ? -1 : 1;
      const u = bp && Math.abs(bp.y) < this.d.Hp / 2 ? (bp.x * side) / this.d.Wp : 0;
      const k = side > 0 ? this.s : this.s - 1;
      // (once raised, the edge stays up until the mouse is well off it)
      if (k >= 0 && k < this.d.leaves && u > (h.target > 0 && h.side === side ? 0.8 : 0.84) && u < 1.02) {
        const gv = bp.y / this.d.Hp;
        if (h.side !== side || h.amount === 0) {
          h.su = u;
          h.sv = gv;
        }
        h.side = side;
        h.target = 1;
        h.gu = Math.min(1, u);
        h.gv = gv;
      } else h.target = 0;
    }
    // (zoomed in, it says what a click does: on the text it takes hold of the page, beside it it turns)
    this.app.canvas.style.cursor = this.tool ? 'crosshair' : this.zoomed ? (this.turnAt(x, y) ? 'pointer' : 'grab') : h.target > 0 ? 'grab' : 'default';
  }


  wheel(e) {
    if (!this.active || this.phase !== 'reading') return;
    if (e.ctrlKey || e.metaKey) {
      const z0 = this.zoomTarget;
      this.zoomAround(e.clientX, e.clientY, z0, this.zoomStep(Math.exp(-this.wheelZoom(e))), this.panTarget.clone());
      this.app.invalidate();
      return;
    }
    if (this.zoomed) {
      const wpp = this.worldPerPx(this.zoomTarget) * (e.deltaMode === 1 ? 40 : 1);
      this.panTarget.x += e.deltaX * wpp;
      this.panTarget.y -= e.deltaY * wpp;
      this.clampPan();
      this.seen();
      this.app.invalidate();
      return;
    }
    const now = performance.now();
    this.wheelAcc = (this.wheelAcc || 0) + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
    clearTimeout(this.wheelReset);
    this.wheelReset = setTimeout(() => (this.wheelAcc = 0), 200);
    if (now - (this.wheelLast || 0) < 380) return;
    if (this.wheelAcc > 50) {
      this.wheelAcc = 0;
      this.wheelLast = now;
      this.next();
    } else if (this.wheelAcc < -50) {
      this.wheelAcc = 0;
      this.wheelLast = now;
      this.prev();
    }
  }


  // =============================================================== zoom helpers
  /**
   * How far one wheel event zooms. A mouse wheel says some 100 a notch, two fingers pinching on a touchpad 1 to 10 many
   * times over, and a browser sends both as "wheel with Ctrl": with the key really down it's the wheel (or a scroll),
   * without it a pinch. Where the key's press went elsewhere, no single event gets further than a notch.
   */
  wheelZoom(e) {
    const d = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1);
    if (this.app.ctrlDown) return clamp(d * 0.001, -0.25, 0.25);
    return NOTCH * Math.tanh((d * 0.01) / NOTCH);
  }


  worldPerPx(zoom = this.zoom) {
    const app = this.app;
    const dist = app.cameraBase.z - this.root.position.z;
    return (2 * Math.tan((app.camera.fov * DEG) / 2) * dist) / (app.height * zoom);
  }


  zoomAround(sx, sy, z0, z1, pan0) {
    const ax = sx - this.app.width / 2;
    const ay = sy - this.app.height / 2;
    const w0 = this.worldPerPx(z0);
    const w1 = this.worldPerPx(z1);
    this.zoomTarget = z1;
    this.panTarget.set(pan0.x + ax * (w0 - w1), pan0.y - ay * (w0 - w1));
    this.clampPan();
  }


  setZoom(z) {
    z = clamp(z, 0.85, 4);
    this.zoomAround(this.app.width / 2, this.app.height / 2, this.zoomTarget, z, this.panTarget.clone());
    this.panSoft = 0.14;
    this.app.invalidate();
  }
}
