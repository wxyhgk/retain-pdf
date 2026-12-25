/** 考考我和复习接在阅读页上（2026-12-25）：点一下出题、答错标出处、做过的写在页边、同一段不重复花钱、复习排在批注面板最上面。
 * 书和 AI 的回答都是编的。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

import { createMemoryStore } from "../../../packages/quiz/src/store.ts";
import { placeCard, revealBy } from "../../../packages/reader/src/quiz/card-place.ts";
import { blocksUnder, blockText, materialBlocks, quizDots, sectionRanges, spotOf } from "../../../packages/reader/src/quiz/quiz-blocks.ts";
import { quotePieces, quoteRange } from "../../../packages/reader/src/quiz/quote-range.ts";

const block = (itemId, page, top, text, translated, extra = {}) => ({
  itemId, markdown: "", regionType: "text", subType: "body", status: "", assetIds: [], assetUrls: [],
  source: { page, bbox: [60, top, 540, top + 80], unit: "pdf_point", origin: "top_left", text },
  translated: { page, bbox: [60, top, 540, top + 80], unit: "pdf_point", origin: "top_left", text: translated }, ...extra,
});
const REGIONS = [
  block("b0", 1, 40, "Kettles", "茶壶", { subType: "heading", headingLevel: 2 }),
  block("b1", 1, 160, "The spout is narrower, so the water runs faster.", "壶嘴更窄，流量一样时水流得更快。"),
  block("b2", 1, 320, "The handle is hollow.", "壶把是空心的。"),
  block("b3", 1, 480, "v = Q/A", "", { regionType: "formula", subType: "display_formula" }),
  block("b4", 2, 60, "Problems", "习题", { subType: "heading", headingLevel: 2 }),
  block("b5", 2, 160, "1. Why does tea get cold?", "1. 茶为什么会凉？"),
  block("b6", 2, 700, "2", "2", { subType: "page_number" }),
];
const page = (n) => ({ page: n, width: 600, height: 800 });
const METADATA = { source: { pageCount: 2, pages: [page(1), page(2)] }, translated: { pageCount: 2, pages: [page(1), page(2)] } };
const view = { regions: REGIONS, metadata: METADATA, visibleMode: "translated" };

test("材料用正在读的那一栏；没译文的公式给原文，页码不要", () => {
  assert.deepEqual(materialBlocks(REGIONS, "translated").map(({ ref }) => ref), ["b0", "b1", "b2", "b3", "b4", "b5"]);
  assert.equal(blockText(REGIONS[1], "translated"), "壶嘴更窄，流量一样时水流得更快。");
  assert.equal(blockText(REGIONS[3], "translated"), "$$v = Q/A$$");
  assert.deepEqual(blocksUnder(REGIONS, METADATA, [{ page: 1, pane: "source", rects: [{ x: 0.2, y: 0.22, w: 0.3, h: 0.02 }, { x: 0.1, y: 0.42, w: 0.2, h: 0.02 }] }]), ["b1", "b2"]);
});

test("出处画在开着的那一栏：是出题那一栏就标那一句，不是就标整块；做过的按出处那一块合成一条", () => {
  const source = { ref: "b1", page: 1, quote: "水流得更快", pane: "translated" };
  assert.equal(spotOf(source, view).quote, "水流得更快");
  assert.deepEqual([spotOf(source, { ...view, visibleMode: "source" }).pane, spotOf(source, { ...view, visibleMode: "source" }).quote], ["source", ""]);
  assert.equal(spotOf(source, { ...view, visibleMode: "compare" }).pane, "translated");
  const questions = ["甲", "乙", "丙"].map((id) => ({ id, sources: [source] }));
  const [dot, ...more] = quizDots(questions, (id) => ({ 甲: true, 乙: false }[id] ?? null), view);
  assert.deepEqual([dot.ids, dot.left, dot.page, more.length], [["乙", "甲"], 1, 1, 0]);
});

test("正读的这一节：书签从小到大，没有书签用标题块", () => {
  const node = (title, at, level, children = []) => ({ id: title, title, page: at, level, children });
  const marks = [node("一", 1, 1, [node("1.1", 1, 2), node("1.2", 3, 2)]), node("二", 9, 1)];
  assert.deepEqual(sectionRanges(marks, [], 4), [{ title: "1.2", from: 3, to: 9 }, { title: "一", from: 1, to: 9 }]);
  assert.deepEqual(sectionRanges([], REGIONS, 2).map(({ title }) => title), ["Problems", "Kettles"]);
});

test("在文字层里找引文：断行、连字符、字体换段都不管，跳过公式，认出处那一块里的", () => {
  const { document } = new JSDOM(`<div id="l"><span>流量一样</span><span>时水流</span> <span>得更快。The ﬂow is con-</span><br><span>stant when v = Q</span><span>/A holds in the pipe.流量一样时水流得更快</span></div>`).window;
  const layer = document.getElementById("l");
  const found = (quote, near) => quoteRange(layer, quote, near)?.toString();
  assert.equal(found("流量一样时，水流得更快"), "流量一样时水流 得更快");
  assert.equal(found("The flow is constant when $v = \\frac{Q}{A}$ holds in the pipe"), "The ﬂow is con-stant when v = Q/A holds in the pipe");
  let asked = 0;
  assert.equal(found("流量一样时水流得更快", () => (asked += 1) > 1), "流量一样时水流得更快", "第一处不在那一块里就往后找");
  assert.equal(found("书里没有这句话"), undefined);
  assert.deepEqual(quotePieces("$x$ 是，y 的 $z$ 倍"), ["是y的", "倍"]);
});

test("题卡放哪：右边、左边、都放不下停右下角；出处滚到露出来，不压在卡底下", () => {
  const room = { left: 12, top: 60, right: 1380, bottom: 840 };
  const at = { room, page: { left: 373, top: -100, right: 1069, bottom: 700 }, source: { left: 440, top: 300, right: 1020, bottom: 320 }, width: 296, height: 400 };
  assert.deepEqual(placeCard(at), { left: 1081, top: 110 });
  assert.deepEqual(placeCard({ ...at, room: { ...room, right: 1300 } }), { left: 65, top: 110 });
  assert.deepEqual(placeCard({ ...at, room: { ...room, left: 200, right: 1200 } }), { left: 904, top: 440 });
  assert.deepEqual(placeCard({ ...at, page: null, source: null }), { left: 1084, top: 440 });
  const card = { left: 904, top: 440, right: 1200, bottom: 840 };
  assert.equal(revealBy({ room, source: at.source, card }), 0);
  assert.equal(revealBy({ room, source: { ...at.source, top: 500, bottom: 520 }, card }), 320, "被卡压着：滚到卡上面");
  assert.equal(revealBy({ room, source: { ...at.source, top: 500, bottom: 520 }, card: { ...card, left: 1100 } }), 0);
  assert.ok(revealBy({ room, source: { ...at.source, top: -40, bottom: -20 }, card: null }) < 0);
});

// —— 接起来 ——

const choice = {
  kind: "choice", stem: "出口那里的水为什么更急？", hints: ["想想流量不变时什么在变。"], explain: "流量一样，窄的地方就快。",
  options: [{ text: "截面小了", correct: true }, { text: "温度高了", correct: false, why: "温度没有参与，看流量和面积。" }, { text: "盖子重了", correct: false, why: "盖子管不到出口。" }],
  sources: [{ ref: "b1", quote: "流量一样时水流得更快" }],
};
function fakeAsk(...answers) {
  const prompts = [];
  return { prompts, port: {
    listAgents: async () => [{ id: "a", name: "假的", available: true }],
    openSession: async (_options, handlers) => ({
      sessionId: "s", capabilities: {}, configOptions: [], setConfigOption: async () => [], cancel() {}, close() {},
      prompt: async ([part]) => {
        prompts.push(part.text);
        handlers.onUpdate({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: `\`\`\`json\n${JSON.stringify({ questions: answers.shift() ?? [] })}\n\`\`\`` } });
        return { stopReason: "end_turn" };
      },
    }),
  } };
}

async function withReader(run, { ask = null, learning = createMemoryStore(), over = {} } = {}) {
  const dom = new JSDOM(`<!doctype html><html><body><div class="reader-stage"><div id="shell"><div data-reader-page="1" data-reader-pane="translated"><div class="textLayer"><span>壶嘴更窄，流量一样时水流得更快。</span></div></div></div></div><div id="root"></div></body></html>`, { url: "http://localhost/", pretendToBeVisual: true });
  const keys = ["window", "document", "navigator", "localStorage", "HTMLElement", "Element", "Node", "NodeFilter", "Event", "MouseEvent", "KeyboardEvent", "FocusEvent", "Range", "getSelection", "requestAnimationFrame"];
  const previous = Object.fromEntries(keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.getSelection = () => dom.window.getSelection();
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  dom.window.Range.prototype.getClientRects = () => [];
  const slot = document.querySelector("[data-reader-page]");
  slot.getBoundingClientRect = () => ({ left: 0, top: 0, right: 600, bottom: 800, width: 600, height: 800 });
  const { getReaderAdapters, setReaderAdapters } = await import("../../../packages/reader/src/adapters.ts");
  const before = getReaderAdapters();
  try {
    setReaderAdapters({ sessionData: { ask, learning } });
    const { act, createElement: h, useEffect } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { ReaderExtensionsProvider, ReaderExtensionOutlets, createContributionStore } = await import("../../../packages/reader/src/extensions/registry.tsx");
    const { ReaderAnnotationsProvider, useReaderAnnotations } = await import("../../../packages/reader/src/annotations/annotations-state.tsx");
    const { AnnotationUndo } = await import("../../../packages/reader/src/annotations/AnnotationUndo.tsx");
    const { readerQuizExtension } = await import("../../../packages/reader/src/extensions/builtin/quiz.tsx");
    const jumps = [];
    const api = {
      documentId: "doc", jobId: "job", resetKey: "doc", title: "", versionId: null, visibleMode: "translated", regions: REGIONS, metadata: METADATA, bookmarks: [],
      shellEl: document.getElementById("shell"), activePanel: "annotations", currentPage: () => 2, goToPage: (...args) => jumps.push(args), closePanel() {}, openPanel() {}, ...over,
    };
    /** 批注面板里留给复习的那块地方。 */
    function Panel() {
      const { top, removed, undo } = useReaderAnnotations();
      useEffect(() => { top.setHost(document.getElementById("top")); }, []); // eslint-disable-line
      return h("div", { "data-taken": `${top.taken}` }, h("div", { id: "top" }), h(AnnotationUndo, { removed, onUndo: undo }));
    }
    const store = createContributionStore();
    const root = createRoot(document.getElementById("root"));
    const until = async (check, what) => {
      for (let i = 0; i < 200; i += 1) {
        await act(async () => new Promise((resolve) => setTimeout(resolve, 10)));
        const value = check();
        if (value) return value;
      }
      throw new Error(`等不到${what}：${document.body.textContent.slice(0, 300)}`);
    };
    await act(async () => root.render(h(ReaderExtensionsProvider, { api, store }, h(ReaderAnnotationsProvider, null, h(Panel), h(ReaderExtensionOutlets, { extensions: [readerQuizExtension] })))));
    await until(() => store.getSnapshot()[0], "扩展登记");
    const item = () => store.getSnapshot()[0].contribution.menuItems({ target: slot, clientX: 300, clientY: 200, page: 1 })[0];
    const click = async (text, scope = ".reader-quiz-card") => {
      const found = await until(() => [...document.querySelectorAll(`${scope} button`)].find((button) => !button.disabled && (button.textContent.includes(text) || button.getAttribute("aria-label") === text)), `「${text}」`);
      await act(async () => found.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })));
    };
    const pageLayer = () => store.getSnapshot()[0].contribution.pageLayer?.({ page: 1, pane: "translated", width: 600, height: 800, active: true })?.props ?? { marks: [] };
    /** 右上角的「考题」「今天复习」：写什么、几条。 */
    const words = () => (store.getSnapshot()[0].contribution.toolbarItems ?? []).map(({ label, count }) => `${label}${count || ""}`);
    const word = (label) => act(async () => store.getSnapshot()[0].contribution.toolbarItems.find((entry) => entry.label === label).onClick());
    const margin = () => store.getSnapshot()[0].contribution.margin ?? [];
    await run({ item, click, until, act, pageLayer, margin, words, word, jumps, learning, card: () => document.querySelector(".reader-quiz-card")?.textContent ?? "", start: () => act(async () => item().onSelect()) });
    await act(async () => root.unmount());
  } finally {
    setReaderAdapters(before);
    for (const [key, descriptor] of Object.entries(previous)) if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key];
    dom.window.close();
  }
}

