/** 全书的尺子（2026-12-26）：右边一条固定长度的尺子就是整本书；停在哪出那几页的笔记；单子里找着东西时尺子上只剩找到的；记过的只有一份单子，页边、尺子、单子说的数一样。 */
import test from "node:test";
import assert from "node:assert/strict";
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";

import { buildAnnotations, noteAnchorOfHighlight } from "../../../packages/reader/src/shared/content/reader-annotations.ts";
import { findRulerEntries, groupByChapter, nextRecordedPage, rulerEntries, rulerNames, rulerSpot, rulerTicks, noteDate, sectionAt, SPOT_MOST, spotEntries } from "../../../packages/reader/src/shared/content/reader-ruler.ts";
import { marginSpace, namesRoom } from "../../../packages/reader/src/margin/margin-place.ts";
import { marginNumbers } from "../../../packages/reader/src/margin/margin-order.ts";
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
  const list = entriesOf({ highlights: [a, highlight("b", 1, "背景")], notes: [note("n", noteAnchorOfHighlight(a), "这里不对")], asked: [{ key: "ask:1", kind: "ask", page: 2, pane: "source", y: 0, title: "为什么？" }] });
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
  const list = entriesOf({ highlights: [a, highlight("b", 2, "ionic radius")], notes: [note("n", noteAnchorOfHighlight(a), "和第 3 节矛盾")], asked: [{ key: "ask:1", kind: "ask", page: 13, pane: "source", y: 0, title: "Ionic 是什么" }] });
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

test("单子里的日期：今天、昨天、几月几日，去年以前的带年份；认不出的不写", () => {
  const now = new Date(2026, 11, 26, 9);
  const at = (...parts) => noteDate(new Date(...parts).toISOString(), now);
  assert.deepEqual([at(2026, 11, 26, 0, 5), at(2026, 11, 25, 23, 50), at(2026, 11, 24), at(2025, 10, 3)], ["今天", "昨天", "12 月 24 日", "2025 年 11 月 3 日"]);
  assert.deepEqual([noteDate("", now), noteDate("坏的", now)], ["", ""]);
});

test("号码按页、按高低编；对照时两栏各编各的；临时写出来的文献不占号", () => {
  const entry = (key, page, pane, y, kind = "note") => ({ key, page, pane, y, kind });
  const all = [entry("b", 1, "source", 0.5), entry("a", 1, "translated", 0.1), entry("ref", 1, "source", 0.2, "ref"), entry("c", 2, "source", 0)];
  assert.deepEqual([...marginNumbers(all, true)].sort(), [["a", 1], ["b", 2], ["c", 1]]);
  assert.deepEqual([...marginNumbers(all, false)].sort(), [["a", 1], ["b", 1], ["c", 1]]);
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
    const { ReaderAnnotationsRoot } = await import("../../../packages/reader/src/annotations/annotations-state.tsx");
    const { ReaderProvider } = await import("../../../packages/reader/src/components/react-pdf/reader-context.tsx");
    const { readerRulerExtension } = await import("../../../packages/reader/src/extensions/builtin/ruler.tsx");
    const { readerAnnotationsExtension } = await import("../../../packages/reader/src/extensions/builtin/annotations.tsx");
    await import("../../../packages/reader/src/annotations/AnnotationsPanel.tsx");
    const store = createContributionStore();
    const side = (key, kind, page, over = {}) => ({ key, kind, page, pane: "translated", y: 0.5, title: `${key}的字`, label: key, open: false, toggle() {}, body: () => null, ...over });
    // 别的扩展给的：问过一处、做过一处；刚起头的、临时写出来的文献不算。
    store.set("别的", "别的", { margin: [side("ask:1", "ask", 40), side("quiz:1", "quiz", 60), side("ask:live", "ask", 40, { fresh: true, y: 0.1 }), side("ref", "ref", 40)] });
    let back = { page: 70, fraction: 0.5, at: 0, source: "跳走前" };
    let panel = null;
    const extensions = [readerRulerExtension, readerAnnotationsExtension];
    const draw = () => root.render(h(ReaderExtensionsProvider, { store, api: {
      documentId: "doc", resetKey: "书", title: "", versionId: null, bookmarks: [], regions: [], shellEl: host.querySelector("#shell"), panelHost: null, activePanel: panel, visibleMode: "translated", currentPage: () => 10,
      openPanel: (id) => { panel = id; draw(); }, closePanel: () => { panel = null; draw(); },
      trail: { back, goBack: () => { jumps.push("回去"); back = null; draw(); } },
      setWorkspace: (mode) => jumps.push(mode), goToPage: (...args) => jumps.push(args),
    } }, h(ReaderProvider, { value: { regions: [] }, hud: { currentPage: 10, numPages: 100 } }, h(ReaderAnnotationsRoot, { extensions }))));
    const wait = (ms) => act(async () => { await new Promise((done) => setTimeout(done, ms)); });
    await act(async () => draw());
    await wait(10);
    const pointer = async (type, target, y, pointerType = "mouse") => {
      await act(async () => {
        const event = new window.MouseEvent(type, { bubbles: true, clientY: y, buttons: 0 });
        Object.defineProperty(event, "pointerType", { value: pointerType });
        target.dispatchEvent(event);
      });
      await wait(100);
    };
    const contributed = () => store.getSnapshot().map(({ contribution }) => contribution);
    await run({ host, track: host.querySelector(".reader-ruler-track"), pointer, jumps, wait, contributed, open: async (id) => { await act(async () => { panel = id; draw(); }); await wait(20); } });
  } finally {
    await act(async () => root.unmount());
    setReaderAdapters(before);
    env.restore?.();
  }
}

