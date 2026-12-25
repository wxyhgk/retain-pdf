// 题卡中间那一块：题干、怎么答、答错的提示、答完的解释。五种题都在这里。
import { useMemo, useRef, type ReactElement } from "react";
import { BLANK, blankResults, hasReference, selfJudged, type Question, type QuizAnswer, type Round } from "@retainpdf/quiz";
import { CloseIcon, DoneIcon, SMALL_ICON } from "@retainpdf/icons";
import { Button, Input, Textarea } from "@retainpdf/ui";

import { useMarkdownBody } from "../shared/react/use-markdown-body.js";

export function QuizText({ body, inline = false, className = "" }: { body: string; inline?: boolean; className?: string }): ReactElement {
  const host = useRef<HTMLDivElement | null>(null);
  useMarkdownBody(host, body, { inline });
  return <div ref={host} className={`reader-quiz-text ${className}`.trim()} />;
}

type Choice = { key: string; letter: ReactElement | string; text: string; answer: QuizAnswer; correct: boolean };

function choicesOf(question: Question): Choice[] {
  if (question.kind === "judge") {
    return [true, false].map((value) => ({ key: `${value}`, letter: value ? <DoneIcon {...SMALL_ICON} aria-hidden /> : <CloseIcon {...SMALL_ICON} aria-hidden />, text: value ? "对" : "错", answer: value, correct: question.answer === value }));
  }
  return question.options.map((option, index) => ({ key: `${index}`, letter: String.fromCharCode(65 + index), text: option.text, answer: index, correct: option.correct }));
}

function Choices({ question, round, onAnswer }: { question: Question; round: Round; onAnswer: (answer: QuizAnswer) => void }): ReactElement {
  const done = round.phase === "done";
  return (
    <div className="reader-quiz-options" role="group" aria-label="选一个">
      {choicesOf(question).map(({ key, letter, text, answer, correct }) => {
        const wrong = !correct && (round.tried.includes(answer as number) || (done && round.result === "wrong" && round.answer === answer));
        const shown = done && correct;
        return (
          <Button
            key={key}
            className="reader-quiz-option"
            data-state={shown ? "right" : wrong ? "wrong" : undefined}
            disabled={wrong || round.phase !== "asking"}
            onClick={() => onAnswer(answer)}
          >
            <span className="reader-quiz-letter" aria-hidden="true">{shown ? <DoneIcon {...SMALL_ICON} /> : letter}</span>
            <QuizText inline body={text} />
            {shown || wrong ? <span className="sr-only">{shown ? "（正确答案）" : "（不对）"}</span> : null}
          </Button>
        );
      })}
    </div>
  );
}

function Blanks({ question, round, draft, onDraft, onSubmit }: { question: Question; round: Round; draft: readonly string[]; onDraft: (draft: string[]) => void; onSubmit: () => void }): ReactElement {
  const done = round.phase === "done";
  const right = round.phase === "asking" ? null : blankResults(question, round.answer);
  return (
    <form className="reader-quiz-blanks" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      {question.blanks.map((blank, index) => (
        <label key={index} className="reader-quiz-blank-row" data-wrong={right && !right[index] ? "true" : undefined}>
          {question.blanks.length > 1 ? <span>第 {index + 1} 空</span> : null}
          <Input
            size="sm"
            value={draft[index] ?? ""}
            disabled={round.phase !== "asking"}
            autoComplete="off"
            aria-label={`第 ${index + 1} 空`}
            aria-invalid={right && !right[index] ? true : undefined}
            onChange={(event) => onDraft(question.blanks.map((_, at) => (at === index ? event.target.value : draft[at] ?? "")))}
          />
          {done && right && !right[index] ? <QuizText inline body={blank.accept[0]} className="reader-quiz-accept" /> : null}
        </label>
      ))}
      {/* 几个输入框时回车也交卷。 */}
      <Button type="submit" hidden />
    </form>
  );
}

function Reference({ question }: { question: Question }): ReactElement {
  const points = question.kind === "derive" ? question.steps : question.rubric;
  return (
    <div className="reader-quiz-reference">
      {typeof question.answer === "string" && question.answer ? <QuizText body={question.answer} /> : null}
      {points.length ? <ol>{points.map((point, index) => <li key={index}><QuizText inline body={point} /></li>)}</ol> : null}
    </div>
  );
}

export function QuizQuestion({ question, round, draft, onDraft, onAnswer, onSubmit }: {
  question: Question;
  round: Round;
  /** 正在填的：填空是每个空的字，简答、推导是第一个。 */
  draft: readonly string[];
  onDraft: (draft: string[]) => void;
  onAnswer: (answer: QuizAnswer) => void;
  onSubmit: () => void;
}): ReactElement {
  const stem = useMemo(() => {
    let blank = 0;
    return question.kind === "fill" ? question.stem.replace(BLANK, () => `<span class="reader-quiz-blank">${question.blanks.length > 1 ? (blank += 1) : "&nbsp;"}</span>`) : question.stem;
  }, [question]);
  const own = selfJudged(question);
  const after = round.phase === "judging" || round.phase === "done";
  return (
    <>
      <QuizText body={stem} className="reader-quiz-stem" />
      {question.kind === "choice" || question.kind === "judge" ? <Choices question={question} round={round} onAnswer={onAnswer} /> : null}
      {question.kind === "fill" ? <Blanks question={question} round={round} draft={draft} onDraft={onDraft} onSubmit={onSubmit} /> : null}
      {own ? (after && !draft[0]?.trim() ? null : (
        <Textarea rows={3} value={draft[0] ?? ""} disabled={after} aria-label="你的答案" placeholder="写在这里，或者写在纸上" onChange={(event) => onDraft([event.target.value])} />
      )) : null}
      <div aria-live="polite">
        {own && after && hasReference(question) ? <Reference question={question} /> : null}
        {round.tip ? <QuizText key="tip" body={round.tip} className="reader-quiz-note" /> : null}
        {round.phase === "done" && question.explain ? <QuizText key="explain" body={question.explain} className="reader-quiz-note" /> : null}
      </div>
    </>
  );
}
