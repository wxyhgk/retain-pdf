import { type ReactElement, type ReactNode } from "react";
/** 裂开、合上多久。和 page-split.css 里的一样。 */
export declare const SPLIT_MS = 240;
export type SplitGap = {
    at: number;
    height: number;
};
export declare function PageSplit({ y, foot, height, kind, closing, children, onClose, onGap }: {
    /** 说的那一行多高、那一段到哪为止（0–1）；foot 的 x 是最后一行从哪开始。 */
    y: number;
    foot?: {
        x: number;
        y: number;
    };
    /** 这一页多高（像素）。 */
    height: number;
    kind: string;
    closing: boolean;
    children: ReactNode;
    onClose: () => void;
    /** 缝在哪、多高：下面的号码跟着往下。null 是没有了。 */
    onGap: (gap: SplitGap | null) => void;
}): ReactElement;
//# sourceMappingURL=PageSplit.d.ts.map