test("真挂上：鼠标停住出那几页的，点一条切到那一栏跳过去；移开收起；跳走前的地方有个空心记号，点了回去", async () => {
  await withRuler(async ({ host, track, pointer, jumps, wait }) => {
    assert.ok(track, "尺子画进书页区");
    assert.equal(track.querySelectorAll(".reader-ruler-tick").length, 4);
    await pointer("pointermove", track, 40 * 7 - 3);
    const card = host.querySelector(".reader-ruler-card");
    assert.match(card.textContent, /每个电子只感受到平均作用/);
    assert.match(card.textContent, /符号不一样/);
    assert.match(card.textContent, /ask:1的字/);
    assert.doesNotMatch(card.textContent, /相关能量|live/);
    await act(async () => card.querySelector(".reader-ruler-entry").click());
    assert.deepEqual(jumps, ["source", [40, "source", "批注"]]);
    await pointer("pointerout", host.querySelector(".reader-ruler"), 0);
    await wait(260);
    assert.equal(host.querySelector(".reader-ruler-card"), null, "移开没收起");
    await pointer("pointermove", track, 40 * 7 - 3);
    await act(async () => document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    assert.equal(host.querySelector(".reader-ruler-card"), null, "Esc 没收起");
    const mark = host.querySelector(".reader-ruler-back");
    assert.equal(mark.getAttribute("aria-label"), "回到第 70 页");
    await act(async () => mark.click());
    assert.equal(jumps.at(-1), "回去");
    assert.equal(host.querySelector(".reader-ruler-back"), null);
  });
});

test("记过的只有一份单子：页边写着的 ＋ 只涂黄的 ＝ 单子 ＝ 尺子 ＝ ⌘F 说的；单子里找着东西时尺子只剩找到的", async () => {
  await withRuler(async ({ host, track, contributed, open }) => {
    await open("annotations");
    const rows = () => host.querySelectorAll(".reader-annotation").length;
    const listed = contributed().find(({ noteList }) => noteList).noteList;
    const margin = contributed().flatMap((one) => one.margin ?? []).filter(({ kind, fresh }) => kind !== "ref" && !fresh).length;
    assert.equal(margin, 3, "写过的、问过的、做过的题各一条在页边");
    assert.equal(rows(), margin + 2, "加上只涂黄的两条");
    assert.equal(track.getAttribute("aria-label"), `全书的尺子，记过 ${rows()} 处`);
    assert.equal(listed.count(""), rows());
    assert.deepEqual([...host.querySelectorAll(".reader-annotation-number")].map((one) => one.textContent), ["2", "1", "1"], "号码和页边一样：第 40 页的 1 号是正在问的那句");

    const ticks = () => track.querySelectorAll(".reader-ruler-tick").length;
    const word = (label) => act(async () => [...host.querySelectorAll(".reader-annotation-filter")].find((button) => button.textContent === label).click());
    const all = ticks();
    await word("重点");
    assert.deepEqual([...track.querySelectorAll(".reader-ruler-tick")].map((tick) => tick.dataset.important), ["true"]);
    await word("做题");
    assert.deepEqual([rows(), ticks()], [1, 1]);
    await act(async () => announceReaderCopy({ text: "复制的一段", page: 7, pane: "source" }));
    await word("复制过");
    assert.match(host.querySelector(".reader-annotation-copies").textContent, /复制的一段/);
    assert.equal(ticks(), all, "复制的不上尺子");
    await act(async () => listed.search("符号"));
    assert.deepEqual([rows(), ticks(), listed.count("符号")], [1, 1, 1]);
    await open(null);
    assert.equal(ticks(), all, "关了单子尺子回到整本");
  });
});
