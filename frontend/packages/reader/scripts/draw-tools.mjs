// 把书桌上的那套笔和橡皮（src/book/desk-things.ts）画成小图 src/book/assets/tools.webp：上下滚动页面的画笔菜单、鼠标、
// 手机上书本的底栏用它，不用为几个小图下载三维那一块。改了模型就重画：node packages/reader/scripts/draw-tools.mjs（要本机的 Chrome）。
//
// 排法（tool-pictures.ts 照着取）：四格一行，钢笔、铅笔、荧光笔、橡皮；第 1、2 行立着（笔尖朝上），第 3、4 行拿在手里（笔尖在左下）。
// 每两行里上面一行是笔身全黑时的样子，下面一行是笔身换成白的多出来的光（线性）：什么颜色都能由这两张算出来。
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { writeFileSync } from "node:fs";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const require = createRequire(at("../../../web/package.json"));
const { build } = require("esbuild");
const { chromium } = require("playwright");

const page = `
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { makeEraser, makePen, ERASER } from ${JSON.stringify(at("../src/book/desk-things.ts"))};

const CELL = 192;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setSize(CELL * 2, CELL * 2, false);
renderer.setClearColor(0, 0);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;
const key = new THREE.DirectionalLight("#fffaf2", 1.9);
key.position.set(-9, 5, 8);
scene.add(key, new THREE.HemisphereLight("#ffffff", "#cfc8bd", 0.75));
const HELD = new THREE.Vector3(0.62, 0.62, 0.48).normalize();
const UP = new THREE.Vector3(0, 1, 0);

function pose(thing, axis) {
  const z = axis.clone().normalize();
  const face = new THREE.Vector3(0, 0, 1);
  const y = face.addScaledVector(z, -face.dot(z)).normalize();
  thing.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z));
}
function make(kind, tint) {
  if (kind !== "eraser") return makePen(kind, tint);
  // 橡皮平躺着做的，竖起来：白的一头当笔尖
  const eraser = makeEraser();
  const out = new THREE.Group();
  eraser.rotation.set(0, -Math.PI / 2, 0);
  eraser.position.set(ERASER.high / 2, 0, ERASER.long / 2);
  const turned = new THREE.Group();
  turned.add(eraser);
  turned.rotation.z = Math.PI / 2;
  out.add(turned);
  return out;
}
function shot(kind, view, tint) {
  const thing = make(kind, tint);
  // 小图里金属没有多少东西可反光，自己带一点亮，笔尖才看得出是金的。
  thing.traverse((part) => {
    if (part.material?.metalness !== 1) return;
    part.material.emissive.copy(part.material.color);
    part.material.emissiveIntensity = 0.5;
  });
  let camera;
  if (view === "stand") {
    pose(thing, UP.clone().negate().add(new THREE.Vector3(0, 0, -0.12)));
    camera = new THREE.OrthographicCamera(-3, 3, 0.25, -5.75, 0.1, 60);
  } else {
    pose(thing, HELD);
    if (kind === "eraser") thing.position.copy(HELD).multiplyScalar(1.1);
    camera = new THREE.OrthographicCamera(-0.6, 11.4, 11.4, -0.6, 0.1, 60);
  }
  camera.position.z = 30;
  scene.add(thing);
  renderer.render(scene, camera);
  scene.remove(thing);
  const small = document.createElement("canvas");
  small.width = small.height = CELL;
  const context = small.getContext("2d");
  context.imageSmoothingQuality = "high";
  context.drawImage(renderer.domElement, 0, 0, CELL, CELL);
  return context.getImageData(0, 0, CELL, CELL);
}
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const enc = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
const sheet = document.createElement("canvas");
sheet.width = CELL * 4;
sheet.height = CELL * 4;
const context = sheet.getContext("2d");
["pen", "pencil", "highlighter", "eraser"].forEach((kind, column) => ["stand", "held"].forEach((view, row) => {
  const black = shot(kind, view, "#000000");
  context.putImageData(black, column * CELL, row * 2 * CELL);
  if (kind !== "pen") return;
  const white = shot(kind, view, "#ffffff");
  for (let i = 0; i < white.data.length; i += 4) {
    const more = enc(Math.max(0, lin(white.data[i + 1]) - lin(black.data[i + 1])));
    white.data[i] = white.data[i + 1] = white.data[i + 2] = more;
    white.data[i + 3] = 255;
  }
  context.putImageData(white, column * CELL, (row * 2 + 1) * CELL);
}));
window.sheet = sheet.toDataURL("image/webp", 0.92);
`;

const { outputFiles } = await build({
  stdin: { contents: page, resolveDir: at("../"), loader: "ts" }, bundle: true, format: "iife", write: false, logLevel: "error",
});
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
try {
  const tab = await browser.newPage();
  await tab.setContent("<!doctype html>");
  await tab.addScriptTag({ content: outputFiles[0].text });
  const url = await tab.evaluate(() => window.sheet);
  writeFileSync(at("../src/book/assets/tools.webp"), Buffer.from(url.split(",")[1], "base64"));
} finally {
  await browser.close();
}
