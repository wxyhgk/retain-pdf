// 从作答记录里看：这道题现在会不会、错过几次。不用排期（不带进 ts-fsrs）。
import type { Attempt, AttemptResult } from "./types.js";

export type QuestionRecord = { last: AttemptResult; misses: number };

/** 每道做过的题：最近一次的结果、没答上来几次。 */
export function recordsOf(attempts: readonly Attempt[]): Map<string, QuestionRecord> {
  const records = new Map<string, QuestionRecord>();
  for (const attempt of [...attempts].sort((a, b) => a.at.localeCompare(b.at))) {
    records.set(attempt.questionId, { last: attempt.result, misses: (records.get(attempt.questionId)?.misses ?? 0) + (attempt.rating === "again" ? 1 : 0) });
  }
  return records;
}
