// 窗口观察器一次回调里攒了同一页的好几条（packages/reader/src/pdf/page-moves.ts）：只认最后一条。
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";

import { latestPageMoves } from "../../../packages/reader/src/pdf/page-moves.ts";
import { READER_PAGE_ATTR } from "../../../packages/reader/src/pdf/reader-dom-contract.ts";

const { document } = new JSDOM("").window;
const slot = (page) => { const el = document.createElement("div"); el.setAttribute(READER_PAGE_ATTR, String(page)); return el; };
const move = (target, isIntersecting) => ({ target, isIntersecting });

test("同一页先出去又进来，算进来；先进来又出去，算出去", () => {
  const ten = slot(10); const eleven = slot(11);
  const now = new Map([[10, ten], [11, eleven]]);
  assert.deepEqual(
    latestPageMoves([move(ten, false), move(eleven, true), move(ten, true), move(eleven, false)], (page) => now.get(page)),
    { entering: [10], leaving: [11] },
  );
});

test("换过页槽的，旧页槽迟到的「出去」不算", () => {
  const old = slot(10); const fresh = slot(10);
  assert.deepEqual(latestPageMoves([move(fresh, true), move(old, false)], () => fresh), { entering: [10], leaving: [] });
});

test("没有页码的不算", () => {
  assert.deepEqual(latestPageMoves([move(document.createElement("div"), true)], () => undefined), { entering: [], leaving: [] });
});
