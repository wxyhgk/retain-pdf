/** 全书的尺子（2026-12-26）：右边一条固定长度的尺子就是整本书；停在哪出那几页的笔记；找笔记时尺子上只剩找到的；最近复制只存本机。 */
import test from "node:test";
import assert from "node:assert/strict";
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";

import { buildAnnotations, noteAnchorOfHighlight } from "../../../packages/reader/src/shared/content/reader-annotations.ts";
import { findRulerEntries, groupByChapter, nextRecordedPage, rulerEntries, rulerNames, rulerSpot, rulerTicks, sectionAt, SPOT_MOST, spotEntries } from "../../../packages/reader/src/shared/content/reader-ruler.ts";
import { marginSpace, namesRoom } from "../../../packages/reader/src/margin/margin-place.ts";
import { addReaderCopy, announceReaderCopy, COPIES_MOST, readReaderCopies } from "../../../packages/reader/src/shared/state/reader-copies.ts";
import { installReaderDom } from "../helpers/dom.mjs";

const highlight = (id, page, text, y = 0.2) => ({ id, page, pane: "source", versionId: null, itemId: null, rects: [{ x: 0.1, y, w: 0.5, h: 0.02 }], text, color: "yellow", createdAt: "2026-12-24T00:00:00Z" });
const note = (id, anchor, body) => ({ id, documentId: "doc", anchor: { pane: "source", itemId: null, point: null, selectedText: "", ...anchor }, body, source: null, createdAt: "2026-12-24T00:00:00Z", updatedAt: "2026-12-24T00:00:00Z" });
const entriesOf = ({ highlights = [], notes = [], asked = [] }) => rulerEntries(buildAnnotations({ highlights, notes }), asked, (body) => body);
const chapters = [
  { id: "1", title: "引言", page: 1, depth: 1, children: [] },
  { id: "2", title: "方法", page: 10, depth: 1, children: [{ id: "2.1", title: "平均场", page: 12, depth: 2 }] },
];

test("写了字的高亮算批注，标题是写的字；问过的一起按书页排", () => {
  const a = highlight("a", 3, "离子");
  const list = entriesOf({ highlights: [a, highlight("b", 1, "背景")], notes: [note("n", noteAnchorOfHighlight(a), "这里不对")], asked: [{ key: "ask:1", page: 2, pane: "source", y: 0, title: "为什么？" }] });
  assert.deepEqual(list.map(({ key, kind, title }) => [key, kind, title]), [["highlight:b", "highlight", "背景"], ["ask:1", "ask", "为什么？"], ["highlight:a", "note", "这里不对"]]);
});

test("尺子不随笔记变长：记得再多，线也只落在这么高里；多的地方长，只记了一条的不是最长", () => {
  const many = entriesOf({ notes: Array.from({ length: 900 }, (_, index) => note(`n${index}`, { page: 1 + (index % 300) }, "x")) });
  const ticks = rulerTicks(many, 300, 420);
  assert.ok(ticks.length <= 60 && ticks.every(({ row }) => row >= 0 && row < 60));
  assert.equal(Math.max(...ticks.map(({ weight }) => weight)), 1);
  assert.deepEqual(rulerTicks(entriesOf({ notes: [note("n", { page: 300 }, "x")] }), 300, 420), [{ row: 59, weight: 0.25, important: false }]);
  assert.deepEqual(rulerTicks(many, 300, 0), []);
});

test("停在一处说的是附近几页，不出头尾；短论文就是那一页", () => {
  assert.deepEqual(rulerSpot(0, 248, 500), { from: 1, to: 4 });
  assert.deepEqual(rulerSpot(1, 248, 500), { from: 245, to: 248 });
  assert.deepEqual(rulerSpot(0.45, 10, 500), { from: 5, to: 5 });
});

test("卡片最多几条：自己写的先留，留下的照旧按书页排，剩下的说个数", () => {
  const list = entriesOf({ highlights: Array.from({ length: 8 }, (_, index) => highlight(`h${index}`, 5, `划${index}`, index / 10)), notes: [note("n", { page: 6 }, "写的")] });
  const { shown, more } = spotEntries(list, { from: 5, to: 6 });
  assert.equal(shown.length, SPOT_MOST);
  assert.equal(shown.at(-1).title, "写的");
  assert.equal(more, 4);
  assert.deepEqual(spotEntries(list, { from: 7, to: 9 }), { shown: [], more: 0 });
  assert.equal(nextRecordedPage(list, 5, 1), 6);
  assert.equal(nextRecordedPage(list, 5, -1), null);
});

