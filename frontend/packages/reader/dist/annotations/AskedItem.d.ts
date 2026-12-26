import type { ReactElement } from "react";
import type { ReaderMarginEntry } from "../extensions/types.js";
import { type RulerEntry } from "../shared/content/reader-ruler.js";
export declare function AskedItem({ entry, margin, number, active, onOpen }: {
    entry: RulerEntry;
    margin: ReaderMarginEntry;
    number: number | undefined;
    active: boolean;
    onOpen: (entry: RulerEntry) => void;
}): ReactElement;
/** 哪天记的；几点在悬停里。 */
export declare function NoteDate({ at }: {
    at: string;
}): ReactElement | null;
//# sourceMappingURL=AskedItem.d.ts.map