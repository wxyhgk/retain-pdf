/** 每道做过的题：最近一次的结果、没答上来几次。 */
export function recordsOf(attempts) {
    const records = new Map();
    for (const attempt of [...attempts].sort((a, b) => a.at.localeCompare(b.at))) {
        records.set(attempt.questionId, { last: attempt.result, misses: (records.get(attempt.questionId)?.misses ?? 0) + (attempt.rating === "again" ? 1 : 0) });
    }
    return records;
}
