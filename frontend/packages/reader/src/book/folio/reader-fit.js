// The open book's place on screen: fitted to the whole screen as it projects (FULL), its pose while reading, where
// the reading lights stand around it, and the shelf hidden behind it. Mixed into Reader (reader.js).
import { FLAG } from './markers.js';

const SHELF_Z = -36; // （RetainPDF 改：原来从 shelf.js 引）
import * as THREE from 'three';
import { lerp, smoothstep } from './anim.js';
import { DEG, READ_PITCH, _P, _T, _e, _q, _v } from './reader-common.js';

// The reading view. The open book is fitted to the whole screen, measured as it
// projects (its boards, stacks and spine, and room for its bookmark flags above the head), with a small margin; the
// shelf is hidden while you read (nothing else to draw: the frames come cheaper), and the bars float over the book
// and fade while you read (ui.js: chrome).
const FULL = { side: 12, top: 26, bottom: 14 };

export class ReaderFit {
  /** The shelf behind the open book: hidden while reading in the full view, back for closing. */
  showShelf(on) {
    if (this.app.shelf.group.visible !== on) {
      this.app.shelf.group.visible = on;
      this.app.invalidate();
    }
  }


  /** Where the open book sits for reading: fitted to the whole screen (FULL). */
  readFit() {
    return this.fullFit();
  }


  /** The book fitted to the whole screen (FULL), as it projects; kept until the screen, the book or its flags change. */
  fullFit() {
    const app = this.app;
    const d = this.d;
    const W = app.width;
    const H = app.height;
    const base = app.cameraBase;
    const side = app.room.side ?? FULL.side; // （RetainPDF 改：两边让出放东西的地方，desk.ts 定）
    const key = `${W}x${H}|${side}|${base.x.toFixed(2)},${base.y.toFixed(2)},${base.z.toFixed(2)}|${this.flagsUp}`;
    if (this.fitCache && this.fitCache.key === key && this.fitCache.d === d) return this.fitCache.fit;
    const tanH = Math.tan((app.camera.fov * DEG) / 2);
    const { top } = app.room; // （RetainPDF 改：上下让出我们浮着的两条栏）
    const bottom = H - app.room.bottom;
    const availH = Math.max(100, bottom - top);
    const availW = Math.max(100, W - 2 * side);
    const openW = 2 * this.halfWidth + 0.3;
    const projH = d.Hc * Math.cos(READ_PITCH) + d.tp * 0.4 + 0.8;
    const need = Math.max(projH / ((2 * tanH * availH) / H), openW / ((2 * tanH * (W / H) * availW) / W));
    const dMax = base.z - SHELF_Z + 3; // never behind the shelf's shadow wall
    const yPx = (top + bottom) / 2;
    const place = (n) => {
      const dist = Math.min(n, dMax);
      const scale = dist / n;
      const yOff = ((H / 2 - yPx) / H) * 2 * tanH * dist;
      return { pos: new THREE.Vector3(base.x, base.y + yOff, base.z - dist), scale, dist, openW: openW * scale, need: n };
    };
    let fit = place(need);
    // scale to the room it really takes on screen, then centre it there
    for (let i = 0; i < 5; i++) {
      const b = this.projectBook(fit);
      const k = Math.max((b.right - b.left) / availW, (b.bottom - b.top) / availH);
      if (!Number.isFinite(k) || Math.abs(k - 1) < 0.002) break;
      fit = place(fit.need * k);
    }
    const wpp = (2 * tanH * fit.dist) / H;
    for (let i = 0; i < 3; i++) {
      const b = this.projectBook(fit);
      const dx = (W / 2 - (b.left + b.right) / 2) * wpp;
      const dy = ((b.top + b.bottom) / 2 - yPx) * wpp;
      if (Math.abs(dx) < 0.002 && Math.abs(dy) < 0.002) break;
      fit.pos.x += dx;
      fit.pos.y += dy;
    }
    this.fitCache = { key, d, fit };
    return fit;
  }


  /** Half its width lying open: as far as its boards ever stand out from the gutter, wherever you are in it. */
  get halfWidth() {
    return this.d.Wp + this.d.ov + this.reach;
  }


