/** 认书里的习题：看块的种类、开头的字、编号连不连着。书是编的。 */
import test from "node:test";
import assert from "node:assert/strict";

import { exerciseQuestion, exercisesNear, findExercises } from "../../../packages/quiz/src/exercises.ts";

const book = (...rows) => rows.map(([page, sub, text], index) => ({ ref: `b${index}`, page, sub, text }));
const seen = (exercises) => exercises.map(({ no, refs }) => [no, refs.length]);

test("自己写着题号的：一段说完、后面是正文就停；没说完的跟着公式和小题", () => {
  assert.deepEqual(seen(findExercises(book(
    [1, "body", "Exercise 2.1 Boil the kettle and wait."],
    [1, "body", "The kettle is an old device."],
    [1, "body", "习题 3 求下式的值："],
    [1, "display_formula", "$$a+b$$"],
    [1, "body", "其中 a 是茶叶，b 是水"],
    [2, "heading", "下一节"],
    [2, "body", "正文。"],
  ))), [["2.1", 1], ["3", 3]]);
});

test("「习题」标题底下连着编号的；正文里的数字、年份不算；答案那一节不要", () => {
  assert.deepEqual(seen(findExercises(book(
    [8, "body", "1. 这是正文里的列表"],
    [9, "heading", "习题"],
    [9, "body", "1. 茶为什么会凉？"],
    [9, "body", "(a) 先想空气"],
    [9, "body", "1998 年的茶不算。"],
    [9, "page_number", "9"],
    [10, "body", "2. 壶盖为什么有孔？"],
    [10, "heading", "Section 2"],
    [10, "body", "3. 泡几分钟？"],
    [11, "heading", "Answers to problems"],
    [11, "body", "1. 因为散热"],
  ))), [["1", 3], ["2", 1], ["3", 1]]);
  assert.deepEqual(findExercises(book([1, "body", "没有习题的书。"], [2, "heading", "Solutions"])), []);
});

test("正读的这一节有就给这一节的，没有就往上找一章；都没有是 null", () => {
  const exercises = [{ no: "1", page: 9, refs: ["a"] }, { no: "2", page: 30, refs: ["b"] }];
  const ranges = [{ title: "1.2 泡茶", from: 3, to: 4 }, { title: "第一章", from: 1, to: 10 }];
  assert.deepEqual(exercisesNear(exercises, ranges, 3), { title: "第一章", exercises: [exercises[0]] });
  assert.equal(exercisesNear(exercises, ranges, 20), null);
});

test("加进题库的：几块接起来，没有答案，出处是整块；没有字的不要", () => {
  const options = { documentId: "doc", pane: "translated", textOf: (ref) => ({ a: "茶为什么会凉？", b: "" }[ref] ?? ""), pageOf: () => 9 };
  const question = exerciseQuestion({ no: "1", page: 9, refs: ["a", "b"] }, options);
  assert.deepEqual([question.kind, question.origin, question.stem, question.answer, question.focus], ["short", "book", "茶为什么会凉？", "", ["a", "b"]]);
  assert.deepEqual(question.sources[0], { ref: "a", page: 9, quote: "", pane: "translated" });
  assert.equal(exerciseQuestion({ no: "1", page: 9, refs: ["a"] }, options).contentHash, question.contentHash);
  assert.equal(exerciseQuestion({ no: "2", page: 9, refs: ["b"] }, options), null);
});
