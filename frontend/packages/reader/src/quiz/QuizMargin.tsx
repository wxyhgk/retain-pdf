// 做过的题，写在页边（margin/，2026-12-25，以前是页边的小圆点）：一段的几道题算一条，收着是第一道的题干，还不会的排前面。
import type { ReactElement } from "react";
import type { Question } from "@retainpdf/quiz";
import { Button } from "@retainpdf/ui";

import type { ReaderMarginEntry } from "../extensions/types.js";
import type { QuizDot } from "./quiz-blocks.js";
import { QuizText } from "./QuizText.js";

const plain = (stem: string) => stem.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();

function MarginQuestions({ questions, left, onAgain }: { questions: readonly Question[]; left: number; onAgain: () => void }): ReactElement {
  return (
    <>
      {questions.map((question, index) => (
        <div key={question.id} className="reader-margin-stem" data-left={index < left ? "true" : undefined}>
          <QuizText inline body={question.stem} />
          <span className="reader-margin-quiet">{index < left ? "还不会" : "会了"}</span>
        </div>
      ))}
      <div className="reader-margin-words">
        <Button className="reader-margin-word" onClick={onAgain}>再做一遍</Button>
      </div>
    </>
  );
}

export function quizMargin({ dots, questions, open, setOpen, onOpen }: {
  dots: readonly QuizDot[];
  questions: readonly Question[];
  open: string | null;
  setOpen: (key: string | null) => void;
  /** 打开题卡，做这几道。 */
  onOpen: (dot: QuizDot) => void;
}): ReaderMarginEntry[] {
  const byId = new Map(questions.map((question) => [question.id, question]));
  return dots.map((dot) => {
    const key = `quiz:${dot.key}`;
    const here = dot.ids.flatMap((id) => byId.get(id) ?? []);
    const again = () => {
      setOpen(null);
      onOpen(dot);
    };
    return {
      key, kind: "quiz", page: dot.page, pane: dot.pane, y: dot.box.y,
      title: plain(here[0]?.stem ?? ""),
      meta: dot.left ? `${dot.ids.length > 1 ? `${dot.left} 题` : ""}还不会` : "会了",
      label: `做过 ${dot.ids.length} 题${dot.left ? `，${dot.left} 题还不会` : "，都会了"}`,
      at: here.map(({ createdAt }) => createdAt).sort().at(-1),
      open: open === key,
      toggle: (next) => setOpen(next ? key : null),
      body: () => <MarginQuestions questions={here} left={dot.left} onAgain={again} />,
      away: again,
    };
  });
}
