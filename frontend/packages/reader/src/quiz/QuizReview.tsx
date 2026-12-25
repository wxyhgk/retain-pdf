// 复习：批注面板最上面那一块。今天该看的、以后的（写几天后）、正读这一节的习题。没有题、也没有习题时什么都不画。
import { useEffect, useMemo, useState, type ReactElement } from "react";
import { exerciseQuestion, exercisesNear, findExercises, type Question } from "@retainpdf/quiz";
import { dueLabel, reviewPlan, type ReviewItem } from "@retainpdf/quiz/schedule";
import { DeleteIcon, ITEM_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import { useReaderApi } from "../extensions/registry.js";
import { blockText, exerciseBlocks, sectionRanges } from "./quiz-blocks.js";
import { QuizText } from "./QuizQuestion.js";
import type { QuizBook } from "./use-quiz-book.js";

/** 收着时今天、以后各露几道。 */
const TODAY_SHOWN = 5;
const LATER_SHOWN = 3;
const MINUTE = 60_000;

/** 单子上只写一行多：题干的头一段，空写成横线。 */
const titleOf = (question: Question): string => question.stem.split(/\n\s*\n/)[0].replace(/_{3,}/g, "＿＿");

function noteOf({ question, misses, days }: ReviewItem, today: boolean): string {
  if (!today) return dueLabel(days);
  if (misses) return `错过 ${misses} 次`;
  if (question.origin === "book") return "习题";
  return question.kind === "short" || question.kind === "derive" ? "自己写" : `第 ${question.sources[0]?.page ?? 0} 页`;
}

function Rows({ items, shown, today, onOpen, onRemove }: { items: readonly ReviewItem[]; shown: number; today: boolean; onOpen: (id: string) => void; onRemove: (id: string) => void }): ReactElement {
  const [all, setAll] = useState(false);
  const rest = items.length - shown;
  return (
    <>
      <ul className="reader-quiz-rows">
        {(all ? items : items.slice(0, shown)).map((item) => (
          <li key={item.question.id} className="reader-quiz-row">
            <Button className="reader-quiz-row-open" onClick={() => onOpen(item.question.id)}>
              <QuizText inline body={titleOf(item.question)} />
              <span className="reader-quiz-row-note">{noteOf(item, today)}</span>
            </Button>
            <Button className="reader-note-icon reader-quiz-row-remove" aria-label="删掉这道题" title="删掉这道题" onClick={() => onRemove(item.question.id)}><DeleteIcon {...ITEM_ICON} aria-hidden /></Button>
          </li>
        ))}
      </ul>
      {rest > 0 ? <Button className="reader-quiz-link reader-quiz-more" onClick={() => setAll(!all)}>{all ? "收起" : `还有 ${rest} 题`}</Button> : null}
    </>
  );
}

/** 读到第几页（面板开着时跟着滚，隔一会儿看一次）。 */
function useReadingPage(): number {
  const { currentPage, shellEl, resetKey } = useReaderApi();
  const [page, setPage] = useState(currentPage);
  useEffect(() => {
    setPage(currentPage());
    let timer = 0;
    const onScroll = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => setPage(currentPage()), 400);
    };
    shellEl?.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      shellEl?.removeEventListener("scroll", onScroll);
    };
  }, [currentPage, shellEl, resetKey]);
  return page;
}

export default function QuizReview({ book, onStart, onTaken }: {
  book: QuizBook;
  /** 按这个顺序一道道做。 */
  onStart: (ids: readonly string[]) => void;
  /** 这里有没有东西：没有时批注那一行照旧顶在最上面。 */
  onTaken: (taken: boolean) => void;
}): ReactElement | null {
  const { regions, bookmarks, documentId, visibleMode } = useReaderApi();
  const page = useReadingPage();
  // 过了半夜、隔天回来，「今天」要跟着变。
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow((then) => (new Date().getDate() === then.getDate() ? then : new Date())), MINUTE);
    return () => clearInterval(timer);
  }, []);
  const { today, later } = useMemo(() => reviewPlan(book.questions, book.attempts, now), [book.questions, book.attempts, now]);

  const exercises = useMemo(() => findExercises(exerciseBlocks(regions)), [regions]);
  const near = useMemo(() => exercisesNear(exercises, sectionRanges(bookmarks, regions, page), page), [exercises, bookmarks, regions, page]);
  const offered = useMemo(() => {
    if (!near) return null;
    const refs = new Set(near.exercises.map((exercise) => exercise.refs[0]));
    const added = book.questions.filter((question) => question.origin === "book" && refs.has(question.focus[0]));
    const has = new Set(added.map((question) => question.focus[0]));
    return { title: near.title, total: near.exercises.length, added, missing: near.exercises.filter((exercise) => !has.has(exercise.refs[0])) };
  }, [near, book.questions]);
  const addExercises = () => {
    if (!offered) return;
    const byId = new Map(regions.map((region) => [region.itemId, region]));
    const pane = visibleMode === "source" ? "source" : "translated";
    // 差一毫秒：单子按加进来的先后排，和书上的顺序一样。
    const at = Date.now();
    book.add(offered.missing.flatMap((exercise, index) => exerciseQuestion(exercise, {
      documentId,
      pane,
      now: new Date(at + index),
      textOf: (ref) => { const region = byId.get(ref); return region ? blockText(region, pane) : ""; },
      pageOf: (ref) => { const region = byId.get(ref); return region ? (pane === "translated" ? region.translated : region.source).page : exercise.page; },
    }) ?? []));
  };

  const taken = Boolean(book.questions.length || offered);
  useEffect(() => {
    onTaken(taken);
    return () => onTaken(false);
  }, [taken, onTaken]);
  if (!taken) return null;
  const todayIds = today.map(({ question }) => question.id);
  const removeOne = (id: string) => book.remove([id]);
  return (
    <section className="reader-quiz-review" aria-label="复习">
      {today.length ? (
        <>
          <div className="reader-quiz-review-head">
            <strong>今天复习</strong><span>{today.length} 题</span>
            <Button variant="primary" size="sm" className="reader-quiz-go" onClick={() => onStart(todayIds)}>开始</Button>
          </div>
          {/* 从点的那道开始，后面的接着做。 */}
          <Rows today items={today} shown={TODAY_SHOWN} onOpen={(id) => onStart(todayIds.slice(todayIds.indexOf(id)))} onRemove={removeOne} />
        </>
      ) : null}
      {later.length ? (
        <>
          <div className="reader-quiz-review-head"><strong>以后再看</strong><span>{later.length} 题</span></div>
          <Rows today={false} items={later} shown={LATER_SHOWN} onOpen={(id) => onStart([id])} onRemove={removeOne} />
        </>
      ) : null}
      {offered ? (
        <div className="reader-quiz-offer">
          <span title={offered.title}>{offered.title}</span>
          {offered.missing.length ? (
            <Button className="reader-quiz-link" onClick={addExercises}>加上这里的 {offered.missing.length} 道习题</Button>
          ) : (
            <Button className="reader-quiz-link" title="连同做过的记录一起拿掉，能撤销" onClick={() => book.remove(offered.added.map(({ id }) => id))}>拿掉这里的 {offered.added.length} 道习题</Button>
          )}
        </div>
      ) : null}
      {book.problem ? <p className="reader-quiz-status" role="alert">{book.problem}<Button className="reader-quiz-link" onClick={book.retry}>再试一次</Button></p> : null}
    </section>
  );
}
