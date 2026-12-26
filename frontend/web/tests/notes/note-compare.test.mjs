/** 一条笔记的两份正文：两边都改了怎么合成一份（mergeNote），旧的和现在差在哪怎么画（drawDiff）。 */
import test from "node:test";
import assert from "node:assert/strict";
import { mergeNote } from "../../../packages/notes/dist/markdown/three-way-merge.js";
import { installNoteDom } from "./editor-dom.mjs";

test("改的不是同一处：两边的都收进来", () => {
  assert.deepEqual(mergeNote("甲\n\n乙\n\n丙", "甲改\n\n乙\n\n丙", "甲\n\n乙\n\n丙改"), { body: "甲改\n\n乙\n\n丙改", mix: "joined" });
  assert.deepEqual(mergeNote("甲\n\n乙", "甲\n\n乙\n\n我加的", "别处加的\n\n甲\n\n乙"), { body: "别处加的\n\n甲\n\n乙\n\n我加的", mix: "joined" });
  assert.deepEqual(mergeNote("- 一\n- 二\n- 三", "- 一\n- 二改\n- 三", "- 一\n- 二\n- 三\n- 四"), { body: "- 一\n- 二改\n- 三\n- 四", mix: "joined" }, "列表按条");
});

test("同一段都改了：别处的在上、自己的在下，两份都留；没有底稿也一样", () => {
  assert.deepEqual(mergeNote("重力", "重力可以不管。", "要算重力。"), { body: "要算重力。\n\n重力可以不管。", mix: "both" });
  assert.deepEqual(mergeNote("", "新写的", "旧批注"), { body: "旧批注\n\n新写的", mix: "both" });
});

test("不重复：两边写了一样的只留一份，接着往下写的用长的那份", () => {
  assert.deepEqual(mergeNote("甲", "甲\n\n乙", "甲\n\n乙\n\n丙"), { body: "甲\n\n乙\n\n丙", mix: "joined" });
  assert.deepEqual(mergeNote("甲", "甲\n\n乙\n\n丙", "甲\n\n乙"), { body: "甲\n\n乙\n\n丙", mix: null });
  assert.deepEqual(mergeNote("甲", "甲乙丙", "甲乙"), { body: "甲乙丙", mix: null });
  assert.deepEqual(mergeNote("甲", "甲改", "甲改"), { body: "甲改", mix: null });
});

test("一边删、一边改：改过的留着", () => {
  assert.deepEqual(mergeNote("甲\n\n乙", "甲", "甲\n\n乙改"), { body: "甲\n\n乙改", mix: "joined" });
  assert.deepEqual(mergeNote("甲\n\n乙", "甲\n\n乙改", "甲"), { body: "甲\n\n乙改", mix: null });
});

async function compared(old, now, check) {
  const { restore } = installNoteDom();
  try {
    const { drawDiff } = await import("../../../packages/notes/dist/view/compare.js");
    const host = document.createElement("div");
    host.append(drawDiff(old, now));
    const texts = (side) => [...host.querySelectorAll(`[data-diff="${side}"]`)].map((node) => node.textContent);
    await check(host, { now: texts("now"), old: texts("old") });
  } finally {
    restore();
  }
}

test("改了几个字：只标改了的，两头照旧", () => compared("碰撞时间很短，**重力**也要算进去。", "碰撞时间很短，**重力**可以先不管。", (host, marks) => {
  assert.equal(host.children.length, 1);
  assert.deepEqual(marks, { now: ["可以先不管"], old: ["也要算进去"] });
  assert.equal(host.querySelector("strong").textContent, "重力");
}));

test("加了一段、删了一段：整段标；不像的不硬凑在一起", () => compared("第一段话在这里。\n\n重力也是外力，要算进去。", "第一段话在这里。\n\n总动量守恒看条件。\n\n又加一段新的内容。", (host, marks) => {
  assert.deepEqual(marks.now, ["总动量守恒看条件。", "又加一段新的内容。"]);
  assert.deepEqual(marks.old, ["重力也是外力，要算进去。"]);
  assert.equal(host.firstChild.outerHTML, "<p>第一段话在这里。</p>");
}));

test("列表、表格进去比；公式算一个字；打没打勾看得出", async () => {
  await compared("- 第一条内容\n- 第二条内容", "- 第一条内容\n- 第二条内容改\n- 第三条完全新的", (host, marks) => {
    assert.equal(host.querySelectorAll("ul").length, 1);
    assert.deepEqual(marks, { now: ["改", "第三条完全新的"], old: [] });
  });
  await compared("|a|b|\n|--|--|\n|1|2|", "|a|b|\n|--|--|\n|1|3|", (host, marks) => {
    assert.equal(host.querySelectorAll("table").length, 1);
    assert.deepEqual(marks, { now: ["3"], old: ["2"] });
  });
  await compared("能量是 $E=mc^2$ 这个式子", "能量是 $E=mc^3$ 这个式子", (host) => {
    assert.deepEqual([...host.querySelectorAll("[data-diff]")].map((node) => [node.dataset.diff, node.getAttribute("aria-label")]), [["now", "E=mc^3"], ["old", "E=mc^2"]]);
  });
  await compared("- [ ] 复习", "- [x] 复习", (host) => {
    assert.deepEqual([...host.querySelectorAll("li")].map((item) => [item.dataset.diff, item.dataset.checked]), [["now", "true"], ["old", "false"]]);
  });
});

test("出处角标前面多了一个，后面的只是号码变了：不算改过", () => compared("甲在这里说过[[p1-b1]]。", "先看别的地方[[p2-b2]]。\n\n甲在这里说过[[p1-b1]]。", (host, marks) => {
  assert.deepEqual(marks.old, []);
  assert.equal(host.querySelectorAll("[data-diff]").length, 1);
}));
