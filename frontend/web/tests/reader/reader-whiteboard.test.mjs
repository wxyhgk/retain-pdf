/** 白板接进阅读页的那一半：放上白板的筐、菜单里能放什么。面板的开合、快捷键各管各的在别的测试里一起看着。 */
import test from "node:test";
import assert from "node:assert/strict";

import { makeDom } from "../helpers/dom.mjs";
import { createBoardInbox } from "../../../packages/reader/src/whiteboard/board-inbox.ts";
import { boardMenuItems, pictureRegionAt } from "../../../packages/reader/src/whiteboard/board-menu.ts";

test("筐：白板没好时等着，好了按顺序给；不收了又等着", () => {
  const inbox = createBoardInbox();
  const drop = (text) => ({ kind: "quote", text, source: { page: 1 } });
  inbox.put(drop("一"));
  inbox.put(drop("二"));
  const got = [];
  const stop = inbox.take((entry) => got.push(entry.text));
  inbox.put(drop("三"));
  assert.deepEqual(got, ["一", "二", "三"]);
  stop();
  inbox.put(drop("四"));
  assert.equal(got.length, 3);
  inbox.take((entry) => got.push(entry.text));
  assert.deepEqual(got, ["一", "二", "三", "四"]);
});

const region = (itemId, regionType, bbox, text = "") => {
  const box = { page: 1, bbox, unit: "pdf_point", origin: "top_left", text };
  return { itemId, regionType, assetIds: [], assetUrls: [], markdown: text, source: box, translated: { ...box } };
};
const PAGES = { pages: [{ page: 1, width: 100, height: 100 }] };
const METADATA = { source: PAGES, translated: PAGES };
const REGIONS = [
  region("body", "text", [0, 0, 100, 20], "正文"),
  region("figure", "figure", [0, 20, 100, 80]),
  region("inner", "formula", [40, 40, 60, 50], "$$E = mc^2$$"),
  region("table", "table", [0, 80, 100, 100], "<table></table>"),
];

test("这一点在哪个公式、图、表里：套着的取最小的，正文和空白不算", () => {
  const at = (x, y) => pictureRegionAt(REGIONS, METADATA, "source", 1, { x, y })?.itemId ?? null;
  assert.equal(at(0.5, 0.45), "inner");
  assert.equal(at(0.1, 0.3), "figure");
  assert.equal(at(0.5, 0.9), "table");
  assert.equal(at(0.5, 0.1), null);
  assert.equal(pictureRegionAt(REGIONS, METADATA, "source", 2, { x: 0.5, y: 0.45 }), null);
});

function menu(x, y, { teachBlocked = "", html = "" } = {}) {
  makeDom("", { html: `<!doctype html><html><body><div data-reader-page="1" data-reader-pane="source"><div class="textLayer"><span>${html}</span></div></div></body></html>` });
  globalThis.getSelection = window.getSelection.bind(window);
  const slot = document.querySelector("[data-reader-page]");
  slot.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 });
  window.Range.prototype.getClientRects = () => [];
  window.Range.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0 });
  const dropped = [];
  const api = { regions: REGIONS, metadata: METADATA, hoveredItemId: () => "", pdfDocuments: { source: null, translated: null }, translatedPane: { loadPdf: async () => null } };
  if (html) window.getSelection().selectAllChildren(slot.querySelector("span"));
  const items = boardMenuItems(api, { target: slot, clientX: x, clientY: y, page: 1 }, { put: (drop) => dropped.push(drop), teachBlocked });
  return { items, dropped };
}

test("右键菜单：对着公式放能改的 TeX，对着图、表放截图，都带出处", () => {
  const formula = menu(50, 45);
  formula.items[0].onSelect();
  assert.deepEqual([formula.items[0].label, formula.dropped[0].kind, formula.dropped[0].tex, formula.dropped[0].source], ["放上白板", "formula", "E = mc^2", { page: 1, pane: "source", itemId: "inner" }]);
  const table = menu(50, 90);
  table.items[0].onSelect();
  assert.deepEqual([table.dropped[0].kind, table.dropped[0].source.itemId], ["picture", "table"]);
});

test("右键菜单：点在正文上灰着，说怎样才能放（不隐藏）", () => {
  const { items } = menu(50, 10);
  assert.equal(items.length, 1);
  assert.match(items[0].disabled, /选一段字/);
});

test("选着字：放字、在白板上讲；都只在右键菜单里（2026-12-26 起浮条只留复制 · 高亮 · 批注 · 提问）；没接 AI 时「讲」灰着", () => {
  const { items, dropped } = menu(50, 10, { html: "长程相互作用" });
  assert.deepEqual(items.map((item) => [item.label, item.inSelectionBar ?? null, item.disabled ?? null]), [["放上白板", null, null], ["在白板上讲", null, null]]);
  items[0].onSelect();
  assert.deepEqual([dropped[0].kind, dropped[0].text, dropped[0].source.page], ["quote", "长程相互作用", 1]);
  assert.equal(window.getSelection().isCollapsed, true, "放上去就收掉选区");
  assert.equal(menu(50, 10, { html: "长程", teachBlocked: "还没接上 AI" }).items[1].disabled, "还没接上 AI");
});