test("做不了就灰着、说为什么；宿主不要这个功能就没有", async () => {
  const why = async (options) => { let reason; await withReader(async ({ item, until }) => { await until(() => item()?.disabled !== "题库还没读好，等一下", "读完题库"); reason = item()?.disabled; }, options); return reason; };
  assert.match(await why({}), /没有接上 AI/);
  assert.match(await why({ ask: fakeAsk().port, over: { regions: [] } }), /没有识别出段落/);
  assert.equal(await why({ ask: fakeAsk().port }), undefined);
  await withReader(async ({ item }) => assert.equal(item(), undefined), { learning: null });
});

test("出题、答错标出处、再选对、存下来、写在页边；同一段再点不再问 AI；删了能撤销", async () => {
  const ai = fakeAsk([choice]);
  await withReader(async (ui) => {
    await ui.until(() => !ui.item().disabled, "题库");
    await ui.start();
    await ui.until(() => ui.card().includes("为什么更急"), "题");
    assert.match(ai.prompts[0], /\[b1\]（考这里）\n壶嘴更窄/);
    assert.deepEqual(ui.pageLayer().marks, [], "还没答，不先标出处");
    await ui.click("温度高了");
    assert.match(ui.card(), /温度没有参与/);
    const [mark] = (await ui.until(() => ui.pageLayer().marks.length && ui.pageLayer(), "标黄")).marks;
    assert.deepEqual([mark.page, mark.pane, mark.rects.length], [1, "translated", 1]);
    const records = async () => (await ui.learning.load("doc")).attempts.map(({ result, rating, hintLevel }) => [result, rating, hintLevel]);
    assert.deepEqual(await records(), [["wrong", "again", 1]], "这时关掉也记着没答上来");
    await ui.click("再选一次");
    await ui.click("截面小了");
    assert.match(ui.card(), /窄的地方就快/);
    assert.deepEqual(await records(), [["right", "hard", 1]], "同一轮只有一条");
    await ui.click("好了");
    assert.equal(ui.card(), "");
    assert.deepEqual(ui.margin().map(({ label }) => label), ["做过 1 题，都会了"]);
    await ui.start();
    await ui.until(() => ui.card().includes("为什么更急"), "存着的题");
    assert.equal(ai.prompts.length, 1);
    await ui.click("删掉这道题");
    await ui.until(() => document.querySelector(".reader-note-saved"), "撤销");
    assert.equal((await ui.learning.load("doc")).questions.length, 0);
    await ui.click("撤销", ".reader-note-saved");
    await ui.until(() => ui.margin().length, "页边那条回来");
    assert.equal((await ui.learning.load("doc")).attempts.length, 1);
  }, { ask: ai.port });
});

