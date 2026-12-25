/** 做题、判分、排期、存：没看提示答对 good，看过 hard，别的 again；排期从作答重放，两次一样。 */
import test from "node:test";
import assert from "node:assert/strict";

import { attemptOf, blankResults, giveHint, isRight, judgeSelf, newRound, showAnswer, submitAnswer, tryAgain } from "../../../packages/quiz/src/round.ts";
import { recordsOf } from "../../../packages/quiz/src/record.ts";
import { dueLabel, NEW_PER_DAY, replay, reviewPlan } from "../../../packages/quiz/src/schedule.ts";
import { createIndexedDbStore, createMemoryStore } from "../../../packages/quiz/src/store.ts";

const base = { documentId: "doc", stem: "题", options: [], blanks: [], answer: null, steps: [], rubric: [], hints: ["浅的", "深的"], explain: "因为", sources: [], origin: "ai", generator: null, contentHash: "", focus: [], createdAt: "2026-12-01T00:00:00Z" };
const choice = { ...base, id: "q1", kind: "choice", options: [{ text: "甲", correct: false, why: "甲错在这" }, { text: "乙", correct: true, why: "" }, { text: "丙", correct: false, why: "丙错在这" }] };
const fill = { ...base, id: "q2", kind: "fill", stem: "____ 和 ____", blanks: [{ accept: ["3.0", "三"] }, { accept: ["$E_0$"] }] };
const rate = (question, round) => {
  const attempt = attemptOf(question, round, "a", new Date("2026-12-25T10:00:00Z"));
  return attempt && [attempt.result, attempt.rating, attempt.hintLevel];
};

test("选择：一次答对 good；看了提示 hard；答错给这个选项的原因，再选对也是 hard", () => {
  assert.deepEqual(rate(choice, submitAnswer(choice, newRound(), 1)), ["right", "good", 0]);
  const hinted = giveHint(choice, newRound());
  assert.equal(hinted.tip, "浅的");
  assert.deepEqual(rate(choice, submitAnswer(choice, hinted, 1)), ["right", "hard", 1]);
  const missed = submitAnswer(choice, newRound(), 0);
  assert.deepEqual([missed.phase, missed.tip, missed.tried], ["missed", "甲错在这", [0]]);
  const again = tryAgain(missed);
  assert.equal(submitAnswer(choice, again, 0), again, "划掉的不能再选");
  assert.deepEqual(rate(choice, submitAnswer(choice, again, 1)), ["right", "hard", 1]);
});

test("选到只剩一个、直接看答案、没答完就走，都是 again；一下没答不记", () => {
  const twice = submitAnswer(choice, tryAgain(submitAnswer(choice, newRound(), 0)), 2);
  assert.deepEqual([twice.phase, rate(choice, twice)[1]], ["done", "again"]);
  const missed = submitAnswer(choice, newRound(), 0);
  assert.deepEqual(rate(choice, showAnswer(missed)), ["wrong", "again", 1]);
  assert.deepEqual(rate(choice, missed), ["wrong", "again", 1]);
  assert.deepEqual(rate(choice, showAnswer(newRound())), ["unknown", "again", 0]);
  assert.equal(rate(choice, newRound()), null);
});

test("填空：数字按数比，全角、空格、$ 不算；错三次给答案。判断错一次就给。简答自己评", () => {
  assert.deepEqual(blankResults(fill, ["３", "E_0"]), [true, true]);
  assert.deepEqual(blankResults(fill, ["30", ""]), [false, false]);
  let round = newRound();
  for (let i = 0; i < 2; i += 1) round = tryAgain(submitAnswer(fill, round, ["1", "2"]));
  assert.equal(round.phase, "asking");
  assert.equal(submitAnswer(fill, round, ["1", "2"]).phase, "done");
  const judge = { ...base, id: "q3", kind: "judge", answer: false };
  assert.equal(isRight(judge, false), true);
  assert.deepEqual([submitAnswer(judge, newRound(), true).phase, submitAnswer(judge, newRound(), true).result], ["done", "wrong"]);
  const short = { ...base, id: "q4", kind: "short", answer: "参考", rubric: ["一"] };
  const judging = submitAnswer(short, newRound(), "我写的");
  assert.equal(judging.phase, "judging");
  assert.deepEqual(rate(short, judgeSelf(judging, true)), ["right", "good", 0]);
  assert.deepEqual(rate(short, judgeSelf(judging, false)), ["wrong", "again", 0]);
});

const attempt = (id, questionId, at, rating) => ({ id, questionId, at, answer: null, result: rating === "again" ? "wrong" : "right", hintLevel: 0, confidence: null, rating });

test("排期：从作答重放，先后打乱也一样；同一天只算第一遍；答不上来的隔天再来", () => {
  const attempts = [attempt("a", "q", "2026-12-01T10:00:00Z", "good"), attempt("b", "q", "2026-12-05T10:00:00Z", "good"), attempt("c", "q", "2026-12-05T10:05:00Z", "again")];
  const first = replay("q", attempts);
  assert.deepEqual(replay("q", [...attempts].reverse()), first);
  assert.deepEqual(replay("q", attempts.slice(0, 2)), first);
  assert.ok(first.card.intervalDays > 4);
  assert.match(first.algo, /^ts-fsrs@/);
  assert.equal(replay("q", [attempts[0]]).card.lapses, 0);
  assert.equal(replay("q", [attempt("a", "q", "2026-12-01T10:00:00Z", "again")]).card.intervalDays, 1);
  assert.equal(replay("别的", attempts), null);
  assert.deepEqual(recordsOf(attempts).get("q"), { last: "wrong", misses: 1 });
});

test("今天的和以后的：到期的在前，新题一天最多排这么多；日子写成人话", () => {
  const now = new Date("2026-12-25T10:00:00Z");
  const questions = [{ ...choice, id: "due" }, { ...choice, id: "later" }, ...Array.from({ length: NEW_PER_DAY + 2 }, (_, index) => ({ ...choice, id: `new${index}` }))];
  const plan = reviewPlan(questions, [attempt("a", "due", "2026-12-20T10:00:00Z", "again"), attempt("b", "later", "2026-12-25T09:00:00Z", "good")], now);
  assert.deepEqual([plan.today[0].question.id, plan.today[0].misses, plan.today.length], ["due", 1, NEW_PER_DAY], "今天已经做过一道新的");
  assert.equal(plan.later[0].question.id, "later");
  assert.ok(plan.later[0].days > 0);
  assert.equal(plan.later.at(-1).days, null);
  assert.deepEqual([0, 1, 3, 14, 90, 400, null].map(dueLabel), ["今天", "明天", "3 天后", "2 周后", "3 个月后", "1 年后", "还没做"]);
});

test("存：按书读；删一道连它的作答，再存回来就是撤销；浏览器存不了时说原因", async () => {
  const store = createMemoryStore();
  await store.save({ questions: [choice, { ...fill, documentId: "别的书" }], attempts: [attempt("a", "q1", "2026-12-01T10:00:00Z", "good")] });
  const loaded = await store.load("doc");
  assert.deepEqual([loaded.questions.map(({ id }) => id), loaded.attempts.length], [["q1"], 1]);
  await store.remove("q1");
  assert.deepEqual(await store.load("doc"), { questions: [], attempts: [] });
  await store.save(loaded);
  assert.deepEqual(await store.load("doc"), loaded);
  await assert.rejects(createIndexedDbStore(() => undefined).load("doc"), /不能在本机存/);
  await assert.rejects(createIndexedDbStore(() => ({ open() { throw Object.assign(new Error("x"), { name: "SecurityError" }); } })).load("doc"), /隐私窗口/);
});
