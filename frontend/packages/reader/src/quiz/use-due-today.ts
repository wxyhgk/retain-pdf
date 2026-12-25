// 今天该复习的几题（右上角「今天复习 3」）：排期的库（ts-fsrs）有题才加载；过了半夜跟着变。
import { useEffect, useState } from "react";
import type { Attempt, Question } from "@retainpdf/quiz";

const NONE: readonly string[] = [];
const EVERY = 10 * 60_000;

export function useDueToday(questions: readonly Question[], attempts: readonly Attempt[]): readonly string[] {
  const [due, setDue] = useState<readonly string[]>(NONE);
  useEffect(() => {
    if (!questions.length) {
      setDue(NONE);
      return undefined;
    }
    let stale = false;
    const read = () => void import("@retainpdf/quiz/schedule").then(({ reviewPlan }) => {
      if (stale) return;
      const next = reviewPlan(questions, attempts, new Date()).today.map(({ question }) => question.id);
      setDue((current) => (current.length === next.length && current.every((id, index) => id === next[index]) ? current : next));
    }).catch(() => {});
    read();
    const timer = setInterval(read, EVERY);
    return () => {
      stale = true;
      clearInterval(timer);
    };
  }, [questions, attempts]);
  return due;
}
