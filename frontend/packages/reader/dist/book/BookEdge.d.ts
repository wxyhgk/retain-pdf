import { type ReactElement, type RefObject } from "react";
import type { BookStage } from "./book-stage.js";
export declare function BookEdge({ stage, onFrame }: {
    stage: RefObject<BookStage | null>;
    onFrame: (listener: () => void) => () => void;
}): ReactElement | null;
//# sourceMappingURL=BookEdge.d.ts.map