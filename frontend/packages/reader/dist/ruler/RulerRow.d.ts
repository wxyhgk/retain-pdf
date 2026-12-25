import type { ReactElement, ReactNode } from "react";
import type { RulerKind } from "../shared/content/reader-ruler.js";
export declare function RulerRow({ kind, title, page, important, onOpen, children }: {
    /** 最近复制的没有记号。 */
    kind?: RulerKind;
    title: string;
    page: number;
    important?: boolean;
    onOpen: () => void;
    /** 跟在后面的按钮（再复制一次）。 */
    children?: ReactNode;
}): ReactElement;
//# sourceMappingURL=RulerRow.d.ts.map