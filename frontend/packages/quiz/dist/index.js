// @retainpdf/quiz：题库和复习的规则。不认识阅读页：材料是块和字，问模型、排公式、存东西都从端口来。
// 排期单独一个出口 @retainpdf/quiz/schedule（带着 ts-fsrs，用到才加载）。
export * from "./types.js";
export { buildMaterial } from "./material.js";
export { MAX_QUESTIONS, PROMPT_VERSION, quizPrompt, retryPrompt } from "./prompt.js";
export { BLANK, checkQuestion, readQuestions } from "./validate.js";
export { contentHash, generateQuestions, MAX_ROUNDS } from "./generate.js";
export { attemptOf, blankResults, giveHint, hasHint, hasReference, isRight, judgeSelf, newRound, ratingOf, selfJudged, showAnswer, submitAnswer, tryAgain } from "./round.js";
export { recordsOf } from "./record.js";
export { exerciseQuestion, exercisesNear, findExercises } from "./exercises.js";
export { createIndexedDbStore, createMemoryStore } from "./store.js";
export { newId, squash } from "./text.js";
