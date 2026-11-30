/** 回答里的出处（2026-11-30，后端 #264）：[[段号#句号]] 换成角标链接、按出现先后编号；查出处攒一批、同一处只查一次；浮卡里截那几句；
 * 角标查不到照普通字显示，点了交给宿主。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

import { CITE_HREF_PREFIX, citationLabel, citeFromHref, clipAround, createCitationResolver, remarkAnswerCitations } from "../../../packages/ask/src/window/answer-citations.ts";

const text = (value) => ({ type: "text", value });

test("remark 插件：[[段号#句号]] 换成角标链接，按出现先后编 1、2，同一处同一个号；拆开的字先并起来；代码和已有链接里不动", () => {
  const tree = { type: "root", children: [
    { type: "paragraph", children: [text("先看[[p012-b0003#2]]，再看[[p013-b0001#2-4]]"), text("和[[p012-b0003#2]]。整段 [[p001-b0001]]")] },
    { type: "paragraph", children: [{ type: "inlineCode", value: "[[p1-b1]]" }, { type: "link", url: "x", children: [text("[[p2-b2]]")] }] },
    { type: "paragraph", children: [text("不完整的 [[p012-b0003#"), text("2 还在写")] },
  ] };
  remarkAnswerCitations()(tree);
  const links = tree.children[0].children.filter((node) => node.type === "link");
  assert.deepEqual(links.map((node) => [citeFromHref(node.url), node.children[0].value]), [
    ["p012-b0003#2", "1"], ["p013-b0001#2-4", "2"], ["p012-b0003#2", "1"], ["p001-b0001", "3"],
  ]);
  assert.equal(tree.children[0].children[0].value, "先看");
  assert.equal(tree.children[1].children[0].value, "[[p1-b1]]", "代码里不换");
  assert.equal(tree.children[1].children[1].url, "x", "已有链接不动");
  assert.equal(tree.children[2].children.length, 1, "没写完的照原样（并成一段字）");
  assert.equal(citeFromHref(`${CITE_HREF_PREFIX}${encodeURIComponent("a#1")}`), "a#1");
  assert.equal(citeFromHref("#retainpdf-page=3"), null);
});

test("「第 2 句」「第 2–4 句」「整段」；浮卡里那几句前后各留一些，太长写「…」", () => {
  assert.equal(citationLabel({ sentences: [2, 2], sentenceCount: 5 }), "第 2 句");
  assert.equal(citationLabel({ sentences: [2, 4], sentenceCount: 5 }), "第 2–4 句");
  assert.equal(citationLabel({ sentences: [1, 5], sentenceCount: 5 }), "整段");
  assert.equal(citationLabel({}), "整段");
  const long = `${"a".repeat(200)}HIT${"b".repeat(200)}`;
  const clip = clipAround(long, [200, 203], 10);
  assert.deepEqual(clip, { before: `…${"a".repeat(10)}`, hit: "HIT", after: `${"b".repeat(10)}…` });
  assert.deepEqual(clipAround("短的", [0, 2]), { before: "", hit: "短的", after: "" });
  assert.equal(clipAround("没有位置", null).hit, "");
});

test("查出处：同一刻要的攒成一批（一次最多 50 个），同一处只查一次；没回来的算查不到；查失败的下次再查", async () => {
  const calls = [];
  let fail = false;
  const resolver = createCitationResolver(async (refs) => {
    calls.push([...refs]);
    if (fail) throw new Error("断网");
    return refs.filter((ref) => ref !== "gone").map((ref) => ({ ref, found: true, page: 1 }));
  });
  const many = Array.from({ length: 52 }, (_, index) => `p${index}`);
  const results = await Promise.all([...many, "p0", "gone"].map((ref) => resolver.get(ref)));
  assert.deepEqual(calls.map((batch) => batch.length), [50, 3], "52 个不同的 + 一个查不到的，重复的不再要");
  assert.equal(results.at(-1).found, false);
  await resolver.get("p1");
  assert.equal(calls.length, 2, "查过的不再查");
  fail = true;
  await assert.rejects(resolver.get("new"), /断网/);
  fail = false;
  assert.equal((await resolver.get("new")).found, true, "失败的下次再查");
});

test("角标：查到的是能点的号，点了交给宿主；查不到的照普通字；宿主没给出处的只画号", async () => {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/" });
  const keys = ["window", "document", "navigator", "HTMLElement", "Element", "Node", "Event", "MouseEvent", "KeyboardEvent", "FocusEvent", "PointerEvent", "MutationObserver", "CustomEvent", "NodeFilter", "DocumentFragment", "HTMLInputElement"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const React = await import("react");
    const { act } = React;
    const { createRoot } = await import("react-dom/client");
    const { AskCitationContext, AskCitationLink } = await import("../../../packages/ask/src/window/AskCitation.tsx");
    const opened = [];
    const host = {
      resolver: createCitationResolver(async (refs) => refs.map((ref) => (ref === "bad" ? { ref, found: false } : { ref, found: true, page: 3, sentences: [2, 2], sentenceCount: 4 }))),
      resolve: async () => [],
      open: (citation) => opened.push(citation.ref),
    };
    const root = createRoot(document.getElementById("root"));
    const view = (value) => React.createElement(AskCitationContext.Provider, { value },
      React.createElement(AskCitationLink, { citeRef: "p3-b1#2" }, "1"),
      React.createElement(AskCitationLink, { citeRef: "bad" }, "2"));
    await act(async () => root.render(view(host)));
    await act(async () => new Promise((resolve) => setTimeout(resolve, 60)));
    const cite = document.querySelector("button.ask-cite");
    assert.equal(cite.textContent, "1");
    assert.equal(cite.getAttribute("aria-label"), "出处 1：第 3 页第 2 句");
    assert.equal(document.querySelector(".ask-cite-missing").textContent, "[[bad]]", "查不到的照普通字");
    await act(async () => cite.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })));
    assert.deepEqual(opened, ["p3-b1#2"]);
    await act(async () => root.render(view(null)));
    assert.equal(document.querySelectorAll("sup.ask-cite[data-static='true']").length, 2, "没给出处：只画号");
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});
