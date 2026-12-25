// 这本书的题和作答：打开书时读一次，之后改内存、排着存。没存成的留着，能再存一次；删了能撤销。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { recordsOf, type Attempt, type LearningRecords, type LearningStorePort, type Question, type QuestionRecord } from "@retainpdf/quiz";

export type QuizBook = LearningRecords & {
  status: "loading" | "ready" | "failed";
  /** 每道做过的题最近一次的结果、错过几次。 */
  records: ReadonlyMap<string, QuestionRecord>;
  /** 没存成（或没读出来）的原因；空的是都存好了。 */
  problem: string;
  retry: () => void;
  add: (questions: readonly Question[]) => void;
  /** 同一轮作答编号一样，后来的盖掉前面的。 */
  record: (attempt: Attempt) => void;
  remove: (ids: readonly string[]) => void;
};

const EMPTY: LearningRecords = { questions: [], attempts: [] };
const reasonOf = (error: unknown): string => (error instanceof Error ? error.message : String(error)) || "浏览器没存成";

function merge(current: LearningRecords, more: Partial<LearningRecords>): LearningRecords {
  const put = <T extends { id: string }>(list: T[], added: readonly T[] = []): T[] => {
    if (!added.length) return list;
    const ids = new Set(added.map(({ id }) => id));
    return [...list.filter(({ id }) => !ids.has(id)), ...added];
  };
  return { questions: put(current.questions, more.questions), attempts: put(current.attempts, more.attempts) };
}

export function useQuizBook(port: LearningStorePort | null, documentId: string, offerUndo: (label: string, restore: () => Promise<void>) => void): QuizBook {
  const [data, setData] = useState(EMPTY);
  const [status, setStatus] = useState<QuizBook["status"]>("loading");
  const [problem, setProblem] = useState("");
  /** 还没存进去的。 */
  const waiting = useRef(EMPTY);
  const saving = useRef<Promise<void> | null>(null);
  const open = useRef(documentId);
  open.current = documentId;

  const load = useCallback(async () => {
    if (!port || !documentId) return;
    setStatus("loading");
    try {
      const loaded = await port.load(documentId);
      if (open.current !== documentId) return;
      setData((current) => merge(loaded, current));
      setStatus("ready");
      setProblem("");
    } catch (error) {
      if (open.current !== documentId) return;
      setStatus("failed");
      setProblem(`以前的题没读出来：${reasonOf(error)}`);
    }
  }, [port, documentId]);
  useEffect(() => {
    setData(EMPTY);
    setProblem("");
    void load();
  }, [load]);

  const flush = useCallback((): void => {
    if (!port || saving.current) return;
    const batch = waiting.current;
    if (!batch.questions.length && !batch.attempts.length) return;
    waiting.current = EMPTY;
    saving.current = port.save(batch).then(() => {
      saving.current = null;
      if (!waiting.current.questions.length && !waiting.current.attempts.length) setProblem("");
      flush();
    }, (error) => {
      saving.current = null;
      // 排在后面的更新，盖在没存成的上面。
      waiting.current = merge(batch, waiting.current);
      setProblem(`没存下来：${reasonOf(error)}`);
    });
  }, [port]);

  const put = useCallback((more: Partial<LearningRecords>) => {
    setData((current) => merge(current, more));
    waiting.current = merge(waiting.current, more);
    flush();
  }, [flush]);

  const live = useRef(data);
  live.current = data;
  const remove = useCallback((ids: readonly string[]) => {
    const gone = new Set(ids);
    const keep = (from: LearningRecords): LearningRecords => ({ questions: from.questions.filter(({ id }) => !gone.has(id)), attempts: from.attempts.filter(({ questionId }) => !gone.has(questionId)) });
    const taken: LearningRecords = { questions: live.current.questions.filter(({ id }) => gone.has(id)), attempts: live.current.attempts.filter(({ questionId }) => gone.has(questionId)) };
    if (!port || !taken.questions.length) return;
    const from = documentId;
    waiting.current = keep(waiting.current);
    setData(keep);
    void (async () => {
      try {
        await saving.current;
        for (const id of ids) await port.remove(id);
      } catch (error) {
        if (open.current !== from) return;
        setData((current) => merge(current, taken));
        setProblem(`没删成：${reasonOf(error)}`);
        return;
      }
      if (open.current !== from) return;
      offerUndo(ids.length > 1 ? ` ${ids.length} 道题` : "这道题", async () => {
        await port.save(taken);
        if (open.current === from) setData((current) => merge(taken, current));
      });
    })();
  }, [port, documentId, offerUndo]);

  const retry = useCallback(() => {
    if (status === "failed") void load();
    flush();
  }, [status, load, flush]);
  const add = useCallback((questions: readonly Question[]) => put({ questions: [...questions] }), [put]);
  const record = useCallback((attempt: Attempt) => put({ attempts: [attempt] }), [put]);
  const records = useMemo(() => recordsOf(data.attempts), [data.attempts]);
  return useMemo(() => ({ ...data, status, records, problem, retry, add, record, remove }), [data, status, records, problem, retry, add, record, remove]);
}
