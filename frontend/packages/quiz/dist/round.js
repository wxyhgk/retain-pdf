// 做一道题的过程（纯函数）：答 → 错了给提示、能再答 → 对了、或看了答案。
// 判分：没看提示答对 good，看过提示答对 hard，答错、不知道、看答案 again。
import { squash } from "./text.js";
/** 填空错这么多次就给答案。 */
const FILL_TRIES = 3;
const LOOK_AGAIN = "和书里的对不上，看看标黄的那一处。";
/** 对着要点自己评的：简答、推导，和书里没有答案的习题。 */
export function selfJudged(question) {
    return question.kind === "short" || question.kind === "derive";
}
/** 有没有东西可以对（要点、步骤、参考答案）；书里的习题没有。 */
export function hasReference(question) {
    return Boolean(question.steps.length || question.rubric.length || (typeof question.answer === "string" && question.answer));
}
export const newRound = () => ({ phase: "asking", answer: null, tried: [], misses: 0, hintLevel: 0, tip: "", result: null });
const plain = (text) => squash(text).replace(/^[.。:：]+|[.。:：!！]+$/g, "");
function sameAnswer(given, accepted) {
    const [a, b] = [plain(given), plain(accepted)];
    if (!a)
        return false;
    return a === b || (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(a) && /^[-+]?(\d+\.?\d*|\.\d+)$/.test(b) && Number(a) === Number(b));
}
/** 每个空对不对。 */
export function blankResults(question, answer) {
    const given = Array.isArray(answer) ? answer : [];
    return question.blanks.map((blank, index) => blank.accept.some((accepted) => sameAnswer(given[index] ?? "", accepted)));
}
export function isRight(question, answer) {
    if (question.kind === "choice")
        return typeof answer === "number" && Boolean(question.options[answer]?.correct);
    if (question.kind === "judge")
        return typeof answer === "boolean" && answer === question.answer;
    return question.kind === "fill" && question.blanks.length > 0 && blankResults(question, answer).every(Boolean);
}
/** 还有没有没看过的提示（答题之前能要的）。 */
export const hasHint = (question, round) => round.phase === "asking" && round.hintLevel < question.hints.length;
export function giveHint(question, round) {
    return hasHint(question, round) ? { ...round, hintLevel: round.hintLevel + 1, tip: question.hints[round.hintLevel] } : round;
}
export function submitAnswer(question, round, answer) {
    if (round.phase === "done" || round.phase === "judging")
        return round;
    if (selfJudged(question))
        return { ...round, answer, phase: "judging" };
    if (typeof answer === "number" && round.tried.includes(answer))
        return round;
    if (isRight(question, answer))
        return { ...round, answer, phase: "done", tip: "", result: "right" };
    const misses = round.misses + 1;
    const tried = typeof answer === "number" ? [...round.tried, answer] : round.tried;
    // 只剩一个能选的了（判断题错一次就是）：再选没有意思，直接给答案。
    const over = question.kind === "judge" || (question.kind === "choice" ? tried.length >= question.options.length - 1 : misses >= FILL_TRIES);
    if (over)
        return { ...round, answer, tried, misses, phase: "done", tip: "", result: "wrong" };
    const why = typeof answer === "number" ? question.options[answer]?.why : "";
    return { ...round, answer, tried, misses, phase: "missed", hintLevel: round.hintLevel + 1, tip: why || question.hints[Math.min(misses, question.hints.length) - 1] || LOOK_AGAIN };
}
export const tryAgain = (round) => (round.phase === "missed" ? { ...round, phase: "asking" } : round);
/** 不知道、直接看答案。自己评的题先给要点看，记成不会。 */
export function showAnswer(round) {
    return round.phase === "done" ? round : { ...round, phase: "done", tip: "", result: round.misses ? "wrong" : "unknown" };
}
export const judgeSelf = (round, right) => (round.phase === "judging" || round.phase === "asking" ? { ...round, phase: "done", tip: "", result: right ? "right" : "wrong" } : round);
export function ratingOf(result, hintLevel) {
    return result !== "right" ? "again" : hintLevel > 0 ? "hard" : "good";
}
/** 这一轮记成一次作答。答错过、没答完就走的也算（again）；一下都没答的不算，回 null。 */
export function attemptOf(question, round, id, at) {
    const result = round.result ?? (round.misses ? "wrong" : null);
    if (!result)
        return null;
    return { id, questionId: question.id, at: at.toISOString(), answer: round.answer, result, hintLevel: round.hintLevel, confidence: null, rating: ratingOf(result, round.hintLevel) };
}
