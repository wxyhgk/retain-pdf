/** 翻译过程直播（2026-11-30）：过程事件收成每段、每页的状态，演示脚本走得通、和实时译文的提交对得上，回放，书页层画出框和「这一段的经历」。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

import { applyTrace, EMPTY_TRACE, finishTrace, pageProgress } from "../../../packages/reader/src/trace/trace-state.ts";
import { createTraceStore, replayTrace } from "../../../packages/reader/src/trace/use-translation-trace.ts";
import { buildMockTraceScript, mockTraceCommitTimes } from "../../src/platform/mock/translation-trace.ts";
import { mockLiveSampleBlocks } from "../../src/platform/mock/live-sample.ts";

const run = (events) => events.reduce((state, event, index) => applyTrace(state, { ts: 1000 + index * 100, ...event }), EMPTY_TRACE);

test("一批跨两页按页各发：每段记下和几段一起交；出字、审校改字、排版落定；页的步骤走到哪", () => {
  const state = run([
    { type: "page_step", page_idx: 0, step: "translate", phase: "start" },
    { type: "batch_sent", page_idx: 0, item_ids: ["a", "b"], batch_id: "s1", page_range: [0, 1], section: 1, role: "translator", batch_size: 3 },
    { type: "batch_sent", page_idx: 1, item_ids: ["c"], batch_id: "s1", page_range: [0, 1], section: 1, role: "translator", batch_size: 3 },
    { type: "item_draft", page_idx: 0, item_ids: ["a"], batch_id: "s1", text_so_far: "源文本逐行" },
    { type: "review_change", page_idx: 0, item_ids: ["a"], category: "style", before: "源文本", after: "原文", reason: "去翻译腔" },
    { type: "batch_done", page_idx: 1, batch_id: "s1", elapsed_ms: 2500, ok_ids: [], missing_ids: ["c"] },
    { type: "page_step", page_idx: 0, step: "translate", phase: "end" },
    { type: "page_step", page_idx: 0, step: "render", phase: "start" },
    { type: "page_step", page_idx: 0, step: "render", phase: "end" },
  ]);
  const a = state.pages[0].items.a;
  assert.equal(a.history[0].text, "和 2 段一起交给模型（第 1 节）", "整批 3 段，按 batch_size 算");
  assert.equal(a.draft, "原文逐行", "审校改的字换进译文");
  assert.equal(a.status, "done");
  assert.equal(state.pages[0].items.b.status, "done", "没出过字的也随这一页落定");
  assert.equal(state.pages[1].items.c.status, "retry", "漏了的标重交");
  assert.deepEqual(state.batches.s1.ids, ["a", "b", "c"]);
  assert.equal(state.counts.edits, 1);
  assert.equal(state.counts.done, 2);
  assert.deepEqual(state.pages[0].fx.map((fx) => fx.kind), ["edit"]);
  assert.deepEqual(pageProgress(state.pages[0]), { done: 2, active: null });
  assert.equal(state.stage, "排版第 1 页");
  assert.equal(finishTrace(state).stage, "翻完了");
  assert.equal(finishTrace(EMPTY_TRACE).finished, false, "没收到过事件的不算翻完");
});

test("不用翻、保留原文、拿不准、学到术语：各记一笔；保留原文的不算重交，排版时不改成落定", () => {
  const state = run([
    { type: "items_skipped", page_idx: 2, items: [{ item_id: "f", reason: "公式" }] },
    { type: "item_route", page_idx: 2, item_ids: ["k"], route: "keep_origin", reason: "三次都没翻成" },
    { type: "item_route", page_idx: 2, item_ids: ["r"], route: "resubmit", reason: "没有段号" },
    { type: "item_doubt", page_idx: 2, item_ids: ["r"], source: "translator", reason: "committed 不好译" },
    { type: "term_learned", page_idx: 2, item_ids: ["r"], source: "overlay", target: "实时叠加", category: "term", status: "candidate" },
    { type: "thinking", page_idx: 2, text: "先想一想" },
    { type: "page_step", page_idx: 2, step: "render", phase: "end" },
  ]);
  const items = state.pages[2].items;
  assert.equal(items.f.status, "skipped");
  assert.equal(items.f.note, "公式");
  assert.equal(items.k.status, "kept");
  assert.equal(items.r.status, "done");
  assert.equal(items.r.doubt, "committed 不好译");
  assert.deepEqual(items.r.terms, [{ source: "overlay", target: "实时叠加" }]);
  assert.deepEqual(state.counts, { terms: 1, edits: 0, doubts: 1, retries: 1, done: 1 });
  assert.equal(state.thinking, "先想一想");
});

test("演示脚本：每一段最后都落定、译文和样例书一样；存库的事件 seq 递增、出字和思考不带 seq；实时译文按排好版的时间一页页提交", () => {
  const { events, commitAt } = buildMockTraceScript();
  const ats = events.map((entry) => entry.at);
  assert.deepEqual(ats, [...ats].sort((x, y) => x - y), "按时间排好");
  const state = events.reduce((current, { at, event }) => applyTrace(current, { ...event, ts: at }), EMPTY_TRACE);
  for (const page of mockLiveSampleBlocks()) {
    for (const block of page) {
      const item = state.pages[block.pageIdx].items[block.itemId];
      assert.equal(item?.status, "done", `${block.itemId} 落定`);
      assert.equal(item.draft, block.translated, `${block.itemId} 的译文`);
    }
  }
  assert.ok(state.counts.terms >= 4 && state.counts.edits === 2 && state.counts.doubts === 1 && state.counts.retries === 1);
  const stored = events.map((entry) => entry.event).filter((event) => event.seq !== undefined);
  assert.deepEqual(stored.map((event) => event.seq), stored.map((_, index) => index + 1));
  assert.ok(events.every(({ event }) => (event.type === "item_draft" || event.type === "thinking") === (event.seq === undefined)));
  assert.equal(commitAt.size, 4);
  const commits = mockTraceCommitTimes();
  assert.deepEqual(commits.map((entry) => entry.pageIdx), [0, 1, 2, 3]);
  const lastRender = Math.max(...events.filter(({ event }) => event.type === "page_step" && event.step === "render" && event.phase === "end").map((entry) => entry.at));
  assert.ok(commits[3].at < lastRender, "提交比框落定早一点，叠上来的译文接得住");
});

test("回放：清空重来，按记下的顺序再放一遍，放完算翻完；回放的事件不再记一遍", async () => {
  const store = createTraceStore();
  store.push({ type: "batch_sent", ts: 0, page_idx: 0, item_ids: ["a"], batch_id: "b", page_range: [0, 0], role: "translator" });
  store.push({ type: "page_step", ts: 5000, page_idx: 0, step: "render", phase: "end" });
  store.finish();
  assert.equal(store.get().pages[0].items.a.status, "done");
  let ended = false;
  replayTrace(store, 100, () => { ended = true; });
  assert.equal(store.get().started, false, "先清空");
  await new Promise((resolve) => setTimeout(resolve, 260));
  assert.ok(ended);
  assert.equal(store.get().finished, true);
  assert.equal(store.get().pages[0].items.a.status, "done");
  assert.equal(store.recorded().length, 2);
});

test("书页层：原文每段一个框，按状态上色、出字盖在上面；点小签看「这一段的经历」，Esc 收起", async () => {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/" });
  const keys = ["window", "document", "navigator", "HTMLElement", "Element", "Node", "Event", "MouseEvent", "KeyboardEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const React = await import("react");
    const { act } = React;
    const { createRoot } = await import("react-dom/client");
    const { TracePageLayer } = await import("../../../packages/reader/src/trace/TracePageLayer.tsx");
    const store = createTraceStore();
    const layoutPage = { page_idx: 0, width: 600, height: 800, blocks: [
      { item_id: "a", bbox: [60, 100, 540, 160], source_text: "A", kind: "text", typography: { font_size_pt: 10 } },
      { item_id: "b", bbox: [60, 200, 540, 260], source_text: "B", kind: "text" },
    ] };
    const root = createRoot(document.getElementById("root"));
    await act(async () => root.render(React.createElement(TracePageLayer, { store, layoutPage, page: 1, width: 300 })));
    await act(async () => {
      store.push({ type: "batch_sent", ts: 0, page_idx: 0, item_ids: ["a", "b"], batch_id: "s", page_range: [0, 0], role: "translator" });
      store.push({ type: "item_draft", ts: 300, page_idx: 0, item_ids: ["a"], batch_id: "s", text_so_far: "译文" });
      store.push({ type: "item_doubt", ts: 600, page_idx: 0, item_ids: ["a"], source: "translator", reason: "拿不准" });
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    const blocks = [...document.querySelectorAll(".reader-trace-block")];
    assert.deepEqual(blocks.map((node) => node.dataset.state), ["drafting", "sent"]);
    assert.equal(blocks[0].style.left, "30px", "按版面缩放：600 点宽画成 300 像素");
    assert.equal(blocks[0].style.width, "240px");
    assert.equal(blocks[0].querySelector(".reader-trace-draft").textContent, "译文", "没有 requestAnimationFrame 时整段出");
    assert.ok(blocks[0].querySelector(".reader-trace-doubt"));
    assert.equal(document.querySelector(".reader-trace-ring").getAttribute("aria-label"), "这一页走完 0 步");
    await act(async () => blocks[0].querySelector(".reader-trace-tag").dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })));
    const lines = [...document.querySelectorAll(".reader-trace-timeline li")].map((node) => node.textContent);
    assert.deepEqual(lines, ["0.0s和 1 段一起交给模型", "0.6s拿不准：拿不准"]);
    await act(async () => window.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape" })));
    assert.equal(document.querySelector(".reader-trace-card"), null);
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});
