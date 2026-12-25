/** 书本的封面和油墨字（2026-12-25 用户：「手写部分不做，做封面」「我记得原始的项目里面还有字体的效果什么的啊」）。 */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";

import { isPlainTitle, piecesOf, titleParts } from "../../../packages/reader/src/book/cover-title.ts";
import { printing } from "../../../packages/reader/src/book/folio/press.js";

const read = (path) => readFileSync(new URL(`../../../packages/reader/${path}`, import.meta.url), "utf8");

test("书名先收拾成能印的字：公式读成字、文件名里的下划线和下载站的话去掉", () => {
  assert.deepEqual(titleParts("Janus $ \\mathrm{T i}_{2} \\mathrm{O B r I} $ monolayer"), ["Janus Ti₂OBrI monolayer", ""]);
  assert.deepEqual(titleParts("supercapacitors $ ^{ \\dagger} $"), ["supercapacitors", ""]);
  assert.deepEqual(titleParts("quantum_chemistry_notes"), ["quantum chemistry notes", ""]);
  assert.deepEqual(titleParts("Quantum Chemistry ( PDFDrive )"), ["Quantum Chemistry", ""]);
  assert.deepEqual(titleParts("Fundamentals of microelectronics -- Behzad Razavi -- 2021"), ["Fundamentals of microelectronics", ""]);
  assert.deepEqual(titleParts(""), ["", ""]);
});

test("冒号、破折号、末尾括号后面的是副题；句子中间的括号不拆", () => {
  assert.deepEqual(titleParts("EventGait: Towards Robust Gait Recognition"), ["EventGait", "Towards Robust Gait Recognition"]);
  assert.deepEqual(titleParts("量子化学：从入门到放弃"), ["量子化学", "从入门到放弃"]);
  assert.deepEqual(titleParts("高等代数（第三版）"), ["高等代数", "第三版"]);
  assert.deepEqual(titleParts("Atom Transfer (MHAT) and Electron Transfer"), ["Atom Transfer (MHAT) and Electron Transfer", ""]);
});

test("会变了意思的不印成全大写", () => {
  for (const title of ["The Hydrogen Atom", "MODERN QUANTUM CHEMISTRY", "Theorems of Molecular Quantum Mechanics"]) assert.ok(isPlainTitle(title), title);
  for (const title of ["Transmetalation during Co-Ni Catalysis", "Effect of pH", "Janus Ti₂OBrI", "Transfer (MHAT) and more", "量子化学", ""]) assert.ok(!isPlainTitle(title), title);
});

test("断行：西文按词，中文不拆词、标点不落在行首", () => {
  assert.deepEqual(piecesOf("Spin-State Crossover").map((p) => p.text), ["Spin-State", "Crossover"]);
  const pieces = piecesOf("图神经网络，《量子》与 GNN 的研究");
  assert.equal(pieces.map((p, i) => (i && p.space ? " " : "") + p.text).join(""), "图神经网络，《量子》与 GNN 的研究");
  for (const { text } of pieces) assert.doesNotMatch(text, /^[，》。]|《$/u);
  assert.ok(pieces.length > 4);
});

test("油墨字：深色的字多描一圈边，浅色的、半透明的照原样；画完还回原来的画法", async () => {
  const calls = [];
  const context = {
    globalAlpha: 1, fillStyle: "#000000", getTransform: () => ({ a: 2, b: 0, c: 0, d: 2 }),
    strokeText: (...args) => calls.push(["stroke", ...args]),
  };
  Object.setPrototypeOf(context, { fillText: (...args) => calls.push(["fill", ...args]) });
  const count = await printing({}, context, { spread: 0.0008, uneven: 0.35, perCm: 80 }, 3, async () => {
    context.fillText("a", 10, 20);
    context.fillStyle = "#ffffff";
    context.fillText("b", 10, 20);
  });
  assert.equal(count, 1);
  assert.deepEqual(calls.map(([kind, text]) => kind + text), ["filla", "strokea", "fillb"]);
  assert.ok(Math.abs(calls[0][2] - 10) < 0.1 && Math.abs(calls[0][3] - 20) < 0.2);
  assert.ok(!Object.hasOwn(context, "fillText"));
});

test("封面字体合上书才下载，许可放在旁边；换纸按新纸重印", () => {
  const fonts = read("src/book/folio/fonts.js");
  assert.doesNotMatch(fonts, /^import .*woff2/m);
  assert.match(fonts, /import\('\.\/assets\/fonts\/folio-serif\.woff2'\)/);
  assert.ok(existsSync(new URL("../../../packages/reader/src/book/folio/assets/fonts/LICENSE-FolioSerif.txt", import.meta.url)));
  assert.match(read("src/book/book-stage.ts"), /have\.press === this\.paperRes\.press\.key\) return;/);
});

test("光：记的是没见过的名字就当平常、台灯；窗的图和灯的照片用到才下载", async () => {
  const { normalizeRoomLamp, normalizeRoomWindow } = await import("../../../packages/reader/src/shared/state/reader-book-light.ts");
  assert.deepEqual([normalizeRoomWindow("sun"), normalizeRoomWindow("moon"), normalizeRoomLamp("candle"), normalizeRoomLamp(null)], ["sun", "day", "candle", "desk"]);
  const assets = read("src/book/folio/assets.js");
  for (const name of ["sun", "rain", "candle-table", "oil-table"]) {
    assert.ok(assets.includes(`() => import('./assets/${name}.webp')`), name);
    assert.ok(existsSync(new URL(`../../../packages/reader/src/book/folio/assets/${name}.webp`, import.meta.url)), name);
  }
});

