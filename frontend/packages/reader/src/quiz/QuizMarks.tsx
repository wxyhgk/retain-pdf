// 考考我画在每一页上的：出处标黄、做过题的地方页边一个小圆点（对过的是实心带勾，还不会的是空圈，写着还剩几道）。
import type { ReactElement } from "react";
import { DoneIcon, SMALL_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import type { QuizDot } from "./quiz-blocks.js";
import type { QuizMark } from "./use-quiz-source.js";

export function QuizMarks({ marks, dots, width, height, onOpen }: { marks: readonly QuizMark[]; dots: readonly QuizDot[]; width: number; height: number; onOpen: (dot: QuizDot) => void }): ReactElement | null {
  if (!marks.length && !dots.length) return null;
  return (
    <>
      {marks.length ? (
        <div className="reader-highlight-layer" style={{ width, height }} aria-hidden="true">
          {marks.flatMap(({ rects }) => rects).map((rect, index) => (
            <div key={index} className="reader-highlight" style={{ left: rect.x * width, top: rect.y * height, width: rect.w * width, height: rect.h * height }} />
          ))}
        </div>
      ) : null}
      {dots.map((dot) => {
        const label = `这里做过 ${dot.ids.length} 题${dot.left ? `，${dot.left} 题还不会` : "，都会了"}`;
        return (
          <Button
            key={dot.key}
            className="reader-quiz-dot"
            data-known={dot.left ? undefined : "true"}
            style={{ left: Math.max(2, dot.box.x * width - 24), top: dot.box.y * height }}
            aria-label={label}
            title={label}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => { event.stopPropagation(); onOpen(dot); }}
          >
            {dot.left || <DoneIcon {...SMALL_ICON} aria-hidden />}
          </Button>
        );
      })}
    </>
  );
}
