// 题卡：浮在书页旁边，一次一道题。考考我、复习、点页边圆点重看都是它；第一次用到才加载。
// 每一轮作答边做边存（同一轮一个编号，后面的盖前面的）：答错以后没再答就关掉的，也记着没答上来。
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactElement } from "react";
import {
  attemptOf, giveHint, hasHint, hasReference, judgeSelf, MAX_ROUNDS, newId, newRound, selfJudged, showAnswer, submitAnswer, tryAgain,
  type Material, type Question, type Round,
} from "@retainpdf/quiz";
import { CloseIcon, DeleteIcon, ITEM_ICON, LoadingIcon, SMALL_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import { AskOnceError } from "../ask/ask-once.js";
import type { ReaderAskPort } from "../contracts/ask.js";
import { useReaderApi } from "../extensions/registry.js";
import { placeCard } from "./card-place.js";
import { makeQuestions } from "./make-questions.js";
import { spotOf, type QuizSpot } from "./quiz-blocks.js";
import { QuizQuestion } from "./QuizQuestion.js";
import { roomOf, spotOnScreen, stageOf, type useQuizSource } from "./use-quiz-source.js";
import type { QuizBook } from "./use-quiz-book.js";

export type QuizSession = {
  serial: number;
  kind: "ask" | "review";
  ids: readonly string[];
  /** 考考我：考的那几块；复习没有。 */
  material: Material | null;
  /** 还没有题的时候卡放哪旁边。 */
  spot: QuizSpot | null;
};

const WIDTH = 296;
/** 书页区比这窄（手机）：从底下拉上来。 */
const SHEET_BELOW = 640;

type Place = "sheet" | { left: number; top: number; maxHeight: number };

export default function QuizCard({ session, book, port, source, onClose }: {
  session: QuizSession;
  book: QuizBook;
  port: ReaderAskPort | null;
  source: ReturnType<typeof useQuizSource>;
  onClose: () => void;
}): ReactElement | null {
  const api = useReaderApi();
  const { regions, metadata, visibleMode, documentId, jobId, activePanel } = api;
  const { material } = session;
  const card = useRef<HTMLDivElement | null>(null);
  const [ids, setIds] = useState<readonly string[]>(session.ids);
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState<Round>(newRound);
  const [draft, setDraft] = useState<string[]>([]);
  /** 正在出第几轮；0 是没在出。 */
  const [making, setMaking] = useState(session.ids.length ? 0 : 1);
  const [problem, setProblem] = useState("");
  const sitting = useRef({ id: newId("a"), at: new Date() });
  const running = useRef<AbortController | null>(null);
  const live = useRef({ api, book });
  live.current = { api, book };

  const left = ids.filter((id) => book.questions.some((question) => question.id === id));
  // 从面板里删掉了几道：停在剩下的最后一道；在等新出的题时不往回退。
  const here = left[index] ?? (making || problem ? undefined : left[left.length - 1]);
  const question: Question | null = book.questions.find(({ id }) => id === here) ?? null;

  // —— 出题 ——
  const make = useCallback(async () => {
    if (!material || !port) return;
    const controller = new AbortController();
    running.current = controller;
    setMaking(1);
    setProblem("");
    const focus = new Set(material.focus);
    let made = 0;
    try {
      const { questions, problems } = await makeQuestions({
        port, jobId: live.current.api.jobId, documentId: live.current.api.documentId, material, signal: controller.signal,
        known: live.current.book.questions.filter((old) => old.focus.some((ref) => focus.has(ref))),
        onRound: (at) => { if (!controller.signal.aborted) setMaking(at); },
        onAccepted: (fresh) => {
          live.current.book.add(fresh);
          made += fresh.length;
          if (!controller.signal.aborted) setIds((current) => [...current, ...fresh.map(({ id }) => id)]);
        },
      });
      if (!controller.signal.aborted && !questions.length) setProblem(`出了 ${MAX_ROUNDS} 次都没过检查，没有出成。${problems[0] ? `最后一次的毛病：${problems[0]}。` : ""}换一段，或在提问窗里换个模型再试。`);
    } catch (error) {
      if (!controller.signal.aborted && !made) setProblem(error instanceof AskOnceError || error instanceof Error ? error.message : String(error));
    } finally {
      if (!controller.signal.aborted) setMaking(0);
    }
  }, [material, port]);
  useEffect(() => {
    if (!session.ids.length) void make();
    return () => running.current?.abort();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // —— 做题 ——
  const step = (next: Round) => {
    if (!question || next === round) return;
    setRound(next);
    const attempt = attemptOf(question, next, sitting.current.id, sitting.current.at);
    if (attempt) book.record(attempt);
  };
  const turnTo = (next: number) => {
    setIndex(next);
    setRound(newRound());
    setDraft([]);
    sitting.current = { id: newId("a"), at: new Date() };
  };
  const submit = () => {
    if (!question) return;
    if (question.kind === "fill" ? draft.filter((text) => text.trim()).length === question.blanks.length : selfJudged(question)) step(submitAnswer(question, round, question.kind === "fill" ? draft : draft[0]?.trim() || null));
  };
  const remove = () => {
    if (!question) return;
    const last = left.length === 1;
    book.remove([question.id]);
    if (last && !making) onClose();
    else turnTo(Math.min(index, Math.max(0, left.length - 2)));
  };

  // 答错、看答案、自己评时，书上那一句标黄。书里的习题没有引文，出处就是题自己：不翻过去。
  const revealed = Boolean(question?.sources.some(({ quote }) => quote)) && (round.phase !== "asking" || round.misses > 0);
  const { show, clear } = source;
  useEffect(() => {
    if (question && revealed) void show(question, () => card.current);
    else clear();
  }, [question?.id, revealed, show, clear, visibleMode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => clear, [clear]);

  // —— 放哪 ——
  const [place, setPlace] = useState<Place | null>(null);
  const spot = question?.sources[0] ? spotOf(question.sources[0], { regions, metadata, visibleMode }) : session.spot;
  const spotRef = useRef(spot);
  spotRef.current = spot;
  const settle = useCallback((keep: boolean) => {
    const stage = stageOf(live.current.api);
    const element = card.current;
    if (!stage || !element) return;
    const area = stage.getBoundingClientRect();
    if (area.width < SHEET_BELOW) {
      setPlace("sheet");
      return;
    }
    const room = roomOf(stage);
    const maxHeight = room.bottom - room.top;
    const height = Math.min(element.offsetHeight, maxHeight);
    const at = spotOnScreen(live.current.api, spotRef.current);
    setPlace((current) => {
      // 卡变高了（出了提示）只往上让，不换地方。
      const next = keep && current && current !== "sheet"
        ? { left: current.left, top: Math.min(current.top, Math.max(room.top, room.bottom - height)) }
        : placeCard({ room, page: at?.page ?? null, source: at?.source ?? null, width: WIDTH, height });
      return current && current !== "sheet" && current.left === next.left && current.top === next.top && current.maxHeight === maxHeight ? current : { ...next, maxHeight };
    });
  }, []);
  const spotKey = spot ? `${spot.pane}:${spot.page}` : "";
  useLayoutEffect(() => settle(false), [settle, spotKey, activePanel]);
  useEffect(() => {
    const element = card.current;
    const stage = stageOf(live.current.api);
    if (!element || !stage || typeof ResizeObserver === "undefined") return undefined;
    const grown = new ResizeObserver(() => settle(true));
    // 窗口、右边的面板、缩放变了：重新找地方。
    const moved = new ResizeObserver(() => settle(false));
    grown.observe(element);
    moved.observe(stage);
    return () => { grown.disconnect(); moved.disconnect(); };
  }, [settle]);

  useEffect(() => {
    card.current?.focus({ preventScroll: true });
    // 卡开着时 Esc 只收卡，不把右边的面板也关了（面板在 window 上听，这里先拦下）。
    const onKey = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (event.key !== "Escape" || event.defaultPrevented || (target && target !== document.body && !card.current?.contains(target))) return;
      event.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const next = index + 1 < left.length;
  const page = question?.sources[0]?.page ?? spot?.page ?? 0;
  const foot = (() => {
    if (!question) return null;
    const own = selfJudged(question);
    const link = (text: string, onClick: () => void) => <Button className="reader-quiz-link" onClick={onClick}>{text}</Button>;
    const main = (text: string, onClick: () => void, disabled = false) => <Button variant="primary" size="sm" className="reader-quiz-go" disabled={disabled} onClick={onClick}>{text}</Button>;
    if (round.phase === "missed") return <>{link("直接看答案", () => step(showAnswer(round)))}{main(question.kind === "fill" ? "再填一次" : "再选一次", () => step(tryAgain(round)))}</>;
    if (round.phase === "judging" || (own && round.phase === "asking" && !hasReference(question))) {
      return <>{link(hasReference(question) ? "没答对" : "没做出来", () => step(judgeSelf(round, false)))}{main(hasReference(question) ? "答对了" : "做出来了", () => step(judgeSelf(round, true)))}</>;
    }
    if (round.phase === "asking") {
      return (
        <>
          {hasHint(question, round) ? link(round.hintLevel ? "再提示一点" : "提示", () => step(giveHint(question, round))) : <span />}
          {link("不知道", () => step(showAnswer(round)))}
          {own || question.kind === "fill" ? main("对答案", submit, question.kind === "fill" && draft.filter((text) => text.trim()).length < question.blanks.length) : null}
        </>
      );
    }
    if (next) return <><span />{main("下一题", () => turnTo(index + 1))}</>;
    return <>{material && !making ? link("再出几题", () => { turnTo(left.length); void make(); }) : <span />}{making ? null : main("好了", onClose)}</>;
  })();
  const waiting = making > 0 && (!question || (round.phase === "done" && !next));
  if (!question && !making && !problem) return null;
  return (
    <div
      ref={card}
      className="reader-quiz-card reader-floating-surface"
      role="dialog"
      aria-label={session.kind === "ask" ? "考考我" : "复习"}
      tabIndex={-1}
      data-sheet={place === "sheet" ? "true" : undefined}
      style={place === "sheet" ? undefined : place ? { ...place, width: WIDTH } : { visibility: "hidden", left: 0, top: 0, width: WIDTH }}
    >
      <div className="reader-quiz-head">
        <strong>{session.kind === "ask" ? "考考我" : "复习"}</strong>
        {left.length > 1 && question ? <span>{index + 1} / {left.length}</span> : null}
        <span className="reader-note-spacer" />
        {page ? <Button className="reader-quiz-page" title={`翻到第 ${page} 页`} onClick={() => api.goToPage(spot?.page ?? page, spot?.pane, "复习")}>第 {page} 页</Button> : null}
        {question ? <Button className="reader-note-icon" aria-label="删掉这道题" title="删掉这道题" onClick={remove}><DeleteIcon {...ITEM_ICON} aria-hidden /></Button> : null}
        <Button className="reader-note-icon" aria-label="收起" title="收起（Esc）" onClick={onClose}><CloseIcon {...ITEM_ICON} aria-hidden /></Button>
      </div>
      <div className="reader-quiz-main">
        {question ? <QuizQuestion key={question.id} question={question} round={round} draft={draft} onDraft={setDraft} onAnswer={(answer) => step(submitAnswer(question, round, answer))} onSubmit={submit} /> : null}
        {waiting ? <p className="reader-quiz-status" role="status"><LoadingIcon {...SMALL_ICON} className="reader-quiz-spin" aria-hidden />{making > 1 ? `有的题没过检查，正在重出（第 ${making} 次）` : "正在出题…"}</p> : null}
        {problem && !question ? <p className="reader-quiz-status" role="alert">{problem}</p> : null}
        {book.problem ? <p className="reader-quiz-status" role="alert">{book.problem}<Button className="reader-quiz-link" onClick={book.retry}>再试一次</Button></p> : null}
      </div>
      {foot || !question ? (
        <div className="reader-quiz-foot">
          {foot ?? (making ? <><span /><Button className="reader-quiz-link" onClick={onClose}>取消</Button></> : <><span /><Button variant="primary" size="sm" className="reader-quiz-go" onClick={() => void make()}>再试一次</Button></>)}
        </div>
      ) : null}
    </div>
  );
}