test("找笔记：几个词都要有，写了字的连书上那段一起搜；按章分组", () => {
  const a = highlight("a", 12, "Ionic Conductivity");
  const list = entriesOf({ highlights: [a, highlight("b", 2, "ionic radius")], notes: [note("n", noteAnchorOfHighlight(a), "和第 3 节矛盾")], asked: [{ key: "ask:1", page: 13, pane: "source", y: 0, title: "Ionic 是什么" }] });
  assert.deepEqual(findRulerEntries(list, "all", "ionic 矛盾").map(({ key }) => key), ["highlight:a"]);
  assert.deepEqual(findRulerEntries(list, "ask", "").map(({ key }) => key), ["ask:1"]);
  assert.deepEqual(groupByChapter(findRulerEntries(list, "all", "ionic"), chapters).map(({ title, entries }) => [title, entries.length]), [["引言", 1], ["方法", 2]]);
  assert.equal(sectionAt(chapters, 14), "平均场");
  assert.equal(sectionAt([], 14), "");
  assert.deepEqual(groupByChapter(list, []).map(({ title }) => title), [""]);
});

const flagged = (entry) => ({ ...entry, important: true });

test("重点：画黄线、一直写着名字；挨得太近的合成一个记个数，标得再多名字也不叠；卡片里先留它", () => {
  const list = entriesOf({ highlights: [flagged(highlight("a", 100, "交换作用")), highlight("b", 100, "普通的")], notes: [flagged(note("n", { page: 101 }, "写的")), flagged(note("m", { page: 200 }, "远的"))] });
  assert.deepEqual(rulerNames(list, 300, 420).map(({ entry, row, more }) => [entry.title, row, more]), [["交换作用", 19, 1], ["远的", 39, 0]]);
  assert.deepEqual(rulerTicks(list, 300, 420).map(({ row, important }) => [row, important]), [[19, true], [20, true], [39, true]]);
  const all = entriesOf({ notes: Array.from({ length: 300 }, (_, index) => flagged(note(`n${index}`, { page: index + 1 }, "x"))) });
  assert.ok(rulerNames(all, 300, 420).length <= 420 / 20);
  assert.deepEqual(rulerNames(all, 300, 0), []);
  assert.deepEqual(findRulerEntries(list, "important", "").map(({ title }) => title), ["交换作用", "写的", "远的"]);
  const crowded = entriesOf({ highlights: [flagged(highlight("z", 5, "重点的", 0.9))], notes: Array.from({ length: 8 }, (_, index) => note(`n${index}`, { page: 5 }, `写${index}`)) });
  assert.equal(spotEntries(crowded, { from: 5, to: 5 }).shown.at(-1).title, "重点的");
});

test("名字写在页边放得下的地方：旁注先占，让得出来才让；放不下就只有黄线", () => {
  assert.equal(namesRoom(332, false), 150);
  assert.equal(namesRoom(120, false), 0);
  assert.equal(namesRoom(332, true), 0, "旁注已经把页边占满了");
  assert.equal(marginSpace(332, "right", true).width, marginSpace(332).width, "让不出来就照旧");
  for (let blank = 0; blank <= 900; blank += 1) {
    const names = namesRoom(blank, true);
    const margin = marginSpace(blank, "right", names > 0);
    assert.equal(margin.room, marginSpace(blank).room, `${blank}：为了写名字把旁注挤没了`);
    if (names) assert.ok(margin.width + names + 44 <= blank, `${blank}：名字和旁注叠在一起`);
  }
});

test("最近复制：同一段再复制挪到最前，超过上限丢最早的，坏数据当没有", () => {
  const kept = new Map();
  const storage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) };
  for (let index = 0; index < COPIES_MOST + 3; index += 1) addReaderCopy("书", { text: `第${index}段`, page: 1, pane: "source" }, { storage });
  const list = addReaderCopy("书", { text: "第20段", page: 1, pane: "source" }, { storage });
  assert.equal(list.length, COPIES_MOST);
  assert.equal(list[0].text, "第20段");
  assert.equal(list.filter(({ text }) => text === "第20段").length, 1);
  assert.deepEqual(readReaderCopies("别的书", storage), []);
  kept.set([...kept.keys()][0], "{坏的");
  assert.deepEqual(readReaderCopies("书", storage), []);
});