  /** The open book's extent about the point it is placed by. */
  bookLocalBox() {
    if (this.localBox && this.localBox.d === this.d) return this.localBox.box;
    const { d } = this;
    const w = this.halfWidth;
    const box = new THREE.Box3(new THREE.Vector3(-w, -d.Hc / 2, -d.bt), new THREE.Vector3(w, d.Hc / 2, d.tp * 0.8));
    box.translate(_v.copy(d.center).negate()); // (the book turns about its middle, shut)
    this.localBox = { d, box };
    return box;
  }


  /** Where the open book falls on screen (px) when placed by `fit`. */
  projectBook(fit) {
    const app = this.app;
    const d = this.d;
    const cam = this._fitCam || (this._fitCam = new THREE.PerspectiveCamera());
    cam.fov = app.camera.fov;
    cam.aspect = app.width / app.height;
    cam.near = 1;
    cam.far = 1200;
    cam.position.copy(app.cameraBase);
    cam.quaternion.identity(); // (the reading camera looks straight in)
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    const q = _q.setFromEuler(_e.set(READ_PITCH, 0, 0, 'YXZ'));
    const s = fit.scale;
    const anchor = _v.set(0, 0, d.tp * 0.25).sub(d.center).multiplyScalar(s).applyQuaternion(q);
    const pos = _P.copy(fit.pos).sub(anchor);
    const box = this.bookLocalBox();
    // bookmark flags stand up from the head
    const head = this.flagsUp ? (FLAG.H - FLAG.STUCK + 0.15) * (d.Hc / 22.6) : 0;
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    for (let i = 0; i < 8; i++) {
      _T.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y + head : box.min.y, i & 4 ? box.max.z : box.min.z);
      _T.multiplyScalar(s).applyQuaternion(q).add(pos).project(cam);
      const x = ((_T.x + 1) / 2) * app.width;
      const y = ((1 - _T.y) / 2) * app.height;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
    return { left, right, top, bottom };
  }


  computeGapWidth() {
    const fit = this.readFit();
    const app = this.app;
    const shelfDist = app.cameraBase.z - SHELF_Z;
    const apparent = (fit.openW * shelfDist) / fit.dist;
    return Math.max(0, apparent / 2 - (this.d.closedW * this.entry.slot.scale.x) / 2 + 1.2);
  }


  /** How it lies, seen at zoom z (1: without the zoom's levelling). */
  readPose(out, z = this.zoom) {
    const fit = this.readFit();
    const d = this.d;
    // flatten the tilt when zoomed in so text is not foreshortened
    const pitch = lerp(READ_PITCH, -5 * DEG, smoothstep(1.02, 1.7, z));
    out.quat.setFromEuler(_e.set(pitch, 0, 0, 'YXZ'));
    out.scale = fit.scale;
    // anchor: the gutter, a little above the boards
    _v.set(0, 0, d.tp * 0.25).sub(d.center).multiplyScalar(fit.scale).applyQuaternion(out.quat);
    out.pos.copy(fit.pos).sub(_v);
    return out;
  }


  /**
   * The table round the open book as the reading lights see it (lighting.js), in the book's own frame and centimetres:
   * a lamp stands above the book where there is room, else at its corner, half off the screen.
   */
  lampFrame() {
    const { d } = this;
    this.placeLightFrame();
    const F = (this._lamps ||= { stand: new THREE.Vector3(0, 0, 1), center: new THREE.Vector3(), at: new THREE.Vector3(), aim: (l, side, v) => v.set(-5 * side, -0.8 * (this.d.Hp / 2 + 3), -34).normalize() });
    const fit = this.readFit();
    F.M = this.lightFrame.matrix;
    F.draw = this.phase === 'reading' ? this.model.group.matrixWorld : null; // (drawn on the table as you see it)
    F.s = fit.scale;
    F.center.set(0, 0, d.tp * 0.5);
    const b = this.projectBook(fit);
    const cm = (fit.scale * this.app.height) / (2 * Math.tan((this.app.camera.fov * DEG) / 2) * fit.dist); // px
    const w = this.halfWidth;
    const h = d.Hc / 2;
    F.rise = (l) => (l.cone ? 34 : l.rise + 1.5);
    F.foot = (l, side) => {
      const r = l.foot;
      if (l.cone) return F.at.set(side * 5, h + 2, -d.bt);
      if (b.top / cm > 1.5 * r) return F.at.set(side * Math.max(0, w - r - 1.2), h + r + 0.7, -d.bt);
      return F.at.set(side * (w + 0.82 * r), h + 0.68 * r, -d.bt);
    };
    return F;
  }

}
