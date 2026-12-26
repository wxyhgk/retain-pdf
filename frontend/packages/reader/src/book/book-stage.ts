// 「书本」：把一份 PDF 画成一本摊开的书，能抓着页角翻。
// 书、纸、光和翻页的模型在 folio/（来自 Folio，见那里的 README），这里是它外面的壳：渲染循环、给书页供图、和阅读页对接。
// Folio 自己的壳（书架、书库、灯、批注、界面）没有搬；它的模块按混入的写法取 this 上的东西，所以这个类没有逐项标类型。
import * as THREE from "three";

import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
import { clamp, easeInOutSine, lerp, smoothDamp, smoothstep } from "./folio/anim.js";
import { bindingMaps, loadBindings, makeSkin, setBindingArt } from "./folio/binding.js";
import { bookDims } from "./folio/book3d.js";
import { BookLight } from "./folio/booklight.js";
import { END_TINT, dressOpenBook, edgesPicture, lightUniforms, openBookMaterials } from "./folio/bookmats.js";
import { Flags } from "./folio/flags.js";
import { folioFonts } from "./folio/fonts.js";
import { Gestures } from "./folio/gestures.js";
import { Leaf } from "./folio/leaf.js";
import { firstInside, onRight, pageOf, pagesAt, spreadOf } from "./folio/leaves.js";
import { makeFlagMesh } from "./folio/markers.js";
import { OpenBook } from "./folio/openbook.js";
import { applyPaper, reliefOf, resolvePaper } from "./folio/paper.js";
import { PaperMaps } from "./folio/papermaps.js";
import { printing } from "./folio/press.js";
import { _m, _v } from "./folio/reader-common.js";
import { ReaderFit } from "./folio/reader-fit.js";
import { Spots } from "./folio/spots.js";
import { View } from "./folio/reader-view.js";
import { coverArt } from "./folio/stamping.js";
import { canvasTexture, standInPage } from "./folio/textures.js";
import { Turning } from "./folio/turning.js";
import { coverOf } from "./covers/index.js";
import { Desk } from "./desk.js";
import { airborne, drawLeafOverDesk } from "./leaf-over-desk.js";
import { pageEdgeAt } from "./page-edge.js";
import { groundOf, WHITE } from "./page-ground.js";
import { ShutTable } from "./shut-table.js";
import { flagOf } from "./book-flag.js";
import { installOnePage } from "./one-page.js";
import { paintMarks, type BookMarks, type PaperBox } from "./book-paint.js";

const FOV = 18;
const SHELF_Z = -36;
/** 书页图比屏幕上看到的细多少（斜着贴上去会再糊一次）。 */
const FINER = 1.6;
const TEX_MAX = 4096;
/** 画高亮、笔迹、选区的那层图有多宽。 */
const MARKS_WIDTH = 1400;
/** 合上、翻开各多久（秒）。 */
const COVER = { shut: 0.75, open: 0.85 };
/** 新夹的书签从多高落下来（厘米）。 */
const FLAG_DROP = 2;

export type BookStageOptions = {
  canvas: HTMLCanvasElement;
  pdf: RegionPdfDocument;
  numPages: number;
  /** 书页宽 ÷ 高。 */
  aspect: number;
  page: number;
  /** 桌面的颜色（和阅读区底色一样），CSS 颜色。 */
  background: string;
  /** 上下让出多少（浮着的两条栏）。 */
  room: { top: number; bottom: number };
  /** 哪种纸（folio/paper.js 的名字）。 */
  paper: string;
  /** 按它挑封面（covers/）：同一本书每次都是同一张。 */
  bookId: string;
  /** 书名，烫在封面上；没有就只有花饰。 */
  title: string;
  /** 一次只看一页（one-page.ts）；zoom 是上次看单页时放多大。 */
  single?: boolean;
  zoom?: number;
  /** 不要动画（系统「减弱动态效果」）。 */
  still?: boolean;
  /** 翻到哪（一翻就报，不等落下）：眼前左边、右边那一页（一次看一页时是同一页）。 */
  onPage?: (page: number, to: number) => void;
  /** 书在屏幕上挪了、放大了、翻了（浮条要跟着走）。 */
  onMove?: () => void;
  /** 放大了多少（1 是整本刚好放下）。 */
  onZoom?: (zoom: number) => void;
  /** 书合上了、翻开了（一动手就报）。 */
  onShut?: (shut: boolean) => void;
  /** 画好一帧（桌上的按钮要跟着东西走）。 */
  onFrame?: () => void;
};

/** press：字是按哪种纸的油墨印的（folio/press.js）。 */
type PageImage = { tex: THREE.Texture | null; h: number; ground: number[]; press: string };
type MarksLayer = { canvas: HTMLCanvasElement; tex: THREE.Texture; key: string; lids: number[][] };

export class BookStage {
  // Folio 的模块在 this 上放的东西很多，见文件头。
  [key: string]: any;

