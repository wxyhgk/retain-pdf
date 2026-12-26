import { type ReactElement, type Ref } from "react";
import type { ReaderMenuItem } from "../../extensions/types.js";
export type SelectionBarState = {
    aside: boolean;
    left: number;
    top: number;
    text: string;
    page: number;
    pane: "source" | "translated";
    actions: ReaderMenuItem[];
};
export type SelectionNext = Pick<SelectionBarState, "aside" | "left" | "top"> & {
    action: NonNullable<ReaderMenuItem["then"]>;
};
/** 点别处、滚动、过几秒都自己没。 */
export declare function SelectionNextBar({ next, onDone }: {
    next: SelectionNext;
    onDone: () => void;
}): ReactElement;
export declare function ReaderSelectionBar({ bar, onDone, ref }: {
    bar: SelectionBarState;
    onDone: (action: ReaderMenuItem) => void;
    ref: Ref<HTMLDivElement>;
}): ReactElement;
//# sourceMappingURL=ReaderSelectionBar.d.ts.map