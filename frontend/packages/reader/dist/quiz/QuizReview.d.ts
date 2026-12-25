import { type ReactElement } from "react";
import type { QuizBook } from "./use-quiz-book.js";
export default function QuizReview({ book, onStart, onTaken }: {
    book: QuizBook;
    /** 按这个顺序一道道做。 */
    onStart: (ids: readonly string[]) => void;
    /** 这里有没有东西：没有时批注那一行照旧顶在最上面。 */
    onTaken: (taken: boolean) => void;
}): ReactElement | null;
//# sourceMappingURL=QuizReview.d.ts.map