  constructor(options: BookStageOptions) {
    const { canvas } = options;
    this.options = options;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: "high-performance" });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 1200);
    const scene = new THREE.Scene();
    const invalidate = () => this.invalidate();
    const nothing = () => {};
    // Folio 的 App 里，混入的模块真的会用到的那几样。
    const app: any = (this.app = {
      canvas, renderer, scene, camera, invalidate,
      cameraBase: new THREE.Vector3(0, 0, 54),
      width: 1, height: 1, clock: 0, tapMs: 450, room: options.room,
      isTouch: typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches,
      maxAniso: Math.min(8, renderer.capabilities.getMaxAnisotropy()),
      lighting: { slots: [null, null], pagesRead: 0, gust: nothing },
      ui: { nudge: nothing, restChrome: nothing, toggleChrome: nothing, hidePicked: nothing, placePicked: nothing, writing: nothing },
      clearPeek: nothing, flagTap: nothing,
    });
    app.shared = {
      paper: new PaperMaps(renderer, { aniso: app.maxAniso, changed: invalidate, relief: reliefOf }),
      edges: edgesPicture(app.maxAniso, invalidate),
    };
    void loadBindings(renderer, invalidate);

    this.root = new THREE.Group();
    scene.add(this.root);
    this.pool = [];
    this.leafOf = new Map();
    this.flights = [];
    this.lifted = null;
    this.fan = null;
    this.sheets = [];
    this.airSheets = [];
    this.light = new BookLight(app);
    this.lightFrame = new THREE.Object3D();
    this.lightFrame.matrixAutoUpdate = false;
    this.active = true;
    // reading 摊着；closing、shut、opening 合上去、合着、翻开来（Folio 的手势只认 reading）。
    this.phase = "reading";
    this.cover = { t: 0, from: 1 };
    this.flagMeshes = new Map();
    this.flagUp = null;
    /** 指着侧面那一叠书页的哪一张（page-edge.ts）。 */
    this.edge = null;
    this.tool = null;
    this.picked = null;
    this.text = null;
    this.flags = [];
    this.flagsUp = false;
    this.zoom = this.zoomTarget = 1;
    this.zoomV = { v: 0 };
    this.pan = new THREE.Vector2();
    this.panTarget = new THREE.Vector2();
    this.panVX = { v: 0 };
    this.panVY = { v: 0 };
    this.pointers = new Map();
    this.gesture = null;
    this.hover = { side: 0, amount: 0, v: { v: 0 }, target: 0, gu: 0.9, gv: 0, su: 0.9, sv: 0 };
    this.raycaster = new THREE.Raycaster();
    this.lastTap = { t: 0, x: 0, y: 0 };
    this.pose = { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), scale: 1 };
    this.pages = new Map<number, PageImage>();
    this.boxes = new Map<number, PaperBox>();
    this.layers = new Map<number, MarksLayer>();
    this.marksOf = null;
    this.wanted = new Map<number, { priority: number; height: number }>();
    this.meta = { rtl: false };
    this.single = Boolean(options.single);
    this.paperRes = resolvePaper({ type: options.paper });

    // 第 1 页单独在右边，然后 2-3、4-5……（和双页的「封面单独」一样）。
    const d = (this.d = bookDims(options.numPages, options.aspect, this.paperRes.calRel, 1));
    d.leaves = this.leavesNow();
    this.startView();
    const at = clamp(Math.floor(options.page) || 1, 1, d.pages);
    this.s = clamp(this.spreadWith(at), 0, d.leaves);
    this.side = this.sideWith(at);

    const book = (this.model = new OpenBook(openBookMaterials(app.shared.edges)));
    book.single = this.single;
    this.leafGroup = new THREE.Group();
    book.group.add(this.leafGroup);
    this.ends = [0, 1].map((sd) => {
      const leaf = new Leaf(app.shared.paper);
      leaf.u.leafTint.value.copy(END_TINT);
      leaf.u.paperSeed.value.set(0.31 + sd * 0.4, 0.77 - sd * 0.5);
      leaf.mesh.visible = false;
      this.leafGroup.add(leaf.mesh);
      return leaf;
    });
    // 合上时看见的外面：封面、封底、书脊，一样的布面。
    const look = (this.coverDesign = coverOf(options.bookId));
    const color = new THREE.Color(look.cloth);
    const skin = (part: number, face: [number, number]) => makeSkin({ binding: "cloth", color, face, part });
    // 封面上的布和烫金都在那张图里（coverArt），底色就不再乘一遍。
    this.coverSkin = makeSkin({ binding: "cloth", face: [d.Wc, d.Hc], part: 0, stamped: true });
    this.coverSkin.uniforms.dye.value.copy(color);
    this.title = options.title;
    book.use(d, { cover: this.coverSkin, back: skin(1, [d.Wc, d.Hc]), spine: skin(2, [d.arc, d.Hc]), cloth: skin(3, [3, d.Hc]), hurt: { wear: 0, seed: 0.37 } });
    book.group.position.copy(d.center).multiplyScalar(-1);
    this.root.add(book.group);
    this.shutTable = new ShutTable(book, d.closedW / 2);
    this.root.add(this.shutTable.mesh);
    this.reach = OpenBook.reach(d);
    this.shutTable.mesh.position.set(this.mid - d.center.x, -d.center.y, -d.center.z);
    this.openness = 1;

    this.applyPaper();
    this.placeholder = canvasTexture(standInPage(d.Wp / d.Hp), { aniso: app.maxAniso });
    this.blankPaper = canvasTexture(standInPage(d.Wp / d.Hp, { lines: false }), { aniso: 1 });
    this.setBackground(options.background);
    this.fit();
    this.layStacks();
    this.placePose(true);
    this.placeLightFrame();
    this.desk = new Desk(this);
    this.setDesk();
    // 灯没开也先把它照在书上的光算好，开灯只是调亮。
    this.desk.shine();
    this.readLight();
    book.relight(true);
    book.work(1e9);
    this.lightStale = false;
    this.syncLeaves();
    this.prefetchSpread(this.s, 0);
    this.zoomIn(options.zoom);
    this.invalidate();
  }

  /** 单页、双页换来换去：停在眼前这一页，书不重开。zoom：单页上次放多大。 */
  setSingle(single: boolean, zoom?: number) {
    if (this.disposed || this.single === single) return;
    const page = this.pageHere();
    this.settle();
    this.pointers.clear();
    this.pointEdge(null);
    this.hover.target = this.hover.amount = 0;
    this.lifted = null;
    for (const leaf of this.leafOf.values()) this.releaseLeaf(leaf);
    this.leafOf.clear();
    this.single = this.model.single = single;
    const { d } = this;
    d.leaves = this.leavesNow();
    this.localBox = this.oneBox = this.fitCache = null;
    this.model.flat.key = "";
    this.s = clamp(this.spreadWith(page), 0, this.turns);
    this.side = this.sideWith(page);
    this.shutTable.mesh.position.x = this.mid - d.center.x;
    this.placeBook();
    this.applyPaper();
    this.zoom = this.zoomTarget = 1;
    this.pan.set(0, 0);
    this.panTarget.set(0, 0);
    this.setFlags(this.flags.map((flag: any) => flag.page));
    this.fit();
    this.layStacks();
    this.setDesk();
    this.lightStale = true;
    this.onSpreadChanged();
    this.zoomIn(zoom);
    this.reportAgain();
    this.invalidate();
  }

  /** 一打开就放这么大（单页记着的），从页顶看起。 */
  zoomIn(zoom = 1) {
    if (!this.single || zoom <= 1.05) return;
    this.zoom = this.zoomTarget = Math.min(4, zoom);
    this.arrive(1);
    this.pan.copy(this.panTarget);
  }

  /** 书在它的位置上：摊开着按书缝摆，合着的挪到正中。 */
  placeBook() {
    const { x } = this.d.center;
    this.model.group.position.x = -x + (this.mid - x) * (1 - smoothstep(0, 0.6, this.openness));
  }

  // ------------------------------------------------------------------ 渲染循环：有东西在动才画
  invalidate() {
    this.dirty = 2;
    this.lightOnly = false;
    this.wake();
  }

  wake() {
    clearTimeout(this.lightTimer);
    if (this.running || this.disposed) return;
    this.running = true;
    this.lastT = 0;
    requestAnimationFrame(this.frame);
  }

  frame = (ms: number) => {
    if (this.disposed) return;
    const t = ms / 1000;
    const dt = this.lastT ? Math.min(0.05, Math.max(0, t - this.lastT)) : 1 / 60;
    this.lastT = t;
    this.app.clock += dt;
    if (this.update(dt, this.app.clock)) this.dirty = 2;
    if (this.moveCamera()) this.dirty = 2;
    if (this.dirty > 0) {
      this.dirty -= 1;
      this.draw();
    }
    if (this.dirty > 0 || this.zoomSettleAt) requestAnimationFrame(this.frame);
    else {
      this.running = false;
      this.nextLight();
    }
  };

  /** 只有火苗、雨、树影在动：按它要的快慢画，别的都不用跟着算。 */
  nextLight() {
    const { fps } = this.desk;
    if (!fps || this.disposed) return;
    this.lightTimer = setTimeout(() => {
      this.dirty = Math.max(1, this.dirty);
      this.lightOnly = true;
      this.wake();
    }, 1000 / fps - 8);
  }

  update(dt: number, time: number): boolean {
    let busy = this.placePose(false, dt);
    if (this.moveView(dt, smoothDamp)) {
      busy = true;
      this.zoomSettleAt = time + 0.3;
      this.options.onZoom?.(this.zoomTarget / this.rest.z);
    }
    if (this.zoomSettleAt && time > this.zoomSettleAt) {
      this.zoomSettleAt = 0;
      this.onZoomSettled();
    }
    if (this.updateHover(dt)) busy = true;
    if (this.desk.update(dt)) busy = true;
    if (this.updateFlights(dt)) busy = true;
    if (this.swingCover(dt)) busy = true;
    this.layStacks();
    this.syncLeaves();
    if (this.updateMarkers(dt, this.leftCount())) busy = true;
    this.updateLight();
    if (this.nextPage != null && !this.fan) {
      const page = this.nextPage;
      this.nextPage = null;
      this.goToPage(page);
    }
    return busy;
  }

  /** 书摆到阅读的位置；now 直接到位。还在动就返回 true。 */
  placePose(now: boolean, dt = 0): boolean {
    const p = this.readPose(this.pose);
    const r = this.root;
    const k = now ? 1 : 1 - Math.exp(-dt * 10);
    r.position.lerp(p.pos, k);
    r.quaternion.slerp(p.quat, k);
    r.scale.setScalar(lerp(r.scale.x, p.scale, k));
    return r.position.distanceToSquared(p.pos) > 1e-6 || 1 - Math.abs(r.quaternion.dot(p.quat)) > 1e-7;
  }

  moveCamera(): boolean {
    const { camera, cameraBase } = this.app;
    const x = cameraBase.x + this.pan.x;
    const y = cameraBase.y + this.pan.y;
    if (camera.zoom === this.zoom && camera.position.x === x && camera.position.y === y) return false;
    camera.zoom = this.zoom;
    camera.position.set(x, y, cameraBase.z);
    camera.updateProjectionMatrix();
    this.options.onMove?.();
    return true;
  }

  draw() {
    const { renderer, camera, scene } = this.app;
    camera.updateMatrixWorld();
    this.placeLightFrame();
    this.desk.shine();
    this.readLight();
    if (this.sheets.length || this.flew) this.model.fly(renderer, this.sheets);
    this.flew = this.sheets.length > 0;
    const g = this.model.group;
    g.updateWorldMatrix(true, false);
    lightUniforms.eye.value.copy(camera.position).applyMatrix4(_m.copy(g.matrixWorld).invert());
    lightUniforms.toWorld.value.setFromMatrix4(_m.extractRotation(g.matrixWorld));
    // 纸正翻着、桌上又摆着东西：纸要从东西上面过去（leaf-over-desk.ts）。
    const air = this.flying && this.desk.on ? airborne(this) : [];
    if (air.length) drawLeafOverDesk(renderer, scene, camera, air, this.desk);
    else {
      renderer.render(scene, camera);
      this.desk.draw();
    }
    if (!this.lightOnly) this.options.onFrame?.();
  }

  // ------------------------------------------------------------------ 光
  /** 灯挪了位置，照在书上的光要重新算。 */
  readLight() {
    const rig = this.light.read(this.lightFrame);
    if (!rig) return;
    this.model.setRig(rig);
    this.lightStale = true;
    if (this.phase !== "reading") this.shutTable.light();
  }

  updateLight() {
    const book = this.model;
    const air = this.flights.length || this.lifted || this.fan;
    if (this.openness < 1) book.lightPages();
    else if (this.lightStale && !air) {
      this.lightStale = false;
      book.relight();
    }
    if (!book.job) return;
    book.work(air ? 2 : 5);
    this.invalidate();
  }

  placeLightFrame() {
    const { pos, quat, scale } = this.readPose(this.pose, 1);
    const c = this.d.center;
    this.lightFrame.matrix.compose(pos, quat, _v.setScalar(scale)).multiply(_m.makeTranslation(-c.x, -c.y, -c.z));
  }

  // ------------------------------------------------------------------ 大小、底色
  /** 画布的大小变了（CSS 像素）。 */
  fit() {
    const { canvas, renderer, camera, cameraBase } = this.app;
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    this.app.width = w;
    this.app.height = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tanH = Math.tan((FOV * Math.PI) / 360);
    const dist = Math.max((24.3 * 0.8) / (0.64 * 2 * tanH), (w / h < 0.8 ? 27 : 34) / (2 * tanH * camera.aspect));
    cameraBase.set(0, 0, SHELF_Z + dist);
    camera.position.copy(cameraBase);
    camera.updateProjectionMatrix();
    this.flagsUp = this.wantsFlagRoom;
    this.measureView();
    if (!this.zoomed) this.home();
    this.computeTexHeight();
  }

  resize() {
    if (this.disposed) return;
    this.fit();
    this.setDesk();
    this.placePose(true);
    this.prefetchSpread(this.s, 1);
    this.invalidate();
  }

  /** 桌上的东西重新摆一遍（两边让出多少地方由它定，书跟着变小一点）。 */
  setDesk() {
    this.moveCamera();
    this.placePose(true);
    const before = this.app.room.side;
    this.desk.arrange();
    if (this.app.room.side === before) return;
    this.measureView();
    if (!this.zoomed) this.home();
    this.placePose(true);
    this.computeTexHeight();
    this.placeLightFrame();
    this.desk.arrange();
  }

  /** 摊着的书现在在屏幕上的四个角：左上、右上、右下、左下。 */
  outline(): [number, number][] {
    const { app } = this;
    const w = lerp(this.d.closedW / 2, this.span, this.openness);
    const h = this.d.Hc / 2;
    return [[-w, h], [w, h], [w, -h], [-w, -h]].map(([x, y]) => {
      _v.set(this.mid + x, y, 0).applyMatrix4(this.lightFrame.matrix).project(app.camera);
      return [((_v.x + 1) / 2) * app.width, ((1 - _v.y) / 2) * app.height];
    });
  }

  setBackground(css: string) {
    const bg = new THREE.Color(css);
    this.app.renderer.setClearColor(bg, 1);
    const u = this.model.mats.table.uniforms;
    u.paint.value.set(bg.r, bg.g, bg.b);
    const screen = bg.clone().convertLinearToSRGB();
    u.under.value.set(screen.r, screen.g, screen.b);
    this.invalidate();
  }

  // ------------------------------------------------------------------ 纸
  /** 换一种纸：颜色、反光、翻起来的软硬马上变，纤维等贴图下载好；书的厚度下次打开再按新纸算（和 Folio 一样）。 */
  setPaper(type: string) {
    if (this.paperRes.type === type) return;
    this.paperRes = resolvePaper({ type });
    this.applyPaper();
    // 每种纸吃墨不一样：眼前和预备着的几页重印，印好之前先用着旧的。
    this.wanted.clear();
    this.prefetchSpread(this.s, 0);
    for (const leaf of this.leafOf.values()) this.ageLeaf(leaf);
    this.invalidate();
  }

  applyPaper() {
    const r = this.paperRes;
    const { Wp: W, Hp: H, leaves } = this.d;
    const { paper } = this.app.shared;
    void paper.use(r.type);
    applyPaper(paper.u, r, W, H);
    this.past = { seed: 0.37, leaves, W, H, leather: false };
    this.model.hurt = { wear: 0, seed: this.past.seed };
    dressOpenBook(this.model.mats, { cloth: this.coverDesign.cloth, maps: bindingMaps({ material: "cloth" }), paper: r, book: this.past });
    this.ends.forEach((leaf: any) => this.ageLeaf(leaf));
  }

  /** 新书：没有年月留下的痕迹，只有纸本身一点起伏。 */
  ageLeaf(leaf: any) {
    leaf.setPast(null, this.paperRes.cockleK);
  }

  // ------------------------------------------------------------------ 哪一页在哪（folio/leaves.js）
  spreadPages(s = this.s) { return pagesAt(this.d.from, this.d.pages, s); }
  spreadWith(n: number) { return spreadOf(this.d.from, n); }
  sideWith(n: number) { return onRight(this.d.from, n) ? 1 : 0; }
  leafWith(n: number) { return Math.floor((n - this.d.from) / 2); }
  sidesOf(k: number) {
    const { from, pages } = this.d;
    const on = (n: number) => (n >= firstInside(from) && n <= pages ? n : null);
    return [on(2 * k + from), on(2 * k + from + 1)];
  }

  // ------------------------------------------------------------------ 翻到哪
  /** 翻到有这一页的那一面：隔一面是翻一页，远的几页一起翻过去。 */
  goToPage(page: number) {
    if (this.disposed) return;
    const n = clamp(Math.floor(page) || 1, 1, this.d.pages);
    if (this.phase === "shut" || this.phase === "closing") {
      // 合着：先翻到那儿再打开；底下只是跟着报了一次同一面的，不用打开。
      if (clamp(this.spreadWith(n), 0, this.d.leaves) !== this.s) this.openAt(n);
      return;
    }
    if (this.fan || this.phase === "opening") {
      this.nextPage = n;
      return;
    }
    const s = clamp(this.spreadWith(n), 0, this.d.leaves);
    this.goToSpread(s, this.sideWith(n));
    this.report(s);
  }

  goToSpread(s: number, side: number) {
    this.pointEdge(null);
    this.finishFlights(true);
    if (s === this.s) {
      if (this.solo && side !== this.side) this.look(side, 0, true);
      return;
    }
    if (this.options.still) this.land(s);
    else if (Math.abs(s - this.s) === 1) this.turnOne(Math.sign(s - this.s));
    else this.jump(s);
    side = this.sideOf(s, side);
    if (this.riding && side === this.side) return;
    this.riding = null;
    this.side = side;
    this.setRest();
    this.cameFrom = null;
    if (this.zoomed) this.arrive(1, side, s);
    else this.home();
  }

  /** 不带动画地换到那一面。 */
  land(s: number) {
    this.s = clamp(s, 0, this.turns);
    this.onSpreadChanged();
    this.lightStale = true;
    this.home();
  }

  /** 按键、按钮翻一页。 */
  turn(dir: 1 | -1) {
    if (this.phase !== "reading") {
      this.unshut();
      return;
    }
    // 第一面再往前翻，就是把书合上。
    if (dir < 0 && this.ahead === 0 && !this.across(dir)) {
      this.shut();
      return;
    }
    if (this.options.still && !this.across(dir)) this.land(this.s + dir);
    else this.step(dir);
    this.report(this.ahead);
  }

  // ------------------------------------------------------------------ 合上、翻开
  /** 合上：封面盖过来，书挪到正中。手里正翻着的先落下。 */
  shut() {
    if (this.disposed || this.phase === "shut" || this.phase === "closing") return;
    this.lifted = null;
    this.hover.target = this.hover.amount = 0;
    this.settle();
    this.pointers.clear();
    this.pointEdge(null);
    if (!this.coverArt) void this.dressCover();
    this.zoomBack = this.single ? this.zoomTarget : 1;
    this.swing("closing");
    this.shutTable.light();
    this.options.onShut?.(true);
  }

  /** 正翻着的都落下，手里的放开。 */
  private settle() {
    for (const flight of this.flights) if (flight.mode === "drag") flight.goal = flight.t > 0.5 ? 1 : 0;
    this.finishFlights(true);
    if (this.fan) {
      this.fan.jump.stop();
      this.s = this.fan.s1;
      this.fan = null;
      this.onSpreadChanged();
    }
    this.riding = this.gesture = this.nextPage = null;
  }

  unshut() {
    if (this.disposed || (this.phase !== "shut" && this.phase !== "closing")) return;
    this.swing("opening");
    this.options.onShut?.(false);
  }

  /** 去这一页；书合着就在那儿翻开。 */
  openAt(page: number) {
    if (this.phase === "reading" || this.phase === "opening") {
      this.goToPage(page);
      return;
    }
    const n = clamp(Math.floor(page) || 1, 1, this.d.pages);
    this.s = clamp(this.spreadWith(n), 0, this.d.leaves);
    this.side = this.sideWith(n);
    this.onSpreadChanged();
    this.unshut();
  }

  // ------------------------------------------------------------------ 封面：布上压一圈花边，书名和花饰烫金
  setTitle(title: string) {
    if (this.title === title) return;
    this.title = title;
    if (this.coverArt) void this.dressCover();
  }

  /** 第一次合上才画。字体没下载完先用系统的字，来了再换。 */
  async dressCover() {
    const draw = () => {
      if (this.disposed) return;
      const { d, title } = this;
      this.coverArt?.dispose();
      this.coverArt = coverArt(title, this.coverDesign, d.Wc, d.Hc, this.app.maxAniso);
      setBindingArt(this.coverSkin, this.coverArt);
      this.invalidate();
    };
    draw();
    await folioFonts();
    draw();
  }

  private swing(phase: "closing" | "opening") {
    this.phase = phase;
    this.cover = { t: 0, from: this.openness };
    this.home();
    this.options.onMove?.();
  }

  /** 封面在动：合上去、翻开来。书一边合一边挪到正中（摊开的桌面淡出以后才挪，不然桌上的光跟着跑）。 */
  swingCover(dt: number): boolean {
    if (this.phase !== "closing" && this.phase !== "opening") return false;
    const { cover } = this;
    const closing = this.phase === "closing";
    const goal = closing ? 0 : 1;
    // 半路改主意的，剩多少走多少。
    const time = (closing ? COVER.shut : COVER.open) * Math.max(0.25, Math.abs(goal - cover.from));
    cover.t = this.options.still ? 1 : Math.min(1, cover.t + dt / time);
    // 单页时封面折在书后面，前半程看不见，走快一点。
    const way = this.single && closing ? 1 - (1 - cover.t) ** 2 : easeInOutSine(cover.t);
    this.openness = cover.t >= 1 ? goal : lerp(cover.from, goal, way);
    this.placeBook();
    this.shutTable.show(1 - smoothstep(0.6, 1, this.openness));
    if (cover.t >= 1) {
      this.phase = closing ? "shut" : "reading";
      if (!closing) {
        this.lightStale = true;
        this.side = this.sideOf(this.s, this.side);
        this.home();
        // 合上之前放大着看的，翻开还是那么大。
        if (this.single && this.zoomBack > 1.05) {
          this.zoomTarget = this.zoomBack;
          this.arrive(1);
        }
        this.report();
      }
      this.options.onMove?.();
    }
    return true;
  }

  /** 画布上的这一点压着合上的书。 */
  onCover(x: number, y: number): boolean {
    if (this.phase === "reading") return false;
    const { d, model } = this;
    this.raycaster.setFromCamera(this.ndc(x, y), this.app.camera);
    const ray = this.raycaster.ray.clone().applyMatrix4(_m.copy(model.group.matrixWorld).invert());
    const at = ray.origin.addScaledVector(ray.direction, (d.tp + d.bt - ray.origin.z) / ray.direction.z);
    return Math.abs(at.x - d.center.x) < d.closedW / 2 && Math.abs(at.y) < d.Hc / 2;
  }

  /** 合着的书摆在正中：一次看一页的窄屏上放大一些。 */
  setRest() {
    if (this.phase === "reading") return (View as any).prototype.setRest.call(this);
    const z = this.alone ? this.alone * 0.8 : 1;
    const { top, bottom } = this.app.room;
    this.rest = { z, x: 0, y: this.alone ? this.pageAt(1, z).y + ((top - bottom) / 2) * this.worldPerPx(z) : 0 };
    return this.rest;
  }

  // ------------------------------------------------------------------ 书签：夹在书里，从书顶露出一截（folio/flags.js）
  /** 夹着书签的页。 */
  setFlags(pages: readonly number[]) {
    const fresh = this.flagsSet;
    this.flagsSet = true;
    this.flags = pages.filter((page) => page >= 1 && page <= this.d.pages).map((page) => flagOf(page, this.leafWith(page), Boolean(this.sideWith(page))));
    const keep = new Set(this.flags.map((flag: any) => flag.key));
    for (const [key, mesh] of this.flagMeshes) {
      if (keep.has(key)) continue;
      mesh.removeFromParent();
      this.flagMeshes.delete(key);
    }
    for (const flag of this.flags) {
      if (this.flagMeshes.has(flag.key)) continue;
      const mesh = makeFlagMesh(flag);
      mesh.visible = false;
      if (fresh && !this.options.still) mesh.userData.lift = FLAG_DROP;
      this.flagMeshes.set(flag.key, mesh);
    }
    if (this.flagsUp !== this.wantsFlagRoom) this.resize();
    this.invalidate();
  }

  /** 一次看一页时页顶正对着顶栏，要给书签让出地方；摊开两页时顶栏两边本来就空着。 */
  get wantsFlagRoom(): boolean {
    return this.flags.length > 0 && (this.single || this.app.height > 1.05 * this.app.width);
  }

  /** 指着书侧面的书页：记下是哪一张，返回指着没有。at 是 null 就是不指了。 */
  pointEdge(at: [number, number] | null, least = 5, slack = 0): boolean {
    const edge = at && pageEdgeAt(this, at[0], at[1], least, slack);
    if (edge || this.edge) this.invalidate();
    this.edge = edge;
    return Boolean(edge);
  }

  /** 鼠标指着的那条抬起来一点。 */
  raiseFlag(key: string | null) {
    if (this.flagUp === key) return;
    this.flagUp = key;
    this.invalidate();
  }

  report(s = this.s) {
    const { left, right } = this.spreadPages(s);
    const page = this.solo || this.single ? this.pageHere(s) : pageOf(this.d.from, this.d.pages, s);
    const to = this.solo || this.single ? page : right ?? left ?? page;
    if (this.reported === `${page}-${to}`) return;
    this.reported = `${page}-${to}`;
    this.options.onPage?.(page, to);
    this.options.onMove?.();
  }

  /** 从头报一次翻到哪（刚接上时）。 */
  reportAgain() {
    this.reported = null;
    this.report();
    this.options.onZoom?.(this.zoomTarget / this.rest.z);
  }

  onSpreadChanged() {
    this.side = this.sideOf(this.s, this.side);
    this.prefetchSpread(this.s, 1);
    this.evictPages();
    this.report();
  }

  updateBar() { this.report(); }
  saveSpread() {}
  noteTurn() {}
  dropPicked() {}
  pickFlag() { return null; }
  armHold() {}

  // ------------------------------------------------------------------ 缩放（HUD 的 −、+、百分比）
  zoomBy(dir: 1 | -1) { if (this.phase === "reading") this.setZoom(this.zoomStep(dir > 0 ? 1.2 : 1 / 1.2)); }
  zoomReset() { this.both = false; this.home(); }

  /** 按住中键拖书（pdf/middle-drag.ts）：先停在眼前这儿，返回这时的位置。 */
  takeHold(): [number, number] {
    this.holdView();
    return [this.pan.x, this.pan.y];
  }
  /** 从 from 起跟着手走了 dx、dy 像素：不带缓动，贴着鼠标。 */
  carry([x, y]: [number, number], dx: number, dy: number) {
    const cm = this.worldPerPx(this.zoomTarget);
    this.panTarget.set(x - dx * cm, y + dy * cm);
    this.clampPan();
    this.pan.copy(this.panTarget);
    this.panVX.v = this.panVY.v = 0;
    this.seen();
    this.invalidate();
  }

  onZoomSettled() {
    const near = this.zoom / (this.alone || 1);
    const want = Math.round(clamp(this.texH * Math.max(1, near * 0.95), 0, this.texMax));
    if (want <= this.texH * 1.1) return;
    const { left, right } = this.spreadPages();
    for (const n of [left, right]) if (n) this.requestPage(n, 0, want);
  }

  // ------------------------------------------------------------------ 书页的图：从 pdf.js 画，一次一页，眼前的先画
  computeTexHeight() {
    const { app } = this;
    const max = Math.min(app.renderer.capabilities.maxTextureSize, app.isTouch ? 3072 : TEX_MAX);
    const fit = this.readFit();
    const onScreen = ((this.d.Hp * fit.scale) / (2 * Math.tan((FOV * Math.PI) / 360) * fit.dist)) * app.height * app.renderer.getPixelRatio();
    this.texH = Math.round(clamp(this.alone ? Math.max(onScreen * FINER, onScreen * this.alone * 1.25) : onScreen * FINER, 1600, max));
    this.texMax = max;
  }

  assignLeafTextures(leaf: any) {
    const [front, back] = this.sidesOf(leaf.k);
    const pic = (n: number | null) => (n ? this.pages.get(n)?.tex || this.waiting(n) : this.blankPaper);
    const marks = (n: number | null) => (n ? this.layers.get(n)?.tex ?? null : null);
    leaf.setPages(pic(front), pic(back), marks(front), marks(back));
    const lids = (n: number | null) => (n ? this.layers.get(n)?.lids ?? [] : []);
    leaf.setLids(lids(front), lids(back));
    const ground = (n: number | null) => (n && this.pages.get(n)?.ground) || WHITE;
    leaf.setGrounds(ground(front), ground(back));
    this.ageLeaf(leaf);
  }

  waiting(n: number) {
    this.requestPage(n, 3);
    return this.placeholder;
  }

  prefetchSpread(s: number, priority = 1) {
    if (this.single) {
      for (const n of [...this.wanted.keys()]) if (n < s - 2 || n > s + 5) this.wanted.delete(n);
      [[1, 0], [2, 2], [0, 3], [3, 3]].forEach(([n, later]) => this.requestPage(s + n, priority + later));
      return;
    }
    const l = 2 * s + this.d.from - 1;
    for (const n of [...this.wanted.keys()]) if (n < l - 4 || n > l + 5) this.wanted.delete(n);
    this.requestPage(l + 1, priority);
    this.requestPage(l, priority);
    this.requestPage(l + 3, priority + 2);
    this.requestPage(l + 2, priority + 2);
    this.requestPage(l - 1, priority + 3);
    this.requestPage(l - 2, priority + 3);
  }

  requestPage(n: number, priority: number, height = this.texH) {
    if (n < 1 || n > this.d.pages) return;
    const have = this.pages.get(n);
    if (have && have.h >= height * 0.92 && have.press === this.paperRes.press.key) return;
    const asked = this.wanted.get(n);
    this.wanted.set(n, { priority: Math.min(priority, asked?.priority ?? 9), height: Math.max(height, asked?.height ?? 0) });
    void this.pump();
  }

  async pump() {
    if (this.painting) return;
    this.painting = true;
    while (!this.disposed && this.wanted.size) {
      const [n, job] = [...this.wanted.entries()].sort((a, b) => a[1].priority - b[1].priority)[0];
      this.wanted.delete(n);
      try {
        const { press } = this.paperRes;
        const canvas = await this.paintPage(n, job.height, press);
        if (this.disposed) break;
        this.showPage(n, canvas, job.height, press.key);
        // 画着的时候换了纸：按新的再印一遍。
        if (press !== this.paperRes.press) this.requestPage(n, job.priority, job.height);
      } catch (error) {
        if (!this.disposed) console.warn(`[reader] 书本：第 ${n} 页没画出来`, error);
      }
    }
    this.painting = false;
  }

  /** 一页画成整张纸那么大，字像油墨印上去的；大小和书不一样的页（折页、横页）按比例放进纸里居中。 */
  async paintPage(n: number, height: number, press: { spread: number; uneven: number }): Promise<HTMLCanvasElement> {
    const width = Math.round((height * this.d.Wp) / this.d.Hp);
    const page = await this.options.pdf.getPage(n);
    const size = page.getViewport({ scale: 1 });
    const scale = Math.min(width / size.width, height / size.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("没有画布");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    const w = (size.width * scale) / width;
    const h = (size.height * scale) / height;
    this.boxes.set(n, { x: (1 - w) / 2, y: (1 - h) / 2, w, h });
    const viewport = page.getViewport({ scale, offsetX: (width - size.width * scale) / 2, offsetY: (height - size.height * scale) / 2 });
    await printing(this.options.pdf, context, { ...press, perCm: height / this.d.Hp }, n, () => page.render({ canvasContext: context, viewport }).promise);
    return canvas;
  }

  showPage(n: number, canvas: HTMLCanvasElement, height: number, press: string) {
    const ground = groundOf(canvas);
    const tex = canvasTexture(canvas, { aniso: this.app.maxAniso });
    // 传到显卡以后画布就用不着了，马上放掉它的内存。
    tex.onUpdate = () => {
      canvas.width = canvas.height = 1;
      tex.onUpdate = null;
    };
    this.pages.get(n)?.tex?.dispose();
    this.pages.set(n, { tex, h: height, ground, press });
    this.refreshMarks(n);
    const leaf = this.leafOf.get(this.leafWith(n));
    if (leaf) this.assignLeafTextures(leaf);
    this.evictPages();
    this.invalidate();
  }

  /** 只留眼前和前后各两面的图。 */
  evictPages() {
    const l = this.single ? this.s + 1 : 2 * this.s + this.d.from - 1;
    for (const [n, image] of this.pages as Map<number, PageImage>) {
      if ((n >= l - 4 && n <= l + 5) || this.leafOf.has(this.leafWith(n))) continue;
      image.tex?.dispose();
      this.pages.delete(n);
      this.dropMarks(n);
    }
  }

  // ------------------------------------------------------------------ 画在纸上的：高亮、笔迹、选区（book-paint.ts）
  /** 每一页要画什么；换了就把眼前和预备着的几页对一遍，变了的才重画。 */
  setMarks(marksOf: (page: number) => BookMarks | null, color: (name: string) => string) {
    this.marksOf = marksOf;
    this.inkColor = color;
    for (const n of this.pages.keys()) this.refreshMarks(n);
  }

  refreshMarks(n: number) {
    const box = this.boxes.get(n);
    if (this.disposed || !box || !this.marksOf) return;
    const marks: BookMarks | null = this.marksOf(n);
    let layer: MarksLayer | undefined = this.layers.get(n);
    if (!marks) {
      if (layer) this.dropMarks(n);
      return;
    }
    if (layer?.key === marks.key) return;
    const fresh = !layer;
    if (!layer) {
      const canvas = document.createElement("canvas");
      canvas.width = MARKS_WIDTH;
      canvas.height = Math.round((MARKS_WIDTH * this.d.Hp) / this.d.Wp);
      layer = { canvas, tex: canvasTexture(canvas, { aniso: this.app.maxAniso }), key: "", lids: [] };
      this.layers.set(n, layer);
    }
    const context = layer.canvas.getContext("2d");
    if (!context) return;
    paintMarks(context, box, marks, this.inkColor);
    layer.key = marks.key;
    layer.tex.needsUpdate = true;
    // 便签盖住字的那几块：页的比例换成整张纸的。拖着的那张先算（多了只盖得住前面几张）。
    const covered = layer.lids.length > 0;
    // 全掀开的只剩一条细边，压着的字照样透出来。
    layer.lids = (marks.notes ?? []).filter(({ up = 0 }) => up < 1).reverse().map(({ box: at }) => [box.x + at.x * box.w, box.y + at.y * box.h, box.x + (at.x + at.w) * box.w, box.y + (at.y + at.h) * box.h]);
    if (fresh || covered || layer.lids.length) this.reassign(n);
    this.invalidate();
  }

  dropMarks(n: number) {
    const layer: MarksLayer | undefined = this.layers.get(n);
    if (!layer) return;
    this.layers.delete(n);
    this.reassign(n);
    layer.tex.dispose();
    layer.canvas.width = layer.canvas.height = 1;
    this.invalidate();
  }

  reassign(n: number) {
    const leaf = this.leafOf.get(this.leafWith(n));
    if (leaf) this.assignLeafTextures(leaf);
  }

  // ------------------------------------------------------------------ 屏幕上的一点 ↔ 书页上的一处（页宽高的比例）
  /** 画布上的一点压着哪一页的哪里；on 给了就一直算在那一页上（拖出页外也算）。书页正翻着、没压着页是 null。 */
  spotAt(x: number, y: number, on: number | null = null): { page: number; x: number; y: number } | null {
    if (this.phase !== "reading") return null;
    const hit = this.hitPage(x, y);
    const page = on ?? hit?.page;
    const box = page && this.boxes.get(page);
    if (!box) return null;
    const at = hit?.page === page ? [hit.u, hit.v] : this.spotOn(page, x, y);
    return at && { page, x: (at[0] - box.x) / box.w, y: (at[1] - box.y) / box.h };
  }

  /** 书页上的一处现在画在画布的哪一点；那一页没躺在眼前是 null。 */
  pointOf(page: number, x: number, y: number): [number, number] | null {
    const box = this.boxes.get(page);
    return box && this.phase === "reading" ? this.pagePx(page, box.x + x * box.w, box.y + y * box.h) : null;
  }

  /** 这一页的高 ÷ 宽；还没画过的页不知道。 */
  aspectOf(page: number): number | null {
    const box = this.boxes.get(page);
    return box ? (box.h * this.d.Hp) / (box.w * this.d.Wp) : null;
  }

  /** 这一页摊开时在右手边。 */
  onRightHand(page: number): boolean {
    return Boolean(this.sideWith(page));
  }

  /** 有一页正翻着。 */
  get flying(): boolean {
    return Boolean(this.flights.length || this.fan);
  }

  /** 正翻着，或者鼠标在页边、页角翘着。 */
  get inTheAir(): boolean {
    return this.flying || Boolean(this.lifted);
  }

  // ------------------------------------------------------------------ 收起来
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.active = false;
    clearTimeout(this._saveT);
    clearTimeout(this.lightTimer);
    clearTimeout(this.wheelReset);
    this.wanted.clear();
    for (const image of this.pages.values()) image.tex?.dispose();
    this.pages.clear();
    for (const layer of this.layers.values()) layer.tex.dispose();
    this.layers.clear();
    this.placeholder.dispose();
    this.blankPaper.dispose();
    this.coverArt?.dispose();
    this.desk.dispose();
    this.shutTable.dispose();
    this.app.scene.traverse((o: any) => o.geometry?.dispose());
    this.app.renderer.dispose();
    this.app.renderer.forceContextLoss();
  }
}

for (const part of [ReaderFit, View, Turning, Gestures, Spots, Flags]) {
  const props = Object.getOwnPropertyDescriptors((part as any).prototype) as PropertyDescriptorMap;
  delete props.constructor;
  // 这边自己写了的（跳页、收尾……）用自己的。
  for (const name of Object.keys(props)) if (Object.prototype.hasOwnProperty.call(BookStage.prototype, name)) delete props[name];
  Object.defineProperties(BookStage.prototype, props);
}
installOnePage(BookStage.prototype);
