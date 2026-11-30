/** 足迹和按住看一眼（2026-11-30，用户定）：跳之前记下读到的地方、连跳算一次出门、Alt+← / Alt+→；「去过」同一页留最新的、写在哪一节；
 * 按住能跳的地方翻过去看，松手回原处（足迹里不记），很快按下松开是普通的点。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

import { addVisited, EMPTY_JUMP_HISTORY, recordDeparture, stepJumpHistory } from "../../../packages/reader/src/app/use-jump-journal.ts";
import { sectionOf } from "../../../packages/reader/src/components/react-pdf/ReaderSidebarLists.tsx";

const place = (page, fraction = 0.3, source = "跳走前") => ({ page, fraction, at: page * 1000, source });

test("跳之前记下读到的地方；连跳只记出门前那一处；同一处不重复记；后退、前进", () => {
  let history = recordDeparture(EMPTY_JUMP_HISTORY, place(3), false);
  history = recordDeparture(history, place(40), true);
  assert.deepEqual(history.back.map((entry) => entry.page), [3], "连跳不记中间那处");
  assert.deepEqual(history.visited.map((entry) => entry.page), [40, 3], "去过里都有");
  history = recordDeparture(history, place(3), false);
  assert.deepEqual(history.back.map((entry) => entry.page), [3], "和上一处一样不重复记");
  const back = stepJumpHistory(history, place(40), "back");
  assert.equal(back.to.page, 3);
  assert.deepEqual(back.history.forward.map((entry) => entry.page), [40]);
  const forward = stepJumpHistory(back.history, place(3), "forward");
  assert.equal(forward.to.page, 40);
  assert.equal(stepJumpHistory(forward.history, place(40), "forward"), null, "前面没有了");
  assert.deepEqual(recordDeparture(forward.history, place(7), false).forward, [], "新跳一次清掉前进");
});

test("去过：同一页只留最新的一条，新的在前，最多 30 条；写在哪一节", () => {
  let visited = [];
  for (let page = 1; page <= 35; page += 1) visited = addVisited(visited, place(page));
  visited = addVisited(visited, place(10, 0.8, "目录"));
  assert.equal(visited.length, 30);
  assert.equal(visited[0].page, 10);
  assert.equal(visited.filter((entry) => entry.page === 10).length, 1);
  const outline = [
    { id: "0", title: "第一章", page: 1, level: 1, children: [{ id: "0.0", title: "1.2 节", page: 5, level: 2, children: [] }] },
    { id: "1", title: "第二章", page: 20, level: 1, children: [] },
    { id: "2", title: "没页码", page: null, level: 1, children: [] },
  ];
  assert.equal(sectionOf(outline, 7), "1.2 节");
  assert.equal(sectionOf(outline, 25), "第二章");
  assert.equal(sectionOf([], 3), "");
});

test("按住看一眼：按住 0.25 秒跳过去、浮一行「松手回到第 N 页」、足迹暂停；松手回原处、吞掉随后的 click；很快松手是普通的点", async () => {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/" });
  const keys = ["window", "document", "navigator", "HTMLElement", "Element", "Node", "Event", "MouseEvent", "KeyboardEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  const previousRaf = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (callback) => setTimeout(callback, 0);
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const React = await import("react");
    const { act } = React;
    const { createRoot } = await import("react-dom/client");
    const { ReaderPeekHint, useHoldPeek } = await import("../../../packages/reader/src/app/use-hold-peek.tsx");
    let page = 1;
    let paused = 0;
    const restored = [];
    const journal = {
      here: () => ({ page, fraction: 0.4 }),
      restore: (where) => { restored.push(where.page); page = where.page; return true; },
      pause: () => { paused += 1; return () => { paused -= 1; }; },
    };
    let clicks = 0;
    function View() {
      const { peekingFrom } = useHoldPeek(journal);
      return React.createElement(React.Fragment, null,
        React.createElement("button", { id: "jump", "data-reader-peek": "", onClick: () => { clicks += 1; page = 9; } }, "第 9 页"),
        React.createElement(ReaderPeekHint, { page: peekingFrom }));
    }
    const root = createRoot(document.getElementById("root"));
    await act(async () => root.render(React.createElement(View)));
    const button = document.getElementById("jump");
    const fire = (type, target = button) => target.dispatchEvent(new dom.window.MouseEvent(type, { bubbles: true, cancelable: true, button: 0 }));
    const wait = (ms) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));

    await act(async () => fire("pointerdown"));
    await wait(320);
    assert.equal(clicks, 1, "按住到时候跳过去");
    assert.equal(page, 9);
    assert.equal(paused, 1, "看一眼时足迹不记");
    assert.match(document.querySelector(".reader-peek-hint").textContent, /松手回到第 1 页/);
    await act(async () => fire("pointerup"));
    await wait(30);
    assert.deepEqual(restored.slice(0, 1), [1], "松手回原处");
    assert.equal(page, 1);
    assert.equal(document.querySelector(".reader-peek-hint"), null);
    await act(async () => fire("click"));
    assert.equal(clicks, 1, "松手后浏览器补的 click 吞掉");
    assert.equal(paused, 0);

    await wait(450);
    await act(async () => { fire("pointerdown"); fire("pointerup"); fire("click"); });
    await wait(320);
    assert.equal(clicks, 2, "很快松手是普通的点");
    assert.equal(page, 9, "留在那里");
    assert.equal(document.querySelector(".reader-peek-hint"), null);
    await act(async () => root.unmount());
  } finally {
    globalThis.requestAnimationFrame = previousRaf;
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});
