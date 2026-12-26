/** 翻着的纸从台灯、便签上面过去（2026-12-26 用户：「把翻页时盖不住台灯和便签的毛病修了」）：谁在空中、按什么先后画、画完都放回原样。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { airborne, drawLeafOverDesk } from "../../../packages/reader/src/book/leaf-over-desk.ts";

const read = (path) => readFileSync(new URL(`../../../packages/reader/${path}`, import.meta.url), "utf8");
const mesh = (name, visible = true) => ({ name, visible, material: { name, colorWrite: true }, layer: 0, layers: { set(n) { this.of.layer = n; } } });
const made = (...args) => { const m = mesh(...args); m.layers.of = m; return m; };

test("在空中的：翻着的几张、一叠的边、夹在它们上面的书签；躺着的、已经淡没了的不算", () => {
  const [turning, resting, gone, edges, mine, other] = [made("翻着"), made("躺着"), made("淡没了", false), made("边"), made("它的书签"), made("别的书签")];
  const stage = {
    leafOf: new Map([[4, { k: 4, resting: false, mesh: turning }], [5, { k: 5, resting: true, mesh: resting }], [3, { k: 3, resting: false, mesh: gone }]]),
    flags: [{ key: "a", k: 4 }, { key: "b", k: 5 }],
    flagMeshes: new Map([["a", mine], ["b", other]]),
    fan: null,
  };
  assert.deepEqual(airborne(stage), [turning, mine]);
  assert.deepEqual(airborne({ ...stage, fan: { jump: { edges: { mesh: edges } } } }), [turning, edges, mine]);
});

test("先画书，纸只记下露在哪；桌上的东西画完纸才上色，只画在记下的地方；画完放回原样", () => {
  const leaf = made("纸");
  const camera = { layer: 0, layers: { set(n) { camera.layer = n; } } };
  const steps = [];
  const renderer = {
    autoClear: true,
    clearDepth: () => steps.push("清深度"),
    render: () => {
      const { colorWrite, stencilWrite, stencilFunc } = leaf.material;
      steps.push(camera.layer === leaf.layer ? `纸 上色${colorWrite ? 1 : 0} 模板${stencilWrite ? stencilFunc : "无"} 清屏${renderer.autoClear ? 1 : 0}` : `书 清屏${renderer.autoClear ? 1 : 0}`);
    },
  };
  const desk = { draw: (between) => { steps.push("桌上的东西"); between(); steps.push("手里的笔"); } };
  drawLeafOverDesk(renderer, {}, camera, [leaf], desk);
  // 519：总是写；514：只画在记下的像素上。
  assert.deepEqual(steps, ["书 清屏1", "纸 上色0 模板519 清屏0", "桌上的东西", "清深度", "纸 上色1 模板514 清屏0", "手里的笔"]);
  assert.deepEqual([leaf.layer, camera.layer, renderer.autoClear, leaf.material.colorWrite, leaf.material.stencilWrite], [0, 0, true, true, false]);
});

test("接线：没在翻、桌上没摆东西时照旧一遍画完；画布带模板", () => {
  const stage = read("src/book/book-stage.ts");
  assert.match(stage, /stencil: true/);
  assert.match(stage, /const air = this\.flying && this\.desk\.on \? airborne\(this\) : \[\];/);
});
