import { type ReactElement } from "react";
import { type Material } from "@retainpdf/quiz";
import type { ReaderAskPort } from "../contracts/ask.js";
import { type QuizSpot } from "./quiz-blocks.js";
import { type useQuizSource } from "./use-quiz-source.js";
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
export default function QuizCard({ session, book, port, source, onClose }: {
    session: QuizSession;
    book: QuizBook;
    port: ReaderAskPort | null;
    source: ReturnType<typeof useQuizSource>;
    onClose: () => void;
}): ReactElement | null;
//# sourceMappingURL=QuizCard.d.ts.map