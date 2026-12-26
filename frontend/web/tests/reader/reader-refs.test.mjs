/** 文献号「[12]」（2026-12-26）：认得准的才标；连号、并列的一起；每章各编各的号整本不标；文献表自己的号不标。 */
import test from "node:test";
import assert from "node:assert/strict";

import { buildRefIndex, citedNumbers, refTextMarks } from "../../../packages/reader/src/shared/content/reader-refs.ts";

const entry = (number, page = 30, over = {}) => ({ itemId: `r${page}-${number}`, regionType: "text", subType: "reference_entry", source: { page, text: `[${number}] 作者甲 ${number}`, bbox: [0, 0, 1, 1] }, translated: { page, text: "" }, ...over });
const list = Array.from({ length: 20 }, (_, index) => entry(index + 1));

test("认文献表：编号、原文、第几页；一共没几条、重号太多（每章各编各的）就整本不认", () => {
  const index = buildRefIndex(list);
  assert.deepEqual(index.get(12), { number: 12, itemId: "r30-12", page: 30, text: "作者甲 12" });
  assert.equal(buildRefIndex(list.slice(0, 2)).size, 0);
  assert.equal(buildRefIndex([...list, ...list.map((_, at) => entry(at + 1, 60))]).size, 0);
  const once = buildRefIndex([...list, entry(5, 60)]);
  assert.deepEqual([once.has(5), once.size], [false, 19], "只重了一个：那个不认，别的照旧");
});

test("没标是文献的：前后也是一条条编号才算，正文里碰巧拿 [12] 起头的不算", () => {
  const plain = { subType: "" };
  assert.equal(buildRefIndex([1, 2, 3, 4].map((number) => entry(number, 9, plain))).size, 4);
  assert.equal(buildRefIndex([entry(3, 1, plain), entry(9, 2, plain), entry(40, 3, plain)]).size, 0);
});

test("引用处：并列的、连号的一起；有一个不在表里就不标；文献表自己开头的号不标，正文里 [12] 起头的标", () => {
  const index = buildRefIndex(list);
  assert.deepEqual([citedNumbers("13, 18", index), citedNumbers("3–5", index), citedNumbers("3, 99", index), citedNumbers("5-3", index)], [[13, 18], [3, 4, 5], [], []]);
  const marks = (text, page) => refTextMarks(text, page, index).map(({ start, end, attrs }) => [text.slice(start, end), attrs["data-ref"]]);
  assert.deepEqual(marks("见 [12] 和 [3–5]，区间 [0, 1]。", 4), [["[12]", "12"], ["[3–5]", "3,4,5"]]);
  assert.deepEqual(marks("[12] 作者甲", 30), []);
  assert.deepEqual(marks("[12] 说过", 4), [["[12]", "12"]]);
});