test("三次都没过就如实说；存不下来说原因、能再存一次", async () => {
  await withReader(async (ui) => {
    await ui.until(() => !ui.item().disabled, "题库");
    await ui.start();
    await ui.until(() => /出了 3 次都没过检查/.test(ui.card()), "说没出成");
  }, { ask: fakeAsk().port });
  const learning = createMemoryStore();
  let full = true;
  await withReader(async (ui) => {
    await ui.until(() => !ui.item().disabled, "题库");
    await ui.start();
    await ui.until(() => /没存下来：满了/.test(ui.card()), "说没存下来");
    full = false;
    await ui.click("再试一次");
    await ui.until(() => !/没存下来/.test(ui.card()), "存好");
    assert.equal((await learning.load("doc")).questions.length, 1);
  }, { ask: fakeAsk([choice]).port, learning: { ...learning, save: async (records) => { if (full) throw new Error("满了"); return learning.save(records); } } });
});

test("复习：没有题只有习题时露一行；加进来就排进今天，自己评；没做出来的明天再来；拿掉就都没了", async () => {
  await withReader(async (ui) => {
    await ui.click("加上这里的 1 道习题", "#top");
    await ui.until(() => /今天复习1 题/.test(document.getElementById("top").textContent), "今天复习");
    assert.equal(document.querySelector("[data-taken]").dataset.taken, "true");
    await ui.until(() => ui.words().join() === "考题1,今天复习1", "右上角的数");
    await ui.word("今天复习");
    await ui.until(() => ui.card().includes("茶为什么会凉"), "习题");
    await ui.click("没做出来");
    assert.deepEqual(ui.jumps, [], "习题没有答案可看，不翻过去");
    await ui.until(() => /以后再看1 题.*明天/.test(document.getElementById("top").textContent), "排到明天");
    await ui.until(() => ui.words().join() === "考题1", "今天没有要复习的就不写「今天复习」");
    await ui.click("好了");
    await ui.click("拿掉这里的 1 道习题", "#top");
    await ui.until(() => !/以后再看/.test(document.getElementById("top").textContent), "拿掉");
    assert.deepEqual(await ui.learning.load("doc"), { questions: [], attempts: [] });
  });
  await withReader(async (ui) => {
    await ui.until(() => ui.item(), "登记");
    await ui.act(async () => new Promise((resolve) => setTimeout(resolve, 80)));
    assert.equal(document.getElementById("top").textContent, "", "没有题、没有习题时整块不出现");
    assert.equal(document.querySelector("[data-taken]").dataset.taken, "false");
  }, { over: { regions: REGIONS.slice(0, 4), currentPage: () => 1 } });
});
