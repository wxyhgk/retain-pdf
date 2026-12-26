import { type ReactElement } from "react";
import type { ReaderCopy } from "../shared/state/reader-copies.js";
export declare function findCopies(copies: readonly ReaderCopy[], query: string): ReaderCopy[];
export declare function CopiesList({ copies, onOpen }: {
    copies: readonly ReaderCopy[];
    onOpen: (copy: ReaderCopy) => void;
}): ReactElement;
//# sourceMappingURL=CopiesList.d.ts.map