// 画封面的笔法和布纹在同一处，会引到图片；测试里图片给个空的地址就行。
registerHooks({ load: (url, context, next) => (/\.(webp|woff2)$/.test(url) ? { format: "module", source: "export default '';", shortCircuit: true } : next(url, context)) });
const { COVERS, coverOf } = await import("../../../packages/reader/src/book/covers/index.ts");
globalThis.Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }); } };
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
/** 只记下画了什么的画布：数字都要是真的数，存几次就要还几次。 */
const recorder = () => {
  const calls = [];
  let depth = 0;
  const x = new Proxy({}, {
    get: (own, name) => {
      if (name in own) return own[name];
      if (name === "canvas") return { width: 1024, height: 1450 };
      return (...args) => {
        if (name === "save") depth += 1;
        if (name === "restore") depth -= 1;
        for (const value of args) if (typeof value === "number") assert.ok(Number.isFinite(value), String(name));
        calls.push([name, ...args.filter((value) => typeof value !== "object")]);
        if (name === "getTransform") return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
        if (name === "measureText") return { width: 1, actualBoundingBoxAscent: 1, actualBoundingBoxDescent: 0 };
        if (/Gradient|Pattern/.test(String(name))) return { addColorStop() {}, setTransform() {} };
        return undefined;
      };
    },
  });
  return { x, calls, depth: () => depth };
};

test("一百张封面：名字不重复，布是深色、金是金属的颜色", () => {
  assert.equal(COVERS.length, 100);
  assert.equal(new Set(COVERS.map((c) => c.key)).size, 100);
  assert.equal(new Set(COVERS.map((c) => c.name)).size, 100);
  for (const { key, cloth, foil = "#d9ab5f", label } of COVERS) {
    for (const color of [cloth, foil, label ?? cloth]) assert.match(color, /^#[0-9a-f]{6}$/i, key);
    const [r, g, b] = linear(cloth);
    assert.ok(0.2126 * r + 0.7152 * g + 0.0722 * b < 0.2, `${key} 的布太亮`);
    const metal = linear(foil);
    assert.ok(metal[0] > 0.32 && metal[0] > 1.2 * metal[1] && metal[1] > 1.5 * metal[2], `${key} 的金照不出金属的样子`);
  }
});

test("一百张封面：窄的宽的书都画得下，书名的框在封面里，同一张每次画得一样", () => {
  for (const cover of COVERS) for (const [W, H] of [[15.5, 22], [21, 28], [12, 21], [28, 20]]) {
    const k = Math.min(W / 15.5, H / 22);
    const at = cover.title({ W, H, k });
    const where = `${cover.key} ${W}×${H}`;
    assert.ok(at.x >= 0 && at.y >= 0 && at.x + at.w <= W + 1e-6 && at.y + at.h <= H + 1e-6, `${where} 书名出界`);
    assert.ok(at.w > 1.2 * k && at.h > 1.2 * k, `${where} 书名的框太小`);
    const drawn = [0, 1].map(() => {
      const { x, calls, depth } = recorder();
      const coat = (name) => () => { calls.push([name]); };
      cover.draw({ x, W, H, k, foil: coat("foil"), blind: coat("blind"), label: coat("label"), clear: (draw) => { x.save(); draw(); x.restore(); } });
      assert.equal(depth(), 0, `${where} save/restore 没配对`);
      return calls;
    });
    assert.ok(drawn[0].length > 3, where);
    assert.deepEqual(drawn[0], drawn[1], where);
  }
});

test("封面按书的编号挑：同一本每次一样，一千本书差不多把一百张都用上", () => {
  assert.equal(coverOf("doc-1").key, coverOf("doc-1").key);
  assert.ok(new Set(Array.from({ length: 1000 }, (_, i) => coverOf(`doc-${i}`).key)).size > 95);
});

test("书的外壳不拿 folio 里方法的名字存东西（2026-12-25：封面存成 this.look，手机上在左右两页之间翻就报错）", () => {
  const shell = read("src/book/book-stage.ts");
  const mixed = /for \(const part of \[([^\]]+)\]\)/.exec(shell)[1].split(", ");
  const parts = mixed.map((name) => read(`src/book/${new RegExp(`\\b${name}\\b[^;]*from "\\./(folio/[\\w-]+\\.js)"`).exec(shell)[1]}`));
  const methods = new Set(parts.flatMap((text) => [...text.matchAll(/^ {2}(?:async )?(\w+)\([^)]*\) \{/gm)].map(([, name]) => name)));
  assert.ok(methods.has("look") && methods.size > 20, `只认出 ${methods.size} 个方法`);
  const stored = [...shell.matchAll(/this\.(\w+) = /g)].map(([, name]) => name);
  assert.deepEqual([...new Set(stored)].filter((name) => methods.has(name)), []);
});