async function withRuler(run) {
  const env = installReaderDom();
  const { window } = env.dom;
  const proto = window.HTMLElement.prototype;
  Object.defineProperty(proto, "clientHeight", { configurable: true, get() { return this.classList.contains("reader-ruler-track") ? 700 : 0; } });
  const rect = proto.getBoundingClientRect;
  proto.getBoundingClientRect = function box() {
    return this.classList.contains("reader-ruler-track") ? { top: 0, bottom: 700, left: 0, right: 34, width: 34, height: 700 } : rect.call(this);
  };
  const { getReaderAdapters, setReaderAdapters } = await import("../../../packages/reader/src/adapters.ts");
  const before = getReaderAdapters();
  const a = highlight("a", 40, "每个电子只感受到平均作用");
  const highlights = { list: async () => [a, flagged(highlight("b", 90, "相关能量"))], create: async (input) => input, remove: async () => {} };
  const notes = { list: async () => [note("n", { page: 41 }, "符号不一样")], create: async (input) => input, update: async () => ({}), remove: async () => {} };
  const host = document.createElement("div");
  host.innerHTML = '<div class="reader-stage"><div id="shell"></div></div><div id="app"></div>';
  document.body.appendChild(host);
  const root = createRoot(host.querySelector("#app"));
  const jumps = [];
  try {
    setReaderAdapters({ sessionData: { highlights, ask: { notes } } });
    const { ReaderExtensionsProvider, createContributionStore } = await import("../../../packages/reader/src/extensions/registry.tsx");
    const { ReaderAnnotationsProvider } = await import("../../../packages/reader/src/annotations/annotations-state.tsx");
    const { ReaderProvider } = await import("../../../packages/reader/src/components/react-pdf/reader-context.tsx");
    const { ReaderRuler } = await import("../../../packages/reader/src/ruler/ReaderRuler.tsx");
    const api = {
      documentId: "doc", resetKey: "书", bookmarks: [], shellEl: host.querySelector("#shell"), activePanel: null, openPanel() {}, visibleMode: "translated",
      setWorkspace: (mode) => jumps.push(mode), goToPage: (...args) => jumps.push(args),
    };
    await act(async () => root.render(h(ReaderExtensionsProvider, { api, store: createContributionStore() },
      h(ReaderProvider, { value: { regions: [] }, hud: { currentPage: 10, numPages: 100 } }, h(ReaderAnnotationsProvider, null, h(ReaderRuler))))));
    await act(async () => { await new Promise((done) => setTimeout(done, 10)); });
    const pointer = (type, target, y, pointerType = "mouse") => act(async () => {
      const event = new window.MouseEvent(type, { bubbles: true, clientY: y, buttons: 0 });
      Object.defineProperty(event, "pointerType", { value: pointerType });
      target.dispatchEvent(event);
      await new Promise((done) => setTimeout(done, 100));
    });
    await run({ host, track: host.querySelector(".reader-ruler-track"), pointer, jumps, wait: (ms) => act(async () => { await new Promise((done) => setTimeout(done, ms)); }) });
  } finally {
    await act(async () => root.unmount());
    setReaderAdapters(before);
    env.restore?.();
  }
}

test("真挂上：鼠标停住出那几页的，点一条切到那一栏跳过去；移开收起；找笔记时尺子只剩找到的；复制的记下来", async () => {
  await withRuler(async ({ host, track, pointer, jumps, wait }) => {
    assert.ok(track, "尺子画进书页区");
    const all = track.querySelectorAll(".reader-ruler-tick").length;
    assert.equal(all, 3);
    await pointer("pointermove", track, 40 * 7 - 3);
    const card = host.querySelector(".reader-ruler-card");
    assert.match(card.textContent, /每个电子只感受到平均作用/);
    assert.match(card.textContent, /符号不一样/);
    assert.doesNotMatch(card.textContent, /相关能量/);
    await act(async () => card.querySelector(".reader-ruler-entry").click());
    assert.deepEqual(jumps, ["source", [40, "source", "批注"]]);
    await pointer("pointerout", host.querySelector(".reader-ruler"), 0);
    await wait(260);
    assert.equal(host.querySelector(".reader-ruler-card"), null, "移开没收起");

    await pointer("pointermove", track, 40 * 7 - 3);
    await act(async () => host.querySelector(".reader-ruler-find").click());
    const word = (label) => [...host.querySelectorAll(".reader-ruler-filter")].find((button) => button.textContent === label);
    assert.equal(host.querySelectorAll(".reader-ruler-row").length, 3);
    assert.equal(track.querySelectorAll(".reader-ruler-tick").length, all, "还没找，照旧整本");
    await act(async () => word("重点").click());
    assert.deepEqual([...track.querySelectorAll(".reader-ruler-tick")].map((tick) => tick.dataset.important), ["true"]);
    await act(async () => word("批注").click());
    assert.equal(track.querySelectorAll(".reader-ruler-tick").length, 1);
    await act(async () => announceReaderCopy({ text: "复制的一段", page: 7, pane: "source" }));
    await act(async () => word("最近复制").click());
    assert.match(host.querySelector(".reader-ruler-list").textContent, /复制的一段/);
    assert.equal(track.querySelectorAll(".reader-ruler-tick").length, all, "复制的不上尺子");
    await act(async () => document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    assert.equal(host.querySelector(".reader-ruler-card"), null, "Esc 没收起");
  });
});
