// 排期（FSRS，ts-fsrs，MIT）：从作答记录重放，不存。单独一个出口，用到时才加载。
// 不排当天再来一遍的（enable_short_term: false），不加随机（重放两次要一样）。
import { createEmptyCard, fsrs, generatorParameters, Rating } from "ts-fsrs";
import { recordsOf } from "./record.js";
export const SCHEDULE_ALGO = "ts-fsrs@5.4.2";
/** 没做过的题一天最多排这么多进「今天」：一次加进来一节的习题，不一下子全压上来。 */
export const NEW_PER_DAY = 10;
const DAY = 86_400_000;
const GRADES = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good };
const scheduler = fsrs(generatorParameters({ enable_short_term: false, enable_fuzz: false }));
/** 当地的第几天。 */
const dayOf = (date) => Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / DAY);
/** 一道题的作答 → 下次什么时候。同一天做几遍只算第一遍：刚看过答案再答对，不说明记住了。没做过是 null。 */
export function replay(questionId, attempts) {
    const mine = attempts.filter((attempt) => attempt.questionId === questionId).sort((a, b) => a.at.localeCompare(b.at));
    let card = null;
    let lastDay = Number.NaN;
    for (const attempt of mine) {
        const at = new Date(attempt.at);
        if (dayOf(at) === lastDay)
            continue;
        lastDay = dayOf(at);
        card = scheduler.next(card ?? createEmptyCard(at), at, GRADES[attempt.rating]).card;
    }
    if (!card)
        return null;
    return {
        questionId,
        due: card.due.toISOString(),
        card: { stability: card.stability, difficulty: card.difficulty, reps: card.reps, lapses: card.lapses, intervalDays: card.scheduled_days, lastReview: card.last_review?.toISOString() ?? "" },
        algo: SCHEDULE_ALGO,
    };
}
/** 今天的（到期的在前，再是没做过的几道）和以后的（近的在前，排不进今天的新题在最后）。 */
export function reviewPlan(questions, attempts, now) {
    const records = recordsOf(attempts);
    const byQuestion = groupByQuestion(attempts);
    const today = dayOf(now);
    const due = [];
    const later = [];
    const fresh = [];
    let startedToday = 0;
    for (const question of questions) {
        const mine = byQuestion.get(question.id) ?? [];
        const schedule = replay(question.id, mine);
        if (!schedule) {
            fresh.push({ question, misses: 0, days: null });
            continue;
        }
        if (mine.every((attempt) => dayOf(new Date(attempt.at)) === today))
            startedToday += 1;
        const days = Math.max(0, dayOf(new Date(schedule.due)) - today);
        (days ? later : due).push({ question, misses: records.get(question.id)?.misses ?? 0, days, at: schedule.due });
    }
    const soonest = (a, b) => a.at.localeCompare(b.at);
    const room = Math.max(0, NEW_PER_DAY - startedToday);
    const strip = ({ question, misses, days }) => ({ question, misses, days });
    return { today: [...due.sort(soonest).map(strip), ...fresh.slice(0, room)], later: [...later.sort(soonest).map(strip), ...fresh.slice(room)] };
}
function groupByQuestion(attempts) {
    const groups = new Map();
    for (const attempt of attempts)
        groups.set(attempt.questionId, [...(groups.get(attempt.questionId) ?? []), attempt]);
    return groups;
}
export function dueLabel(days) {
    if (days === null)
        return "还没做";
    if (days <= 0)
        return "今天";
    if (days === 1)
        return "明天";
    if (days < 14)
        return `${days} 天后`;
    if (days < 60)
        return `${Math.round(days / 7)} 周后`;
    if (days < 365)
        return `${Math.round(days / 30)} 个月后`;
    return `${Math.round(days / 365)} 年后`;
}
