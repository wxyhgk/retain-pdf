// @retainpdf/quiz：题库和复习的规则。不认识阅读页：材料是块和字，问模型、排公式、存东西都从端口来。
// 排期单独一个出口 @retainpdf/quiz/schedule（带着 ts-fsrs，用到才加载）。
export * from "./types.js";
export { buildMaterial, type Material, type MaterialBlock } from "./material.js";
export { MAX_QUESTIONS, PROMPT_VERSION, quizPrompt, retryPrompt, type RejectedQuestion } from "./prompt.js";
export { BLANK, checkQuestion, readQuestions, type DraftQuestion, type MathCheck } from "./validate.js";
export { contentHash, generateQuestions, MAX_ROUNDS, type GenerateOptions, type QuizAsk } from "./generate.js";
export { attemptOf, blankResults, giveHint, hasHint, hasReference, isRight, judgeSelf, newRound, ratingOf, selfJudged, showAnswer, submitAnswer, tryAgain, type Round } from "./round.js";
export { recordsOf, type QuestionRecord } from "./record.js";
export { exerciseQuestion, exercisesNear, findExercises, type Exercise, type ExerciseBlock, type PageRange } from "./exercises.js";
export { createIndexedDbStore, createMemoryStore, type LearningRecords, type LearningStorePort } from "./store.js";
export { newId, squash } from "./text.js";
