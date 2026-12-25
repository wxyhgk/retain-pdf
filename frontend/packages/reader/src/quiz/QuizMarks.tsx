// 考考我画在每一页上的：出处标黄。做过的题写在页边（QuizMargin）。
import type { ReactElement } from "react";

import type { QuizMark } from "./use-quiz-source.js";

export function QuizMarks({ marks, width, height }: { marks: readonly QuizMark[]; width: number; height: number }): ReactElement | null {
  if (!marks.length) return null;
  return (
    <div className="reader-highlight-layer" style={{ width, height }} aria-hidden="true">
      {marks.flatMap(({ rects }) => rects).map((rect, index) => (
        <div key={index} className="reader-highlight" style={{ left: rect.x * width, top: rect.y * height, width: rect.w * width, height: rect.h * height }} />
      ))}
    </div>
  );
}
